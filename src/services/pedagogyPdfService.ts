import { PDFDocument, rgb, StandardFonts, PDFFont, PDFPage } from 'pdf-lib';
import { ExamCorrection } from '../types';
import { sanitizeForPdfWinAnsi, cleanLatexToPlainText } from './latexSanitizer';

/**
 * Wraps text into lines that fit within a maximum width
 */
function wrapText(rawText: string, maxWidth: number, font: PDFFont, fontSize: number): string[] {
  if (!rawText) return [];
  const text = sanitizeForPdfWinAnsi(rawText);
  const clean = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.trim().length === 0) {
      lines.push('');
      continue;
    }

    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine.length === 0 ? word : `${currentLine} ${word}`;
      const width = font.widthOfTextAtSize(testLine, fontSize);
      if (width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }
  }

  return lines;
}

/**
 * Generates an institutional, beautifully formatted PDF containing all chronological pedagogical solutions
 * with full multi-page pagination support (no clipped text) and clean plain-text mathematical formulas (no LaTeX).
 */
export async function generatePedagogicalCorrectionsPdf(
  corrections: ExamCorrection[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  // Load standard fonts
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await doc.embedFont(StandardFonts.HelveticaOblique);

  // Colors
  const cNavy = rgb(0.06, 0.12, 0.28);
  const cBlue = rgb(0.12, 0.35, 0.72);
  const cSky = rgb(0.01, 0.52, 0.78);
  const cDark = rgb(0.1, 0.15, 0.2);
  const cMuted = rgb(0.4, 0.45, 0.52);
  const cBorder = rgb(0.8, 0.84, 0.88);
  const cLightBg = rgb(0.97, 0.98, 0.99);
  const cEmerald = rgb(0.02, 0.55, 0.35);
  const cEmeraldBg = rgb(0.94, 0.98, 0.95);
  const cPurple = rgb(0.42, 0.22, 0.65);
  const cPurpleBg = rgb(0.96, 0.95, 0.99);
  const cAmber = rgb(0.75, 0.45, 0.05);

  // Sort strictly in chronological order (ascending by date)
  const sortedCorrections = [...corrections].sort((a, b) => {
    return (a.date || '').localeCompare(b.date || '');
  });

  const totalQuestions = sortedCorrections.reduce((acc, c) => acc + (c.questions?.length || 0), 0);

  // ==========================================
  // PAGE DE GARDE / INSTITUTIONAL COVER SHEET
  // ==========================================
  const coverPage = doc.addPage([595.28, 841.89]); // A4
  const { width: pW, height: pH } = coverPage.getSize();

  // Top header banner
  coverPage.drawRectangle({
    x: 35,
    y: pH - 100,
    width: pW - 70,
    height: 65,
    color: rgb(0.95, 0.97, 1),
    borderColor: rgb(0.7, 0.8, 0.95),
    borderWidth: 1.5,
  });

  coverPage.drawText("REPUBLIQUE UNIVERSITAIRE - ENSEIGNEMENT SUPERIEUR", {
    x: 50,
    y: pH - 58,
    size: 10,
    font: fontBold,
    color: cBlue,
  });
  coverPage.drawText("Commission Pedagogique Nationale des Examens et Concours", {
    x: 50,
    y: pH - 75,
    size: 9,
    font: fontRegular,
    color: cMuted,
  });

  // Main Document Title
  coverPage.drawText("RECUEIL OFFICIEL DES CORRIGES PEDAGOGIQUES", {
    x: 35,
    y: pH - 145,
    size: 16,
    font: fontBold,
    color: cNavy,
  });

  coverPage.drawText("Solutions integrales, calculs detailles et justifications didactiques sans coupure", {
    x: 35,
    y: pH - 165,
    size: 9.5,
    font: fontRegular,
    color: cMuted,
  });

  // Decorative divider
  coverPage.drawLine({
    start: { x: 35, y: pH - 180 },
    end: { x: pW - 35, y: pH - 180 },
    thickness: 2,
    color: cBlue,
  });

  // Synthesis Box
  coverPage.drawRectangle({
    x: 35,
    y: pH - 300,
    width: pW - 70,
    height: 105,
    color: cLightBg,
    borderColor: cBorder,
    borderWidth: 1,
  });

  coverPage.drawText("SYNTHESE DE LA SESSION", {
    x: 50,
    y: pH - 215,
    size: 11,
    font: fontBold,
    color: cNavy,
  });

  coverPage.drawText(`- Nombre d'epreuves traitees : ${sortedCorrections.length} epreuves academiques`, {
    x: 50,
    y: pH - 235,
    size: 9.5,
    font: fontRegular,
    color: cDark,
  });
  coverPage.drawText(`- Nombre total d'exercices & questions corriges : ${totalQuestions} questions`, {
    x: 50,
    y: pH - 252,
    size: 9.5,
    font: fontRegular,
    color: cDark,
  });
  coverPage.drawText(`- Classement chronologique strict : du plus ancien au plus recent`, {
    x: 50,
    y: pH - 269,
    size: 9.5,
    font: fontRegular,
    color: cDark,
  });
  coverPage.drawText(`- Notation des formules : Texte clair lisible directement (sans balise LaTeX)`, {
    x: 50,
    y: pH - 286,
    size: 9.5,
    font: fontBold,
    color: cBlue,
  });

  // Table of Contents on Cover Page
  coverPage.drawText("SOMMAIRE CHRONOLOGIQUE DES EPREUVES :", {
    x: 35,
    y: pH - 330,
    size: 11,
    font: fontBold,
    color: cNavy,
  });

  let tocY = pH - 355;
  sortedCorrections.forEach((c, idx) => {
    if (tocY > 90) {
      const dateStr = c.date || 'Non datee';
      const subjectClean = sanitizeForPdfWinAnsi(c.subject || 'Epreuve');
      const titleClean = sanitizeForPdfWinAnsi(c.examTitle || 'Examen');
      const lineText = `${idx + 1}. [${dateStr}] ${subjectClean} - ${titleClean} (${c.questions?.length || 0} Q)`;

      coverPage.drawText(lineText.slice(0, 85), {
        x: 45,
        y: tocY,
        size: 9,
        font: fontRegular,
        color: cDark,
      });
      tocY -= 20;
    }
  });

  // Footer Cover Page
  coverPage.drawText(`Document officiel genere le ${new Date().toLocaleDateString('fr-FR')} - Suite Universitaire`, {
    x: 35,
    y: 35,
    size: 8,
    font: fontOblique,
    color: cMuted,
  });

  // ==========================================
  // DETAILED CORRECTIONS PAGES
  // ==========================================
  let currentPage: PDFPage | null = null;
  let cursorY = 0;
  const marginX = 35;
  const contentW = pW - marginX * 2;
  let pageNumber = 1;

  function addNewPage(): PDFPage {
    pageNumber++;
    currentPage = doc.addPage([595.28, 841.89]);
    cursorY = pH - 45;

    // Running Header
    currentPage.drawText("RECUEIL DE CORRECTION PEDAGOGIQUE - SUITE UNIVERSITAIRE", {
      x: marginX,
      y: pH - 24,
      size: 7.5,
      font: fontBold,
      color: cMuted,
    });
    currentPage.drawText(`Page ${pageNumber}`, {
      x: pW - marginX - 35,
      y: pH - 24,
      size: 7.5,
      font: fontRegular,
      color: cMuted,
    });
    currentPage.drawLine({
      start: { x: marginX, y: pH - 28 },
      end: { x: pW - marginX, y: pH - 28 },
      thickness: 0.5,
      color: cBorder,
    });

    // Running Footer
    currentPage.drawLine({
      start: { x: marginX, y: 32 },
      end: { x: pW - marginX, y: 32 },
      thickness: 0.5,
      color: cBorder,
    });
    currentPage.drawText("Format texte clair sans LaTeX - Solutions detaillees integrales sans coupure", {
      x: marginX,
      y: 22,
      size: 7,
      font: fontOblique,
      color: cMuted,
    });

    return currentPage;
  }

  /**
   * Helper that draws a multi-line section box across pages if needed,
   * guaranteeing that NO LINE is ever clipped or cut off below the page.
   */
  function drawChunkedBox(
    headerTitle: string,
    lines: string[],
    options: {
      bgColor: any;
      borderColor: any;
      accentColor?: any;
      textColor: any;
      titleColor: any;
      font: PDFFont;
      fontSize: number;
      lineHeight: number;
    }
  ) {
    if (!lines || lines.length === 0) return;

    let lineIndex = 0;
    const totalLines = lines.length;

    while (lineIndex < totalLines) {
      // Ensure there is at least enough room for header and 2 lines (approx 55pt)
      if (cursorY < 75) {
        addNewPage();
      }

      // Calculate how many lines can fit on current page
      const availableHeight = cursorY - 45; // Leave bottom margin
      const headerSpace = 20;
      const paddingBottom = 6;
      const usableHeightForLines = availableHeight - headerSpace - paddingBottom;
      const maxLinesCanFit = Math.max(1, Math.floor(usableHeightForLines / options.lineHeight));
      const linesInThisChunk = Math.min(maxLinesCanFit, totalLines - lineIndex);

      const chunk = lines.slice(lineIndex, lineIndex + linesInThisChunk);
      const boxHeight = chunk.length * options.lineHeight + headerSpace + paddingBottom;

      // Draw background box
      currentPage!.drawRectangle({
        x: marginX,
        y: cursorY - boxHeight,
        width: contentW,
        height: boxHeight,
        color: options.bgColor,
        borderColor: options.borderColor,
        borderWidth: 1,
      });

      // Optional left accent vertical bar
      if (options.accentColor) {
        currentPage!.drawRectangle({
          x: marginX,
          y: cursorY - boxHeight,
          width: 3.5,
          height: boxHeight,
          color: options.accentColor,
        });
      }

      // Draw section header title
      const displayTitle = lineIndex === 0 ? headerTitle : `[SUITE] ${headerTitle}`;
      currentPage!.drawText(displayTitle, {
        x: marginX + 12,
        y: cursorY - 13,
        size: 7.5,
        font: fontBold,
        color: options.titleColor,
      });

      // Draw lines in chunk
      chunk.forEach((line, lIdx) => {
        currentPage!.drawText(line, {
          x: marginX + 12,
          y: cursorY - headerSpace - 4 - lIdx * options.lineHeight,
          size: options.fontSize,
          font: options.font,
          color: options.textColor,
        });
      });

      cursorY -= boxHeight + 4;
      lineIndex += linesInThisChunk;

      // If more lines remain, start a new page
      if (lineIndex < totalLines) {
        addNewPage();
      }
    }
  }

  // Iterate over each exam in chronological order
  for (let eIdx = 0; eIdx < sortedCorrections.length; eIdx++) {
    const exam = sortedCorrections[eIdx];

    // Start each exam on a fresh page
    addNewPage();

    const subjectClean = sanitizeForPdfWinAnsi(exam.subject || 'Epreuve');
    const examTitleClean = sanitizeForPdfWinAnsi(exam.examTitle || 'Examen');
    const courseCodeClean = exam.courseCode ? `(${sanitizeForPdfWinAnsi(exam.courseCode)})` : '';
    const dateClean = sanitizeForPdfWinAnsi(exam.date || 'Non datee');

    // 1. Exam Header Box
    currentPage!.drawRectangle({
      x: marginX,
      y: cursorY - 55,
      width: contentW,
      height: 55,
      color: cNavy,
    });

    currentPage!.drawText(`EPREUVE #${eIdx + 1} - ORDRE CHRONOLOGIQUE [DATE : ${dateClean}]`, {
      x: marginX + 12,
      y: cursorY - 18,
      size: 8.5,
      font: fontBold,
      color: rgb(0.65, 0.82, 1),
    });

    currentPage!.drawText(subjectClean.slice(0, 65), {
      x: marginX + 12,
      y: cursorY - 33,
      size: 13,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    currentPage!.drawText(`${examTitleClean} ${courseCodeClean}`.slice(0, 80), {
      x: marginX + 12,
      y: cursorY - 48,
      size: 9.5,
      font: fontRegular,
      color: rgb(0.9, 0.93, 0.98),
    });

    cursorY -= 68;

    // 2. Pedagogical Summary Box
    if (exam.pedagogicalSummary) {
      const summaryLines = wrapText(exam.pedagogicalSummary, contentW - 24, fontOblique, 8.5);
      drawChunkedBox("CADRAGE PEDAGOGIQUE & OBJECTIFS D'EVALUATION :", summaryLines, {
        bgColor: rgb(0.95, 0.97, 1),
        borderColor: rgb(0.8, 0.88, 0.98),
        accentColor: cBlue,
        textColor: cDark,
        titleColor: cBlue,
        font: fontOblique,
        fontSize: 8.5,
        lineHeight: 12,
      });
      cursorY -= 8;
    }

    // 3. Questions
    for (let qIdx = 0; qIdx < (exam.questions || []).length; qIdx++) {
      const q = exam.questions[qIdx];

      // Prepare text lines for all components with LaTeX sanitization
      const qTextLines = wrapText(q.questionText || '', contentW - 24, fontBold, 9);
      const ansLines = wrapText(q.correctAnswer || '', contentW - 24, fontRegular, 8.5);
      const explLines = wrapText(q.pedagogicalExplanation || '', contentW - 24, fontRegular, 8.5);
      const altLines = q.alternativeApproachesOrPitfalls 
        ? wrapText(q.alternativeApproachesOrPitfalls, contentW - 24, fontOblique, 8) 
        : [];

      // Ensure room for Question Header Banner (at least 50pt)
      if (cursorY < 65) {
        addNewPage();
      }

      // Question Title Banner
      currentPage!.drawRectangle({
        x: marginX,
        y: cursorY - 20,
        width: contentW,
        height: 20,
        color: rgb(0.2, 0.28, 0.4),
      });

      const qNumClean = sanitizeForPdfWinAnsi(q.questionNumber || `Question ${qIdx + 1}`);
      const topicClean = q.topic ? ` - ${sanitizeForPdfWinAnsi(q.topic)}` : '';
      currentPage!.drawText(`${qNumClean}${topicClean}`.slice(0, 70), {
        x: marginX + 8,
        y: cursorY - 14,
        size: 9,
        font: fontBold,
        color: rgb(1, 1, 1),
      });

      if (q.points) {
        const pointsClean = sanitizeForPdfWinAnsi(q.points);
        currentPage!.drawText(`Bareme : ${pointsClean}`, {
          x: pW - marginX - 90,
          y: cursorY - 14,
          size: 8,
          font: fontBold,
          color: rgb(0.9, 0.8, 0.4),
        });
      }

      cursorY -= 24;

      // Section A: Question Text Box
      drawChunkedBox("ENONCE EXACT DE LA QUESTION (TRANSCRIPTION MOT A MOT) :", qTextLines, {
        bgColor: rgb(0.96, 0.97, 0.99),
        borderColor: cBorder,
        textColor: cNavy,
        titleColor: cMuted,
        font: fontBold,
        fontSize: 9,
        lineHeight: 12,
      });

      // Section B: Solution détaillée (Full calculations without truncation)
      drawChunkedBox("REPONSE EXACTE & SOLUTION DETAILLEE (CALCULS INTEGRALES) :", ansLines, {
        bgColor: cEmeraldBg,
        borderColor: rgb(0.75, 0.9, 0.8),
        accentColor: cEmerald,
        textColor: cDark,
        titleColor: cEmerald,
        font: fontRegular,
        fontSize: 8.5,
        lineHeight: 11.5,
      });

      // Section C: Explication Pédagogique (Didactic justification)
      drawChunkedBox("EXPLICATION PEDAGOGIQUE & ANALYSE DES DEMARCHES :", explLines, {
        bgColor: cPurpleBg,
        borderColor: rgb(0.85, 0.78, 0.95),
        accentColor: cPurple,
        textColor: cDark,
        titleColor: cPurple,
        font: fontRegular,
        fontSize: 8.5,
        lineHeight: 11.5,
      });

      // Section D: Pitfalls & Demarches erronées (if present)
      if (altLines.length > 0) {
        drawChunkedBox("PIEGES D'EXAMEN & ERREURS CLASSIQUES A EVITER :", altLines, {
          bgColor: rgb(1, 0.98, 0.94),
          borderColor: rgb(0.95, 0.88, 0.75),
          accentColor: cAmber,
          textColor: rgb(0.4, 0.25, 0.05),
          titleColor: cAmber,
          font: fontOblique,
          fontSize: 8,
          lineHeight: 10.5,
        });
      }

      cursorY -= 10; // Space between questions
    }
  }

  return await doc.save();
}
