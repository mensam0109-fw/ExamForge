import React, { useState } from 'react';
import { 
  ArrowUpDown, 
  Calendar, 
  ArrowUp, 
  ArrowDown, 
  ArrowRight,
  GripVertical
} from 'lucide-react';
import { ExamMetadata } from '../types';

interface ClassificationViewProps {
  exams: ExamMetadata[];
  onReorderExams: (reorderedExams: ExamMetadata[]) => void;
  onProceedToExport: () => void;
}

export const ClassificationView: React.FC<ClassificationViewProps> = ({
  exams,
  onReorderExams,
  onProceedToExport,
}) => {
  const [activeSort, setActiveSort] = useState<'custom' | 'date_asc' | 'date_desc' | 'name_asc' | 'name_desc'>('date_asc');
  const [groupBySubject, setGroupBySubject] = useState(false);

  // Gestionnaires de tri
  const handleSortBy = (type: 'date_asc' | 'date_desc' | 'name_asc' | 'name_desc') => {
    setActiveSort(type);
    const sorted = [...exams].sort((a, b) => {
      if (type === 'date_asc') return a.date.localeCompare(b.date);
      if (type === 'date_desc') return b.date.localeCompare(a.date);
      if (type === 'name_asc') return a.subject.localeCompare(b.subject);
      if (type === 'name_desc') return b.subject.localeCompare(a.subject);
      return 0;
    });
    onReorderExams(sorted);
  };

  const handleMoveExam = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= exams.length) return;
    setActiveSort('custom');
    const updated = [...exams];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    onReorderExams(updated);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
            <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
            <span>Étape 4 : Tri, Classification &amp; Réorganisation</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Ordonner &amp; Classer les Épreuves d'Examen
          </h2>
          <p className="text-sm text-slate-600">
            Pré-triez chronologiquement ou par matière, ou déplacez manuellement l'ordre d'assemblage final pour l'export ZIP et le PDF Maître.
          </p>
        </div>

        <button
          onClick={onProceedToExport}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all shrink-0"
        >
          <span>Passer aux Options d'Export</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Barre d'outils de tri */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-slate-700">Pré-trier par :</span>
          
          <button
            onClick={() => handleSortBy('date_asc')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeSort === 'date_asc'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Date (Ancienne &#8594; Récente)</span>
          </button>

          <button
            onClick={() => handleSortBy('date_desc')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeSort === 'date_desc'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Date (Récente &#8594; Ancienne)</span>
          </button>

          <button
            onClick={() => handleSortBy('name_asc')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeSort === 'name_asc'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>Matière (A &#8594; Z)</span>
          </button>

          <button
            onClick={() => handleSortBy('name_desc')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeSort === 'name_desc'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>Matière (Z &#8594; A)</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium select-none">
            <input
              type="checkbox"
              checked={groupBySubject}
              onChange={(e) => setGroupBySubject(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
            />
            <span>Grouper par discipline académique</span>
          </label>
        </div>
      </div>

      {/* Liste des Épreuves Ordonnées */}
      <div className="space-y-3">
        {exams.map((exam, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === exams.length - 1;

          return (
            <div
              key={exam.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center justify-center p-1 text-slate-400">
                  <GripVertical className="w-5 h-5" />
                </div>

                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 font-extrabold text-sm flex items-center justify-center border border-blue-200 shrink-0">
                  {idx + 1}
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {exam.subject}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      — {exam.examTitle}
                    </span>
                    {exam.courseCode && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {exam.courseCode}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-blue-700 font-semibold">
                      <Calendar className="w-3 h-3" />
                      <span>{exam.date}</span>
                    </span>
                    <span>•</span>
                    <span>
                      {exam.startPage === exam.endPage
                        ? `Page ${exam.startPage}`
                        : `Pages ${exam.startPage} à ${exam.endPage}`}
                    </span>
                    {exam.instructor && (
                      <>
                        <span>•</span>
                        <span>{exam.instructor}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Boutons d'ajustement de position */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleMoveExam(idx, idx - 1)}
                  disabled={isFirst}
                  className="p-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                  title="Monter dans la séquence"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleMoveExam(idx, idx + 1)}
                  disabled={isLast}
                  className="p-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                  title="Descendre dans la séquence"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
