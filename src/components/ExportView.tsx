import React, { useState } from 'react';
import { 
  Download, 
  Archive, 
  FileText, 
  CheckCircle2, 
  Layers, 
  FileCheck, 
  Loader2,
  GraduationCap,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { ExamMetadata, MasterPage } from '../types';
import { 
  downloadExamsZip, 
  generateReassembledMasterPdf, 
  generateExamPdf, 
  triggerFileDownload, 
  sanitizeFilename 
} from '../services/exportService';

interface ExportViewProps {
  exams: ExamMetadata[];
  masterPages: MasterPage[];
  onNavigateToPedagogy?: () => void;
}

export const ExportView: React.FC<ExportViewProps> = ({ exams, masterPages, onNavigateToPedagogy }) => {
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isExportingMasterPdf, setIsExportingMasterPdf] = useState(false);
  const [downloadingExamId, setDownloadingExamId] = useState<string | null>(null);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);

  const handleExportZip = async () => {
    try {
      setIsExportingZip(true);
      setExportSuccessMessage(null);
      setExportErrorMessage(null);
      await downloadExamsZip(exams, masterPages);
      setExportSuccessMessage('Archive ZIP créée et téléchargée avec succès !');
    } catch (err: any) {
      console.error('Échec de la génération ZIP :', err);
      setExportErrorMessage('Échec de la création de l\'archive ZIP : ' + (err.message || 'Erreur inconnue'));
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleExportMasterPdf = async () => {
    try {
      setIsExportingMasterPdf(true);
      setExportSuccessMessage(null);
      setExportErrorMessage(null);
      const pdfBytes = await generateReassembledMasterPdf(exams, masterPages, true);
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      triggerFileDownload(blob, `Archive_Maitresse_Examens_${new Date().toISOString().split('T')[0]}.pdf`);
      setExportSuccessMessage('Fichier Maître PDF réassemblé et téléchargé avec succès !');
    } catch (err: any) {
      console.error('Échec de la compilation du PDF Maître :', err);
      setExportErrorMessage('Échec de la compilation du PDF Maître : ' + (err.message || 'Erreur inconnue'));
    } finally {
      setIsExportingMasterPdf(false);
    }
  };

  const handleDownloadSingleExam = async (exam: ExamMetadata, index: number) => {
    try {
      setDownloadingExamId(exam.id);
      setExportErrorMessage(null);
      const pdfBytes = await generateExamPdf(exam, masterPages);
      const filename = `${String(index + 1).padStart(2, '0')}_${sanitizeFilename(exam.subject)}_${sanitizeFilename(exam.examTitle)}_${exam.date}.pdf`;
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      triggerFileDownload(blob, filename);
    } catch (err: any) {
      console.error('Échec de l\'export PDF individuel :', err);
      setExportErrorMessage('Échec du téléchargement de l\'épreuve PDF : ' + (err.message || 'Erreur inconnue'));
    } finally {
      setDownloadingExamId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Étape 5 : Export &amp; Conditionnement Final</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Exporter les Fichiers Individuels &amp; le PDF Maître Réassemblé
          </h2>
          <p className="text-sm text-slate-600">
            Générez une archive ZIP normalisée contenant chaque épreuve séparée ou compilez un fichier PDF Maître unique avec une Table des Matières officielle.
          </p>
        </div>
      </div>

      {exportErrorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between gap-3 text-sm animate-in fade-in">
          <span className="font-semibold">{exportErrorMessage}</span>
          <button onClick={() => setExportErrorMessage(null)} className="text-xs font-bold text-rose-700 hover:underline">
            Fermer
          </button>
        </div>
      )}

      {exportSuccessMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{exportSuccessMessage}</span>
        </div>
      )}

      {/* Cartes d'export principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Carte 1 : Archive ZIP */}
        <div className="bg-white rounded-2xl border-2 border-blue-500/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 relative overflow-hidden">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Archive className="w-6 h-6" />
            </div>

            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                Option A • Fichiers Individuels
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Télécharger l'Archive ZIP Organisée
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Conditionne chaque épreuve identifiée sous forme de fichier PDF individuel haute définition, nommé proprement avec la matière, le titre et la date. Inclut le manifeste d'indexation.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="flex justify-between">
                <span>Total Épreuves Individuelles :</span>
                <span className="font-bold text-slate-800">{exams.length} fichiers PDF</span>
              </div>
              <div className="flex justify-between">
                <span>Découpage des pages partagées :</span>
                <span className="font-semibold text-emerald-600">Oui (Recadrage automatique)</span>
              </div>
              <div className="flex justify-between">
                <span>Manifeste Inclus :</span>
                <span className="font-semibold text-slate-800">MANIFESTE_INDEX.txt</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleExportZip}
            disabled={isExportingZip}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
          >
            {isExportingZip ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Génération des {exams.length} épreuves &amp; compression...</span>
              </>
            ) : (
              <>
                <Archive className="w-4 h-4" />
                <span>Télécharger Toutes les Épreuves (ZIP)</span>
              </>
            )}
          </button>
        </div>

        {/* Carte 2 : PDF Maître Réassemblé */}
        <div className="bg-white rounded-2xl border-2 border-indigo-500/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 relative overflow-hidden">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>

            <div>
              <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                Option B • Archive Consolidée
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Réassembler un Fichier Maître Unique (PDF)
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Consolide toutes les épreuves ordonnées en un seul fichier PDF séquentiel, précédé d'une page de garde institutionnelle et d'une Table des Matières officielle.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="flex justify-between">
                <span>Page de Garde &amp; Table des Matières :</span>
                <span className="font-bold text-slate-800">Incluse</span>
              </div>
              <div className="flex justify-between">
                <span>Ordre des Pages :</span>
                <span className="font-semibold text-indigo-600">Séquence Triée Personnalisée</span>
              </div>
              <div className="flex justify-between">
                <span>Format Maître :</span>
                <span className="font-semibold text-slate-800">Standard Académique Unifié</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleExportMasterPdf}
            disabled={isExportingMasterPdf}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 active:scale-95 transition-all disabled:opacity-50"
          >
            {isExportingMasterPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Compilation du PDF Maître en cours...</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Télécharger le Fichier Maître Réassemblé</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Nouveau Module : Correction Pédagogique par IA */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-indigo-700/50 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="space-y-1 text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 text-[11px] font-bold border border-indigo-400/30">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Nouveau Module Indépendant</span>
          </div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Module de Correction Pédagogique par IA</span>
            <Sparkles className="w-4 h-4 text-amber-300" />
          </h3>
          <p className="text-xs text-indigo-200 max-w-2xl leading-relaxed">
            Poursuivez le traitement en générant automatiquement les corrigés pédagogiques complets de vos {exams.length} épreuves avec l'IA Google Gemini (Inclus & 100% Gratuit), classés chronologiquement avec export en un recueil PDF unique.
          </p>
        </div>

        {onNavigateToPedagogy && (
          <button
            onClick={onNavigateToPedagogy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/30 active:scale-95 transition-all shrink-0"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Ouvrir la Correction Pédagogique</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Téléchargement Direct par Épreuve */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-emerald-600" />
          <span>Épreuves d'Examen Individuelles ({exams.length})</span>
        </h3>

        <div className="divide-y divide-slate-100">
          {exams.map((exam, idx) => {
            const isDownloadingThis = downloadingExamId === exam.id;
            const filename = `${String(idx + 1).padStart(2, '0')}_${sanitizeFilename(exam.subject)}_${sanitizeFilename(exam.examTitle)}_${exam.date}.pdf`;

            return (
              <div
                key={exam.id}
                className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">
                      {exam.subject}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      — {exam.examTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 pl-8">
                    <span className="font-mono text-slate-400 text-[11px] truncate max-w-xs">
                      {filename}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-blue-700">{exam.date}</span>
                    <span>•</span>
                    <span>
                      {exam.startPage === exam.endPage
                        ? `Page ${exam.startPage}`
                        : `Pages ${exam.startPage} à ${exam.endPage}`}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDownloadSingleExam(exam, idx)}
                  disabled={isDownloadingThis}
                  className="sm:self-center pl-8 sm:pl-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
                  title="Télécharger cette épreuve individuellement"
                >
                  {isDownloadingThis ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Télécharger le PDF</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
