import React, { useState } from 'react';
import { 
  RotateCcw, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Sparkles, 
  Scissors, 
  MoveLeft, 
  MoveRight, 
  Sliders, 
  HelpCircle,
  FileText,
  Compass,
  Check,
  Trash2,
  CheckSquare,
  Square,
  AlertTriangle
} from 'lucide-react';
import { MasterPage } from '../types';

interface VisualInspectionViewProps {
  pages: MasterPage[];
  onRotatePage: (pageId: string, delta: number) => void;
  onMovePage: (fromIndex: number, toIndex: number) => void;
  onDeletePage: (pageId: string) => void;
  onDeleteMultiplePages?: (pageIds: string[]) => void;
  onTogglePageSplit: (pageId: string) => void;
  onUpdateSplitPercent: (pageId: string, percent: number) => void;
  onInspectPageModal: (page: MasterPage) => void;
  onProceedToAi: () => void;
  isAiAnalyzing: boolean;
  onAutoStraightenAll?: () => Promise<void>;
}

export const VisualInspectionView: React.FC<VisualInspectionViewProps> = ({
  pages,
  onRotatePage,
  onMovePage,
  onDeletePage,
  onDeleteMultiplePages,
  onTogglePageSplit,
  onUpdateSplitPercent,
  onInspectPageModal,
  onProceedToAi,
  isAiAnalyzing,
  onAutoStraightenAll,
}) => {
  const [gridZoom, setGridZoom] = useState<number>(100);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'split'>('all');
  const [straightenMessage, setStraightenMessage] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [selectedPageIds, setSelectedPageIds] = useState<Set<string>>(new Set());

  // Page selection handlers
  const toggleSelectPage = (pageId: string) => {
    setSelectedPageIds((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedPageIds.size === pages.length) {
      setSelectedPageIds(new Set());
    } else {
      setSelectedPageIds(new Set(pages.map((p) => p.id)));
    }
  };

  // Single page deletion handler with confirmation
  const handleDeleteSingle = (page: MasterPage) => {
    const confirmMessage = `Confirmez-vous la suppression de la Page ${page.pageNumber} (${page.originalFileName}) du Fichier Principal ?\n\nLes pages restantes seront automatiquement renumérotées et réindexées.`;
    if (window.confirm(confirmMessage)) {
      onDeletePage(page.id);
      setSelectedPageIds((prev) => {
        const next = new Set(prev);
        next.delete(page.id);
        return next;
      });
      setActionNotice(`La Page ${page.pageNumber} a été retirée du Fichier Principal.`);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  // Multiple pages batch deletion handler with confirmation
  const handleDeleteSelected = () => {
    const count = selectedPageIds.size;
    if (count === 0) return;

    const confirmMessage = `Êtes-vous sûr de vouloir supprimer définitivement les ${count} pages sélectionnées du Fichier Principal ?\n\nLes pages conservées seront automatiquement renumérotées dans l'ordre séquentiel.`;
    if (window.confirm(confirmMessage)) {
      const idsToDelete = Array.from(selectedPageIds);
      if (onDeleteMultiplePages) {
        onDeleteMultiplePages(idsToDelete);
      } else {
        idsToDelete.forEach((id) => onDeletePage(id));
      }
      setSelectedPageIds(new Set());
      setActionNotice(`${count} page${count > 1 ? 's ont été retirées' : ' a été retirée'} du Fichier Principal.`);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const filteredPages = selectedFilter === 'split' 
    ? pages.filter((p) => p.hasSplitBoundary) 
    : pages;

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Barre d'outils de contrôle */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 sticky top-20 z-20">
        <div className="flex items-center flex-wrap gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Pages du Fichier Maître ({pages.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Inspectez la mise en page, ajustez l'orientation ou définissez des lignes de coupe pour les pages partagées.
            </p>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          {/* Onglets de filtrage & Sélection groupée */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setSelectedFilter('all')}
                className={`px-3 py-1 rounded-md transition-all ${
                  selectedFilter === 'all'
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Toutes les pages ({pages.length})
              </button>
              <button
                onClick={() => setSelectedFilter('split')}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                  selectedFilter === 'split'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Scissors className="w-3 h-3 text-rose-500" />
                <span>Pages scindées ({pages.filter((p) => p.hasSplitBoundary).length})</span>
              </button>
            </div>

            <button
              onClick={toggleSelectAll}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all border ${
                selectedPageIds.size > 0
                  ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Sélectionner ou désélectionner toutes les pages"
            >
              <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
              <span>
                {selectedPageIds.size === pages.length && pages.length > 0
                  ? 'Tout désélectionner'
                  : selectedPageIds.size > 0
                  ? `${selectedPageIds.size} sélectionnée${selectedPageIds.size > 1 ? 's' : ''}`
                  : 'Sélection multiple'}
              </span>
            </button>
          </div>
        </div>

          {/* Contrôles de zoom & Bouton de progression */}
        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto justify-end flex-wrap">
          {onAutoStraightenAll && (
            <button
              onClick={async () => {
                await onAutoStraightenAll();
                setStraightenMessage("Toutes les pages ont été inspectées et redressées verticalement dans le bon sens de lecture.");
                setTimeout(() => setStraightenMessage(null), 4000);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
              title="Vérifier et redresser automatiquement toutes les pages à la verticale"
            >
              <Compass className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Redresser l'orientation</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setGridZoom((z: number) => Math.max(70, z - 15))}
              className="p-1 rounded text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
              title="Zoom arrière de la grille"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-medium text-slate-700 w-12 text-center select-none">
              {gridZoom}%
            </span>
            <button
              onClick={() => setGridZoom((z: number) => Math.min(140, z + 15))}
              className="p-1 rounded text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
              title="Zoom avant de la grille"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onProceedToAi}
            disabled={isAiAnalyzing || pages.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-600/20 active:scale-95 transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-blue-200" />
            <span>Lancer l'Analyse IA</span>
          </button>
        </div>
      </div>

      {/* Notifications utilisateur */}
      {actionNotice && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs flex items-center justify-between gap-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium">{actionNotice}</span>
          </div>
          <button
            onClick={() => setActionNotice(null)}
            className="text-blue-700 font-bold hover:underline text-[11px]"
          >
            Fermer
          </button>
        </div>
      )}

      {straightenMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between gap-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{straightenMessage}</span>
          </div>
          <button
            onClick={() => setStraightenMessage(null)}
            className="text-emerald-700 font-bold hover:underline text-[11px]"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Guide d'aide pour le découpage des pages partagées */}
      <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3.5 flex items-start gap-3 text-xs text-blue-900">
        <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-semibold text-blue-950">Redressement automatique actif &amp; conseil pour les pages scindées :</span>
          <p className="text-blue-800 leading-relaxed">
            Toutes les pages ont été automatiquement réorientées verticalement dans le sens de lecture standard. Si une page contient deux interrogations distinctes sur une même feuille, activez <strong className="text-rose-600 font-bold">"Scinder la page"</strong> pour ajuster la frontière de séparation.
          </p>
        </div>
      </div>

      {/* Grille des Pages */}
      <div 
        className="grid gap-6 transition-all"
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(${Math.round(280 * (gridZoom / 100))}px, 1fr))`,
        }}
      >
        {filteredPages.map((page, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === filteredPages.length - 1;
          const isSelected = selectedPageIds.has(page.id);

          return (
            <div
              key={page.id}
              className={`bg-white rounded-2xl border transition-all duration-200 shadow-xs hover:shadow-md flex flex-col overflow-hidden group ${
                isSelected
                  ? 'border-blue-500 ring-2 ring-blue-300 bg-blue-50/10'
                  : page.hasSplitBoundary 
                  ? 'border-rose-300 ring-2 ring-rose-100' 
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              {/* En-tête de carte */}
              <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Case à cocher pour sélection / suppression multiple */}
                  <label 
                    className="flex items-center gap-1.5 cursor-pointer select-none"
                    title={isSelected ? "Désélectionner cette page" : "Sélectionner cette page"}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectPage(page.id)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                    />
                    <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                      Page {page.pageNumber}
                    </span>
                  </label>

                  <span className="text-[10px] text-slate-400 font-medium truncate max-w-[90px]" title={page.originalFileName}>
                    {page.originalFileName}
                  </span>

                  {page.autoStraightened && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-semibold flex items-center gap-0.5" title="Orientation redressée automatiquement">
                      <Compass className="w-2.5 h-2.5 text-emerald-600" />
                      <span>Verticale</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onMovePage(idx, idx - 1)}
                    disabled={isFirst}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200 transition-colors"
                    title="Déplacer avant"
                  >
                    <MoveLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onMovePage(idx, idx + 1)}
                    disabled={isLast}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200 transition-colors"
                    title="Déplacer après"
                  >
                    <MoveRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onInspectPageModal(page)}
                    className="p-1 text-slate-500 hover:text-blue-600 rounded hover:bg-blue-50 transition-colors"
                    title="Agrandir et inspecter"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Bouton de suppression individuelle */}
                  <button
                    onClick={() => handleDeleteSingle(page)}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                    title={`Supprimer définitivement la Page ${page.pageNumber}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Aperçu de la page */}
              <div 
                className="relative bg-slate-100 p-3 flex items-center justify-center min-h-[340px] overflow-hidden cursor-pointer"
                onClick={() => onInspectPageModal(page)}
              >
                <div className="relative shadow-md rounded bg-white overflow-hidden max-w-full">
                  <img
                    src={page.imageDataUrl}
                    alt={`Page Maître ${page.pageNumber}`}
                    className="object-contain max-h-[380px] w-auto transition-transform duration-200"
                    loading="lazy"
                  />

                  {/* Ligne visuelle de scission */}
                  {page.hasSplitBoundary && (
                    <div 
                      className="absolute inset-x-0 pointer-events-none flex items-center justify-center"
                      style={{ top: `${page.splitYPercent ?? 50}%` }}
                    >
                      <div className="w-full border-b-2 border-dashed border-rose-500 relative">
                        <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-bold shadow-xs flex items-center gap-1">
                          <Scissors className="w-2.5 h-2.5" />
                          <span>Coupe : {page.splitYPercent ?? 50}%</span>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Invite au survol */}
                <div className="absolute inset-0 bg-blue-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-slate-900/80 text-white text-xs font-medium backdrop-blur-xs flex items-center gap-1.5 shadow-lg">
                    <Maximize2 className="w-3 h-3" />
                    <span>Cliquer pour Agrandir &amp; Inspecter</span>
                  </span>
                </div>
              </div>

              {/* Barre d'action sur chaque page */}
              <div className="p-3 bg-white border-t border-slate-100 space-y-2 mt-auto">
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  {/* Rotation */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onRotatePage(page.id, -90)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                      title="Pivoter de 90° vers la gauche"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span className="text-[10px]">90° G</span>
                    </button>
                    <button
                      onClick={() => onRotatePage(page.id, 90)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                      title="Pivoter de 90° vers la droite"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span className="text-[10px]">90° D</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Scinder la page */}
                    <button
                      onClick={() => onTogglePageSplit(page.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                        page.hasSplitBoundary
                          ? 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                      }`}
                      title={page.hasSplitBoundary ? 'Désactiver la ligne de coupe' : 'Scinder cette page en 2 examens'}
                    >
                      <Scissors className="w-3 h-3" />
                      <span className="text-[10px]">
                        {page.hasSplitBoundary ? 'Scission Active' : 'Scinder'}
                      </span>
                    </button>

                    {/* Bouton explicite Supprimer la page */}
                    <button
                      onClick={() => handleDeleteSingle(page)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 hover:text-rose-700 transition-colors"
                      title="Supprimer cette page du Fichier Principal"
                    >
                      <Trash2 className="w-3 h-3 text-rose-600" />
                      <span className="text-[10px]">Supprimer</span>
                    </button>
                  </div>
                </div>

                {/* Curseur de position de coupe si activé */}
                {page.hasSplitBoundary && (
                  <div className="pt-2 border-t border-rose-100 space-y-1 bg-rose-50/50 p-2 rounded-lg">
                    <div className="flex items-center justify-between text-[11px] font-medium text-rose-800">
                      <span className="flex items-center gap-1">
                        <Sliders className="w-3 h-3" />
                        <span>Position de coupe</span>
                      </span>
                      <span className="font-bold">{page.splitYPercent ?? 50}%</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="80"
                      value={page.splitYPercent ?? 50}
                      onChange={(e) => onUpdateSplitPercent(page.id, Number(e.target.value))}
                      className="w-full h-1.5 bg-rose-200 rounded-lg appearance-none cursor-pointer accent-rose-600"
                    />
                    <div className="flex justify-between text-[9px] text-rose-600">
                      <span>Haut : Épreuve A</span>
                      <span>Bas : Épreuve B</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Barre flottante d'action groupée lors de la sélection multiple */}
      {selectedPageIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-md text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-4 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
              {selectedPageIds.size}
            </span>
            <span className="text-xs sm:text-sm font-semibold">
              {selectedPageIds.size} page{selectedPageIds.size > 1 ? 's' : ''} sélectionnée{selectedPageIds.size > 1 ? 's' : ''}
            </span>
          </div>

          <div className="h-5 w-px bg-slate-700 hidden sm:block" />

          <button
            onClick={toggleSelectAll}
            className="text-xs text-slate-300 hover:text-white font-medium hover:underline hidden sm:block"
          >
            {selectedPageIds.size === pages.length ? 'Tout désélectionner' : 'Tout sélectionner'}
          </button>

          <button
            onClick={() => setSelectedPageIds(new Set())}
            className="text-xs text-slate-400 hover:text-slate-200 font-medium"
          >
            Annuler
          </button>

          <button
            onClick={handleDeleteSelected}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all active:scale-95"
            title="Supprimer définitivement les pages sélectionnées"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Supprimer la sélection ({selectedPageIds.size})</span>
          </button>
        </div>
      )}
    </div>
  );
};
