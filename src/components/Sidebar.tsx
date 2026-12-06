import React, { useState } from 'react';
import { 
  BookOpen, 
  Layers, 
  GraduationCap, 
  MessageSquare, 
  Sparkles, 
  FileText, 
  Eye, 
  CheckSquare, 
  ArrowUpDown, 
  Download, 
  RotateCw, 
  ChevronRight, 
  ChevronDown, 
  HardDrive, 
  X, 
  Database,
  CheckCircle2,
  Calendar,
  Compass
} from 'lucide-react';
import { StepKey, AppModuleKey } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeModule: AppModuleKey;
  onSelectModule: (module: AppModuleKey) => void;
  currentStep: StepKey;
  onSelectStep: (step: StepKey) => void;
  masterPagesCount: number;
  detectedExamsCount: number;
  onReset: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  currentStep,
  onSelectStep,
  masterPagesCount,
  detectedExamsCount,
  onReset,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [isOrganizerAccordionOpen, setIsOrganizerAccordionOpen] = useState(true);

  // Steps for Module 1 (Organizer)
  const organizerSteps: { 
    key: StepKey; 
    label: string; 
    shortLabel: string;
    number: number; 
    icon: React.ReactNode; 
    disabled: boolean;
    badgeText?: string;
  }[] = [
    {
      key: 'ingest',
      label: 'Import & Fusion',
      shortLabel: 'Import',
      number: 1,
      icon: <FileText className="w-4 h-4" />,
      disabled: false,
    },
    {
      key: 'inspect',
      label: 'Inspection Visuelle',
      shortLabel: 'Inspection',
      number: 2,
      icon: <Eye className="w-4 h-4" />,
      disabled: masterPagesCount === 0,
      badgeText: masterPagesCount > 0 ? `${masterPagesCount} p.` : undefined,
    },
    {
      key: 'analyze',
      label: 'Extraction IA',
      shortLabel: 'Extraction',
      number: 3,
      icon: <Sparkles className="w-4 h-4" />,
      disabled: masterPagesCount === 0,
    },
    {
      key: 'verify',
      label: 'Vérification & Édition',
      shortLabel: 'Vérification',
      number: 4,
      icon: <CheckSquare className="w-4 h-4" />,
      disabled: detectedExamsCount === 0,
      badgeText: detectedExamsCount > 0 ? `${detectedExamsCount} ép.` : undefined,
    },
    {
      key: 'classify',
      label: 'Tri & Réorganisation',
      shortLabel: 'Tri',
      number: 5,
      icon: <ArrowUpDown className="w-4 h-4" />,
      disabled: detectedExamsCount === 0,
    },
    {
      key: 'export',
      label: 'Export & Archivage',
      shortLabel: 'Export',
      number: 6,
      icon: <Download className="w-4 h-4" />,
      disabled: detectedExamsCount === 0,
    },
  ];

  // Module configuration with distinct harmonious color palette
  const modules = [
    {
      id: 'organizer' as AppModuleKey,
      title: 'Organisation des Épreuves',
      shortTitle: 'Organisateur',
      subtitle: 'Fusion, découpage & tri',
      tag: 'Épreuves',
      icon: <Layers className="w-5 h-5" />,
      // Palette Rouge Corail & Orange Doux
      activeBg: 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/20',
      activeBorder: 'border-orange-500',
      iconColor: 'text-orange-500',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-200',
      hoverBg: 'hover:bg-orange-50/70',
      accentColor: '#f97316',
    },
    {
      id: 'pedagogy' as AppModuleKey,
      title: 'Correction Pédagogique',
      shortTitle: 'Correction IA',
      subtitle: 'Transcription mot à mot & Corrigés',
      tag: 'Gemini Vision',
      icon: <GraduationCap className="w-5 h-5" />,
      // Palette Vert Sauge & Émeraude
      activeBg: 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-600/20',
      activeBorder: 'border-emerald-600',
      iconColor: 'text-emerald-600',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-200',
      hoverBg: 'hover:bg-emerald-50/70',
      accentColor: '#059669',
    },
    {
      id: 'courses' as AppModuleKey,
      title: 'Cours & Référentiels',
      shortTitle: 'Base de Cours',
      subtitle: 'Matières & supports de cours',
      tag: 'Disque Local',
      icon: <BookOpen className="w-5 h-5" />,
      // Palette Bleu Pastel & Océan
      activeBg: 'bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-md shadow-sky-600/20',
      activeBorder: 'border-sky-600',
      iconColor: 'text-sky-600',
      badgeColor: 'bg-sky-100 text-sky-900 border-sky-200',
      hoverBg: 'hover:bg-sky-50/70',
      accentColor: '#0284c7',
    },
    {
      id: 'tutor' as AppModuleKey,
      title: 'Tuteur Intelligent (Q&A)',
      shortTitle: 'Tuteur Q&A',
      subtitle: 'Discussion didactique sans LaTeX',
      tag: 'Chat Universitaire',
      icon: <MessageSquare className="w-5 h-5" />,
      // Palette Rose Poudré & Moutarde Dorée
      activeBg: 'bg-gradient-to-r from-rose-500 via-pink-600 to-amber-600 text-white shadow-md shadow-rose-500/20',
      activeBorder: 'border-rose-500',
      iconColor: 'text-rose-500',
      badgeColor: 'bg-rose-100 text-rose-900 border-rose-200',
      hoverBg: 'hover:bg-rose-50/70',
      accentColor: '#e11d48',
    },
  ];

  const handleModuleClick = (modId: AppModuleKey) => {
    onSelectModule(modId);
    if (modId === 'organizer') {
      setIsOrganizerAccordionOpen(true);
    }
    // Close mobile drawer on item selection
    if (window.innerWidth < 1024) {
      onCloseMobile();
    }
  };

  const handleStepClick = (stepKey: StepKey) => {
    onSelectStep(stepKey);
    if (window.innerWidth < 1024) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      {/* Main Vertical Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 sm:w-80 bg-white border-r border-slate-200/90 shadow-xl lg:shadow-xs flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header / Brand Logo */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-500 via-rose-500 to-sky-500 flex items-center justify-center text-white shadow-md shadow-rose-500/20 shrink-0">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">ExamForge</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-rose-100 text-rose-800 border border-rose-200">
                  Suite Académique
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                Gestion, Didactique &amp; IA Multimodale
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onCloseMobile}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Persistence Indicator Strip */}
        <div className="px-4 py-2 bg-gradient-to-r from-emerald-50/80 via-teal-50/50 to-sky-50/50 border-b border-emerald-100 flex items-center justify-between text-[11px] text-emerald-900 font-medium">
          <div className="flex items-center gap-2 truncate">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="truncate">Persistance Locale Active</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100/90 px-1.5 py-0.5 rounded-md border border-emerald-200 shrink-0 font-bold" title="Stockage navigateur localStorage et disque local ./data">
            localStorage + ./data
          </span>
        </div>

        {/* Vertical Navigation Tabs List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 no-scrollbar">
          <div className="px-2 pb-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
            Modules d'Application
          </div>

          {modules.map((mod) => {
            const isActive = activeModule === mod.id;

            return (
              <div key={mod.id} className="space-y-1">
                {/* Main Module Tab Button */}
                <button
                  onClick={() => handleModuleClick(mod.id)}
                  className={`w-full text-left p-3 rounded-2xl transition-all duration-200 flex items-center justify-between gap-3 group relative border ${
                    isActive
                      ? `${mod.activeBg} border-transparent`
                      : `bg-slate-50/70 border-slate-200/80 text-slate-700 ${mod.hoverBg} hover:border-slate-300`
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : `bg-white shadow-xs border border-slate-200 ${mod.iconColor}`
                      }`}
                    >
                      {mod.icon}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold truncate ${isActive ? 'text-white' : 'text-slate-900'}`}>
                          {mod.title}
                        </span>
                      </div>
                      <p className={`text-[11px] truncate ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                        {mod.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {mod.id === 'organizer' && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOrganizerAccordionOpen(!isOrganizerAccordionOpen);
                        }}
                        className={`p-1 rounded-lg transition-transform ${
                          isActive ? 'text-white hover:bg-white/20' : 'text-slate-400 hover:bg-slate-200/60'
                        }`}
                        title="Déplier/Replier les 6 étapes"
                      >
                        {isOrganizerAccordionOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>
                    )}

                    {mod.id !== 'organizer' && (
                      <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'text-white translate-x-0.5' : 'text-slate-300 group-hover:text-slate-500'}`} />
                    )}
                  </div>
                </button>

                {/* Vertical Sub-Steps for Module 1 (Organizer) */}
                {mod.id === 'organizer' && isActive && isOrganizerAccordionOpen && (
                  <div className="ml-4 pl-3 border-l-2 border-orange-200 space-y-1 pt-1 pb-1 animate-in slide-in-from-top-2 duration-150">
                    {organizerSteps.map((s) => {
                      const isStepActive = currentStep === s.key;
                      const isCompleted =
                        (s.key === 'ingest' && masterPagesCount > 0) ||
                        (s.key === 'inspect' && masterPagesCount > 0 && detectedExamsCount > 0) ||
                        (s.key === 'analyze' && detectedExamsCount > 0);

                      return (
                        <button
                          key={s.key}
                          disabled={s.disabled}
                          onClick={() => handleStepClick(s.key)}
                          className={`w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all ${
                            isStepActive
                              ? 'bg-orange-500 text-white font-bold shadow-xs'
                              : isCompleted
                              ? 'text-slate-700 hover:bg-orange-50/80'
                              : s.disabled
                              ? 'text-slate-300 cursor-not-allowed opacity-60'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                                isStepActive
                                  ? 'bg-white text-orange-600'
                                  : isCompleted
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {s.number}
                            </span>
                            <span className="truncate">{s.label}</span>
                          </div>

                          {s.badgeText && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md shrink-0 ${
                              isStepActive ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {s.badgeText}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Global Stats & Reset Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-100 bg-slate-50/80 space-y-3">
          {/* PWA 1-Click Install Tile (Windows 11 & Android) */}
          <PWAInstallButton variant="sidebar" />

          {/* Quick Counter Badges */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
                Fichier Maître
              </span>
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                {masterPagesCount} page{masterPagesCount > 1 ? 's' : ''}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">
                Épreuves
              </span>
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                {detectedExamsCount} épreuve{detectedExamsCount > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Reset session button if files loaded */}
          {masterPagesCount > 0 && (
            <button
              onClick={() => {
                onReset();
                if (window.innerWidth < 1024) onCloseMobile();
              }}
              className="w-full py-2 px-3 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Réinitialiser la Session</span>
            </button>
          )}

          <div className="text-[10px] text-slate-400 text-center leading-normal pt-1">
            ExamForge Suite • Édition Universitaire 2026
          </div>
        </div>
      </aside>
    </>
  );
};
