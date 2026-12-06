import React from 'react';
import { 
  FileText, 
  Eye, 
  Sparkles, 
  CheckSquare, 
  ArrowUpDown, 
  Download, 
  BookOpen, 
  RotateCw, 
  GraduationCap, 
  Layers, 
  ChevronRight, 
  MessageSquare, 
  Menu,
  HardDrive,
  Compass
} from 'lucide-react';
import { StepKey, AppModuleKey } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeModule: AppModuleKey;
  onSelectModule: (module: AppModuleKey) => void;
  currentStep: StepKey;
  onSelectStep: (step: StepKey) => void;
  masterPagesCount: number;
  detectedExamsCount: number;
  onReset: () => void;
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  onSelectModule,
  currentStep,
  onSelectStep,
  masterPagesCount,
  detectedExamsCount,
  onReset,
  onOpenMobileMenu,
}) => {
  // Step mapping
  const stepLabels: Record<StepKey, { title: string; number: number }> = {
    ingest: { title: 'Import & Fusion', number: 1 },
    inspect: { title: 'Inspection Visuelle', number: 2 },
    analyze: { title: 'Extraction IA', number: 3 },
    verify: { title: 'Vérification & Édition', number: 4 },
    classify: { title: 'Tri & Réorganisation', number: 5 },
    export: { title: 'Export & Archivage', number: 6 },
    pedagogy: { title: 'Correction Pédagogique', number: 7 },
  };

  const getModuleTheme = () => {
    switch (activeModule) {
      case 'organizer':
        return {
          title: 'Organisation des Épreuves',
          icon: <Layers className="w-4 h-4 text-orange-500" />,
          textColor: 'text-orange-900',
          badge: 'bg-orange-100 text-orange-800 border-orange-200',
          dot: 'bg-orange-500',
        };
      case 'pedagogy':
        return {
          title: 'Correction Pédagogique',
          icon: <GraduationCap className="w-4 h-4 text-emerald-600" />,
          textColor: 'text-emerald-900',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
        };
      case 'courses':
        return {
          title: 'Cours & Référentiels',
          icon: <BookOpen className="w-4 h-4 text-sky-600" />,
          textColor: 'text-sky-900',
          badge: 'bg-sky-100 text-sky-800 border-sky-200',
          dot: 'bg-sky-500',
        };
      case 'tutor':
        return {
          title: 'Tuteur Intelligent (Q&A)',
          icon: <MessageSquare className="w-4 h-4 text-rose-500" />,
          textColor: 'text-rose-900',
          badge: 'bg-rose-100 text-rose-800 border-rose-200',
          dot: 'bg-rose-500',
        };
    }
  };

  const theme = getModuleTheme();

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 shadow-2xs">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: Mobile Burger or Desktop Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger Button (Mobile only) */}
            <button
              onClick={onOpenMobileMenu}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden flex items-center justify-center shrink-0 min-h-[44px] min-w-[44px] active:scale-95 transition-all"
              aria-label="Ouvrir le menu de navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Mobile Title */}
            <div className="flex items-center gap-2 lg:hidden truncate">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-500 via-rose-500 to-sky-500 flex items-center justify-center text-white shrink-0 shadow-xs">
                <Compass className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="font-extrabold text-xs sm:text-sm text-slate-900 block truncate">
                  {theme.title}
                </span>
                <span className="text-[10px] text-slate-500 truncate block">
                  {activeModule === 'organizer' 
                    ? `Étape ${stepLabels[currentStep].number}/6 : ${stepLabels[currentStep].title}` 
                    : 'Module actif'}
                </span>
              </div>
            </div>

            {/* Desktop Breadcrumb Navigation */}
            <nav className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="text-slate-400 font-bold tracking-tight">ExamForge</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                {theme.icon}
                <span>{theme.title}</span>
              </div>

              {activeModule === 'organizer' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <span className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-800 border border-orange-200 font-bold">
                    Étape {stepLabels[currentStep].number} : {stepLabels[currentStep].title}
                  </span>
                </>
              )}
            </nav>
          </div>

          {/* Right: Module Quick Switcher & Stats */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Module Switcher on Desktop */}
            <div className="hidden xl:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold gap-1">
              <button
                onClick={() => onSelectModule('organizer')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                  activeModule === 'organizer'
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Module 1 : Organisation des Épreuves"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Organisateur</span>
              </button>

              <button
                onClick={() => onSelectModule('pedagogy')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                  activeModule === 'pedagogy'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Module 2 : Correction Pédagogique par IA"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Correction IA</span>
              </button>

              <button
                onClick={() => onSelectModule('courses')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                  activeModule === 'courses'
                    ? 'bg-gradient-to-r from-sky-600 to-blue-700 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Module 3 : Cours & Référentiels"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Cours &amp; Matières</span>
              </button>

              <button
                onClick={() => onSelectModule('tutor')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                  activeModule === 'tutor'
                    ? 'bg-gradient-to-r from-rose-500 to-amber-600 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Module 4 : Tuteur Intelligent (Discussion)"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Tuteur Q&amp;A</span>
              </button>
            </div>

            {/* Quick Status Badges */}
            {masterPagesCount > 0 && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>{masterPagesCount} Pages</span>
              </div>
            )}

            {detectedExamsCount > 0 && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-800 text-xs font-semibold border border-orange-200">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>{detectedExamsCount} Épreuves</span>
              </div>
            )}

            {/* PWA 1-Click Install Button (Windows 11 & Android) */}
            <PWAInstallButton variant="header" />

            {/* Reset button */}
            {masterPagesCount > 0 && (
              <button
                onClick={onReset}
                className="p-2 sm:px-2.5 sm:py-1 text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1 border border-transparent hover:border-rose-200 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0"
                title="Démarrer une nouvelle session"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Nouvelle Session</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
