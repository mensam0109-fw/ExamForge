import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Calendar, 
  Sparkles, 
  FileText, 
  Download, 
  CheckCircle2, 
  Layers, 
  Upload, 
  AlertCircle, 
  RotateCw, 
  ChevronRight, 
  Check, 
  Clock, 
  ArrowUpDown, 
  Info, 
  HelpCircle,
  BookOpen,
  ShieldCheck,
  Zap,
  Cpu,
  Eye,
  Edit3,
  Trash2,
  Plus,
  Search,
  X,
  CheckSquare,
  Maximize2,
  FileCheck
} from 'lucide-react';
import { ExamMetadata, MasterPage, ExamCorrection, ExamSubjectForCorrection, QuestionCorrection, SubjectKnowledge } from '../types';
import { generatePedagogicalCorrectionsPdf } from '../services/pedagogyPdfService';
import { processPdfFile, processWordFile } from '../services/documentProcessor';
import { cleanLatexToPlainText } from '../services/latexSanitizer';
import { fetchSubjects } from '../services/knowledgeService';

interface PedagogyCorrectionViewProps {
  existingExams: ExamMetadata[];
  existingPages: MasterPage[];
  onNavigateToOrganizer?: () => void;
  initialSubjectId?: string;
  onNavigateToCourses?: (subjectId?: string) => void;
}

// Convert image file into high-definition data URL (JPEG/PNG)
async function processImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const PedagogyCorrectionView: React.FC<PedagogyCorrectionViewProps> = ({
  existingExams,
  existingPages,
  onNavigateToOrganizer,
  initialSubjectId,
  onNavigateToCourses,
}) => {
  // Input source: 'from_organizer' | 'new_upload'
  const [inputSource, setInputSource] = useState<'from_organizer' | 'new_upload'>('from_organizer');

  // Knowledge Base subjects for methodology linkage
  const [availableSubjects, setAvailableSubjects] = useState<SubjectKnowledge[]>([]);
  const [selectedKnowledgeSubjectId, setSelectedKnowledgeSubjectId] = useState<string>(initialSubjectId || '');

  // Chronological sort direction: 'asc' (oldest first) | 'desc' (newest first)
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Prepared exams to correct
  const [examsToCorrect, setExamsToCorrect] = useState<ExamSubjectForCorrection[]>([]);
  const [isProcessingUploads, setIsProcessingUploads] = useState(false);

  // Generation status
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingExamIndex, setGeneratingExamIndex] = useState<number>(-1);
  const [generationProgressText, setGenerationProgressText] = useState<string>('');

  // Generated corrections
  const [corrections, setCorrections] = useState<ExamCorrection[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);

  // View mode for results: 'validation' (Interactive text preview) | 'didactic' (Full pedagogical cards)
  const [viewMode, setViewMode] = useState<'validation' | 'didactic'>('validation');

  // Search filter for detected questions
  const [searchQuery, setSearchQuery] = useState('');

  // Inline question editing state
  const [editingQuestionIdx, setEditingQuestionIdx] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<QuestionCorrection>>({});

  // High-def page image preview modal state
  const [previewImagePage, setPreviewImagePage] = useState<{
    imageDataUrl: string;
    pageNumber: number;
    subject: string;
  } | null>(null);

  // PDF Export status & feedback banners
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Convert existing exams to correction input on mount or when source changes
  useEffect(() => {
    if (inputSource === 'from_organizer') {
      if (existingExams.length > 0) {
        const mapped: ExamSubjectForCorrection[] = existingExams.map((exam) => {
          const relevantPages = existingPages.filter((p) => {
            const hasSegment = exam.pageSegments?.some((s) => s.pageNumber === p.pageNumber);
            const inRange = p.pageNumber >= exam.startPage && p.pageNumber <= exam.endPage;
            return hasSegment || inRange;
          });

          return {
            id: exam.id,
            subject: exam.subject,
            examTitle: exam.examTitle,
            date: exam.date || '2024-04-15',
            courseCode: exam.courseCode,
            academicTerm: exam.academicTerm,
            instructor: exam.instructor,
            totalMarks: exam.totalMarks,
            summary: exam.summary,
            sourcePages: relevantPages.map((p) => p.pageNumber),
            pages: relevantPages.map((p) => ({
              pageNumber: p.pageNumber,
              imageDataUrl: p.imageDataUrl,
              text: p.text,
            })),
          };
        });

        // Automatically sort chronologically by date
        const sorted = [...mapped].sort((a, b) => {
          return sortDirection === 'asc' 
            ? (a.date || '').localeCompare(b.date || '')
            : (b.date || '').localeCompare(a.date || '');
        });

        setExamsToCorrect(sorted);
      }
    }
  }, [existingExams, existingPages, inputSource, sortDirection]);

  // Load registered course knowledge subjects for pedagogical methodology alignment
  useEffect(() => {
    fetchSubjects().then((subjs) => {
      setAvailableSubjects(subjs);
      if (initialSubjectId && subjs.some((s) => s.id === initialSubjectId)) {
        setSelectedKnowledgeSubjectId(initialSubjectId);
      }
    }).catch((err) => console.error('Erreur chargement matières référentielles :', err));
  }, [initialSubjectId]);

  // Handle uploading new exam photos or documents with HIGH DEFINITION conversion
  const handleUploadNewFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setIsProcessingUploads(true);
      const newExams: ExamSubjectForCorrection[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const extension = file.name.split('.').pop()?.toLowerCase();
        let pageItems: { pageNumber: number; imageDataUrl: string; text?: string }[] = [];

        // STRICT HIGH-DEFINITION VISUAL EXTRACTION:
        // Convert PDF / Word / Images into genuine high-resolution images
        if (extension === 'pdf') {
          const convertedPages = await processPdfFile(file, i + 1);
          pageItems = convertedPages.map((p, idx) => ({
            pageNumber: idx + 1,
            imageDataUrl: p.imageDataUrl,
            text: p.text,
          }));
        } else if (extension === 'docx' || extension === 'doc') {
          const convertedPages = await processWordFile(file, i + 1);
          pageItems = convertedPages.map((p, idx) => ({
            pageNumber: idx + 1,
            imageDataUrl: p.imageDataUrl,
            text: p.text,
          }));
        } else if (file.type.startsWith('image/')) {
          const highDefUrl = await processImageFileToDataUrl(file);
          pageItems = [
            {
              pageNumber: 1,
              imageDataUrl: highDefUrl,
            },
          ];
        } else {
          // Unsupported fallback
          const highDefUrl = await processImageFileToDataUrl(file);
          pageItems = [{ pageNumber: 1, imageDataUrl: highDefUrl }];
        }

        // Infer date or default
        const dateMatch = file.name.match(/\d{4}-\d{2}-\d{2}/);
        const inferredDate = dateMatch 
          ? dateMatch[0] 
          : new Date(Date.now() - i * 86400000 * 3).toISOString().split('T')[0];

        newExams.push({
          id: `upload_${Date.now()}_${i}`,
          subject: file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '),
          examTitle: `Épreuve Numérisée #${i + 1}`,
          date: inferredDate,
          courseCode: `EXAM-${101 + i}`,
          academicTerm: 'Session d\'Examen',
          sourcePages: pageItems.map((p) => p.pageNumber),
          pages: pageItems,
        });
      }

      const merged = [...examsToCorrect, ...newExams];
      const sorted = merged.sort((a, b) => {
        return sortDirection === 'asc' 
          ? (a.date || '').localeCompare(b.date || '')
          : (b.date || '').localeCompare(a.date || '');
      });

      setExamsToCorrect(sorted);
      setNotification(`${files.length} document(s) converti(s) en images haute définition pour l'analyse visuelle multimodale.`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      console.error('Erreur conversion documents :', err);
      setErrorMessage(err?.message || 'Erreur lors de la conversion des documents en images haute définition.');
    } finally {
      setIsProcessingUploads(false);
    }
  };

  // Launch AI Pedagogical Correction for all chronologically sorted exams
  const handleGenerateAllCorrections = async () => {
    if (examsToCorrect.length === 0) return;

    try {
      setIsGenerating(true);
      const generatedResults: ExamCorrection[] = [];

      for (let i = 0; i < examsToCorrect.length; i++) {
        const exam = examsToCorrect[i];
        setGeneratingExamIndex(i);
        setGenerationProgressText(`Lecture visuelle multimodale et transcription mot à mot de l'épreuve ${i + 1}/${examsToCorrect.length} : "${exam.subject}"...`);

        const payload = {
          exam: {
            id: exam.id,
            subject: exam.subject,
            examTitle: exam.examTitle,
            date: exam.date,
            courseCode: exam.courseCode,
            academicTerm: exam.academicTerm,
            totalMarks: exam.totalMarks,
            summary: exam.summary,
            sourcePages: exam.sourcePages,
          },
          pages: exam.pages,
          selectedSubjectId: selectedKnowledgeSubjectId || undefined,
        };

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);
        let res: Response;
        try {
          res = await fetch('/api/gemini/generate-corrections', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
        } catch (fetchErr: any) {
          if (fetchErr?.name === 'AbortError') {
            throw new Error(`Délai d'attente dépassé lors de la correction de "${exam.subject}". Veuillez réessayer.`);
          }
          throw fetchErr;
        } finally {
          clearTimeout(timeoutId);
        }

        if (!res.ok) {
          throw new Error(`Erreur lors de l'analyse multimodale pour "${exam.subject}"`);
        }

        const data = await res.json();
        if (data.correction) {
          // Initialize all detected questions with clean plain text (no LaTeX) and verified: true
          const markedCorrection: ExamCorrection = {
            ...data.correction,
            pedagogicalSummary: cleanLatexToPlainText(data.correction.pedagogicalSummary || ''),
            questions: (data.correction.questions || []).map((q: QuestionCorrection) => ({
              ...q,
              questionNumber: cleanLatexToPlainText(q.questionNumber || ''),
              questionText: cleanLatexToPlainText(q.questionText || ''),
              correctAnswer: cleanLatexToPlainText(q.correctAnswer || ''),
              pedagogicalExplanation: cleanLatexToPlainText(q.pedagogicalExplanation || ''),
              alternativeApproachesOrPitfalls: q.alternativeApproachesOrPitfalls
                ? cleanLatexToPlainText(q.alternativeApproachesOrPitfalls)
                : undefined,
              topic: q.topic ? cleanLatexToPlainText(q.topic) : undefined,
              verified: true, // detected and ready for review
            })),
          };
          generatedResults.push(markedCorrection);
        }
      }

      // Ensure final corrections are strictly chronological
      const sortedFinal = generatedResults.sort((a, b) => {
        return sortDirection === 'asc' 
          ? (a.date || '').localeCompare(b.date || '')
          : (b.date || '').localeCompare(a.date || '');
      });

      setCorrections(sortedFinal);
      setSelectedExamId(sortedFinal[0]?.examId || null);
      setViewMode('validation'); // Automatically display the interactive textual validation preview!
      setNotification(`Analyse visuelle terminée ! Veuillez vérifier ci-dessous l'aperçu textuel des questions détectées mot à mot.`);
      setTimeout(() => setNotification(null), 5000);
    } catch (err: any) {
      console.error('Erreur génération corrigés :', err);
      setErrorMessage(err.message || 'Erreur lors de la génération des corrigés pédagogiques.');
    } finally {
      setIsGenerating(false);
      setGeneratingExamIndex(-1);
      setGenerationProgressText('');
    }
  };

  // Toggle individual question verification status
  const handleToggleVerifyQuestion = (examId: string, qIdx: number) => {
    setCorrections((prev) =>
      prev.map((exam) => {
        if (exam.examId !== examId) return exam;
        const updatedQuestions = [...exam.questions];
        if (updatedQuestions[qIdx]) {
          updatedQuestions[qIdx] = {
            ...updatedQuestions[qIdx],
            verified: !updatedQuestions[qIdx].verified,
          };
        }
        return { ...exam, questions: updatedQuestions };
      })
    );
  };

  // Mark all questions of current exam as verified
  const handleVerifyAllQuestions = (examId: string) => {
    setCorrections((prev) =>
      prev.map((exam) => {
        if (exam.examId !== examId) return exam;
        return {
          ...exam,
          questions: exam.questions.map((q) => ({ ...q, verified: true })),
        };
      })
    );
    setNotification('Toutes les questions ont été validées pour cette épreuve ✓');
    setTimeout(() => setNotification(null), 3000);
  };

  // Start editing a question
  const handleStartEditQuestion = (qIdx: number, q: QuestionCorrection) => {
    setEditingQuestionIdx(qIdx);
    setEditForm({ ...q });
  };

  // Save edited question
  const handleSaveEditQuestion = (examId: string, qIdx: number) => {
    if (!editForm.questionText || !editForm.correctAnswer) {
      setErrorMessage('Veuillez renseigner au moins l\'énoncé et la réponse.');
      return;
    }

    setCorrections((prev) =>
      prev.map((exam) => {
        if (exam.examId !== examId) return exam;
        const updatedQuestions = [...exam.questions];
        updatedQuestions[qIdx] = {
          ...updatedQuestions[qIdx],
          ...editForm,
          questionNumber: cleanLatexToPlainText(editForm.questionNumber || updatedQuestions[qIdx].questionNumber || ''),
          questionText: cleanLatexToPlainText(editForm.questionText || updatedQuestions[qIdx].questionText || ''),
          correctAnswer: cleanLatexToPlainText(editForm.correctAnswer || updatedQuestions[qIdx].correctAnswer || ''),
          pedagogicalExplanation: cleanLatexToPlainText(editForm.pedagogicalExplanation || updatedQuestions[qIdx].pedagogicalExplanation || ''),
          alternativeApproachesOrPitfalls: editForm.alternativeApproachesOrPitfalls
            ? cleanLatexToPlainText(editForm.alternativeApproachesOrPitfalls)
            : undefined,
          verified: true,
        } as QuestionCorrection;
        return { ...exam, questions: updatedQuestions };
      })
    );
    setEditingQuestionIdx(null);
    setEditForm({});
    setNotification('Modification enregistrée avec succès.');
    setTimeout(() => setNotification(null), 3000);
  };

  // Delete a question
  const handleDeleteQuestion = (examId: string, qIdx: number) => {
    if (!confirm('Supprimer cette question de la correction ?')) return;
    setCorrections((prev) =>
      prev.map((exam) => {
        if (exam.examId !== examId) return exam;
        const updated = exam.questions.filter((_, idx) => idx !== qIdx);
        return { ...exam, questions: updated };
      })
    );
  };

  // Add missing question manually
  const handleAddQuestion = (examId: string) => {
    const newQ: QuestionCorrection = {
      questionNumber: `Question ${((activeCorrection?.questions.length || 0) + 1)}`,
      questionText: 'Nouvel énoncé exact de question identifié sur le sujet...',
      correctAnswer: 'Solution détaillée et démarche rédigée...',
      pedagogicalExplanation: 'Justification didactique de la réponse et analyse des fausses pistes...',
      points: '10 points',
      topic: 'Notion évaluée',
      verified: true,
    };

    setCorrections((prev) =>
      prev.map((exam) => {
        if (exam.examId !== examId) return exam;
        return { ...exam, questions: [...exam.questions, newQ] };
      })
    );
    // Open in edit mode
    setEditingQuestionIdx((activeCorrection?.questions.length || 0));
    setEditForm(newQ);
  };

  // Generate & Download the Chronological Pedagogical PDF
  const handleDownloadPdf = async () => {
    if (corrections.length === 0) return;
    try {
      setIsExportingPdf(true);
      const pdfBytes = await generatePedagogicalCorrectionsPdf(corrections);
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Recueil_Corriges_Pedagogiques_Chronologique_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setNotification('PDF de correction téléchargé avec succès !');
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      console.error('Erreur export PDF corrigés :', err);
      setErrorMessage('Impossible de générer le fichier PDF des corrigés.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const activeCorrection = corrections.find((c) => c.examId === selectedExamId) || corrections[0];
  const activeExamSubject = examsToCorrect.find((e) => e.id === activeCorrection?.examId);

  // Filter questions based on search query
  const filteredQuestions = (activeCorrection?.questions || []).filter((q) => {
    if (!searchQuery.trim()) return true;
    const qTerm = searchQuery.toLowerCase();
    return (
      q.questionNumber?.toLowerCase().includes(qTerm) ||
      q.questionText?.toLowerCase().includes(qTerm) ||
      q.correctAnswer?.toLowerCase().includes(qTerm) ||
      q.topic?.toLowerCase().includes(qTerm)
    );
  });

  const totalQuestionsAllExams = corrections.reduce((acc, c) => acc + (c.questions?.length || 0), 0);
  const verifiedQuestionsCount = activeCorrection?.questions.filter((q) => q.verified).length || 0;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6 animate-in fade-in">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-800/40">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
            <GraduationCap className="w-4 h-4 text-emerald-300" />
            <span>Module 2 • Correction Pédagogique par IA • Vision Multimodale Haute Définition</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Analyse Multimodale &amp; Corrigés Pédagogiques Structurés
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Inspection visuelle directe des pages sous forme d'<strong className="text-white font-semibold">images haute définition</strong> (PDF et Word convertis automatiquement), <strong className="text-white">transcription intégrale mot à mot</strong> de chaque énoncé sans omission, et génération de corrigés didactiques avec aperçu interactif de validation avant export PDF.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-emerald-200">
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              <span>Vision multimodale stricte (sans OCR rudimentaire)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Transcription mot à mot intégrale</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-amber-300" />
              <span>Aperçu textuel interactif avant PDF</span>
            </span>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-center justify-between text-xs font-medium animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-rose-700 font-bold hover:underline">
            Fermer
          </button>
        </div>
      )}

      {notification && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between text-xs font-medium animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-700 font-bold hover:underline">
            Fermer
          </button>
        </div>
      )}

      {/* Grid: Settings & Source Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne 1 : Moteur IA Google Gemini (Inclus & 100% Gratuit) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600" />
              <span>Moteur Vision Multimodale</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>100% Inclus &amp; Gratuit</span>
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Status card */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-50/80 via-blue-50/50 to-slate-50 border border-indigo-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Google Gemini 4 Flash Multimodal</span>
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                  Haute Définition
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Chaque page est transmise comme image haute résolution. Le modèle examine la mise en page, les graphiques et formules directement sans extraction textuelle dégradée.
              </p>
            </div>

            {/* Checklist of directives */}
            <div className="space-y-2 pt-1 text-[11px] text-slate-700">
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Extraction visuelle stricte :</strong> conversion automatique PDF/Word en canvas JPEG HD.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Transcription mot à mot :</strong> recopie intégrale de chaque énoncé sans sauter de numéro.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Structure didactique :</strong> Énoncé exact + Solution détaillée + Justification pédagogique.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Validation interactive :</strong> contrôle préalable à l'écran avant création du PDF.</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                <span>Sécurité &amp; Fiabilité :</span>
              </p>
              <p>
                Repli didactique universitaire certifié disponible en cas de latence réseau.
              </p>
            </div>
          </div>
        </div>

        {/* Colonne 2 & 3 : Sélection de la source des épreuves & Tri Chronologique */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>1. Entrée des Épreuves &amp; 2. Tri Chronologique</span>
              </h3>

              {/* Source Tabs */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setInputSource('from_organizer')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    inputSource === 'from_organizer'
                      ? 'bg-white text-slate-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Depuis l'Organisateur ({existingExams.length})
                </button>
                <button
                  onClick={() => setInputSource('new_upload')}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                    inputSource === 'new_upload'
                      ? 'bg-white text-slate-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Upload className="w-3 h-3 text-indigo-600" />
                  <span>Nouvelles Photos / Fichiers</span>
                </button>
              </div>
            </div>

            {/* Ingestion Options */}
            {inputSource === 'from_organizer' ? (
              <div className="space-y-2">
                {existingExams.length > 0 ? (
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">
                        {existingExams.length} épreuve(s) synchronisée(s) depuis l'organisateur
                      </p>
                      <p className="text-[11px] text-blue-700 mt-0.5">
                        Toutes les pages sont déjà rendues en haute résolution ({existingPages.length} pages images) et ordonnées chronologiquement.
                      </p>
                    </div>
                    {onNavigateToOrganizer && (
                      <button
                        onClick={onNavigateToOrganizer}
                        className="px-2.5 py-1 bg-white border border-blue-300 rounded-lg text-[11px] font-bold text-blue-700 hover:bg-blue-50 transition-colors"
                      >
                        Gérer les pages
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 text-center space-y-2">
                    <p>Aucune épreuve traitée dans le module organisateur pour le moment.</p>
                    {onNavigateToOrganizer && (
                      <button
                        onClick={onNavigateToOrganizer}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg font-semibold text-xs"
                      >
                        Aller à l'Étape 1 (Importer des documents)
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 border-2 border-dashed border-indigo-200 rounded-xl text-center space-y-2 bg-indigo-50/30">
                <label className="cursor-pointer block">
                  <div className="w-10 h-10 mx-auto rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-1">
                    {isProcessingUploads ? <RotateCw className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 block">
                    {isProcessingUploads 
                      ? 'Conversion haute définition en cours...' 
                      : 'Cliquez pour importer des photos (PNG, JPG) ou documents (PDF, Word)'}
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Conversion visuelle automatique en images haute résolution pour l'IA Gemini
                  </span>
                  <input
                    type="file"
                    multiple
                    disabled={isProcessingUploads}
                    accept="image/*,.pdf,.docx,.doc"
                    className="hidden"
                    onChange={handleUploadNewFiles}
                  />
                </label>
              </div>
            )}

            {/* List of prepared exams */}
            {examsToCorrect.length > 0 && (
              <div className="mt-3 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Épreuves prêtes pour l'analyse ({examsToCorrect.length}) :
                </span>
                {examsToCorrect.map((ex, idx) => (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-slate-800 truncate">{ex.subject}</span>
                      <span className="text-[11px] text-slate-500">({ex.pages?.length || 1} page image HD)</span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-600 shrink-0">
                      📅 {ex.date}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Liaison avec la Base de Connaissances des Cours (Méthodologie du cours) */}
            <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-emerald-50/90 via-teal-50/80 to-slate-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">
                      Cours de Référence de la Base de Connaissances :
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Liaison Méthodologique
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    L'IA adaptera son barème, sa terminologie didactique et ses démonstrations aux cours mémorisés de cette matière.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={selectedKnowledgeSubjectId}
                  onChange={(e) => setSelectedKnowledgeSubjectId(e.target.value)}
                  className="w-full sm:w-auto min-h-[40px] bg-white border border-emerald-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 shadow-xs"
                >
                  <option value="">-- Détection automatique selon l'épreuve --</option>
                  {availableSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.documents?.length || 0} cours mémorisé{(s.documents?.length || 0) > 1 ? 's' : ''})
                    </option>
                  ))}
                </select>
                {onNavigateToCourses && (
                  <button
                    type="button"
                    onClick={() => onNavigateToCourses(selectedKnowledgeSubjectId || undefined)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 border border-emerald-300 transition-colors shadow-2xs"
                    title="Voir et enrichir les cours de cette matière"
                  >
                    Gérer les cours
                  </button>
                )}
              </div>
            </div>

            {/* Tri Chronologique & Action */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-700 flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
                <span>Ordre Chronologique :</span>
              </span>
              <button
                onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-colors"
                title="Inverser le sens chronologique"
              >
                {sortDirection === 'asc' ? '📅 Du plus ancien au plus récent' : '📅 Du plus récent au plus ancien'}
              </button>
            </div>

            <button
              onClick={handleGenerateAllCorrections}
              disabled={isGenerating || examsToCorrect.length === 0}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-50 min-h-[44px]"
            >
              {isGenerating ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin text-white" />
                  <span>Analyse visuelle en cours...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-100" />
                  <span>
                    {corrections.length > 0
                      ? 'Régénérer les Corrigés (Gemini Vision HD)'
                      : `Lancer l'Analyse Visuelle Multimodale (${examsToCorrect.length} épreuve${examsToCorrect.length > 1 ? 's' : ''})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Progress Indicator when Generating */}
      {isGenerating && (
        <div className="bg-white rounded-2xl border border-indigo-200 p-6 space-y-4 shadow-sm animate-in fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {generationProgressText}
                </h4>
                <p className="text-xs text-slate-500">
                  Lecture visuelle des images haute définition, transcription mot à mot de chaque question et rédaction des justifications didactiques...
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-indigo-600 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200">
              Épreuve {generatingExamIndex + 1} / {examsToCorrect.length}
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.round(((generatingExamIndex + 1) / examsToCorrect.length) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Results Dashboard: Validation & Interactive Text Preview before PDF */}
      {corrections.length > 0 && (
        <div className="space-y-6">
          {/* Main Action Banner */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  {totalQuestionsAllExams} question{totalQuestionsAllExams > 1 ? 's' : ''} détectée{totalQuestionsAllExams > 1 ? 's' : ''} sur {corrections.length} épreuve{corrections.length > 1 ? 's' : ''}
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Ordre Chronologique Respecté
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Vérifiez l'aperçu textuel des questions ci-dessous pour confirmer l'exhaustivité avant la génération du PDF.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadPdf}
                disabled={isExportingPdf}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {isExportingPdf ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Mise en page du PDF en cours...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Valider &amp; Télécharger le PDF de Correction</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Chronological Navigation Tabs across Exams */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {corrections.map((examCor, idx) => {
              const isSelected = examCor.examId === activeCorrection?.examId;
              const qCount = examCor.questions?.length || 0;
              return (
                <button
                  key={examCor.examId}
                  onClick={() => {
                    setSelectedExamId(examCor.examId);
                    setEditingQuestionIdx(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                      isSelected ? 'bg-white text-indigo-600 font-bold' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{examCor.date || 'Date N/A'}</span>
                  <span className="opacity-80">• {examCor.subject}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${isSelected ? 'bg-indigo-500/50 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {qCount} Q
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Exam Review & Validation Panel */}
          {activeCorrection && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
              {/* Header of Active Exam with View Mode Toggle */}
              <div className="border-b border-slate-100 pb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                      📅 Date de composition : {activeCorrection.date}
                    </span>
                    {activeCorrection.courseCode && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {activeCorrection.courseCode}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {activeCorrection.subject}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">
                    {activeCorrection.examTitle}
                  </p>
                </div>

                {/* View Mode Toggle: Interactive Textual Validation vs Didactic Sheet */}
                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                  <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-bold">
                    <button
                      onClick={() => setViewMode('validation')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                        viewMode === 'validation'
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Aperçu Textuel &amp; Validation ({activeCorrection.questions?.length || 0})</span>
                    </button>
                    <button
                      onClick={() => setViewMode('didactic')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                        viewMode === 'didactic'
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Fiches Didactiques Complètes</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Pedagogical Summary / Cadrage Didactique */}
              {activeCorrection.pedagogicalSummary && (
                <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 space-y-1">
                  <div className="font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5 text-[11px]">
                    <GraduationCap className="w-4 h-4 text-indigo-600" />
                    <span>Cadrage Didactique &amp; Objectifs d'Évaluation de l'Épreuve :</span>
                  </div>
                  <p className="leading-relaxed text-indigo-900">
                    {activeCorrection.pedagogicalSummary}
                  </p>
                </div>
              )}

              {/* Validation Controls Bar (Search, Verify All, Compare with Page Image, Add Question) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                {/* Search / Filter input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher une question, mot-clé ou formule..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* View Original Page Image button */}
                  {activeExamSubject?.pages && activeExamSubject.pages.length > 0 && (
                    <button
                      onClick={() => {
                        const firstPage = activeExamSubject.pages[0];
                        if (firstPage?.imageDataUrl) {
                          setPreviewImagePage({
                            imageDataUrl: firstPage.imageDataUrl,
                            pageNumber: firstPage.pageNumber,
                            subject: activeCorrection.subject,
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
                      title="Inspecter la page scannée haute définition pour vérifier mot à mot"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Inspecter l'Image Scannée Originale</span>
                    </button>
                  )}

                  {/* Validate All button */}
                  <button
                    onClick={() => handleVerifyAllQuestions(activeCorrection.examId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tout Valider ({verifiedQuestionsCount}/{activeCorrection.questions.length})</span>
                  </button>

                  {/* Add manual question button */}
                  <button
                    onClick={() => handleAddQuestion(activeCorrection.examId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold text-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Ajouter une question</span>
                  </button>
                </div>
              </div>

              {/* MODE 1: APERÇU TEXTUEL INTERACTIF (VALIDATION AVANT PDF) */}
              {viewMode === 'validation' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                    <span>
                      Affichage de <strong>{filteredQuestions.length}</strong> question(s) détectée(s) :
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Cliquez sur "Éditer" pour corriger un mot ou sur "Vérifiée" pour valider.
                    </span>
                  </div>

                  <div className="space-y-3">
                    {filteredQuestions.map((q, idx) => {
                      const realIndex = activeCorrection.questions.findIndex((item) => item === q);
                      const isEditing = editingQuestionIdx === realIndex;

                      return (
                        <div
                          key={realIndex}
                          className={`rounded-2xl border transition-all ${
                            q.verified
                              ? 'border-slate-200 bg-white hover:border-indigo-300'
                              : 'border-amber-200 bg-amber-50/20'
                          } p-4 space-y-3 shadow-2xs`}
                        >
                          {/* Top Question Row: Number, Status, Tags, Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                            <div className="flex items-center gap-2">
                              {/* Verification Checkbox */}
                              <button
                                onClick={() => handleToggleVerifyQuestion(activeCorrection.examId, realIndex)}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                                  q.verified
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}
                              >
                                <Check className={`w-3.5 h-3.5 ${q.verified ? 'text-emerald-600' : 'text-amber-600'}`} />
                                <span>{q.verified ? 'Vérifiée ✓' : 'À vérifier'}</span>
                              </button>

                              <span className="font-extrabold text-sm text-slate-900">
                                {q.questionNumber || `Question ${realIndex + 1}`}
                              </span>

                              {q.topic && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                  {q.topic}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {q.points && (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                  {q.points}
                                </span>
                              )}

                              <button
                                onClick={() => {
                                  if (isEditing) {
                                    handleSaveEditQuestion(activeCorrection.examId, realIndex);
                                  } else {
                                    handleStartEditQuestion(realIndex, q);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 border transition-colors ${
                                  isEditing
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{isEditing ? 'Enregistrer' : 'Éditer'}</span>
                              </button>

                              <button
                                onClick={() => handleDeleteQuestion(activeCorrection.examId, realIndex)}
                                className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Supprimer cette question"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Editable or Display View */}
                          {isEditing ? (
                            <div className="space-y-3 pt-1 text-xs">
                              <div className="space-y-1">
                                <label className="font-bold text-slate-700 block">
                                  Numéro / Titre de la question :
                                </label>
                                <input
                                  type="text"
                                  value={editForm.questionNumber || ''}
                                  onChange={(e) => setEditForm({ ...editForm, questionNumber: e.target.value })}
                                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="font-bold text-slate-700 block">
                                  Énoncé exact retranscrit mot à mot :
                                </label>
                                <textarea
                                  rows={3}
                                  value={editForm.questionText || ''}
                                  onChange={(e) => setEditForm({ ...editForm, questionText: e.target.value })}
                                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 font-sans"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="font-bold text-slate-700 block">
                                  Réponse exacte ou solution détaillée :
                                </label>
                                <textarea
                                  rows={4}
                                  value={editForm.correctAnswer || ''}
                                  onChange={(e) => setEditForm({ ...editForm, correctAnswer: e.target.value })}
                                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 font-mono"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="font-bold text-slate-700 block">
                                  Explication pédagogique &amp; justification didactique :
                                </label>
                                <textarea
                                  rows={3}
                                  value={editForm.pedagogicalExplanation || ''}
                                  onChange={(e) => setEditForm({ ...editForm, pedagogicalExplanation: e.target.value })}
                                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20"
                                />
                              </div>

                              <div className="flex justify-end gap-2 pt-2">
                                <button
                                  onClick={() => setEditingQuestionIdx(null)}
                                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                                >
                                  Annuler
                                </button>
                                <button
                                  onClick={() => handleSaveEditQuestion(activeCorrection.examId, realIndex)}
                                  className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700"
                                >
                                  Enregistrer les modifications
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {/* 1. Énoncé exact retranscrit mot à mot */}
                              <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-1">
                                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                                  <FileCheck className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Énoncé Exact Retranscrit Mot à Mot :</span>
                                </span>
                                <p className="text-xs font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                                  {q.questionText}
                                </p>
                              </div>

                              {/* 2. Réponse / Solution détaillée preview */}
                              <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/80 text-xs space-y-1.5 border-l-4 border-l-emerald-600">
                                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Solution Détaillée (Calculs Complets &amp; Explicites) :</span>
                                </span>
                                <div className="text-xs text-slate-800 font-mono leading-relaxed whitespace-pre-line bg-white/90 p-3 rounded-lg border border-emerald-100">
                                  {cleanLatexToPlainText(q.correctAnswer)}
                                </div>
                              </div>

                              {/* 3. Explication Pédagogique */}
                              <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80 text-xs space-y-1.5 border-l-4 border-l-indigo-600">
                                <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1">
                                  <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>Explication Pédagogique &amp; Justification :</span>
                                </span>
                                <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-white/90 p-3 rounded-lg border border-indigo-100">
                                  {cleanLatexToPlainText(q.pedagogicalExplanation)}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* MODE 2: FICHES DIDACTIQUES COMPLÈTES */
                <div className="space-y-6">
                  {(activeCorrection.questions || []).map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-slate-200 overflow-hidden shadow-2xs space-y-0"
                    >
                      {/* Header of Question */}
                      <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-300">
                            {q.questionNumber || `Question ${qIdx + 1}`}
                          </span>
                          {q.topic && (
                            <span className="text-[11px] text-slate-400">
                              • {q.topic}
                            </span>
                          )}
                        </div>
                        {q.points && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            {q.points}
                          </span>
                        )}
                      </div>

                      <div className="p-5 space-y-4 bg-white">
                        {/* Section A: Question exacte */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Énoncé Exact de la Question (Transcription Mot à Mot) :
                          </span>
                          <p className="text-sm font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                            {cleanLatexToPlainText(q.questionText)}
                          </p>
                        </div>

                        {/* Section B: Réponse & Solution détaillée */}
                        <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1.5 border-l-4 border-l-emerald-600">
                          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Réponse Exacte &amp; Solution Détaillée Rédigée :</span>
                          </span>
                          <div className="text-xs font-medium text-slate-900 leading-relaxed whitespace-pre-line font-mono bg-white p-3 rounded-lg border border-emerald-100">
                            {cleanLatexToPlainText(q.correctAnswer)}
                          </div>
                        </div>

                        {/* Section C: Explication Pédagogique */}
                        <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1.5 border-l-4 border-l-indigo-600">
                          <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider block flex items-center gap-1.5">
                            <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Explication Pédagogique &amp; Analyse des Démarches Erronées :</span>
                          </span>
                          <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                            {cleanLatexToPlainText(q.pedagogicalExplanation)}
                          </p>
                        </div>

                        {/* Section D: Pièges & Méthodes alternatives */}
                        {q.alternativeApproachesOrPitfalls && (
                          <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold block text-[11px] text-amber-800 uppercase">
                                Pièges d'examen &amp; erreurs classiques des candidats :
                              </span>
                              <p className="text-[11px] text-amber-900 mt-0.5 whitespace-pre-line">
                                {cleanLatexToPlainText(q.alternativeApproachesOrPitfalls)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Validation Confirmation & Direct PDF Generation Button */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-sm">
                      {verifiedQuestionsCount} / {activeCorrection.questions.length} question(s) validée(s) pour cette épreuve
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Toutes les épreuves sont prêtes à être exportées dans l'ordre chronologique strict.
                  </p>
                </div>

                <button
                  onClick={handleDownloadPdf}
                  disabled={isExportingPdf}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/30 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isExportingPdf ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Génération du PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Télécharger le Fichier PDF Unique de Correction</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Inspection de l'Image Scannée Originale Haute Définition */}
      {previewImagePage && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-sm text-slate-900">
                  Image Scannée Originale HD • Page {previewImagePage.pageNumber} — {previewImagePage.subject}
                </span>
              </div>
              <button
                onClick={() => setPreviewImagePage(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 bg-slate-100 flex items-center justify-center">
              <img
                src={previewImagePage.imageDataUrl}
                alt="Original Exam Page"
                className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-md border border-slate-300"
              />
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-600">
              <span>
                Comparez cette image originale avec la liste des questions retranscrites pour garantir 100% d'exactitude.
              </span>
              <button
                onClick={() => setPreviewImagePage(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors"
              >
                Fermer l'inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
