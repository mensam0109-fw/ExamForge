import { MasterPage } from '../types';

/**
 * Creates high-resolution canvas render of SVG academic exam papers
 */
function renderSvgToDataUrl(svgString: string, width = 800, height = 1130): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const img = new Image();
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      // Draw white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };

    img.onerror = () => {
      // Fallback blank canvas
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#1e293b';
      ctx.font = '20px sans-serif';
      ctx.fillText('Academic Exam Page', 50, 100);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };

    img.src = url;
  });
}

export async function generateSampleMasterPages(): Promise<MasterPage[]> {
  // Page 1: Analyse I (Calculus) Examen Partiel Page 1
  const page1Svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#fff; font-family: ui-sans-serif, system-ui, sans-serif;">
      <!-- Bordure Principale -->
      <rect x="40" y="40" width="720" height="1050" fill="none" stroke="#cbd5e1" stroke-width="1.5" />
      <rect x="48" y="48" width="704" height="135" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" />
      
      <!-- En-tête Universitaire -->
      <text x="400" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#0f172a" letter-spacing="1">INSTITUT POLYTECHNIQUE DES SCIENCES &amp; TECHNOLOGIES</text>
      <text x="400" y="105" text-anchor="middle" font-size="13" font-weight="600" fill="#475569">DÉPARTEMENT DE MATHÉMATIQUES FONDAMENTALES</text>
      <text x="400" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#1e3a8a">ANALYSE I (MATH-18.01)</text>
      <text x="400" y="156" text-anchor="middle" font-size="14" font-weight="600" fill="#0284c7">EXAMEN PARTIEL DU PREMIER SEMESTRE</text>
      
      <!-- Bandeau Métadonnées -->
      <line x1="50" y1="195" x2="750" y2="195" stroke="#e2e8f0" stroke-width="2" />
      <text x="60" y="220" font-size="12" font-weight="700" fill="#334155">Date : 15 mars 2024</text>
      <text x="280" y="220" font-size="12" font-weight="700" fill="#334155">Durée : 1h30 (90 min)</text>
      <text x="500" y="220" font-size="12" font-weight="700" fill="#334155">Barème Total : 100 points</text>
      <text x="60" y="242" font-size="12" font-weight="700" fill="#334155">Enseignant : Prof. E. Vance</text>
      <text x="280" y="242" font-size="12" font-weight="700" fill="#334155">N° Étudiant : _________________</text>
      <text x="500" y="242" font-size="12" font-weight="700" fill="#334155">Page : 1 sur 3</text>
      <line x1="50" y1="255" x2="750" y2="255" stroke="#e2e8f0" stroke-width="2" />

      <!-- Consignes -->
      <rect x="60" y="270" width="680" height="55" fill="#f1f5f9" rx="4" />
      <text x="75" y="292" font-size="11" font-weight="700" fill="#1e293b">CONSIGNES :</text>
      <text x="75" y="310" font-size="11" fill="#475569">Répondre à toutes les questions dans les espaces réservés. Justifier avec soin chaque étape de calcul. Calculatrices non programmables autorisées.</text>

      <!-- Exercice 1 -->
      <text x="60" y="360" font-size="15" font-weight="700" fill="#0f172a">Exercice 1 : Limites &amp; Continuité [20 Points]</text>
      <text x="60" y="390" font-size="13" fill="#334155">(a) Déterminer la limite : lim(x &#8594; 0) [ sin(5x) / tan(3x) ] à l'aide de la règle de L'Hôpital ou de développements limités.</text>
      <line x1="60" y1="460" x2="740" y2="460" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="510" x2="740" y2="510" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <text x="60" y="555" font-size="13" fill="#334155">(b) Étudier la continuité en x = 3 de la fonction f(x) = { (x² - 9)/(x - 3) si x ≠ 3, et 6 si x = 3 }.</text>
      <line x1="60" y1="620" x2="740" y2="620" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      
      <!-- Exercice 2 -->
      <text x="60" y="680" font-size="15" font-weight="700" fill="#0f172a">Exercice 2 : Théorème des Accroissements Finis &amp; Optimisation [20 Points]</text>
      <text x="60" y="710" font-size="13" fill="#334155">Soit f(x) = x³ - 3x + 2 définie sur l'intervalle fermé [-2, 2].</text>
      <text x="60" y="735" font-size="13" fill="#334155">(a) Identifier tous les points critiques et préciser leur nature (minima locaux, maxima, points d'inflexion).</text>
      <line x1="60" y1="810" x2="740" y2="810" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="880" x2="740" y2="880" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="950" x2="740" y2="950" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      
      <!-- Pied de page -->
      <text x="400" y="1060" text-anchor="middle" font-size="11" fill="#94a3b8">MATH-18.01 Examen Partiel 2024-03-15 • Page 1 sur 3 • Tournez la page S.V.P.</text>
    </svg>
  `;

  // Page 2: Analyse I Page 2
  const page2Svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#fff; font-family: ui-sans-serif, system-ui, sans-serif;">
      <rect x="40" y="40" width="720" height="1050" fill="none" stroke="#cbd5e1" stroke-width="1.5" />
      <text x="60" y="75" font-size="12" font-weight="700" fill="#475569">MATH-18.01 : ANALYSE I — EXAMEN PARTIEL</text>
      <text x="740" y="75" text-anchor="end" font-size="12" font-weight="700" fill="#475569">PAGE 2 SUR 3</text>
      <line x1="50" y1="85" x2="750" y2="85" stroke="#cbd5e1" stroke-width="1" />

      <!-- Exercice 3 -->
      <text x="60" y="130" font-size="15" font-weight="700" fill="#0f172a">Exercice 3 : Techniques d'Intégration &amp; Changement de Variable [30 Points]</text>
      <text x="60" y="165" font-size="13" fill="#334155">(a) Calculer l'intégrale indéfinie : &#8747; (x² · e^(x³)) dx</text>
      <line x1="60" y1="260" x2="740" y2="260" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <text x="60" y="315" font-size="13" fill="#334155">(b) À l'aide d'une intégration par parties, déterminer : &#8747; x · cos(2x) dx</text>
      <line x1="60" y1="410" x2="740" y2="410" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <text x="60" y="465" font-size="13" fill="#334155">(c) Calculer l'intégrale définie : &#8747; [0 à &#960;/4] tan²(&#952;) sec²(&#952;) d&#952;</text>
      <line x1="60" y1="560" x2="740" y2="560" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <!-- Exercice 4 -->
      <text x="60" y="630" font-size="15" font-weight="700" fill="#0f172a">Exercice 4 : Calcul d'Aires entre Courbes [15 Points]</text>
      <text x="60" y="665" font-size="13" fill="#334155">Calculer l'aire géométrique comprise entre les paraboles y = x² - 2x et y = 4 - x².</text>
      <text x="60" y="690" font-size="12" fill="#64748b">Faire un schéma succinct et expliciter les bornes d'intégration.</text>
      <line x1="60" y1="800" x2="740" y2="800" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="900" x2="740" y2="900" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <text x="400" y="1060" text-anchor="middle" font-size="11" fill="#94a3b8">MATH-18.01 Examen Partiel 2024-03-15 • Page 2 sur 3 • Tournez la page S.V.P.</text>
    </svg>
  `;

  // Page 3: Analyse I Page 3
  const page3Svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#fff; font-family: ui-sans-serif, system-ui, sans-serif;">
      <rect x="40" y="40" width="720" height="1050" fill="none" stroke="#cbd5e1" stroke-width="1.5" />
      <text x="60" y="75" font-size="12" font-weight="700" fill="#475569">MATH-18.01 : ANALYSE I — EXAMEN PARTIEL</text>
      <text x="740" y="75" text-anchor="end" font-size="12" font-weight="700" fill="#475569">PAGE 3 SUR 3</text>
      <line x1="50" y1="85" x2="750" y2="85" stroke="#cbd5e1" stroke-width="1" />

      <!-- Exercice 5 -->
      <text x="60" y="130" font-size="15" font-weight="700" fill="#0f172a">Exercice 5 : Application Physique &amp; Pression Hydrostatique [15 Points]</text>
      <text x="60" y="165" font-size="13" fill="#334155">Une cuve cylindrique verticale de rayon R = 4 mètres et de hauteur H = 10 mètres est remplie d'eau (masse volumique &#961; = 1000 kg/m³).</text>
      <text x="60" y="195" font-size="13" fill="#334155">Déterminer le travail mécanique total requis pour pomper l'intégralité de l'eau au-dessus du bord supérieur de la cuve (prendre g = 9.8 m/s²).</text>
      <line x1="60" y1="310" x2="740" y2="310" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="410" x2="740" y2="410" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="510" x2="740" y2="510" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <!-- Boîte de fin d'examen -->
      <rect x="180" y="650" width="440" height="70" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5" rx="6" />
      <text x="400" y="680" text-anchor="middle" font-size="14" font-weight="800" fill="#065f46">&#8212; FIN DE L'ÉPREUVE D'ANALYSE I &#8212;</text>
      <text x="400" y="702" text-anchor="middle" font-size="11" fill="#047857">Veuillez vérifier que l'ensemble des 5 exercices a été traité avant la remise de la copie.</text>

      <text x="400" y="1060" text-anchor="middle" font-size="11" fill="#94a3b8">MATH-18.01 Examen Partiel 2024-03-15 • Page 3 sur 3 • Fin de l'épreuve</text>
    </svg>
  `;

  // Page 4: CAS PARTICULIER : 2 Interrogations sur la MÊME page !
  const page4Svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#fff; font-family: ui-sans-serif, system-ui, sans-serif;">
      <rect x="40" y="40" width="720" height="1050" fill="none" stroke="#cbd5e1" stroke-width="1.5" />
      
      <!-- HAUT DE PAGE : Interrogation A -->
      <rect x="48" y="48" width="704" height="490" fill="#fafafa" stroke="#e2e8f0" stroke-width="1" />
      <rect x="58" y="58" width="684" height="60" fill="#f0fdf4" stroke="#86efac" stroke-width="1" />
      <text x="400" y="82" text-anchor="middle" font-size="14" font-weight="800" fill="#166534">DÉPARTEMENT DE CHIMIE — CHIM 201 : CHIMIE ORGANIQUE I</text>
      <text x="400" y="103" text-anchor="middle" font-size="12" font-weight="700" fill="#15803d">INTERROGATION ÉCRITE N°1 : SUBSTITUTION NUCLÉOPHILE (SN1 / SN2)</text>
      
      <text x="70" y="140" font-size="11" font-weight="700" fill="#334155">Date : 02 avril 2024</text>
      <text x="280" y="140" font-size="11" font-weight="700" fill="#334155">Durée : 20 min</text>
      <text x="480" y="140" font-size="11" font-weight="700" fill="#334155">Barème : 25 points</text>
      <text x="620" y="140" font-size="11" font-weight="700" fill="#15803d">[ÉPREUVE A]</text>

      <text x="70" y="175" font-size="12" font-weight="700" fill="#0f172a">Q1. Comparer les vitesses relatives de substitution du 2-bromopropane et du 2-bromo-2-méthylpropane en milieu acétone aqueuse.</text>
      <line x1="70" y1="230" x2="730" y2="230" stroke="#cbd5e1" stroke-dasharray="3" />
      <text x="70" y="275" font-size="12" font-weight="700" fill="#0f172a">Q2. Représenter le mécanisme stéréochimique d'inversion pour la réaction du (R)-2-chlorobutane avec le méthanethiolate de sodium.</text>
      <line x1="70" y1="340" x2="730" y2="340" stroke="#cbd5e1" stroke-dasharray="3" />
      <line x1="70" y1="410" x2="730" y2="410" stroke="#cbd5e1" stroke-dasharray="3" />
      <text x="400" y="520" text-anchor="middle" font-size="10" font-weight="700" fill="#15803d">&#8212; FIN DE L'INTERROGATION ÉCRITE N°1 &#8212;</text>

      <!-- LIGNE VISUELLE DE DÉCOUPE / SCISSION (Ciseaux & Tirets) -->
      <line x1="40" y1="550" x2="760" y2="550" stroke="#e11d48" stroke-width="2.5" stroke-dasharray="8,5" />
      <circle cx="90" cy="550" r="14" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.5" />
      <text x="90" y="555" text-anchor="middle" font-size="14" fill="#e11d48">&#9986;</text>
      <rect x="280" y="538" width="240" height="24" rx="4" fill="#e11d48" />
      <text x="400" y="554" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">&#9986; LIGNE DE SCISSION / DÉCOUPE &#9986;</text>

      <!-- BAS DE PAGE : Interrogation B -->
      <rect x="48" y="570" width="704" height="490" fill="#fafafa" stroke="#e2e8f0" stroke-width="1" />
      <rect x="58" y="580" width="684" height="60" fill="#eff6ff" stroke="#93c5fd" stroke-width="1" />
      <text x="400" y="604" text-anchor="middle" font-size="14" font-weight="800" fill="#1e40af">DÉPARTEMENT DE CHIMIE — CHIM 201 : CHIMIE ORGANIQUE I</text>
      <text x="400" y="625" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">INTERROGATION ÉCRITE N°2 : STÉRÉOCHIMIE &amp; CHIRALITÉ</text>

      <text x="70" y="665" font-size="11" font-weight="700" fill="#334155">Date : 18 avril 2024</text>
      <text x="280" y="665" font-size="11" font-weight="700" fill="#334155">Durée : 20 min</text>
      <text x="480" y="665" font-size="11" font-weight="700" fill="#334155">Barème : 25 points</text>
      <text x="620" y="665" font-size="11" font-weight="700" fill="#2563eb">[ÉPREUVE B]</text>

      <text x="70" y="700" font-size="12" font-weight="700" fill="#0f172a">Q1. Attribuer les configurations absolues (R/S) selon les règles de Cahn-Ingold-Prelog aux centres asymétriques de l'acide (2R,3S)-tartrique.</text>
      <line x1="70" y1="760" x2="730" y2="760" stroke="#cbd5e1" stroke-dasharray="3" />
      <text x="70" y="810" font-size="12" font-weight="700" fill="#0f172a">Q2. Justifier pourquoi les composés méso sont dépourvus d'activité optique bien qu'ils possèdent des carbones asymétriques.</text>
      <line x1="70" y1="880" x2="730" y2="880" stroke="#cbd5e1" stroke-dasharray="3" />
      <line x1="70" y1="950" x2="730" y2="950" stroke="#cbd5e1" stroke-dasharray="3" />
      <text x="400" y="1035" text-anchor="middle" font-size="10" font-weight="700" fill="#2563eb">&#8212; FIN DE L'INTERROGATION ÉCRITE N°2 &#8212;</text>
    </svg>
  `;

  // Page 5: Physique Générale Examen Terminal Page 1
  const page5Svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#fff; font-family: ui-sans-serif, system-ui, sans-serif;">
      <rect x="40" y="40" width="720" height="1050" fill="none" stroke="#cbd5e1" stroke-width="1.5" />
      <rect x="48" y="48" width="704" height="135" fill="#fef2f2" stroke="#fca5a5" stroke-width="1" />
      
      <text x="400" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#991b1b">FACULTÉ DES SCIENCES PHYSIQUES</text>
      <text x="400" y="105" text-anchor="middle" font-size="13" font-weight="600" fill="#b91c1c">DÉPARTEMENT DE PHYSIQUE FONDAMENTALE</text>
      <text x="400" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#7f1d1d">PHYSIQUE 142 : ÉLECTROMAGNÉTISME &amp; OPTIQUE</text>
      <text x="400" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#dc2626">EXAMEN TERMINAL DE FIN D'ANNÉE</text>
      
      <line x1="50" y1="195" x2="750" y2="195" stroke="#e2e8f0" stroke-width="2" />
      <text x="60" y="220" font-size="12" font-weight="700" fill="#334155">Date : 12 mai 2024</text>
      <text x="280" y="220" font-size="12" font-weight="700" fill="#334155">Durée : 3h00</text>
      <text x="500" y="220" font-size="12" font-weight="700" fill="#334155">Barème Total : 120 points</text>
      <text x="60" y="242" font-size="12" font-weight="700" fill="#334155">Enseignant : Dr. A. Thorne</text>
      <text x="280" y="242" font-size="12" font-weight="700" fill="#334155">Code Cours : PHYS-142</text>
      <text x="500" y="242" font-size="12" font-weight="700" fill="#334155">Page : 1 sur 2</text>
      <line x1="50" y1="255" x2="750" y2="255" stroke="#e2e8f0" stroke-width="2" />

      <!-- Section A -->
      <text x="60" y="295" font-size="15" font-weight="700" fill="#0f172a">Section A : Théorème de Gauss &amp; Potentiel Électrique [40 Points]</text>
      <text x="60" y="330" font-size="13" fill="#334155">1. Un cylindre isolant plein infini de rayon R possède une densité volumique de charge uniforme &#961;.</text>
      <text x="60" y="355" font-size="13" fill="#334155">(a) En appliquant le théorème de Gauss, exprimer le champ électrique E(r) pour : (i) r &lt; R et (ii) r &#8805; R.</text>
      <line x1="60" y1="460" x2="740" y2="460" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="540" x2="740" y2="540" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <text x="60" y="610" font-size="13" fill="#334155">(b) Établir la continuité du potentiel électrique V(r) à la surface frontière r = R.</text>
      <line x1="60" y1="710" x2="740" y2="710" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="810" x2="740" y2="810" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="910" x2="740" y2="910" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <text x="400" y="1060" text-anchor="middle" font-size="11" fill="#94a3b8">PHYS-142 Examen Terminal 2024-05-12 • Page 1 sur 2 • Suite en Page 2</text>
    </svg>
  `;

  // Page 6: Physique Générale Examen Terminal Page 2
  const page6Svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#fff; font-family: ui-sans-serif, system-ui, sans-serif;">
      <rect x="40" y="40" width="720" height="1050" fill="none" stroke="#cbd5e1" stroke-width="1.5" />
      <text x="60" y="75" font-size="12" font-weight="700" fill="#475569">PHYS-142 : PHYSIQUE GÉNÉRALE — EXAMEN TERMINAL</text>
      <text x="740" y="75" text-anchor="end" font-size="12" font-weight="700" fill="#475569">PAGE 2 SUR 2</text>
      <line x1="50" y1="85" x2="750" y2="85" stroke="#cbd5e1" stroke-width="1" />

      <!-- Section B -->
      <text x="60" y="130" font-size="15" font-weight="700" fill="#0f172a">Section B : Loi de Faraday &amp; Équations de Maxwell [40 Points]</text>
      <text x="60" y="165" font-size="13" fill="#334155">2. Une spire circulaire de rayon a et de résistance R est plongée dans un champ magnétique variable B(t) = B0 · e^(-&#945;t) k.</text>
      <text x="60" y="195" font-size="13" fill="#334155">(a) Déterminer la force électromotrice induite (f.é.m.) e(t) en appliquant la loi de Faraday-Lenz.</text>
      <line x1="60" y1="290" x2="740" y2="290" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <text x="60" y="350" font-size="13" fill="#334155">(b) Évaluer l'énergie thermique totale dissipée par effet Joule dans la boucle de t = 0 à t &#8594; &#8734;.</text>
      <line x1="60" y1="460" x2="740" y2="460" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <!-- Section C -->
      <text x="60" y="530" font-size="15" font-weight="700" fill="#0f172a">Section C : Propagation des Ondes Électromagnétiques [40 Points]</text>
      <text x="60" y="565" font-size="13" fill="#334155">3. Énoncer les quatre équations de Maxwell dans le vide et établir l'équation de d'Alembert pour le champ électrique E.</text>
      <line x1="60" y1="670" x2="740" y2="670" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="60" y1="780" x2="740" y2="780" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="4" />

      <rect x="180" y="860" width="440" height="70" fill="#fef2f2" stroke="#ef4444" stroke-width="1.5" rx="6" />
      <text x="400" y="890" text-anchor="middle" font-size="14" font-weight="800" fill="#991b1b">&#8212; FIN DE L'EXAMEN TERMINAL DE PHYSIQUE &#8212;</text>
      <text x="400" y="912" text-anchor="middle" font-size="11" fill="#b91c1c">PHYS-142 Session de Printemps 2024 • Documents confidentiels de concours.</text>

      <text x="400" y="1060" text-anchor="middle" font-size="11" fill="#94a3b8">PHYS-142 Examen Terminal 2024-05-12 • Page 2 sur 2 • Fin de l'épreuve</text>
    </svg>
  `;

  // Render high-res images for all 6 pages
  const [img1, img2, img3, img4, img5, img6] = await Promise.all([
    renderSvgToDataUrl(page1Svg),
    renderSvgToDataUrl(page2Svg),
    renderSvgToDataUrl(page3Svg),
    renderSvgToDataUrl(page4Svg),
    renderSvgToDataUrl(page5Svg),
    renderSvgToDataUrl(page6Svg),
  ]);

  const samplePages: MasterPage[] = [
    {
      id: 'page_1',
      pageNumber: 1,
      originalFileName: 'Partiels_Printemps_Lot.pdf',
      originalFileType: 'pdf',
      originalPageNumber: 1,
      rotation: 0,
      imageDataUrl: img1,
      text: 'ANALYSE I (MATH-18.01) EXAMEN PARTIEL DU PREMIER SEMESTRE Date : 15 mars 2024 Durée : 90 min Barème Total : 100 points Enseignant : Prof. E. Vance Exercice 1 : Limites & Continuité [20 Points] Exercice 2 : Théorème des Accroissements Finis & Optimisation [20 Points]',
      width: 800,
      height: 1130,
    },
    {
      id: 'page_2',
      pageNumber: 2,
      originalFileName: 'Partiels_Printemps_Lot.pdf',
      originalFileType: 'pdf',
      originalPageNumber: 2,
      rotation: 0,
      imageDataUrl: img2,
      text: 'MATH-18.01 : ANALYSE I — EXAMEN PARTIEL PAGE 2 SUR 3 Exercice 3 : Techniques d Intégration & Changement de Variable [30 Points] Exercice 4 : Calcul d Aires entre Courbes [15 Points]',
      width: 800,
      height: 1130,
    },
    {
      id: 'page_3',
      pageNumber: 3,
      originalFileName: 'Partiels_Printemps_Lot.pdf',
      originalFileType: 'pdf',
      originalPageNumber: 3,
      rotation: 0,
      imageDataUrl: img3,
      text: 'MATH-18.01 : ANALYSE I — EXAMEN PARTIEL PAGE 3 SUR 3 Exercice 5 : Application Physique & Pression Hydrostatique [15 Points] FIN DE L ÉPREUVE D ANALYSE I',
      width: 800,
      height: 1130,
    },
    {
      id: 'page_4',
      pageNumber: 4,
      originalFileName: 'Interrogations_Chimie_Groupees.docx',
      originalFileType: 'docx',
      originalPageNumber: 1,
      rotation: 0,
      imageDataUrl: img4,
      text: 'DÉPARTEMENT DE CHIMIE — CHIM 201 : CHIMIE ORGANIQUE I INTERROGATION ÉCRITE N°1 : SUBSTITUTION NUCLÉOPHILE (SN1 / SN2) Date : 02 avril 2024 Barème : 25 points --- LIGNE DE SCISSION / DÉCOUPE --- INTERROGATION ÉCRITE N°2 : STÉRÉOCHIMIE & CHIRALITÉ Date : 18 avril 2024 Barème : 25 points FIN DE L INTERROGATION ÉCRITE N°2',
      width: 800,
      height: 1130,
      hasSplitBoundary: true,
      splitYPercent: 49,
    },
    {
      id: 'page_5',
      pageNumber: 5,
      originalFileName: 'Partiels_Printemps_Lot.pdf',
      originalFileType: 'pdf',
      originalPageNumber: 4,
      rotation: 0,
      imageDataUrl: img5,
      text: 'FACULTÉ DES SCIENCES PHYSIQUES DÉPARTEMENT DE PHYSIQUE FONDAMENTALE PHYSIQUE 142 : ÉLECTROMAGNÉTISME & OPTIQUE EXAMEN TERMINAL Date : 12 mai 2024 Durée : 3h00 Barème Total : 120 points Enseignant : Dr. A. Thorne Code Cours : PHYS-142 Section A : Théorème de Gauss & Potentiel Électrique [40 Points]',
      width: 800,
      height: 1130,
      autoStraightened: true,
    },
    {
      id: 'page_6',
      pageNumber: 6,
      originalFileName: 'Partiels_Printemps_Lot.pdf',
      originalFileType: 'pdf',
      originalPageNumber: 5,
      rotation: 0,
      imageDataUrl: img6,
      text: 'PHYS-142 : PHYSIQUE GÉNÉRALE — EXAMEN TERMINAL PAGE 2 SUR 2 Section B : Loi de Faraday & Équations de Maxwell [40 Points] Section C : Propagation des Ondes Électromagnétiques [40 Points] FIN DE L EXAMEN TERMINAL DE PHYSIQUE',
      width: 800,
      height: 1130,
      autoStraightened: true,
    },
  ];

  return samplePages;
}
