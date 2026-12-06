import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  FileCheck, 
  Sparkles, 
  Trash2, 
  AlertCircle, 
  Loader2, 
  Layers, 
  ArrowRight,
  Info,
  Compass
} from 'lucide-react';
import { UploadedFileItem } from '../types';

interface IngestionViewProps {
  files: UploadedFileItem[];
  onAddFiles: (newFiles: File[]) => void;
  onRemoveFile: (id: string) => void;
  onProcessAndMerge: () => Promise<void>;
  onLoadSampleData: () => Promise<void>;
  isProcessing: boolean;
}

export const IngestionView: React.FC<IngestionViewProps> = ({
  files,
  onAddFiles,
  onRemoveFile,
  onProcessAndMerge,
  onLoadSampleData,
  isProcessing,
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const validateAndAddFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setErrorMessage(null);

    const validFiles: File[] = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const name = file.name.toLowerCase();
      if (name.endsWith('.pdf') || name.endsWith('.docx') || name.endsWith('.doc')) {
        validFiles.push(file);
      } else {
        setErrorMessage(`"${file.name}" a un format non pris en charge. Veuillez téléverser des documents PDF (.pdf) ou Word (.docx, .doc).`);
      }
    }

    if (files.length + validFiles.length > 10) {
      setErrorMessage('Vous pouvez importer entre 1 et 10 fichiers simultanément pour composer le Fichier Maître.');
      const allowed = validFiles.slice(0, Math.max(0, 10 - files.length));
      if (allowed.length > 0) onAddFiles(allowed);
      return;
    }

    if (validFiles.length > 0) {
      onAddFiles(validFiles);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    validateAndAddFiles(e.dataTransfer.files);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 o';
    const k = 1024;
    const sizes = ['o', 'Ko', 'Mo', 'Go'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Intro hero banner */}
      <div className="bg-gradient-to-br from-slate-900 via-orange-950/70 to-rose-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-orange-900/30">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-2xl relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-semibold border border-orange-400/30">
            <Layers className="w-3.5 h-3.5" />
            <span>Module 1 • Étape 1 : Import &amp; Prétraitement (1 à 10 fichiers)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Organisateur d'Épreuves d'Examens
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Téléversez de <strong className="text-white font-semibold">1 à 10 documents d'examen</strong> simultanément (PDF ou Word <code className="text-orange-300">.docx</code>).
            Notre moteur détecte et redresse automatiquement l'orientation du texte (pages verticales prêtes à lire), convertit les fichiers Word en arrière-plan et fusionne l'ensemble en un <strong className="text-white">Fichier Maître séquentiel</strong>.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <button
              onClick={onLoadSampleData}
              disabled={isProcessing}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-orange-600/30 active:scale-95 disabled:opacity-50 min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-amber-100" />
              <span>Charger le Lot d'Exemple (6 Pages)</span>
            </button>
            <span className="text-xs text-orange-200/80">
              Partiel d'Analyse (3 p.), 2 interrogations partagées et Physique.
            </span>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-3 text-sm animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div className="flex-1">
            <p className="font-semibold">Information d'importation</p>
            <p className="text-rose-600 text-xs mt-0.5">{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-800 text-xs font-bold"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Dropzone container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => files.length < 10 && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all cursor-pointer ${
          dragOver
            ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
            : files.length >= 10
            ? 'border-slate-300 bg-slate-50 cursor-default'
            : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-slate-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
          className="hidden"
          onChange={(e) => validateAndAddFiles(e.target.files)}
          disabled={files.length >= 10}
        />

        <div className="max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
            <Upload className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-800">
              {files.length >= 10 ? (
                'Nombre maximal de fichiers atteint (10/10)'
              ) : (
                <>
                  Cliquez pour téléverser ou glissez-déposez vos documents (1 à 10 fichiers)
                </>
              )}
            </p>
            <p className="text-xs text-slate-500">
              Formats acceptés : PDF (<code className="text-slate-700">.pdf</code>) et Word (<code className="text-slate-700">.docx</code>, <code className="text-slate-700">.doc</code>). De 1 à 10 fichiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-600 pt-2">
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-blue-600" />
              <span>Redressement automatique de l'orientation</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>Conversion Word automatique</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Fusion jusqu'à 10 fichiers</span>
            </span>
          </div>
        </div>
      </div>

      {/* Uploaded File List */}
      {files.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>Documents d'Examen Prêts ({files.length} / 10)</span>
            </h3>
            {files.length < 10 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                + Ajouter d'autres documents ({10 - files.length} restants)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
            {files.map((item, idx) => {
              const isPdf = item.name.toLowerCase().endsWith('.pdf');
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isPdf
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-blue-100 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {isPdf ? 'PDF' : 'DOCX'}
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-slate-800 truncate" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(item.size)} • Document #{idx + 1}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveFile(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Supprimer ce document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Merge & Proceed Action */}
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Info className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                Les {files.length} document{files.length > 1 ? 's' : ''} seront redressés verticalement et unifiés en un seul Fichier Maître.
              </span>
            </div>

            <button
              onClick={onProcessAndMerge}
              disabled={isProcessing}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold text-sm shadow-md shadow-orange-600/20 active:scale-95 transition-all disabled:opacity-50 min-h-[44px]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Redressement &amp; Fusion des {files.length} fichiers...</span>
                </>
              ) : (
                <>
                  <span>Créer le Fichier Maître ({files.length} doc{files.length > 1 ? 's' : ''})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
