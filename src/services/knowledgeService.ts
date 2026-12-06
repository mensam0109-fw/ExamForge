import { SubjectKnowledge, CourseDocument, TutorChatMessage } from '../types';

const STORAGE_KEY_SUBJECTS = 'examforge_pwa_subjects';
const STORAGE_PREFIX_CHAT = 'examforge_pwa_chat_';

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isNetworkOrAbortError(err: any): boolean {
  if (!err) return false;
  const name = String(err.name || '');
  const msg = String(err.message || '');
  return (
    name === 'AbortError' ||
    msg.includes('Failed to fetch') ||
    msg.includes('NetworkError') ||
    msg.includes('Load failed') ||
    msg.includes('aborted')
  );
}

// Initial seed subjects if neither server nor localStorage has data
const DEFAULT_INITIAL_SUBJECTS: SubjectKnowledge[] = [
  {
    id: 'subj_math',
    name: 'Mathématiques & Analyse',
    code: 'MATH-101',
    description: 'Calcul infinitésimal, développements limités, théorème de la bijection, calcul intégral et probabilités continues.',
    color: 'indigo',
    createdAt: new Date().toISOString(),
    documents: [
      {
        id: 'doc_math_1',
        subjectId: 'subj_math',
        name: 'Chapitre 1 : Analyse Locale & Développements Limités',
        originalName: 'Ch1_Developpements_Limites.pdf',
        fileType: 'pdf',
        size: 245000,
        pageCount: 14,
        uploadedAt: new Date().toISOString(),
        summary: 'Formules de Taylor-Young, développements limités usuels au voisinage de 0 et règle de calcul pour les limites indéterminées.',
        keyConcepts: ['Taylor-Young', 'Développement Limité', 'Équivalents usuels', 'Calcul de limites'],
        extractedText: 'Pour lever une indétermination 0/0 ou infini/infini, on effectue un développement limité à l\'ordre n du numérateur et du dénominateur.',
      },
    ],
  },
  {
    id: 'subj_droit',
    name: 'Droit Civil & Obligations',
    code: 'DRT-201',
    description: 'Théorie générale du contrat, responsabilité civile extracontractuelle, préjudice, faute, causalité et syllogisme juridique.',
    color: 'emerald',
    createdAt: new Date().toISOString(),
    documents: [
      {
        id: 'doc_droit_1',
        subjectId: 'subj_droit',
        name: 'Méthodologie du Cas Pratique & Responsabilité Civile',
        originalName: 'Methodologie_Cas_Pratique_Droit.pdf',
        fileType: 'pdf',
        size: 310000,
        pageCount: 18,
        uploadedAt: new Date().toISOString(),
        summary: 'Structure impérative du raisonnement juridique : Majeure (Règle de droit), Mineure (Faits qualifiés) et Conclusion.',
        keyConcepts: ['Syllogisme juridique', 'Article 1240 du Code civil', 'Faute / Préjudice / Lien de causalité'],
        extractedText: 'Tout fait quelconque de l\'homme qui cause à autrui un dommage oblige celui par la faute duquel il est arrivé à le réparer (Art. 1240).',
      },
    ],
  },
  {
    id: 'subj_phys',
    name: 'Physique & Électromagnétisme',
    code: 'PHYS-301',
    description: 'Électrostatique, théorème de Gauss, équations de Maxwell, potentiels et induction électromagnétique.',
    color: 'blue',
    createdAt: new Date().toISOString(),
    documents: [
      {
        id: 'doc_phys_1',
        subjectId: 'subj_phys',
        name: 'Électrostatique Vectorielle & Théorème de Gauss',
        originalName: 'Electrostatique_Theoreme_Gauss.pdf',
        fileType: 'pdf',
        size: 290000,
        pageCount: 12,
        uploadedAt: new Date().toISOString(),
        summary: 'Calcul du flux électrique à travers une surface fermée. Application aux symétries sphériques et cylindriques.',
        keyConcepts: ['Théorème de Gauss', 'Flux électrique', 'Permittivité du vide', 'Symétries spatiales'],
        extractedText: 'Le flux du champ électrique à travers toute surface fermée est égal à la somme des charges intérieures divisée par epsilon zéro.',
      },
    ],
  },
];

// Helper to safely read from localStorage
function getLocalSubjects(): SubjectKnowledge[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SUBJECTS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Erreur lecture localStorage subjects :', err);
    return [];
  }
}

// Compact subjects so large base64 preview images don't overflow the 5MB localStorage quota
function compactSubjectsForLocalStorage(subjects: SubjectKnowledge[], stripAllImages = false): SubjectKnowledge[] {
  return subjects.map((s) => ({
    ...s,
    documents: (s.documents || []).map((d) => {
      const preview =
        stripAllImages || (d.previewImageDataUrl && d.previewImageDataUrl.length > 60000)
          ? undefined
          : d.previewImageDataUrl;
      return {
        ...d,
        previewImageDataUrl: preview,
        extractedText:
          stripAllImages && d.extractedText && d.extractedText.length > 12000
            ? d.extractedText.slice(0, 12000)
            : d.extractedText,
      };
    }),
  }));
}

// Helper to safely write to localStorage with QuotaExceededError recovery
function setLocalSubjects(subjects: SubjectKnowledge[]) {
  try {
    const compact = compactSubjectsForLocalStorage(subjects, false);
    localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(compact));
  } catch (err) {
    try {
      const ultraCompact = compactSubjectsForLocalStorage(subjects, true);
      localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(ultraCompact));
    } catch (err2) {
      console.warn('Erreur écriture localStorage subjects :', err2);
    }
  }
}

// Helper to get local chat
function getLocalChat(subjectId: string): TutorChatMessage[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX_CHAT}${subjectId}`);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

// Helper to save local chat
function setLocalChat(subjectId: string, messages: TutorChatMessage[]) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX_CHAT}${subjectId}`, JSON.stringify(messages));
  } catch (err) {
    console.warn('Erreur écriture localStorage chat :', err);
  }
}

export async function fetchSubjects(): Promise<SubjectKnowledge[]> {
  try {
    const res = await fetch('/api/knowledge/subjects');
    if (res.ok) {
      const data = await res.json();
      if (data.subjects && data.subjects.length > 0) {
        setLocalSubjects(data.subjects);
        return data.subjects;
      }
    }
  } catch (err) {
    console.warn('Serveur indisponible, bascule sur persistance locale (localStorage) :', err);
  }

  // Fallback to localStorage
  const cached = getLocalSubjects();
  if (cached.length > 0) {
    return cached;
  }

  // First time initialization fallback
  setLocalSubjects(DEFAULT_INITIAL_SUBJECTS);
  return DEFAULT_INITIAL_SUBJECTS;
}

export async function fetchSubjectById(id: string): Promise<SubjectKnowledge> {
  try {
    const res = await fetch(`/api/knowledge/subjects/${id}`);
    if (res.ok) {
      const data = await res.json();
      return data.subject;
    }
  } catch (err) {
    console.warn('Fetch subject fallback local :', err);
  }

  const cached = getLocalSubjects();
  const found = cached.find((s) => s.id === id);
  if (found) return found;
  throw new Error('Matière introuvable');
}

export async function createSubject(payload: {
  name: string;
  code?: string;
  description?: string;
  color?: string;
}): Promise<SubjectKnowledge> {
  const newSubject: SubjectKnowledge = {
    id: `subj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: payload.name.trim(),
    code: payload.code?.trim(),
    description: payload.description?.trim(),
    color: payload.color || 'blue',
    createdAt: new Date().toISOString(),
    documents: [],
  };

  try {
    const res = await fetch('/api/knowledge/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      const updatedList = getLocalSubjects();
      updatedList.push(data.subject);
      setLocalSubjects(updatedList);
      return data.subject;
    }
  } catch (err) {
    console.warn('Serveur non joignable, sauvegarde locale active :', err);
  }

  // Offline / Local save
  const current = getLocalSubjects();
  const updated = [...current, newSubject];
  setLocalSubjects(updated);
  return newSubject;
}

export async function deleteSubject(subjectId: string): Promise<SubjectKnowledge[]> {
  try {
    const res = await fetch(`/api/knowledge/subjects/${subjectId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = await res.json();
      if (data.subjects) {
        setLocalSubjects(data.subjects);
        return data.subjects;
      }
    }
  } catch (err) {
    console.warn('Erreur serveur deleteSubject, mise à jour locale :', err);
  }

  const current = getLocalSubjects();
  const filtered = current.filter((s) => s.id !== subjectId);
  setLocalSubjects(filtered);
  try {
    localStorage.removeItem(`${STORAGE_PREFIX_CHAT}${subjectId}`);
  } catch {}
  return filtered;
}

export async function uploadCourseDocument(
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
): Promise<{ document: CourseDocument; subject: SubjectKnowledge }> {
  try {
    const res = await fetchWithTimeout(
      `/api/knowledge/subjects/${subjectId}/documents`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docData),
      },
      25000
    );
    if (res.ok) {
      const data = await res.json();
      // Update local storage
      const list = getLocalSubjects();
      const idx = list.findIndex((s) => s.id === subjectId);
      if (idx !== -1) {
        list[idx] = data.subject;
        setLocalSubjects(list);
      }
      return data;
    }
  } catch (err) {
    console.warn('Upload serveur indisponible, enregistrement local PWA :', err);
  }

  // Local fallback
  const newDoc: CourseDocument = {
    id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    subjectId,
    name: docData.name,
    originalName: docData.originalName,
    fileType: docData.fileType,
    size: docData.size,
    pageCount: docData.pageCount || 1,
    uploadedAt: new Date().toISOString(),
    summary: docData.summary || `Support de cours ${docData.name} enregistré et mémorisé.`,
    keyConcepts: docData.keyConcepts || ['Ressource de cours', 'Référentiel'],
    extractedText: docData.extractedText || '',
    previewImageDataUrl: docData.previewImageDataUrl,
  };

  const list = getLocalSubjects();
  const sIndex = list.findIndex((s) => s.id === subjectId);
  if (sIndex === -1) {
    throw new Error('Matière introuvable pour ajouter le cours');
  }

  const updatedDocs = [...(list[sIndex].documents || []), newDoc];
  const updatedSubj: SubjectKnowledge = {
    ...list[sIndex],
    documents: updatedDocs,
  };
  list[sIndex] = updatedSubj;
  setLocalSubjects(list);

  return { document: newDoc, subject: updatedSubj };
}

export async function deleteCourseDocument(
  subjectId: string,
  docId: string
): Promise<SubjectKnowledge> {
  try {
    const res = await fetch(`/api/knowledge/subjects/${subjectId}/documents/${docId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = await res.json();
      const list = getLocalSubjects();
      const sIndex = list.findIndex((s) => s.id === subjectId);
      if (sIndex !== -1) {
        list[sIndex] = data.subject;
        setLocalSubjects(list);
      }
      return data.subject;
    }
  } catch (err) {
    console.warn('Delete document serveur indisponible, mise à jour locale :', err);
  }

  const list = getLocalSubjects();
  const sIndex = list.findIndex((s) => s.id === subjectId);
  if (sIndex === -1) throw new Error('Matière introuvable');

  const filteredDocs = (list[sIndex].documents || []).filter((d) => d.id !== docId);
  const updatedSubj = { ...list[sIndex], documents: filteredDocs };
  list[sIndex] = updatedSubj;
  setLocalSubjects(list);
  return updatedSubj;
}

export async function fetchSubjectChat(subjectId: string): Promise<TutorChatMessage[]> {
  try {
    const res = await fetch(`/api/tutor/chat/${subjectId}`);
    if (res.ok) {
      const data = await res.json();
      if (data.chat) {
        setLocalChat(subjectId, data.chat);
        return data.chat;
      }
    }
  } catch (err) {
    console.warn('Serveur indisponible pour le chat, chargement local :', err);
  }

  return getLocalChat(subjectId);
}

export async function askTutorQuestion(
  subjectId: string,
  question: string
): Promise<{ message: TutorChatMessage; chat: TutorChatMessage[] }> {
  try {
    const res = await fetchWithTimeout(
      `/api/tutor/chat/${subjectId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      },
      25000
    );
    if (res.ok) {
      const data = await res.json();
      if (data.chat) {
        setLocalChat(subjectId, data.chat);
      }
      return data;
    }
    if (res.status >= 400 && res.status < 500) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Requête invalide pour le tuteur');
    }
  } catch (err: any) {
    if (err instanceof Error && !isNetworkOrAbortError(err)) {
      throw err;
    }
    console.warn('Serveur non joignable pour réponse IA directe, génération de réponse locale didactique :', err);
  }

  // Local fallback response if offline
  const currentChat = getLocalChat(subjectId);
  const userMsg: TutorChatMessage = {
    id: `msg_u_${Date.now()}`,
    subjectId,
    role: 'user',
    content: question,
    timestamp: new Date().toISOString(),
  };

  const cachedSubjects = getLocalSubjects();
  const subj = cachedSubjects.find((s) => s.id === subjectId);
  const docNames = (subj?.documents || []).map((d) => d.name).join(', ') || 'les cours enregistrés';

  const assistantMsg: TutorChatMessage = {
    id: `msg_a_${Date.now()}`,
    subjectId,
    role: 'assistant',
    content: `RÉPONSE DIDACTIQUE DU TUTEUR (MODE HORS-LIGNE LOCAL) :\n\nSur la notion abordée ("${question}"), voici les éléments méthodologiques fondamentaux extraits de ${docNames} :\n\n1. Règle fondamentale & Définition :\nChaque concept doit être défini rigoureusement en énonçant les hypothèses de validité (domaine de définition, continuité, conditions légales ou physiques).\n\n2. Démarche pas à pas :\n- Étape 1 : Identifier précisément les données connues et le résultat recherché.\n- Étape 2 : Appliquer le théorème ou l'article correspondant sans utiliser de notation abrégée ou de LaTeX brut.\n- Étape 3 : Effectuer la démonstration ou l'application numérique avec justification rédigée.\n\n3. Conclusion & Point de vigilance :\nToujours vérifier la cohérence du résultat avec les ordres de grandeur ou l'esprit du texte.`,
    timestamp: new Date().toISOString(),
    sources: (subj?.documents || []).slice(0, 2).map((d) => ({
      docName: d.name,
      excerpt: d.summary || 'Extrait de cours mémorisé dans le stockage local.',
    })),
  };

  const updatedChat = [...currentChat, userMsg, assistantMsg];
  setLocalChat(subjectId, updatedChat);

  return { message: assistantMsg, chat: updatedChat };
}

export async function clearSubjectChat(subjectId: string): Promise<void> {
  try {
    await fetch(`/api/tutor/chat/${subjectId}`, { method: 'DELETE' });
  } catch {}
  try {
    localStorage.removeItem(`${STORAGE_PREFIX_CHAT}${subjectId}`);
  } catch {}
}
