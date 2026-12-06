import React, { useState } from 'react';
import { 
  CheckSquare, 
  Edit3, 
  Trash2, 
  Plus, 
  Calendar, 
  BookOpen, 
  Check, 
  ArrowRight,
  Scissors,
  Save
} from 'lucide-react';
import { ExamMetadata, MasterPage } from '../types';

interface MetadataReviewViewProps {
  exams: ExamMetadata[];
  masterPages: MasterPage[];
  onUpdateExam: (updatedExam: ExamMetadata) => void;
  onDeleteExam: (examId: string) => void;
  onAddExam: (newExam: ExamMetadata) => void;
  onProceedToClassify: () => void;
}

export const MetadataReviewView: React.FC<MetadataReviewViewProps> = ({
  exams,
  masterPages,
  onUpdateExam,
  onDeleteExam,
  onAddExam,
  onProceedToClassify,
}) => {
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ExamMetadata | null>(null);
  const [verifiedExamIds, setVerifiedExamIds] = useState<Set<string>>(new Set());

  const handleStartEdit = (exam: ExamMetadata) => {
    setEditingExamId(exam.id);
    setFormData({ ...exam, pageSegments: [...exam.pageSegments] });
  };

  const handleSaveEdit = () => {
    if (!formData) return;
    onUpdateExam(formData);
    setVerifiedExamIds((prev) => new Set(prev).add(formData.id));
    setEditingExamId(null);
    setFormData(null);
  };

  const handleToggleVerified = (id: string) => {
    setVerifiedExamIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCreateNewExam = () => {
    const newId = `exam_${Date.now()}`;
    const newExam: ExamMetadata = {
      id: newId,
      subject: 'Nouvelle Épreuve Universitaire',
      examTitle: 'Épreuve d\'Évaluation',
      date: new Date().toISOString().split('T')[0],
      startPage: 1,
      endPage: 1,
      pageSegments: [{ pageNumber: 1, split: 'full', notes: 'Page complète' }],
      courseCode: 'UNIV-101',
      academicTerm: 'Session en cours',
      instructor: 'Équipe Pédagogique',
      totalMarks: '100',
      summary: 'Épreuve ajoutée manuellement par l\'utilisateur.',
      confidence: 1.0,
      customOrderIndex: exams.length,
    };
    onAddExam(newExam);
    handleStartEdit(newExam);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>Étape 3 : Vérification Humaine des Métadonnées</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Vérifier, Corriger &amp; Valider les Épreuves
          </h2>
          <p className="text-sm text-slate-600">
            Passez en revue les intitulés de matières, les titres d'examen et les dates de composition. Cliquez pour modifier n'importe quel champ ou scinder des pages.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCreateNewExam}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter une Épreuve</span>
          </button>

          <button
            onClick={onProceedToClassify}
            disabled={exams.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
          >
            <span>Passer au Tri &amp; Réorganisation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Barre de progression de validation */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-700">Statut de Validation :</span>
          <span className="text-slate-500">
            {verifiedExamIds.size} sur {exams.length} épreuves validées par vos soins
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVerifiedExamIds(new Set(exams.map((e) => e.id)))}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Tout Approuver
          </button>
        </div>
      </div>

      {/* Liste des Cartes d'Épreuves */}
      <div className="space-y-4">
        {exams.map((exam, idx) => {
          const isEditing = editingExamId === exam.id;
          const isVerified = verifiedExamIds.has(exam.id);

          if (isEditing && formData) {
            return (
              <div
                key={exam.id}
                className="bg-white rounded-2xl border-2 border-blue-500 p-6 shadow-lg space-y-5 animate-in fade-in"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-blue-600" />
                    <span>Modification des Métadonnées • Épreuve n°{idx + 1}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setEditingExamId(null);
                      setFormData(null);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Annuler
                  </button>
                </div>

                {/* Champs du formulaire */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Matière / Discipline *</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm font-semibold text-slate-800"
                      placeholder="ex. Analyse I"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Titre de l'épreuve *</label>
                    <input
                      type="text"
                      value={formData.examTitle}
                      onChange={(e) => setFormData({ ...formData, examTitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                      placeholder="ex. Examen Partiel"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Date de composition (AAAA-MM-JJ) *</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Code Cours / UE</label>
                    <input
                      type="text"
                      value={formData.courseCode || ''}
                      onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                      placeholder="ex. MATH-101"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Semestre / Session</label>
                    <input
                      type="text"
                      value={formData.academicTerm || ''}
                      onChange={(e) => setFormData({ ...formData, academicTerm: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                      placeholder="ex. Printemps 2024"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Barème Total</label>
                    <input
                      type="text"
                      value={formData.totalMarks || ''}
                      onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                      placeholder="ex. 100 points"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Enseignant / Responsable</label>
                    <input
                      type="text"
                      value={formData.instructor || ''}
                      onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                      placeholder="ex. Prof. Vance"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Page de Début (Fichier Maître)</label>
                    <input
                      type="number"
                      min="1"
                      max={masterPages.length}
                      value={formData.startPage}
                      onChange={(e) => setFormData({ ...formData, startPage: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Page de Fin (Fichier Maître)</label>
                    <input
                      type="number"
                      min="1"
                      max={masterPages.length}
                      value={formData.endPage}
                      onChange={(e) => setFormData({ ...formData, endPage: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm text-slate-800"
                    />
                  </div>
                </div>

                {/* Découpage des segments de page */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5 text-rose-500" />
                      <span>Segments de Page &amp; Scission d'Épreuve</span>
                    </span>
                    <button
                      onClick={() => {
                        const nextP = (formData.pageSegments[formData.pageSegments.length - 1]?.pageNumber || 0) + 1;
                        setFormData({
                          ...formData,
                          pageSegments: [...formData.pageSegments, { pageNumber: nextP, split: 'full' }],
                        });
                      }}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      + Ajouter un Segment
                    </button>
                  </div>

                  <div className="space-y-2">
                    {formData.pageSegments.map((seg, sIdx) => (
                      <div
                        key={sIdx}
                        className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-slate-200 text-xs"
                      >
                        <span className="font-bold text-slate-700 w-16">
                          Seg #{sIdx + 1} :
                        </span>
                        <div className="flex items-center gap-1">
                          <label className="text-slate-500 font-medium">Page :</label>
                          <input
                            type="number"
                            min="1"
                            max={masterPages.length}
                            value={seg.pageNumber}
                            onChange={(e) => {
                              const newSegs = [...formData.pageSegments];
                              newSegs[sIdx].pageNumber = Number(e.target.value);
                              setFormData({ ...formData, pageSegments: newSegs });
                            }}
                            className="w-16 px-2 py-1 rounded border border-slate-300 text-center font-bold"
                          />
                        </div>

                        <div className="flex items-center gap-1">
                          <label className="text-slate-500 font-medium">Portion :</label>
                          <select
                            value={seg.split}
                            onChange={(e) => {
                              const newSegs = [...formData.pageSegments];
                              newSegs[sIdx].split = e.target.value as any;
                              setFormData({ ...formData, pageSegments: newSegs });
                            }}
                            className="px-2 py-1 rounded border border-slate-300 font-medium text-slate-700"
                          >
                            <option value="full">Page Complète (100%)</option>
                            <option value="top_half">Moitié Supérieure (Coupe)</option>
                            <option value="bottom_half">Moitié Inférieure (Coupe)</option>
                          </select>
                        </div>

                        <button
                          onClick={() => {
                            const newSegs = formData.pageSegments.filter((_, i) => i !== sIdx);
                            setFormData({ ...formData, pageSegments: newSegs });
                          }}
                          className="ml-auto text-rose-500 hover:text-rose-700 p-1"
                          title="Supprimer ce segment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Barre de boutons d'enregistrement */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => {
                      setEditingExamId(null);
                      setFormData(null);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-500/20 active:scale-95 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>Enregistrer &amp; Valider</span>
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={exam.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                isVerified
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              {/* Contenu de la carte */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                    Épreuve #{idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {exam.courseCode || 'Général'}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-medium text-slate-600">
                    {exam.academicTerm || 'Session en cours'}
                  </span>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Validé</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {exam.subject}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600">
                    {exam.examTitle}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap pt-1">
                  <span className="flex items-center gap-1 text-slate-700 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>Date : {exam.date}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {exam.startPage === exam.endPage
                        ? `Page ${exam.startPage}`
                        : `Pages ${exam.startPage} à ${exam.endPage}`}
                    </span>
                  </span>
                  {exam.instructor && (
                    <span>
                      Enseignant : <strong className="text-slate-700">{exam.instructor}</strong>
                    </span>
                  )}
                  {exam.totalMarks && (
                    <span>
                      Barème : <strong className="text-slate-700">{exam.totalMarks}</strong>
                    </span>
                  )}
                </div>

                {/* Segments */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[11px]">
                  {exam.pageSegments.map((seg, sIdx) => (
                    <span
                      key={sIdx}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        seg.split === 'full'
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-rose-100 text-rose-800 font-bold border border-rose-200'
                      }`}
                    >
                      P{seg.pageNumber} ({seg.split === 'top_half' ? 'Haut' : seg.split === 'bottom_half' ? 'Bas' : 'Complète'})
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                <button
                  onClick={() => handleToggleVerified(exam.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isVerified
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  title={isVerified ? 'Marquer comme non vérifié' : 'Approuver les métadonnées de cette épreuve'}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isVerified ? 'Approuvé' : 'Approuver'}</span>
                </button>

                <button
                  onClick={() => handleStartEdit(exam)}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors flex items-center gap-1"
                  title="Modifier les métadonnées"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Modifier</span>
                </button>

                <button
                  onClick={() => onDeleteExam(exam.id)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Supprimer cette épreuve"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
