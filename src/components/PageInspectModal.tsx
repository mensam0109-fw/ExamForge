import React, { useState, useEffect } from 'react';
import { 
  X, 
  RotateCcw, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  ChevronLeft, 
  ChevronRight, 
  Scissors, 
  Sliders, 
  FileText,
  Trash2
} from 'lucide-react';
import { MasterPage } from '../types';

interface PageInspectModalProps {
  page: MasterPage | null;
  pages: MasterPage[];
  onClose: () => void;
  onRotatePage: (pageId: string, delta: number) => void;
  onDeletePage?: (pageId: string) => void;
  onTogglePageSplit: (pageId: string) => void;
  onUpdateSplitPercent: (pageId: string, percent: number) => void;
  onSelectPage: (page: MasterPage) => void;
}

export const PageInspectModal: React.FC<PageInspectModalProps> = ({
  page,
  pages,
  onClose,
  onRotatePage,
  onDeletePage,
  onTogglePageSplit,
  onUpdateSplitPercent,
  onSelectPage,
}) => {
  const [zoomScale, setZoomScale] = useState(1);
  const [activeTab, setActiveTab] = useState<'visual' | 'text'>('visual');

  useEffect(() => {
    setZoomScale(1);
  }, [page?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && page) {
        const currIdx = pages.findIndex((p) => p.id === page.id);
        if (currIdx > 0) onSelectPage(pages[currIdx - 1]);
      }
      if (e.key === 'ArrowRight' && page) {
        const currIdx = pages.findIndex((p) => p.id === page.id);
        if (currIdx < pages.length - 1) onSelectPage(pages[currIdx + 1]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [page, pages, onClose, onSelectPage]);

  if (!page) return null;

  const currentIndex = pages.findIndex((p) => p.id === page.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < pages.length - 1;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Barre Supérieure du Modal */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 text-white shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-bold text-sm bg-blue-600/30 text-blue-400 border border-blue-500/40 px-2.5 py-1 rounded-md">
              Page {page.pageNumber} sur {pages.length}
            </span>
            <div className="truncate max-w-[200px] sm:max-w-md">
              <p className="text-xs font-semibold text-slate-200 truncate">{page.originalFileName}</p>
              <p className="text-[10px] text-slate-400">
                Page d'origine {page.originalPageNumber} • Orientation : {page.rotation}°
              </p>
            </div>
          </div>

          {/* Onglets Visuel / Texte */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setActiveTab('visual')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activeTab === 'visual' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Vue Inspection
              </button>
              <button
                onClick={() => setActiveTab('text')}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                  activeTab === 'text' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Couche Texte</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-2"
              title="Fermer (Échap)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Barre d'outils du Modal */}
        <div className="px-5 py-2.5 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 shrink-0">
          {/* Zoom */}
          <div className="flex items-center gap-1 bg-slate-800/70 p-1 rounded-lg border border-slate-700/50">
            <button
              onClick={() => setZoomScale((z) => Math.max(0.6, z - 0.2))}
              className="p-1 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="Zoom arrière"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="w-14 text-center font-mono font-medium">
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              onClick={() => setZoomScale((z) => Math.min(2.5, z + 0.2))}
              className="p-1 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
              title="Zoom avant"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomScale(1)}
              className="px-2 py-0.5 text-[10px] text-slate-400 hover:text-white hover:bg-slate-700 rounded"
              title="Ajuster"
            >
              Ajuster
            </button>
          </div>

          {/* Pivoter */}
          <div className="flex items-center gap-1 bg-slate-800/70 p-1 rounded-lg border border-slate-700/50">
            <button
              onClick={() => onRotatePage(page.id, -90)}
              className="inline-flex items-center gap-1 px-2 py-1 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Pivoter Gauche</span>
            </button>
            <button
              onClick={() => onRotatePage(page.id, 90)}
              className="inline-flex items-center gap-1 px-2 py-1 text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Pivoter Droite</span>
            </button>
          </div>

          {/* Scission */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onTogglePageSplit(page.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition-all ${
                page.hasSplitBoundary
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-rose-900/40 hover:text-rose-300'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>{page.hasSplitBoundary ? 'Ligne de coupe active' : 'Activer la scission de page'}</span>
            </button>

            {page.hasSplitBoundary && (
              <div className="flex items-center gap-2 bg-rose-950/40 border border-rose-800/50 px-3 py-1 rounded-lg">
                <Sliders className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-rose-300 text-[11px]">Position :</span>
                <input
                  type="range"
                  min="20"
                  max="80"
                  value={page.splitYPercent ?? 50}
                  onChange={(e) => onUpdateSplitPercent(page.id, Number(e.target.value))}
                  className="w-24 h-1.5 bg-rose-900 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
                <span className="font-mono text-rose-300 font-bold w-9 text-right">
                  {page.splitYPercent ?? 50}%
                </span>
              </div>
            )}
          </div>

          {/* Bouton de suppression de la page */}
          {onDeletePage && (
            <button
              onClick={() => {
                if (window.confirm(`Confirmez-vous la suppression de la Page ${page.pageNumber} du Fichier Principal ? Les pages restantes seront automatiquement réordonnées.`)) {
                  onDeletePage(page.id);
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-600 hover:text-white transition-all ml-auto"
              title="Supprimer cette page du Fichier Principal"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Supprimer cette page</span>
            </button>
          )}
        </div>

        {/* Zone centrale du canvas / contenu */}
        <div className="flex-1 bg-slate-950 p-6 overflow-auto flex items-center justify-center relative select-none">
          {activeTab === 'visual' ? (
            <div 
              className="transition-transform duration-100 relative shadow-2xl rounded-sm overflow-hidden bg-white max-w-full"
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: 'center center',
              }}
            >
              <img
                src={page.imageDataUrl}
                alt={`Page Maître ${page.pageNumber}`}
                className="max-h-[75vh] w-auto pointer-events-none"
              />

              {/* Ligne visuelle de scission dans le modal */}
              {page.hasSplitBoundary && (
                <div 
                  className="absolute inset-x-0 pointer-events-none"
                  style={{ top: `${page.splitYPercent ?? 50}%` }}
                >
                  <div className="w-full border-b-2 border-dashed border-rose-500 relative shadow-md">
                    <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-full bg-rose-600 text-white text-[11px] font-bold shadow-lg flex items-center gap-1">
                      <Scissors className="w-3 h-3" />
                      <span>Ligne de coupe médiane : {page.splitYPercent ?? 50}%</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full max-w-3xl h-full bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-y-auto text-slate-200 font-mono text-xs leading-relaxed">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  Couche de Texte Brut Extraite
                </span>
                <span className="text-slate-500">
                  {page.text ? `${page.text.length} caractères` : 'Aucune couche textuelle détectée'}
                </span>
              </div>
              {page.text ? (
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-300">
                  {page.text}
                </pre>
              ) : (
                <div className="text-center py-16 text-slate-500">
                  <p>Aucune couche de texte numérique n'a été détectée pour cette page.</p>
                  <p className="text-xs text-slate-600 mt-1">
                    La vision multimodale de Gemini lira directement les caractères et formules sur l'image haute définition.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Boutons de navigation Page Précédente / Suivante */}
          {hasPrev && (
            <button
              onClick={() => onSelectPage(pages[currentIndex - 1])}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-blue-600 text-white border border-slate-700 flex items-center justify-center transition-all shadow-lg active:scale-90"
              title="Page précédente (Flèche Gauche)"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {hasNext && (
            <button
              onClick={() => onSelectPage(pages[currentIndex + 1])}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-blue-600 text-white border border-slate-700 flex items-center justify-center transition-all shadow-lg active:scale-90"
              title="Page suivante (Flèche Droite)"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Pied de page du Modal */}
        <div className="px-5 py-2.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <span>Utilisez les flèches du clavier pour naviguer • Échap pour fermer</span>
          <span className="text-slate-500">
            Dimensions : {Math.round(page.width)} &times; {Math.round(page.height)} px
          </span>
        </div>
      </div>
    </div>
  );
};
