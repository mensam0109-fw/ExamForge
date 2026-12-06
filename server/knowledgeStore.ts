import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const KNOWLEDGE_FILE = path.join(DATA_DIR, 'knowledge-base.json');
const CHAT_FILE = path.join(DATA_DIR, 'chat-history.json');

export interface CourseDocument {
  id: string;
  subjectId: string;
  name: string;
  originalName: string;
  fileType: 'pdf' | 'docx' | 'doc' | 'image';
  uploadedAt: string;
  size: number;
  pageCount?: number;
  summary?: string;
  keyConcepts?: string[];
  extractedText?: string;
  previewImageDataUrl?: string;
}

export interface SubjectKnowledge {
  id: string;
  name: string;
  code?: string;
  color?: string; // blue, indigo, emerald, violet, amber, rose
  description?: string;
  createdAt: string;
  documentsCount?: number;
  documents: CourseDocument[];
}

export interface TutorChatMessage {
  id: string;
  subjectId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: {
    docName: string;
    excerpt: string;
  }[];
}

// Initial academic university reference seed
const INITIAL_SUBJECTS: SubjectKnowledge[] = [
  {
    id: 'subj_math',
    name: 'Mathématiques & Analyse',
    code: 'MATH-101',
    color: 'indigo',
    description: 'Calcul infinitésimal, développements limités, théorème de la bijection, calcul intégral et probabilités continues.',
    createdAt: new Date().toISOString(),
    documentsCount: 2,
    documents: [
      {
        id: 'doc_math_1',
        subjectId: 'subj_math',
        name: 'Chapitre 1 : Analyse Locale & Développements Limités',
        originalName: 'Ch1_Developpements_Limites.pdf',
        fileType: 'pdf',
        uploadedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        size: 245000,
        pageCount: 14,
        summary: 'Formules de Taylor-Young, développements limités usuels au voisinage de 0 (sin(u) = u - u^3/6 + o(u^3), exp(u) = 1 + u + u^2/2), méthode de calcul de limites indéterminées et asymptotes.',
        keyConcepts: ['Taylor-Young', 'Développement Limité', 'Équivalents usuels', 'Calcul de limites', 'Ordre prépondérant'],
        extractedText: `COURS D'ANALYSE - CHAPITRE 1 : DÉVELOPPEMENTS LIMITÉS
1. Définition : Soit f une fonction définie au voisinage de 0. f admet un DL d'ordre n au voisinage de 0 s'il existe un polynôme P_n de degré <= n tel que f(x) = P_n(x) + o(x^n).
2. Développements usuels en 0 :
- sin(x) = x - x^3/6 + x^5/120 + o(x^5)
- cos(x) = 1 - x^2/2 + x^4/24 + o(x^4)
- exp(x) = 1 + x + x^2/2 + x^3/6 + o(x^3)
- ln(1+x) = x - x^2/2 + x^3/3 - x^4/4 + o(x^4)
- 1/(1-x) = 1 + x + x^2 + x^3 + o(x^3)
3. Règle fondamentale : Pour calculer une limite de forme (f(x) - g(x)) / x^n, il est impératif de pousser le développement limité jusqu'à l'ordre n du dénominateur. Ne jamais soustraire d'équivalents.`,
      },
      {
        id: 'doc_math_2',
        subjectId: 'subj_math',
        name: 'Chapitre 4 : Probabilités Continues & Loi Normale',
        originalName: 'Ch4_Lois_Normales_Centrees.docx',
        fileType: 'docx',
        uploadedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        size: 182000,
        pageCount: 10,
        summary: 'Loi normale générale N(μ, σ^2), théorème central limite, transformation centrée réduite Z = (X - μ) / σ, utilisation de la table normale standard Phi(z) et calculs de probabilités P(X > k).',
        keyConcepts: ['Loi Normale', 'Variable centrée réduite Z', 'Espérance μ', 'Écart-type σ', 'Table de Gauss'],
        extractedText: `COURS DE PROBABILITÉS - CHAPITRE 4 : LOI NORMALE & CENTRAGE-RÉDUCTION
1. Transformation de Gauss :
Si X suit la loi normale N(μ, σ^2), alors la variable aléatoire Z définie par :
Z = (X - μ) / σ
suit la loi normale standard N(0, 1).
2. Calcul des probabilités :
Pour tout réel k :
P(X <= k) = P(Z <= (k - μ) / σ) = Phi((k - μ) / σ)
P(X > k) = 1 - P(X <= k) = 1 - Phi((k - μ) / σ)
3. Exemple canonique d'application :
Pour μ = 140 000 et σ = 6 000, la probabilité P(X > 152 000) s'obtient avec :
Z = (152 000 - 140 000) / 6 000 = 12 000 / 6 000 = 2.00
D'où P(X > 152 000) = 1 - Phi(2.00) = 1 - 0.9772 = 0.0228 (soit 2.28%).`,
      },
    ],
  },
  {
    id: 'subj_droit',
    name: 'Droit Civil & Obligations',
    code: 'DRT-201',
    color: 'emerald',
    description: 'Théorie générale du contrat, responsabilité civile extracontractuelle, préjudice, faute, causalité et syllogisme juridique.',
    createdAt: new Date().toISOString(),
    documentsCount: 1,
    documents: [
      {
        id: 'doc_droit_1',
        subjectId: 'subj_droit',
        name: 'Méthodologie du Cas Pratique & Responsabilité Civile',
        originalName: 'Methodologie_Cas_Pratique_Droit.pdf',
        fileType: 'pdf',
        uploadedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        size: 310000,
        pageCount: 18,
        summary: 'Architecture du syllogisme juridique (Majeure, Mineure, Conclusion), conditions de la responsabilité extracontractuelle (Art. 1240 du Code civil) : faute, préjudice direct et certain, lien de causalité.',
        keyConcepts: ['Syllogisme juridique', 'Article 1240 C. civ.', 'Faute', 'Préjudice certain', 'Lien de causalité'],
        extractedText: `DROIT DES OBLIGATIONS - MÉTHODOLOGIE DU CAS PRATIQUE
1. Le Syllogisme Juridique en 3 étapes :
- Majeure : Règle de droit générale et abstraite (textes légaux, arrêts de principe de la Cour de cassation).
- Mineure : Qualification juridique rigoureuse des faits de l'espèce.
- Conclusion : Application de la règle aux faits pour apporter une réponse juridique précise.
2. Responsabilité Extracontractuelle (ex-Art. 1382, auj. Art. 1240 C. civ.) :
"Tout fait quelconque de l'homme, qui cause à autrui un dommage, oblige celui par la faute duquel il est arrivé, à le réparer."
Trois conditions cumulatives exigées par la jurisprudence :
1) Une faute (élément matériel et illicéité).
2) Un préjudice (certain, direct, légitime).
3) Un lien de causalité direct et certain entre la faute et le dommage.`,
      },
    ],
  },
  {
    id: 'subj_phys',
    name: 'Physique & Électromagnétisme',
    code: 'PHYS-301',
    color: 'blue',
    description: 'Électrostatique, théorème de Gauss, équations de Maxwell, potentiels et induction électromagnétique.',
    createdAt: new Date().toISOString(),
    documentsCount: 1,
    documents: [
      {
        id: 'doc_phys_1',
        subjectId: 'subj_phys',
        name: 'Électrostatique Vectorielle & Théorème de Gauss',
        originalName: 'Electrostatique_Theoreme_Gauss.pdf',
        fileType: 'pdf',
        uploadedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
        size: 290000,
        pageCount: 12,
        summary: 'Étude des symétries et invariances d\'une distribution de charges, choix de la surface fermée de Gauss, calcul du flux électrostatique Phi = Q_int / epsilon_0 et continuité du champ.',
        keyConcepts: ['Théorème de Gauss', 'Invariance par rotation', 'Symétrie sphérique', 'Densité volumique de charge rho', 'Continuité de E'],
        extractedText: `ÉLECTROMAGNÉTISME - THÉORÈME DE GAUSS
1. Énoncé : Le flux sortant du champ électrostatique E à travers une surface fermée S est égal à la charge totale intérieure divisée par la permittivité du vide :
Flux Phi = intégrale fermée de E . dS = Q_interieure / epsilon_0
2. Méthodologie en 4 temps :
1) Analyse des symétries et invariances pour déterminer la direction de E et les variables d'espace dont dépend sa norme.
2) Choix d'une surface fermée de Gauss adaptée à la géométrie (sphère concentrique, cylindre de Gauss).
3) Calcul du flux sortant : Phi = E(r) * Surface(S).
4) Calcul de la charge intérieure Q_int et égalisation pour déduire l'expression analytique de E(r).`,
      },
    ],
  },
];

// Ensure persistence directory and files exist
export function initKnowledgeStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(KNOWLEDGE_FILE)) {
      fs.writeFileSync(KNOWLEDGE_FILE, JSON.stringify(INITIAL_SUBJECTS, null, 2), 'utf-8');
      console.log('[KnowledgeStore] Base de connaissances initialisée avec les matières académiques de référence.');
    }

    if (!fs.existsSync(CHAT_FILE)) {
      fs.writeFileSync(CHAT_FILE, JSON.stringify({}, null, 2), 'utf-8');
    }
  } catch (err: any) {
    console.error('[KnowledgeStore] Erreur initialisation dossier de données :', err.message);
  }
}

// Load all subjects from disk
export function getAllSubjects(): SubjectKnowledge[] {
  try {
    initKnowledgeStore();
    if (!fs.existsSync(KNOWLEDGE_FILE)) return INITIAL_SUBJECTS;
    const raw = fs.readFileSync(KNOWLEDGE_FILE, 'utf-8');
    const subjects: SubjectKnowledge[] = JSON.parse(raw);
    return subjects.map((s) => ({
      ...s,
      documentsCount: s.documents ? s.documents.length : 0,
    }));
  } catch (err: any) {
    console.error('[KnowledgeStore] Erreur lecture matières :', err.message);
    return INITIAL_SUBJECTS;
  }
}

// Get subject by ID
export function getSubjectById(subjectId: string): SubjectKnowledge | null {
  const subjects = getAllSubjects();
  return subjects.find((s) => s.id === subjectId) || null;
}

// Save subjects list to disk
export function saveSubjects(subjects: SubjectKnowledge[]): void {
  try {
    initKnowledgeStore();
    fs.writeFileSync(KNOWLEDGE_FILE, JSON.stringify(subjects, null, 2), 'utf-8');
  } catch (err: any) {
    console.error('[KnowledgeStore] Erreur sauvegarde matières :', err.message);
  }
}

// Create new subject
export function createSubject(data: {
  name: string;
  code?: string;
  description?: string;
  color?: string;
}): SubjectKnowledge {
  const subjects = getAllSubjects();
  const newSubject: SubjectKnowledge = {
    id: `subj_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: data.name,
    code: data.code || `UE-${Math.floor(100 + Math.random() * 900)}`,
    description: data.description || 'Matière et ressources académiques.',
    color: data.color || 'indigo',
    createdAt: new Date().toISOString(),
    documentsCount: 0,
    documents: [],
  };

  subjects.push(newSubject);
  saveSubjects(subjects);
  return newSubject;
}

// Delete subject and its chat history
export function deleteSubject(subjectId: string): boolean {
  let subjects = getAllSubjects();
  const initialLen = subjects.length;
  subjects = subjects.filter((s) => s.id !== subjectId);
  saveSubjects(subjects);

  // Clear chat history for this subject
  clearSubjectChat(subjectId);

  return subjects.length < initialLen;
}

// Add course document to subject
export function addDocumentToSubject(
  subjectId: string,
  docData: {
    name: string;
    originalName: string;
    fileType: 'pdf' | 'docx' | 'doc' | 'image';
    size: number;
    pageCount?: number;
    summary?: string;
    keyConcepts?: string[];
    extractedText?: string;
    previewImageDataUrl?: string;
  }
): CourseDocument | null {
  const subjects = getAllSubjects();
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) return null;

  const newDoc: CourseDocument = {
    id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    subjectId,
    name: docData.name || docData.originalName,
    originalName: docData.originalName,
    fileType: docData.fileType,
    uploadedAt: new Date().toISOString(),
    size: docData.size,
    pageCount: docData.pageCount || 1,
    summary: docData.summary || 'Document de cours indexé et mémorisé dans la base de connaissances.',
    keyConcepts: docData.keyConcepts || ['Notions clés', 'Cours de référence'],
    extractedText: docData.extractedText || '',
    previewImageDataUrl: docData.previewImageDataUrl,
  };

  if (!Array.isArray(subject.documents)) {
    subject.documents = [];
  }
  subject.documents.push(newDoc);
  subject.documentsCount = subject.documents.length;

  saveSubjects(subjects);
  return newDoc;
}

// Delete course document from subject
export function deleteDocumentFromSubject(subjectId: string, docId: string): boolean {
  const subjects = getAllSubjects();
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject || !Array.isArray(subject.documents)) return false;

  const initialLen = subject.documents.length;
  subject.documents = subject.documents.filter((d) => d.id !== docId);
  subject.documentsCount = subject.documents.length;

  saveSubjects(subjects);
  return subject.documents.length < initialLen;
}

// Load chat history for a subject
export function getSubjectChat(subjectId: string): TutorChatMessage[] {
  try {
    initKnowledgeStore();
    if (!fs.existsSync(CHAT_FILE)) return [];
    const raw = fs.readFileSync(CHAT_FILE, 'utf-8');
    const allChats: Record<string, TutorChatMessage[]> = JSON.parse(raw);
    return allChats[subjectId] || [];
  } catch (err: any) {
    console.error('[KnowledgeStore] Erreur lecture historique chat :', err.message);
    return [];
  }
}

// Append message to chat history
export function appendChatMessage(subjectId: string, message: TutorChatMessage): void {
  try {
    initKnowledgeStore();
    let allChats: Record<string, TutorChatMessage[]> = {};
    if (fs.existsSync(CHAT_FILE)) {
      allChats = JSON.parse(fs.readFileSync(CHAT_FILE, 'utf-8'));
    }
    if (!Array.isArray(allChats[subjectId])) {
      allChats[subjectId] = [];
    }
    allChats[subjectId].push(message);
    fs.writeFileSync(CHAT_FILE, JSON.stringify(allChats, null, 2), 'utf-8');
  } catch (err: any) {
    console.error('[KnowledgeStore] Erreur sauvegarde message chat :', err.message);
  }
}

// Clear chat history for a subject
export function clearSubjectChat(subjectId: string): void {
  try {
    initKnowledgeStore();
    if (!fs.existsSync(CHAT_FILE)) return;
    const allChats: Record<string, TutorChatMessage[]> = JSON.parse(fs.readFileSync(CHAT_FILE, 'utf-8'));
    delete allChats[subjectId];
    fs.writeFileSync(CHAT_FILE, JSON.stringify(allChats, null, 2), 'utf-8');
  } catch (err: any) {
    console.error('[KnowledgeStore] Erreur effacement chat :', err.message);
  }
}

// Get compiled course context for AI prompt
export function getSubjectCourseContext(subjectId: string): string {
  const subject = getSubjectById(subjectId);
  if (!subject || !subject.documents || subject.documents.length === 0) {
    return '';
  }

  return subject.documents
    .map((doc, idx) => {
      const concepts = doc.keyConcepts?.length ? `Concepts : ${doc.keyConcepts.join(', ')}` : '';
      const summary = doc.summary ? `Synthèse : ${doc.summary}` : '';
      const excerpt = doc.extractedText ? `Extrait de texte :\n${doc.extractedText.slice(0, 3000)}` : '';
      return `--- DOCUMENT #${idx + 1} : "${doc.name}" (${doc.originalName}) ---\n${concepts}\n${summary}\n${excerpt}`;
    })
    .join('\n\n');
}
