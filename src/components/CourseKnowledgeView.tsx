import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  FileText, 
  Upload, 
  MessageSquare, 
  GraduationCap, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Database, 
  Tag, 
  FileCode, 
  Clock, 
  ChevronRight, 
  HardDrive, 
  Layers,
  Sparkles,
  ExternalLink,
  Info,
  Loader2
} from 'lucide-react';
import { SubjectKnowledge, CourseDocument, AppModuleKey } from '../types';
import { 
  fetchSubjects, 
  createSubject, 
  deleteSubject, 
  uploadCourseDocument, 
  deleteCourseDocument 
} from '../services/knowledgeService';
import { processPdfFile, processWordFile } from '../services/documentProcessor';

interface CourseKnowledgeViewProps {
  onNavigateToTutor: (subjectId?: string) => void;
  onNavigateToPedagogy: (subjectId?: string) => void;
}

export const CourseKnowledgeView: React.FC<CourseKnowledgeViewProps> = ({
  onNavigateToTutor,
  onNavigateToPedagogy,
}) => {
  const [subjects, setSubjects] = useState<SubjectKnowledge[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // New Subject Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjCode, setNewSubjCode] = useState('');
  const [newSubjDesc, setNewSubjDesc] = useState('');
  const [newSubjColor, setNewSubjColor] = useState('indigo');

  // Expanded document text preview state
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);

  // Mobile responsive tab switcher ('subjects' vs 'documents')
  const [mobileTab, setMobileTab] = useState<'subjects' | 'documents'>('subjects');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load subjects from disk on mount
  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      setIsLoading(true);
      const data = await fetchSubjects();
      setSubjects(data);
      if (data.length > 0 && !selectedSubjectId) {
        setSelectedSubjectId(data[0].id);
      }
    } catch (err: any) {
      console.error('Erreur chargement matières :', err);
      setErrorMessage(err.message || 'Impossible de charger la base de connaissances');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0] || null;

  // Filtered subjects list
  const filteredSubjects = subjects.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.code && s.code.toLowerCase().includes(q)) ||
      (s.description && s.description.toLowerCase().includes(q))
    );
  });

  // Handle Create Subject
  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjName.trim()) return;

    try {
      setErrorMessage(null);
      const created = await createSubject({
        name: newSubjName.trim(),
        code: newSubjCode.trim() || undefined,
        description: newSubjDesc.trim() || undefined,
        color: newSubjColor,
      });

      setSubjects((prev) => [...prev, created]);
      setSelectedSubjectId(created.id);
      setMobileTab('documents');
      setIsCreateModalOpen(false);
      setNewSubjName('');
      setNewSubjCode('');
      setNewSubjDesc('');
      setSuccessMessage(`La matière "${created.name}" a été créée et sauvegardée durablement sur le disque.`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la création de la matière');
    }
  };

  // Handle Delete Subject
  const handleDeleteSubject = async (subjectId: string, subjectName: string) => {
    if (!window.confirm(`Confirmez-vous la suppression de la matière "${subjectName}" et de l'ensemble de ses documents de cours ?`)) {
      return;
    }

    try {
      setErrorMessage(null);
      const updated = await deleteSubject(subjectId);
      setSubjects(updated);
      if (selectedSubjectId === subjectId) {
        setSelectedSubjectId(updated.length > 0 ? updated[0].id : '');
      }
      setSuccessMessage(`La matière "${subjectName}" a été supprimée.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la suppression de la matière');
    }
  };

  // Handle Document Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedSubject) return;

    try {
      setIsUploading(true);
      setErrorMessage(null);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(`Indexation du cours (${i + 1}/${files.length}) : "${file.name}"...`);

        let extractedText = '';
        let previewImageDataUrl: string | undefined = undefined;
        let pageCount = 1;

        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const isDocx = file.name.toLowerCase().endsWith('.docx') || file.name.toLowerCase().endsWith('.doc');
        const isImage = file.type.startsWith('image/');

        if (isPdf) {
          try {
            const pages = await processPdfFile(file, 0);
            pageCount = pages.length;
            extractedText = pages.map((p) => p.text).filter(Boolean).join('\n\n');
            if (pages.length > 0) previewImageDataUrl = pages[0].imageDataUrl;
          } catch (e) {
            console.warn('Extraction PDF locale partielle :', e);
          }
        } else if (isDocx) {
          try {
            const pages = await processWordFile(file, 0);
            pageCount = pages.length;
            extractedText = pages.map((p) => p.text).filter(Boolean).join('\n\n');
            if (pages.length > 0) previewImageDataUrl = pages[0].imageDataUrl;
          } catch (e) {
            console.warn('Extraction Word locale partielle :', e);
          }
        } else if (isImage) {
          try {
            const dataUrl = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.readAsDataURL(file);
            });
            previewImageDataUrl = dataUrl;
            pageCount = 1;
          } catch (e) {
            console.warn('Lecture image :', e);
          }
        }

        const res = await uploadCourseDocument(selectedSubject.id, {
          name: file.name.replace(/\.[^/.]+$/, ''),
          originalName: file.name,
          fileType: isPdf ? 'pdf' : isDocx ? 'docx' : 'image',
          size: file.size,
          pageCount,
          extractedText: extractedText || undefined,
          previewImageDataUrl,
        });

        // Update local state with new subject data
        setSubjects((prev) =>
          prev.map((s) => (s.id === selectedSubject.id ? res.subject : s))
        );
      }

      setSuccessMessage(`${files.length} document(s) de cours ajouté(s) et sauvegardé(s) sur le disque.`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      console.error('Erreur upload cours :', err);
      setErrorMessage(err.message || 'Erreur lors de l\'enregistrement du document');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle Delete Document
  const handleDeleteDocument = async (docId: string, docName: string) => {
    if (!selectedSubject) return;
    if (!window.confirm(`Supprimer définitivement le cours "${docName}" ?`)) return;

    try {
      setErrorMessage(null);
      const updatedSubject = await deleteCourseDocument(selectedSubject.id, docId);
      setSubjects((prev) =>
        prev.map((s) => (s.id === selectedSubject.id ? updatedSubject : s))
      );
      setSuccessMessage(`Le cours "${docName}" a été retiré de la matière.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la suppression du cours');
    }
  };

  const getColorClasses = (color?: string) => {
    switch (color) {
      case 'emerald':
        return { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
      case 'blue':
        return { badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' };
      case 'violet':
        return { badge: 'bg-violet-50 text-violet-700 border-violet-200', dot: 'bg-violet-500' };
      case 'amber':
        return { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
      case 'rose':
        return { badge: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' };
      case 'indigo':
      default:
        return { badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500' };
    }
  };

  const totalDocumentsCount = subjects.reduce((acc, s) => acc + (s.documents?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Module Title & Persistence Banner (Bleu Pastel & Océan) */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/85 to-blue-950/90 rounded-2xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden border border-sky-900/30">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-400/15 via-blue-500/5 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                Module 3 • Base de Connaissances &amp; Référentiels
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sauvegarde Locale Active (Disque ./data)</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-sky-500/30 shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <span>Gestion des Cours &amp; Référentiels par Matière</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Téléversez vos supports de cours (PDF, Word, fiches de méthodologie). Ces ressources sont
              sauvegardées de manière permanente sur disque, mémorisées pour le <strong>Tuteur Didactique</strong> et
              exploitées pour aligner les <strong>Corrections d'Examens</strong> sur votre méthode officielle.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-sky-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>Nouvelle Matière</span>
            </button>
          </div>
        </div>

        {/* Global Statistics strip */}
        <div className="mt-5 pt-4 border-t border-sky-900/40 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-300">
            <div className="w-7 h-7 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-300 font-bold">
              {subjects.length}
            </div>
            <div>
              <p className="font-semibold text-white">Matières Enregistrées</p>
              <p className="text-[11px] text-slate-400">Stockage persistant</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-300 font-bold">
              {totalDocumentsCount}
            </div>
            <div>
              <p className="font-semibold text-white">Documents de Cours</p>
              <p className="text-[11px] text-slate-400">PDF, Word, fiches</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-300">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-white">Disque Local</p>
              <p className="text-[11px] text-slate-400">Dossier <code className="text-sky-300">./data</code></p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-300">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-white">Liaisons Intelligentes</p>
              <p className="text-[11px] text-slate-400">Tuteur Q&amp;A + Corrigés</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-xs font-semibold text-rose-600 hover:underline">
            Fermer
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Mobile Segmented Toggle Control (Smartphones only) */}
      <div className="flex lg:hidden bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold gap-1">
        <button
          onClick={() => setMobileTab('subjects')}
          className={`flex-1 min-h-[42px] flex items-center justify-center gap-2 rounded-lg transition-all ${
            mobileTab === 'subjects'
              ? 'bg-white text-sky-900 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4 text-sky-600" />
          <span>1. Matières ({subjects.length})</span>
        </button>

        <button
          onClick={() => setMobileTab('documents')}
          className={`flex-1 min-h-[42px] flex items-center justify-center gap-2 rounded-lg transition-all ${
            mobileTab === 'documents'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span className="truncate">
            2. Documents {selectedSubject ? `(${selectedSubject.name})` : ''}
          </span>
        </button>
      </div>

      {/* Main Two-Column Layout (Responsive Stacking on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Subjects Directory (4 cols) */}
        <div className={`${mobileTab === 'subjects' ? 'flex' : 'hidden'} lg:flex lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex-col`}>
          <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-600" />
                <span>Matières ({subjects.length})</span>
              </h2>
              <p className="text-[11px] text-slate-500">Sélectionnez une matière pour voir et ajouter des cours</p>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="min-h-[36px] text-xs font-bold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="p-3 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrer les matières ou codes UE..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* List of Subjects */}
          <div className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                <span>Chargement de la base de connaissances...</span>
              </div>
            ) : filteredSubjects.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-medium text-slate-700">Aucune matière trouvée</p>
                <p className="text-slate-400 text-[11px]">Créez votre première matière pour y déposer des cours.</p>
              </div>
            ) : (
              filteredSubjects.map((s) => {
                const isSelected = selectedSubject?.id === s.id;
                const colors = getColorClasses(s.color);
                const docsCount = s.documents?.length || 0;

                return (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSelectedSubjectId(s.id);
                      setMobileTab('documents');
                    }}
                    className={`p-3.5 cursor-pointer transition-all flex items-start justify-between gap-3 min-h-[56px] ${
                      isSelected
                        ? 'bg-sky-50/90 border-l-4 border-l-sky-600'
                        : 'hover:bg-slate-50 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${colors.dot}`} />
                        <h3 className={`text-xs sm:text-sm font-bold truncate ${isSelected ? 'text-sky-950 font-extrabold' : 'text-slate-900'}`}>
                          {s.name}
                        </h3>
                      </div>

                      {s.code && (
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${colors.badge}`}>
                            {s.code}
                          </span>
                          <span className="text-[11px] text-slate-400">•</span>
                          <span className="text-[11px] text-slate-500 font-medium">
                            {docsCount} document{docsCount > 1 ? 's' : ''}
                          </span>
                        </div>
                      )}

                      {s.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 leading-normal">
                          {s.description}
                        </p>
                      )}
                    </div>

                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform mt-1 ${isSelected ? 'text-sky-600 translate-x-0.5' : 'text-slate-300'}`} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Selected Subject Dashboard & Documents (8 cols) */}
        <div className={`${mobileTab === 'documents' ? 'block' : 'hidden'} lg:block lg:col-span-8 space-y-6`}>
          {/* Mobile Back Button to Matières */}
          <div className="lg:hidden flex items-center justify-between pb-1">
            <button
              onClick={() => setMobileTab('subjects')}
              className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 min-h-[38px]"
            >
              <span>← Voir toutes les matières ({subjects.length})</span>
            </button>
          </div>

          {selectedSubject ? (
            <>
              {/* Subject Information Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-3 h-3 rounded-full ${getColorClasses(selectedSubject.color).dot}`} />
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                        {selectedSubject.name}
                      </h2>
                      {selectedSubject.code && (
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${getColorClasses(selectedSubject.color).badge}`}>
                          {selectedSubject.code}
                        </span>
                      )}
                    </div>
                    {selectedSubject.description && (
                      <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                        {selectedSubject.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 shrink-0">
                    <button
                      onClick={() => onNavigateToTutor(selectedSubject.id)}
                      className="min-h-[42px] px-3.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 text-rose-800 hover:from-rose-100 hover:to-pink-100 border border-rose-200 flex items-center gap-1.5 transition-all shadow-2xs"
                      title="Ouvrir l'espace de discussion didactique avec le tuteur pour cette matière"
                    >
                      <MessageSquare className="w-4 h-4 text-rose-600" />
                      <span>Tuteur Q&amp;A</span>
                    </button>

                    <button
                      onClick={() => onNavigateToPedagogy(selectedSubject.id)}
                      className="min-h-[42px] px-3.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 hover:from-emerald-100 hover:to-teal-100 border border-emerald-200 flex items-center gap-1.5 transition-all shadow-2xs"
                      title="Corriger des épreuves en s'appuyant sur ce cours"
                    >
                      <GraduationCap className="w-4 h-4 text-emerald-600" />
                      <span>Corriger Épreuve</span>
                    </button>

                    <button
                      onClick={() => handleDeleteSubject(selectedSubject.id, selectedSubject.name)}
                      className="min-h-[42px] min-w-[42px] p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 flex items-center justify-center transition-colors"
                      title="Supprimer cette matière"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* File Upload Drop Area */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all ${
                      isUploading
                        ? 'bg-sky-50/70 border-sky-400 cursor-wait'
                        : 'border-slate-300 hover:border-sky-500 hover:bg-sky-50/30'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.docx,.doc,image/png,image/jpeg,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={isUploading}
                    />

                    {isUploading ? (
                      <div className="flex flex-col items-center justify-center gap-2 text-sky-800">
                        <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
                        <p className="text-xs font-bold">{uploadProgress || 'Traitement du document...'}</p>
                        <p className="text-[11px] text-sky-600">Indexation textuelle et sauvegarde durable sur disque ./data...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2.5 text-slate-600">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shadow-xs border border-sky-100">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-slate-800">
                            Cliquez pour téléverser ou glissez un support de cours (PDF, Word, Images)
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Indexation immédiate et persistance automatique sur le disque local dans <code className="text-sky-700 font-mono">./data/knowledge-base.json</code>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Course Documents List */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Cours et Ressources Enregistrés ({selectedSubject.documents?.length || 0})
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Ces documents alimentent le Tuteur Intelligent
                  </span>
                </div>

                {(!selectedSubject.documents || selectedSubject.documents.length === 0) ? (
                  <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl space-y-2">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">Aucun document de cours dans cette matière</p>
                    <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                      Déposez un polycopié ou fichier PDF ci-dessus pour que l'IA puisse s'appuyer dessus lors des discussions et des corrections.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedSubject.documents.map((doc: CourseDocument) => {
                      const isExpanded = expandedDocId === doc.id;
                      const sizeKb = Math.round(doc.size / 1024);

                      return (
                        <div
                          key={doc.id}
                          className="border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-all bg-white hover:shadow-xs space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                                {doc.fileType === 'pdf' ? (
                                  <span className="text-[10px] font-black text-rose-600">PDF</span>
                                ) : doc.fileType === 'docx' ? (
                                  <span className="text-[10px] font-black text-blue-600">DOC</span>
                                ) : (
                                  <FileCode className="w-4 h-4 text-emerald-600" />
                                )}
                              </div>

                              <div className="min-w-0 space-y-1">
                                <h4 className="text-xs font-bold text-slate-900 truncate">
                                  {doc.name}
                                </h4>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                  <span>{doc.originalName}</span>
                                  <span>•</span>
                                  <span>{sizeKb} Ko</span>
                                  {doc.pageCount && (
                                    <>
                                      <span>•</span>
                                      <span>{doc.pageCount} page{doc.pageCount > 1 ? 's' : ''}</span>
                                    </>
                                  )}
                                  <span>•</span>
                                  <span>{new Date(doc.uploadedAt).toLocaleDateString('fr-FR')}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => onNavigateToTutor(selectedSubject.id)}
                                className="px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex items-center gap-1"
                                title="Interroger le tuteur sur ce document"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span className="hidden sm:inline">Q&amp;A Tuteur</span>
                              </button>

                              <button
                                onClick={() => handleDeleteDocument(doc.id, doc.name)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Supprimer ce cours"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Key Concepts Pills */}
                          {doc.keyConcepts && doc.keyConcepts.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                Notions :
                              </span>
                              {doc.keyConcepts.map((concept, idx) => (
                                <span
                                  key={idx}
                                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                                >
                                  {concept}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Course Summary */}
                          {doc.summary && (
                            <div className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                              <strong className="text-slate-800">Synthèse didactique : </strong>
                              {doc.summary}
                            </div>
                          )}

                          {/* Extracted Text Collapsible Preview */}
                          {doc.extractedText && (
                            <div className="pt-1">
                              <button
                                onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                              >
                                <span>{isExpanded ? 'Masquer l\'extrait du cours' : 'Afficher l\'extrait du cours indexé'}</span>
                              </button>

                              {isExpanded && (
                                <div className="mt-2 p-3 rounded-lg bg-slate-900 text-slate-200 text-xs font-mono max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-slate-800">
                                  {doc.extractedText}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
              <div>
                <h3 className="text-base font-bold text-slate-800">Aucune matière sélectionnée</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Sélectionnez une matière à gauche ou cliquez sur "Nouvelle Matière" pour commencer.
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 shadow-xs"
              >
                Créer une Matière
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create New Subject */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Ajouter une Nouvelle Matière</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nom de la matière *
                </label>
                <input
                  type="text"
                  required
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  placeholder="ex: Mathématiques & Analyse, Droit des Sociétés..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Code de l'UE (Optionnel)
                </label>
                <input
                  type="text"
                  value={newSubjCode}
                  onChange={(e) => setNewSubjCode(e.target.value)}
                  placeholder="ex: MATH-101, DRT-202, PHYS-301..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description / Thèmes du programme
                </label>
                <textarea
                  rows={3}
                  value={newSubjDesc}
                  onChange={(e) => setNewSubjDesc(e.target.value)}
                  placeholder="Précisez les thèmes majeurs, attendus didactiques ou le niveau universitaire..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Couleur d'identification
                </label>
                <div className="flex items-center gap-3">
                  {[
                    { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-600' },
                    { id: 'blue', label: 'Bleu', bg: 'bg-blue-600' },
                    { id: 'emerald', label: 'Émeraude', bg: 'bg-emerald-600' },
                    { id: 'violet', label: 'Violet', bg: 'bg-violet-600' },
                    { id: 'amber', label: 'Ambre', bg: 'bg-amber-600' },
                    { id: 'rose', label: 'Rose', bg: 'bg-rose-600' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewSubjColor(c.id)}
                      className={`w-7 h-7 rounded-full ${c.bg} transition-all flex items-center justify-center text-white text-xs ${
                        newSubjColor === c.id ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {newSubjColor === c.id && '✓'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-xs transition-colors"
                >
                  Créer et Enregistrer sur Disque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
