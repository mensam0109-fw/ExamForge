import React, { useState } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { IngestionView } from './components/IngestionView';
import { VisualInspectionView } from './components/VisualInspectionView';
import { PageInspectModal } from './components/PageInspectModal';
import { AiAnalysisView } from './components/AiAnalysisView';
import { MetadataReviewView } from './components/MetadataReviewView';
import { ClassificationView } from './components/ClassificationView';
import { ExportView } from './components/ExportView';
import { PedagogyCorrectionView } from './components/PedagogyCorrectionView';
import { CourseKnowledgeView } from './components/CourseKnowledgeView';
import { TutorChatView } from './components/TutorChatView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { 
  MasterPage, 
  ExamMetadata, 
  StepKey, 
  UploadedFileItem,
  BatchProgressInfo,
  AppModuleKey
} from './types';
import { 
  mergeUploadedFiles, 
  rotatePage,
  autoStraightenAllPages 
} from './services/documentProcessor';
import { generateSampleMasterPages } from './services/sampleData';
import { analyzePagesInBatches } from './services/aiBatchService';

export default function App() {
  const [activeModule, setActiveModule] = useState<AppModuleKey>('organizer');
  const [selectedSubjectForNav, setSelectedSubjectForNav] = useState<string | undefined>(undefined);
  const [currentStep, setCurrentStep] = useState<StepKey>('ingest');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [masterPages, setMasterPages] = useState<MasterPage[]>([]);
  const [exams, setExams] = useState<ExamMetadata[]>([]);

  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [analysisWarning, setAnalysisWarning] = useState<string | null>(null);
  const [analysisSource, setAnalysisSource] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<BatchProgressInfo | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Full-page modal inspection state
  const [inspectingPage, setInspectingPage] = useState<MasterPage | null>(null);

  // 1. Add files (supports 1 to 10 files)
  const handleAddFiles = (newFiles: File[]) => {
    const items: UploadedFileItem[] = newFiles.map((file, idx) => ({
      id: `file_${Date.now()}_${idx}`,
      file,
      name: file.name,
      size: file.size,
      type: file.type || (file.name.endsWith('.docx') ? 'application/docx' : 'application/pdf'),
      status: 'ready',
    }));
    setUploadedFiles((prev) => [...prev, ...items].slice(0, 10));
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // 2. Load Sample Pack
  const handleLoadSampleData = async () => {
    try {
      setIsProcessingFiles(true);
      const samplePages = await generateSampleMasterPages();
      setMasterPages(samplePages);
      setUploadedFiles([
        {
          id: 'sample_file_1',
          file: new File([], 'Partiels_Printemps_Lot.pdf'),
          name: 'Partiels_Printemps_Lot.pdf',
          size: 2450000,
          type: 'application/pdf',
          status: 'ready',
        },
        {
          id: 'sample_file_2',
          file: new File([], 'Interrogations_Chimie_Groupees.docx'),
          name: 'Interrogations_Chimie_Groupees.docx',
          size: 890000,
          type: 'application/docx',
          status: 'ready',
        },
      ]);
      setCurrentStep('inspect');
    } catch (err) {
      console.error('Failed to load sample exam data:', err);
      setGlobalError('Impossible de charger le lot d\'exemple.');
    } finally {
      setIsProcessingFiles(false);
    }
  };

  // 3. Process & Merge Files into Master Document
  const handleProcessAndMerge = async () => {
    if (uploadedFiles.length === 0) return;
    try {
      setGlobalError(null);
      setIsProcessingFiles(true);
      const rawFiles = uploadedFiles.map((item) => item.file);
      const pages = await mergeUploadedFiles(rawFiles);
      setMasterPages(pages);
      setCurrentStep('inspect');
    } catch (err: any) {
      console.error('Error processing files:', err);
      setGlobalError(err.message || 'Erreur lors du traitement et de la fusion des documents.');
    } finally {
      setIsProcessingFiles(false);
    }
  };

  // 4. Rotate Page
  const handleRotatePage = async (pageId: string, delta: number) => {
    const pageIndex = masterPages.findIndex((p) => p.id === pageId);
    if (pageIndex === -1) return;

    try {
      const updatedPage = await rotatePage(masterPages[pageIndex], delta);
      const newPages = [...masterPages];
      newPages[pageIndex] = updatedPage;
      setMasterPages(newPages);

      if (inspectingPage && inspectingPage.id === pageId) {
        setInspectingPage(updatedPage);
      }
    } catch (err) {
      console.error('Failed to rotate page:', err);
    }
  };

  // 5. Move / Reorder Page in Master File
  const handleMovePage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= masterPages.length) return;
    const newPages = [...masterPages];
    const [moved] = newPages.splice(fromIndex, 1);
    newPages.splice(toIndex, 0, moved);

    // Renumber sequentially
    const renumbered = newPages.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));
    setMasterPages(renumbered);
  };

  // 6. Delete Single Page
  const handleDeletePage = (pageId: string) => {
    const filtered = masterPages.filter((p) => p.id !== pageId);
    const renumbered = filtered.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));
    setMasterPages(renumbered);
    if (inspectingPage && inspectingPage.id === pageId) {
      setInspectingPage(null);
    }
  };

  // Delete Multiple Pages (Batch removal)
  const handleDeleteMultiplePages = (pageIds: string[]) => {
    const idSet = new Set(pageIds);
    const filtered = masterPages.filter((p) => !idSet.has(p.id));
    const renumbered = filtered.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));
    setMasterPages(renumbered);
    if (inspectingPage && idSet.has(inspectingPage.id)) {
      setInspectingPage(null);
    }
  };

  // 7. Toggle Page Split Boundary
  const handleTogglePageSplit = (pageId: string) => {
    const newPages = masterPages.map((p) => {
      if (p.id === pageId) {
        const nextVal = !p.hasSplitBoundary;
        return {
          ...p,
          hasSplitBoundary: nextVal,
          splitYPercent: nextVal ? p.splitYPercent || 50 : undefined,
        };
      }
      return p;
    });
    setMasterPages(newPages);

    if (inspectingPage && inspectingPage.id === pageId) {
      const updated = newPages.find((p) => p.id === pageId) || null;
      setInspectingPage(updated);
    }
  };

  // 8. Update Split Percent
  const handleUpdateSplitPercent = (pageId: string, percent: number) => {
    const newPages = masterPages.map((p) => {
      if (p.id === pageId) {
        return {
          ...p,
          splitYPercent: percent,
        };
      }
      return p;
    });
    setMasterPages(newPages);

    if (inspectingPage && inspectingPage.id === pageId) {
      const updated = newPages.find((p) => p.id === pageId) || null;
      setInspectingPage(updated);
    }
  };

  // Auto-straighten all pages to portrait vertical
  const handleAutoStraightenAll = async () => {
    try {
      setIsProcessingFiles(true);
      const { pages: straightened } = await autoStraightenAllPages(masterPages);
      setMasterPages(straightened);
    } catch (err) {
      console.error('Erreur lors du redressement automatique des pages :', err);
    } finally {
      setIsProcessingFiles(false);
    }
  };

  // 9. AI Analysis with Gemini API (Resilient batching with progress and retries)
  const handleTriggerAiAnalysis = async () => {
    if (masterPages.length === 0) return;
    try {
      setIsAiAnalyzing(true);
      setAnalysisWarning(null);
      setCurrentStep('analyze');

      // Perform batch analysis (batches of 2-3 pages with automatic retry and backoff)
      const result = await analyzePagesInBatches(masterPages, {
        batchSize: 3,
        maxRetriesPerBatch: 2,
        onProgress: (info) => {
          setBatchProgress(info);
        },
      });

      setExams(result.exams);
      if (result.warnings.length > 0) {
        setAnalysisWarning(result.warnings.join(' '));
      }
      if (result.sources.length > 0) {
        setAnalysisSource(result.sources[0]);
      } else {
        setAnalysisSource('gemini_multimodal');
      }
    } catch (err: any) {
      console.error('Erreur lors de l analyse IA par lots :', err);
      setAnalysisWarning(err.message || 'Impossible de joindre le service IA ; un repli heuristique est disponible.');
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // 10. Update single exam
  const handleUpdateExam = (updatedExam: ExamMetadata) => {
    setExams((prev) => prev.map((e) => (e.id === updatedExam.id ? updatedExam : e)));
  };

  // 11. Delete single exam
  const handleDeleteExam = (examId: string) => {
    setExams((prev) => prev.filter((e) => e.id !== examId));
  };

  // 12. Add new exam
  const handleAddExam = (newExam: ExamMetadata) => {
    setExams((prev) => [...prev, newExam]);
  };

  // 13. Reorder exams
  const handleReorderExams = (reorderedExams: ExamMetadata[]) => {
    setExams(reorderedExams.map((e, idx) => ({ ...e, customOrderIndex: idx })));
  };

  // 14. Reset session
  const handleReset = () => {
    if (confirm('Démarrer une nouvelle session ? Le Fichier Maître actuel et les épreuves extraites seront réinitialisés.')) {
      setUploadedFiles([]);
      setMasterPages([]);
      setExams([]);
      setCurrentStep('ingest');
      setActiveModule('organizer');
      setInspectingPage(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col lg:flex-row font-sans selection:bg-rose-100 selection:text-rose-900 antialiased">
      {/* Left Vertical Navigation Sidebar (Desktop + Mobile Drawer) */}
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        currentStep={currentStep}
        onSelectStep={setCurrentStep}
        masterPagesCount={masterPages.length}
        detectedExamsCount={exams.length}
        onReset={handleReset}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Right Column: Top Navigation Bar + Main Content */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen overflow-x-hidden">
        <Header
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          currentStep={currentStep}
          onSelectStep={setCurrentStep}
          masterPagesCount={masterPages.length}
          detectedExamsCount={exams.length}
          onReset={handleReset}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        {/* Main View Router */}
        <main className="flex-1 pb-16">
          {globalError && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center justify-between gap-3">
                <span className="font-medium">{globalError}</span>
                <button
                  onClick={() => setGlobalError(null)}
                  className="font-bold text-rose-700 hover:underline shrink-0"
                >
                  Fermer
                </button>
              </div>
            </div>
          )}
        {activeModule === 'pedagogy' ? (
          <PedagogyCorrectionView
            existingExams={exams}
            existingPages={masterPages}
            initialSubjectId={selectedSubjectForNav}
            onNavigateToOrganizer={() => {
              setActiveModule('organizer');
              if (masterPages.length === 0) {
                setCurrentStep('ingest');
              }
            }}
            onNavigateToCourses={(subjId) => {
              if (subjId) setSelectedSubjectForNav(subjId);
              setActiveModule('courses');
            }}
          />
        ) : activeModule === 'courses' ? (
          <CourseKnowledgeView
            onNavigateToTutor={(subjId) => {
              if (subjId) setSelectedSubjectForNav(subjId);
              setActiveModule('tutor');
            }}
            onNavigateToPedagogy={(subjId) => {
              if (subjId) setSelectedSubjectForNav(subjId);
              setActiveModule('pedagogy');
            }}
          />
        ) : activeModule === 'tutor' ? (
          <TutorChatView
            initialSubjectId={selectedSubjectForNav}
            onNavigateToCourses={(subjId) => {
              if (subjId) setSelectedSubjectForNav(subjId);
              setActiveModule('courses');
            }}
            onNavigateToPedagogy={(subjId) => {
              if (subjId) setSelectedSubjectForNav(subjId);
              setActiveModule('pedagogy');
            }}
          />
        ) : (
          <>
            {currentStep === 'ingest' && (
              <IngestionView
                files={uploadedFiles}
                onAddFiles={handleAddFiles}
                onRemoveFile={handleRemoveFile}
                onProcessAndMerge={handleProcessAndMerge}
                onLoadSampleData={handleLoadSampleData}
                isProcessing={isProcessingFiles}
              />
            )}

            {currentStep === 'inspect' && (
              <VisualInspectionView
                pages={masterPages}
                onRotatePage={handleRotatePage}
                onMovePage={handleMovePage}
                onDeletePage={handleDeletePage}
                onDeleteMultiplePages={handleDeleteMultiplePages}
                onTogglePageSplit={handleTogglePageSplit}
                onUpdateSplitPercent={handleUpdateSplitPercent}
                onInspectPageModal={(page) => setInspectingPage(page)}
                onProceedToAi={() => {
                  if (exams.length === 0) {
                    handleTriggerAiAnalysis();
                  } else {
                    setCurrentStep('analyze');
                  }
                }}
                isAiAnalyzing={isAiAnalyzing}
                onAutoStraightenAll={handleAutoStraightenAll}
              />
            )}

            {currentStep === 'analyze' && (
              <AiAnalysisView
                isAnalyzing={isAiAnalyzing}
                pages={masterPages}
                exams={exams}
                onTriggerAnalysis={handleTriggerAiAnalysis}
                onProceedToVerify={() => setCurrentStep('verify')}
                analysisWarning={analysisWarning}
                analysisSource={analysisSource}
                batchProgress={batchProgress}
              />
            )}

            {currentStep === 'verify' && (
              <MetadataReviewView
                exams={exams}
                masterPages={masterPages}
                onUpdateExam={handleUpdateExam}
                onDeleteExam={handleDeleteExam}
                onAddExam={handleAddExam}
                onProceedToClassify={() => setCurrentStep('classify')}
              />
            )}

            {currentStep === 'classify' && (
              <ClassificationView
                exams={exams}
                onReorderExams={handleReorderExams}
                onProceedToExport={() => setCurrentStep('export')}
              />
            )}

            {currentStep === 'export' && (
              <ExportView
                exams={exams}
                masterPages={masterPages}
                onNavigateToPedagogy={() => setActiveModule('pedagogy')}
              />
            )}
          </>
        )}
      </main>

      {/* High-Resolution Full-Page Inspection & Split Modal */}
      {inspectingPage && (
        <PageInspectModal
          page={inspectingPage}
          pages={masterPages}
          onClose={() => setInspectingPage(null)}
          onRotatePage={handleRotatePage}
          onDeletePage={handleDeletePage}
          onTogglePageSplit={handleTogglePageSplit}
          onUpdateSplitPercent={handleUpdateSplitPercent}
          onSelectPage={(p) => setInspectingPage(p)}
        />
      )}
      {/* Offline PWA Connectivity Indicator */}
      <OfflineIndicator />
      </div>
    </div>
  );
}
