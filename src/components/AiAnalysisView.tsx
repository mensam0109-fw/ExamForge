import React from 'react';
import { 
  Sparkles, 
  Brain, 
  Calendar, 
  BookOpen, 
  CheckCircle2, 
  Layers, 
  Scissors, 
  ArrowRight, 
  RotateCw, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { ExamMetadata, MasterPage } from '../types';

interface AiAnalysisViewProps {
  isAnalyzing: boolean;
  pages: MasterPage[];
  exams: ExamMetadata[];
  onTriggerAnalysis: () => void;
  onProceedToVerify: () => void;
  analysisWarning?: string | null;
  analysisSource?: string | null;
  batchProgress?: {
    currentBatch: number;
    totalBatches: number;
    processedPages: number;
    totalPages: number;
    percentage: number;
    currentStatusText: string;
    retrying?: boolean;
    retryAttempt?: number;
    detectedCount: number;
  } | null;
}

export const AiAnalysisView: React.FC<AiAnalysisViewProps> = ({
  isAnalyzing,
  pages,
  exams,
  onTriggerAnalysis,
  onProceedToVerify,
  analysisWarning,
  analysisSource,
  batchProgress,
}) => {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* En-tête Principal */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Étape 2 : Analyse Multimodale par Lots (Gemini IA)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Détection des Limites d'Épreuves &amp; Extraction par Lots
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Gemini lit visuellement les pages du Fichier Maître en arrière-plan par petits lots optimisés (évite les timeouts et gère automatiquement les retries). Il isole les épreuves multi-pages et les interrogations partagées sur une même page.
          </p>
        </div>

        <div className="shrink-0 flex flex-col sm:flex-row gap-2">
          <button
            onClick={onTriggerAnalysis}
            disabled={isAnalyzing || pages.length === 0}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin text-white" />
                <span>Traitement en cours...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-blue-200" />
                <span>{exams.length > 0 ? 'Relancer l\'Analyse IA par Lots' : 'Lancer l\'Analyse IA par Lots'}</span>
              </>
            )}
          </button>

          {exams.length > 0 && !isAnalyzing && (
            <button
              onClick={onProceedToVerify}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all"
            >
              <span>Vérifier &amp; Éditer les Métadonnées</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {analysisWarning && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Remarque d'exécution</p>
            <p className="text-amber-700 mt-0.5">{analysisWarning}</p>
          </div>
        </div>
      )}

      {/* Barre de progression claire pour le traitement par lots en arrière-plan */}
      {isAnalyzing && (
        <div className="bg-white rounded-2xl border border-indigo-200 p-6 sm:p-8 space-y-6 shadow-md animate-in fade-in">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <Brain className="w-6 h-6 animate-pulse text-indigo-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {batchProgress?.currentStatusText || `Analyse des ${pages.length} pages du Fichier Maître...`}
                </h3>
                <p className="text-xs text-slate-500">
                  {batchProgress ? (
                    <>Lot {batchProgress.currentBatch} sur {batchProgress.totalBatches} • {batchProgress.processedPages} sur {batchProgress.totalPages} pages traitées</>
                  ) : (
                    <>Initialisation de la session de traitement par lots...</>
                  )}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-indigo-600">
                {batchProgress ? `${batchProgress.percentage}%` : '5%'}
              </span>
              <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Progression globale
              </span>
            </div>
          </div>

          {/* Jauge visuelle */}
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200">
            <div
              className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 h-full rounded-full transition-all duration-500 ease-out shadow-xs"
              style={{ width: `${Math.max(5, batchProgress?.percentage || 5)}%` }}
            />
          </div>

          {/* Indicateur de retry si une tentative a échoué */}
          {batchProgress?.retrying && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2.5 animate-pulse">
              <RotateCw className="w-4 h-4 animate-spin text-amber-600 shrink-0" />
              <div>
                <span className="font-bold">Nouvelle tentative en cours (Tentative {batchProgress.retryAttempt}/2)...</span>
                <span className="block text-amber-700 text-[11px]">
                  Un délai de temporisation exponentiel est appliqué pour garantir la robustesse sans faire planter l'application.
                </span>
              </div>
            </div>
          )}

          {/* Statut des lots */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2 text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <Layers className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Lot actuel : <strong>{batchProgress ? `${batchProgress.currentBatch} / ${batchProgress.totalBatches}` : 'En attente'}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <Scissors className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Scissions détectées : <strong>Automatique</strong></span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Épreuves extraites : <strong>{batchProgress?.detectedCount || exams.length}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* Cartes des résultats détectés */}
      {!isAnalyzing && exams.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">
                L'IA a identifié {exams.length} épreuves d'examen distinctes
              </h3>
            </div>
            {analysisSource && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Moteur : {analysisSource === 'gemini_multimodal' ? 'Gemini 4 Flash Vision' : 'Algorithme Heuristique'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.map((exam, idx) => {
              const spansMultiplePages = exam.startPage !== exam.endPage;
              const hasSharedPageSplit = exam.pageSegments.some((s) => s.split !== 'full');

              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    {/* Badge supérieur */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                          Épreuve n°{idx + 1} • {exam.courseCode || 'Discipline Académique'}
                        </span>
                        <h4 className="text-base font-bold text-slate-900 leading-snug">
                          {exam.subject}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600">
                          {exam.examTitle}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {Math.round(exam.confidence * 100)}% de confiance
                        </span>
                        {spansMultiplePages && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            <span>Multi-Pages</span>
                          </span>
                        )}
                        {hasSharedPageSplit && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                            <Scissors className="w-3 h-3" />
                            <span>Page Scindée</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Grille de métadonnées */}
                    <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 block">Date</span>
                          <span className="font-semibold text-slate-800">{exam.date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 block">Pages Couvertes</span>
                          <span className="font-semibold text-slate-800">
                            {exam.startPage === exam.endPage
                              ? `Page ${exam.startPage}`
                              : `Pages ${exam.startPage} à ${exam.endPage}`}
                          </span>
                        </div>
                      </div>

                      {exam.instructor && (
                        <div className="flex items-center gap-2 col-span-2 pt-1 border-t border-slate-200/50">
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            <strong className="text-slate-700">Enseignant :</strong> {exam.instructor}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Résumé de l'épreuve */}
                    {exam.summary && (
                      <p className="text-xs text-slate-500 italic line-clamp-2">
                        « {exam.summary} »
                      </p>
                    )}
                  </div>

                  {/* Badges des segments de page */}
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 flex-wrap text-[11px]">
                    <span className="text-slate-400 font-medium">Découpage :</span>
                    {exam.pageSegments.map((seg, sIdx) => (
                      <span
                        key={sIdx}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          seg.split === 'full'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-rose-100 text-rose-800 font-bold border border-rose-200'
                        }`}
                      >
                        P{seg.pageNumber} ({seg.split === 'top_half' ? 'Haut' : seg.split === 'bottom_half' ? 'Bas' : 'Complète'})
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Appel à l'action étape suivante */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-0.5 text-left">
              <h4 className="text-sm font-bold text-blue-950">
                Prêt à vérifier et valider les métadonnées extraites ?
              </h4>
              <p className="text-xs text-blue-800">
                Vous pourrez renommer les épreuves, corriger les dates, ajuster les pages ou ajouter de nouvelles épreuves à l'Étape 3.
              </p>
            </div>
            <button
              onClick={onProceedToVerify}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all shrink-0"
            >
              <span>Vérifier &amp; Éditer les Métadonnées</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
