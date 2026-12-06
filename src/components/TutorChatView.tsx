import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  BookOpen, 
  Trash2, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  CornerDownLeft, 
  Layers, 
  GraduationCap, 
  ArrowRight, 
  Copy, 
  Check, 
  Info,
  Clock,
  ExternalLink
} from 'lucide-react';
import { SubjectKnowledge, TutorChatMessage } from '../types';
import { 
  fetchSubjects, 
  fetchSubjectChat, 
  askTutorQuestion, 
  clearSubjectChat 
} from '../services/knowledgeService';

interface TutorChatViewProps {
  initialSubjectId?: string;
  onNavigateToCourses: (subjectId?: string) => void;
  onNavigateToPedagogy: (subjectId?: string) => void;
}

export const TutorChatView: React.FC<TutorChatViewProps> = ({
  initialSubjectId,
  onNavigateToCourses,
  onNavigateToPedagogy,
}) => {
  const [subjects, setSubjects] = useState<SubjectKnowledge[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSubjectId || '');
  const [chatMessages, setChatMessages] = useState<TutorChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load all subjects on mount
  useEffect(() => {
    async function init() {
      try {
        setIsLoadingSubjects(true);
        const list = await fetchSubjects();
        setSubjects(list);
        if (list.length > 0) {
          const targetId = initialSubjectId && list.some((s) => s.id === initialSubjectId)
            ? initialSubjectId
            : list[0].id;
          setSelectedSubjectId(targetId);
        }
      } catch (err: any) {
        setErrorMsg('Erreur lors du chargement des matières.');
      } finally {
        setIsLoadingSubjects(false);
      }
    }
    init();
  }, [initialSubjectId]);

  // Load chat messages whenever selected subject changes
  useEffect(() => {
    if (!selectedSubjectId) return;

    let isMounted = true;
    async function loadChat() {
      try {
        setErrorMsg(null);
        const history = await fetchSubjectChat(selectedSubjectId);
        if (isMounted) {
          setChatMessages(history);
        }
      } catch (err: any) {
        console.error('Erreur chargement messages tuteur :', err);
      }
    }
    loadChat();

    return () => {
      isMounted = false;
    };
  }, [selectedSubjectId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isSending]);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) || null;

  // Handle Send Question
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || !selectedSubjectId || isSending) return;

    // Optimistically add user query to UI
    const optimisticUserMsg: TutorChatMessage = {
      id: `temp_u_${Date.now()}`,
      subjectId: selectedSubjectId,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, optimisticUserMsg]);
    setInputQuery('');
    setIsSending(true);
    setErrorMsg(null);

    try {
      const result = await askTutorQuestion(selectedSubjectId, query);
      // Update with server state (including persistent history)
      setChatMessages(result.chat);
    } catch (err: any) {
      console.error('Erreur tutor Q&A :', err);
      setErrorMsg(err.message || 'Le tuteur n\'a pas pu formuler sa réponse. Veuillez réessayer.');
    } finally {
      setIsSending(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  // Handle Clear Chat
  const handleClearChat = async () => {
    if (!selectedSubject) return;
    if (!window.confirm(`Effacer tout l'historique de discussion pour la matière "${selectedSubject.name}" ?`)) {
      return;
    }

    try {
      await clearSubjectChat(selectedSubject.id);
      setChatMessages([]);
    } catch (err: any) {
      setErrorMsg('Erreur lors de l\'effacement de l\'historique.');
    }
  };

  // Copy answer to clipboard
  const handleCopyAnswer = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2500);
  };

  // Sample quick questions by subject
  const getSubjectSuggestions = () => {
    if (!selectedSubject) return [];
    const name = selectedSubject.name.toLowerCase();
    if (name.includes('math') || name.includes('analyse')) {
      return [
        'Quelle est la démarche rigoureuse pour lever une indétermination avec les DL ?',
        'Explique la transformation centrée réduite Z = (X - μ) / σ pour une loi normale.',
        'Comment justifier proprement l\'unicité d\'une solution avec le TVI ?',
      ];
    } else if (name.includes('droit') || name.includes('civil')) {
      return [
        'Quelles sont les 3 étapes obligatoires du syllogisme juridique ?',
        'Quelles sont les 3 conditions cumulatives de l\'article 1240 du Code civil ?',
        'Comment qualifier juridiquement les faits dans un cas pratique ?',
      ];
    } else if (name.includes('phys')) {
      return [
        'Quelles sont les étapes pour appliquer le théorème de Gauss sur une sphère ?',
        'Comment déduire la relation de dispersion des équations de Maxwell ?',
      ];
    }
    return [
      'Quels sont les concepts clés et théorèmes majeurs de cette matière ?',
      'Quelle est la méthodologie officielle recommandée pour réussir les épreuves ?',
    ];
  };

  const suggestions = getSubjectSuggestions();

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Banner with Rose Poudré & Moutarde Dorée theme */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/80 to-amber-950/70 rounded-2xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden border border-rose-900/30">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -bottom-12 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30">
                Module 4 • Q&amp;A Didactique
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Raisonnement sans LaTeX &amp; Sources Citées</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-white/90 border border-white/10">
                Sauvegarde Disque ./data
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-500/30 shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span>Tuteur Didactique par Matière</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Posez toutes vos questions académiques. L'IA examine les <strong>documents de cours</strong> mémorisés pour la matière
              choisie, formule une explication pas à pas lisible et indique précisément les sources mobilisées.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 md:pt-0 shrink-0">
            <button
              onClick={() => onNavigateToCourses(selectedSubjectId)}
              className="flex-1 sm:flex-initial min-h-[44px] px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-800/90 hover:bg-slate-800 text-amber-200 border border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Gérer les Cours ({selectedSubject?.documents?.length || 0})</span>
            </button>
            <button
              onClick={() => onNavigateToPedagogy(selectedSubjectId)}
              className="flex-1 sm:flex-initial min-h-[44px] px-3.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white shadow-md shadow-emerald-700/20 flex items-center justify-center gap-1.5 transition-all"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Corriger une Épreuve</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subject Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-rose-500" />
            <span>Matière active :</span>
          </span>

          <div className="flex items-center gap-1.5 flex-wrap">
            {isLoadingSubjects ? (
              <span className="text-xs text-slate-400">Chargement des matières...</span>
            ) : subjects.length === 0 ? (
              <span className="text-xs text-slate-500">Aucune matière enregistrée dans la base.</span>
            ) : (
              subjects.map((s) => {
                const isActive = selectedSubjectId === s.id;
                const docsCount = s.documents?.length || 0;

                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSubjectId(s.id)}
                    className={`min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-rose-500 to-amber-600 text-white shadow-md shadow-rose-500/20 scale-[1.02]'
                        : 'bg-rose-50/60 hover:bg-rose-100/70 text-slate-700 border border-rose-100 hover:border-rose-200'
                    }`}
                  >
                    <span>{s.name}</span>
                    {s.code && (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                        isActive ? 'bg-white/20 text-white' : 'bg-white text-rose-800 border border-rose-200'
                      }`}>
                        {s.code}
                      </span>
                    )}
                    <span className={`text-[10px] rounded-full px-1.5 py-0.2 ${
                      isActive ? 'bg-amber-400 text-amber-950 font-black' : 'bg-rose-200/80 text-rose-900 font-bold'
                    }`}>
                      {docsCount}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {selectedSubject && (
          <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <button
              onClick={handleClearChat}
              disabled={chatMessages.length === 0}
              className="min-h-[38px] text-xs font-semibold text-slate-500 hover:text-rose-600 disabled:opacity-40 disabled:hover:text-slate-500 px-3 py-1.5 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-200 flex items-center gap-1.5 transition-colors"
              title="Effacer l'historique de discussion pour cette matière"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Effacer la discussion</span>
            </button>
          </div>
        )}
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-bold hover:underline">
            ✕
          </button>
        </div>
      )}

      {/* Chat Thread Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col min-h-[520px]">
        {/* Chat Header Status */}
        {selectedSubject && (
          <div className="bg-slate-50 border-b border-slate-200/80 px-6 py-3 flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-800">
                Tuteur Pédagogique : {selectedSubject.name}
              </span>
              <span className="text-slate-400">•</span>
              <span>
                {selectedSubject.documents?.length || 0} support(s) de cours mémorisé(s)
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Historique persistant sauvegardé sur disque</span>
            </div>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 p-3.5 sm:p-6 space-y-5 overflow-y-auto max-h-[580px]">
          {chatMessages.length === 0 ? (
            <div className="py-8 sm:py-12 px-2 sm:px-4 text-center max-w-lg mx-auto space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-100 to-amber-100 text-rose-700 flex items-center justify-center mx-auto shadow-xs border border-rose-200">
                <Sparkles className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Posez une question sur le cours de {selectedSubject?.name || 'la matière'}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                  Le tuteur formulera une réponse didactique pas à pas, claire et rédigée sans symboles LaTeX
                  incompréhensibles, tout en sourçant précisément ses explications.
                </p>
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="pt-2 text-left space-y-2">
                  <p className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider text-center">
                    Questions fréquentes recommandées :
                  </p>
                  <div className="space-y-2">
                    {suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(sug)}
                        className="w-full text-left p-3 rounded-xl bg-gradient-to-r from-rose-50/70 to-amber-50/60 hover:from-rose-100 hover:to-amber-100 border border-rose-200 hover:border-amber-300 text-xs text-slate-800 transition-all flex items-center justify-between group min-h-[44px] shadow-2xs"
                      >
                        <span className="font-medium pr-2 leading-relaxed">{sug}</span>
                        <ArrowRight className="w-4 h-4 text-rose-500 group-hover:translate-x-0.5 shrink-0 transition-transform" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            chatMessages.map((msg) => {
              const isUser = msg.role === 'user';
              const isCopied = copiedMsgId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                >
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 px-1 font-medium">
                    <span>{isUser ? 'Vous (Étudiant)' : `Tuteur Universitaire • ${selectedSubject?.name || 'Matière'}`}</span>
                    <span>•</span>
                    <span>{new Date(msg.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div
                    className={`max-w-3xl rounded-2xl px-4 sm:px-5 py-3.5 sm:py-4 text-xs sm:text-[13px] leading-relaxed space-y-3 ${
                      isUser
                        ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 text-white rounded-br-xs shadow-md shadow-rose-600/15'
                        : 'bg-white border border-rose-100 text-slate-800 rounded-bl-xs shadow-xs'
                    }`}
                  >
                    {/* Message Body */}
                    <div className="whitespace-pre-wrap font-sans leading-relaxed">
                      {msg.content}
                    </div>

                    {/* Sources Section if attached */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-amber-200/80 space-y-2 bg-gradient-to-br from-amber-50/90 to-rose-50/60 p-3 rounded-xl border border-amber-200">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900">
                          <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                          <span>Sources &amp; Extraits du cours de référence mobilisés :</span>
                        </div>
                        <div className="space-y-1.5">
                          {msg.sources.map((src, sIdx) => (
                            <div key={sIdx} className="text-[11px] bg-white/90 p-2.5 rounded-lg border border-amber-200/80 shadow-2xs">
                              <span className="font-bold text-slate-900">📄 {src.docName} : </span>
                              <span className="text-slate-700">{src.excerpt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Copy action on assistant message */}
                    {!isUser && (
                      <div className="flex items-center justify-end pt-1">
                        <button
                          onClick={() => handleCopyAnswer(msg.id, msg.content)}
                          className="min-h-[32px] text-[11px] font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 hover:bg-slate-100 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-bold">Copié dans le presse-papier</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copier l'explication</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Thinking / Generation Indicator */}
          {isSending && (
            <div className="flex flex-col items-start space-y-1">
              <div className="flex items-center gap-2 text-[10px] text-slate-400 px-1">
                <span>Tuteur Didactique</span>
                <span>•</span>
                <span>En cours de rédaction...</span>
              </div>
              <div className="bg-rose-50/70 border border-rose-200 rounded-2xl rounded-bl-xs p-4 flex items-center gap-3 text-xs text-slate-700 shadow-xs">
                <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                <span className="font-medium">
                  Analyse des cours de <strong>{selectedSubject?.name}</strong> et formulation didactique pas à pas...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar with Mobile Ergonomics */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 sm:gap-3"
          >
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputQuery}
                disabled={isSending || !selectedSubject}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  selectedSubject
                    ? `Posez votre question sur "${selectedSubject.name}" (notion de cours, calcul, méthodologie, cas pratique...)...`
                    : 'Sélectionnez une matière ci-dessus pour démarrer...'
                }
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:border-rose-400 resize-none leading-relaxed transition-all placeholder:text-slate-400"
              />
              <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 px-1 pt-1 gap-1">
                <span>Entrée pour envoyer • Maj+Entrée pour nouvelle ligne</span>
                <span className="text-amber-700 font-medium">Explications garanties sans formules LaTeX brutes</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!inputQuery.trim() || isSending || !selectedSubject}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-pink-600 to-amber-600 hover:from-rose-600 hover:to-amber-700 disabled:opacity-40 disabled:hover:from-rose-500 disabled:hover:to-amber-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-500/25 flex items-center justify-center gap-2 transition-all shrink-0 active:scale-95"
            >
              {isSending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyse...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Envoyer la question</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
