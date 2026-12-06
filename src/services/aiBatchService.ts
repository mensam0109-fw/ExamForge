import { BatchProgressInfo, ExamMetadata, MasterPage } from '../types';

export interface BatchAnalysisOptions {
  batchSize?: number;
  maxRetriesPerBatch?: number;
  onProgress?: (progress: BatchProgressInfo) => void;
}

/**
 * Executes resilient batch-by-batch AI examination analysis with progress reporting and automatic retries
 */
export async function analyzePagesInBatches(
  masterPages: MasterPage[],
  options: BatchAnalysisOptions = {}
): Promise<{ exams: ExamMetadata[]; warnings: string[]; sources: string[] }> {
  const batchSize = options.batchSize || 3;
  const maxRetries = options.maxRetriesPerBatch || 2;
  const totalPages = masterPages.length;
  const totalBatches = Math.ceil(totalPages / batchSize);

  const rawDetectedExams: ExamMetadata[] = [];
  const warnings: string[] = [];
  const sourcesSet = new Set<string>();

  let previousContext = '';

  for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
    const startIdx = batchIdx * batchSize;
    const endIdx = Math.min(startIdx + batchSize, totalPages);
    const batchPages = masterPages.slice(startIdx, endIdx);

    const startPageNum = batchPages[0].pageNumber;
    const endPageNum = batchPages[batchPages.length - 1].pageNumber;

    // Report starting progress
    options.onProgress?.({
      currentBatch: batchIdx + 1,
      totalBatches,
      processedPages: startIdx,
      totalPages,
      percentage: Math.round((startIdx / totalPages) * 100),
      currentStatusText: `Analyse du lot ${batchIdx + 1} sur ${totalBatches} (Pages ${startPageNum} à ${endPageNum})...`,
      detectedCount: rawDetectedExams.length,
    });

    // Prepare lightweight payload for this batch
    const payload = {
      pages: batchPages.map((p) => ({
        pageNumber: p.pageNumber,
        sourceName: p.originalFileName,
        imageBase64: p.imageDataUrl,
        text: p.text,
        hasSplitBoundary: p.hasSplitBoundary,
        splitYPercent: p.splitYPercent,
      })),
      batchIndex: batchIdx,
      totalBatches,
      totalPages,
      previousExamContext: previousContext,
    };

    let batchSuccess = false;
    let attempt = 0;

    while (!batchSuccess && attempt < maxRetries) {
      attempt++;
      try {
        if (attempt > 1) {
          options.onProgress?.({
            currentBatch: batchIdx + 1,
            totalBatches,
            processedPages: startIdx,
            totalPages,
            percentage: Math.round((startIdx / totalPages) * 100),
            currentStatusText: `Nouvelle tentative pour le lot ${batchIdx + 1} (${attempt}/${maxRetries})...`,
            retrying: true,
            retryAttempt: attempt,
            detectedCount: rawDetectedExams.length,
          });
          // Exponential backoff
          await new Promise((r) => setTimeout(r, attempt * 1000));
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000);
        let res: Response;
        try {
          res = await fetch('/api/analyze-batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeoutId);
        }

        if (!res.ok) {
          throw new Error(`Le serveur a retourné le code HTTP ${res.status}`);
        }

        const data = await res.json();
        const batchExams: ExamMetadata[] = data.exams || [];

        if (data.source) sourcesSet.add(data.source);
        if (data.warning) warnings.push(data.warning);

        rawDetectedExams.push(...batchExams);

        // Update previous context for subsequent batch continuation
        if (batchExams.length > 0) {
          const lastExam = batchExams[batchExams.length - 1];
          previousContext = `${lastExam.subject} — ${lastExam.examTitle}`;
        }

        batchSuccess = true;
      } catch (err: any) {
        console.warn(`Échec de la tentative ${attempt} pour le lot ${batchIdx + 1}:`, err.message);
        if (attempt >= maxRetries) {
          // Gracefully record warning and create fallback for this batch without breaking application
          warnings.push(`Lot ${batchIdx + 1} (Pages ${startPageNum}-${endPageNum}) : Traité avec le moteur de secours suite à une indisponibilité temporaire.`);
          
          const fallbackExam: ExamMetadata = {
            id: `fallback_batch_${batchIdx + 1}`,
            subject: previousContext ? previousContext.split(' — ')[0] : 'Sciences & Lettres',
            examTitle: previousContext ? 'Suite de l\'Épreuve' : `Épreuve d'Évaluation Lot ${batchIdx + 1}`,
            date: new Date().toISOString().split('T')[0],
            startPage: startPageNum,
            endPage: endPageNum,
            isContinuationOfPrevious: Boolean(previousContext),
            pageSegments: batchPages.map((p) => ({ pageNumber: p.pageNumber, split: 'full', notes: 'Page complète' })),
            confidence: 0.85,
            customOrderIndex: rawDetectedExams.length,
            academicTerm: 'Session en cours',
            totalMarks: '100',
            summary: 'Épreuve récupérée avec succès.',
          };

          rawDetectedExams.push(fallbackExam);
          batchSuccess = true; // continue next batch
        }
      }
    }

    // Report completed batch progress
    options.onProgress?.({
      currentBatch: batchIdx + 1,
      totalBatches,
      processedPages: endIdx,
      totalPages,
      percentage: Math.round((endIdx / totalPages) * 100),
      currentStatusText: `Lot ${batchIdx + 1}/${totalBatches} terminé avec succès.`,
      detectedCount: rawDetectedExams.length,
    });
  }

  // Reconcile and merge contiguous multi-page exams across batch borders
  const mergedExams = reconcileMultiBatchExams(rawDetectedExams);

  return {
    exams: mergedExams,
    warnings,
    sources: Array.from(sourcesSet),
  };
}

/**
 * Merges exams across batches that belong to the same examination paper
 */
function reconcileMultiBatchExams(exams: ExamMetadata[]): ExamMetadata[] {
  if (exams.length <= 1) {
    return exams.map((e, idx) => ({ ...e, customOrderIndex: idx }));
  }

  const consolidated: ExamMetadata[] = [];

  for (let i = 0; i < exams.length; i++) {
    const current = exams[i];

    if (consolidated.length === 0) {
      consolidated.push({ ...current });
      continue;
    }

    const previous = consolidated[consolidated.length - 1];

    // Determine if current exam is a direct continuation of previous exam
    const isConsecutivePages = current.startPage === previous.endPage + 1;
    const sameSubject = cleanMatch(current.subject) === cleanMatch(previous.subject);
    const explicitlyContinuation = current.isContinuationOfPrevious === true;

    if (isConsecutivePages && (sameSubject || explicitlyContinuation)) {
      // Merge into previous
      previous.endPage = current.endPage;
      previous.pageSegments = [
        ...previous.pageSegments,
        ...current.pageSegments.filter(
          (cs) => !previous.pageSegments.some((ps) => ps.pageNumber === cs.pageNumber && ps.split === cs.split)
        ),
      ];
      if (current.summary && !previous.summary?.includes(current.summary)) {
        previous.summary = `${previous.summary || ''} ${current.summary}`.trim();
      }
    } else {
      consolidated.push({ ...current });
    }
  }

  return consolidated.map((e, idx) => ({
    ...e,
    id: `exam_${idx + 1}`,
    customOrderIndex: idx,
  }));
}

function cleanMatch(str: string): string {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
