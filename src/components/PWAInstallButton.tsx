import React, { useState } from 'react';
import { 
  Download, 
  Smartphone, 
  Monitor, 
  Share2, 
  PlusSquare, 
  X, 
  CheckCircle2, 
  Sparkles,
  Laptop
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'header' | 'sidebar' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, platform, isAndroid, isWindows, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  // If already installed and standalone, display a subtle confirmation badge or nothing in header
  if (isInstalled) {
    if (variant === 'sidebar') {
      return (
        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>App installée ({isWindows ? 'Windows 11' : isAndroid ? 'Android' : 'PWA Standalone'})</span>
        </div>
      );
    }
    return null;
  }

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowGuide(true);
      return;
    }

    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setInstallSuccess(true);
        setTimeout(() => setInstallSuccess(false), 4000);
      }
    } else {
      // Show instructional modal if browser hasn't fired beforeinstallprompt yet
      setShowGuide(true);
    }
  };

  // Determine button label and icon based on detected platform
  const getButtonConfig = () => {
    if (isWindows) {
      return {
        label: 'Installer sur Windows 11',
        sublabel: 'Application PC bureau',
        icon: <Monitor className="w-4 h-4 text-orange-200" />,
        badge: 'Windows 11',
      };
    }
    if (isAndroid) {
      return {
        label: 'Installer sur Android',
        sublabel: 'Ajouter à l\'écran d\'accueil',
        icon: <Smartphone className="w-4 h-4 text-emerald-200" />,
        badge: 'Android APK / PWA',
      };
    }
    if (isIOS) {
      return {
        label: 'Installer sur iPhone / iPad',
        sublabel: 'Ajouter à l\'écran d\'accueil',
        icon: <Share2 className="w-4 h-4 text-sky-200" />,
        badge: 'iOS Safari',
      };
    }
    return {
      label: 'Installer l\'Application',
      sublabel: 'PWA Universelle',
      icon: <Download className="w-4 h-4 text-white" />,
      badge: '1-Clic',
    };
  };

  const config = getButtonConfig();

  // Sidebar variant (prominent vertical tile)
  if (variant === 'sidebar') {
    return (
      <>
        <div className={`p-3 rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-amber-500 text-white shadow-md shadow-orange-500/20 space-y-2 ${className}`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-200" />
              <span>{config.badge}</span>
            </span>
            <span className="text-[10px] font-medium text-white/80">PWA Universelle</span>
          </div>

          <div>
            <p className="text-xs font-bold leading-tight">{config.label}</p>
            <p className="text-[10px] text-white/80 leading-normal mt-0.5">
              Utilisation hors-ligne, fenêtre native et accès direct en 1 clic.
            </p>
          </div>

          <button
            onClick={handleInstallClick}
            className="w-full min-h-[38px] py-1.5 px-3 rounded-xl bg-white text-rose-800 hover:bg-orange-50 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
          >
            {config.icon}
            <span>Installer maintenant</span>
          </button>
        </div>

        {/* Instructions Guide Modal */}
        {showGuide && (
          <InstallGuideModal
            platform={platform}
            onClose={() => setShowGuide(false)}
          />
        )}
      </>
    );
  }

  // Header / Topbar variant
  return (
    <>
      <button
        onClick={handleInstallClick}
        title={config.label}
        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-orange-500/20 hover:scale-[1.02] active:scale-95 transition-all shrink-0 ${className}`}
      >
        {config.icon}
        <span className="hidden sm:inline">{config.label}</span>
        <span className="sm:hidden">Installer</span>
      </button>

      {/* Instructions Guide Modal */}
      {showGuide && (
        <InstallGuideModal
          platform={platform}
          onClose={() => setShowGuide(false)}
        />
      )}
    </>
  );
};

// Modal for guidance when browser requires manual tap (e.g. iOS Safari, Edge/Chrome menu)
const InstallGuideModal: React.FC<{ platform: string; onClose: () => void }> = ({
  platform,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-md shadow-rose-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Installation d'ExamForge
              </h3>
              <p className="text-[11px] text-slate-500">PWA Universelle (Windows 11 &amp; Android)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
          {platform === 'ios' ? (
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 space-y-2 text-sky-950">
              <p className="font-bold flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-sky-600" />
                <span>Sur iPhone &amp; iPad (Safari) :</span>
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-1">
                <li>Appuyez sur le bouton <strong>Partager</strong> (icône carré avec flèche vers le haut dans Safari).</li>
                <li>Faites défiler vers le bas et touchez <strong>Sur l'écran d'accueil</strong>.</li>
                <li>Confirmez en touchant <strong>Ajouter</strong> en haut à droite.</li>
              </ol>
            </div>
          ) : platform === 'windows' ? (
            <div className="p-4 rounded-2xl bg-orange-50 border border-orange-100 space-y-2 text-orange-950">
              <p className="font-bold flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-orange-600" />
                <span>Sur Windows 11 (Edge / Chrome) :</span>
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-1">
                <li>Cliquez sur l'icône <strong>Installer l'application</strong> située dans la barre d'adresse du navigateur (ou menu ⋮ &gt; Applications &gt; Installer ExamForge).</li>
                <li>ExamForge s'ouvrira dans sa propre fenêtre indépendante sur votre bureau avec barre des tâches Windows 11.</li>
              </ol>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-2 text-emerald-950">
              <p className="font-bold flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>Sur Android (Chrome / Navigateur tactile) :</span>
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-1">
                <li>Appuyez sur le menu du navigateur (les 3 points verticaux <strong>⋮</strong>).</li>
                <li>Sélectionnez <strong>Ajouter à l'écran d'accueil</strong> ou <strong>Installer l'application</strong>.</li>
                <li>L'icône ExamForge apparaîtra directement parmi vos applications mobiles Android.</li>
              </ol>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-800 block">✓ Mode Hors-Ligne</span>
              <span className="text-slate-500">Accès garanti sans connexion réseau</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-800 block">✓ Persistance Locale</span>
              <span className="text-slate-500">Cours &amp; Q&amp;A sauvegardés</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full min-h-[44px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
        >
          Compris, fermer
        </button>
      </div>
    </div>
  );
};
