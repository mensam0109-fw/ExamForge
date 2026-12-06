import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';
import { ExamMetadata, MasterPage } from '../types';

/**
 * Sanitize strings for valid filenames
 */
export function sanitizeFilename(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9_\- ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 50);
}

/**
 * Crops a data URL image based on split configuration (top_half, bottom_half, or full)
 */
async function getCroppedImageDataUrl(
  dataUrl: string,
  split: 'full' | 'top_half' | 'bottom_half' | 'custom',
  splitYPercent = 50
): Promise<string> {
  if (split === 'full') return dataUrl;

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  const cutY = (img.height * (splitYPercent || 50)) / 100;

  if (split === 'top_half') {
    canvas.width = img.width;
    canvas.height = cutY;
    ctx.drawImage(img, 0, 0, img.width, cutY, 0, 0, img.width, cutY);
  } else if (split === 'bottom_half') {
    canvas.width = img.width;
    canvas.height = img.height - cutY;
    ctx.drawImage(img, 0, cutY, img.width, canvas.height, 0, 0, img.width, canvas.height);
  } else {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
  }

  return canvas.toDataURL('image/jpeg', 0.92);
}

/**
 * Generates an individual PDF file for a specific exam
 */
export async function generateExamPdf(
  exam: ExamMetadata,
  masterPages: MasterPage[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  // Find all page segments for this exam
  const segments = exam.pageSegments && exam.pageSegments.length > 0
    ? exam.pageSegments
    : [];

  // Fallback to startPage..endPage if segments empty
  const pagesToInclude: { page: MasterPage; split: 'full' | 'top_half' | 'bottom_half' | 'custom'; yPercent?: number }[] = [];

  if (segments.length > 0) {
    for (const seg of segments) {
      const page = masterPages.find((p) => p.pageNumber === seg.pageNumber);
      if (page) {
        pagesToInclude.push({
          page,
          split: seg.split,
          yPercent: seg.customBoundaryPercent ?? page.splitYPercent ?? 50,
        });
      }
    }
  } else {
    for (let pNum = exam.startPage; pNum <= exam.endPage; pNum++) {
      const page = masterPages.find((p) => p.pageNumber === pNum);
      if (page) {
        pagesToInclude.push({ page, split: 'full' });
      }
    }
  }

  if (pagesToInclude.length === 0) {
    // Empty exam fallback page
    const emptyPage = pdfDoc.addPage([595.28, 841.89]);
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    emptyPage.drawText(`Épreuve : ${exam.subject} - ${exam.examTitle}`, {
      x: 50,
      y: 750,
      size: 18,
      font,
      color: rgb(0.1, 0.1, 0.2),
    });
    return await pdfDoc.save();
  }

  for (const item of pagesToInclude) {
    const croppedDataUrl = await getCroppedImageDataUrl(
      item.page.imageDataUrl,
      item.split,
      item.yPercent
    );

    const base64Clean = croppedDataUrl.replace(/^data:image\/\w+;base64,/, '');
    const imageBytes = Uint8Array.from(atob(base64Clean), (c) => c.charCodeAt(0));
    const embeddedImage = await pdfDoc.embedJpg(imageBytes);

    // Standard A4 width is 595.28 pt
    const imgDims = embeddedImage.scale(1);
    const pdfPageWidth = 595.28;
    const pdfPageHeight = (imgDims.height / imgDims.width) * pdfPageWidth;

    const page = pdfDoc.addPage([pdfPageWidth, pdfPageHeight]);
    page.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: pdfPageWidth,
      height: pdfPageHeight,
    });
  }

  return await pdfDoc.save();
}

/**
 * Generates and downloads a ZIP archive containing all individual exam PDFs
 */
export async function downloadExamsZip(
  exams: ExamMetadata[],
  masterPages: MasterPage[]
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('Examens_Organises');

  // Manifest text in French
  let manifestText = `========================================================\n`;
  manifestText += `MANIFESTE DE L'ARCHIVE DES ÉPREUVES D'EXAMENS\n`;
  manifestText += `Généré le : ${new Date().toLocaleString('fr-FR')}\n`;
  manifestText += `Nombre total d'épreuves individuelles : ${exams.length}\n`;
  manifestText += `========================================================\n\n`;

  for (let idx = 0; idx < exams.length; idx++) {
    const exam = exams[idx];
    const pdfBytes = await generateExamPdf(exam, masterPages);
    
    const subjectSanitized = sanitizeFilename(exam.subject || 'Matiere');
    const titleSanitized = sanitizeFilename(exam.examTitle || 'Examen');
    const dateSanitized = sanitizeFilename(exam.date || 'Sans_Date');
    const filename = `${String(idx + 1).padStart(2, '0')}_${subjectSanitized}_${titleSanitized}_${dateSanitized}.pdf`;

    folder?.file(filename, pdfBytes);

    manifestText += `[${idx + 1}] Fichier : ${filename}\n`;
    manifestText += `    Matière / Discipline : ${exam.subject}\n`;
    manifestText += `    Intitulé : ${exam.examTitle}\n`;
    manifestText += `    Date de composition : ${exam.date}\n`;
    manifestText += `    Code de cours : ${exam.courseCode || 'N/A'}\n`;
    manifestText += `    Session : ${exam.academicTerm || 'N/A'}\n`;
    manifestText += `    Enseignant : ${exam.instructor || 'N/A'}\n`;
    manifestText += `    Barème total : ${exam.totalMarks || 'N/A'}\n`;
    manifestText += `    Pages couvertes : ${exam.startPage} à ${exam.endPage}\n\n`;
  }

  zip.file('MANIFESTE_INDEX.txt', manifestText);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerFileDownload(zipBlob, `Archive_Examens_Organises_${new Date().toISOString().split('T')[0]}.zip`);
}

/**
 * Re-assembles all exams into a single Master PDF with optional Table of Contents
 */
export async function generateReassembledMasterPdf(
  exams: ExamMetadata[],
  masterPages: MasterPage[],
  includeCoverPage = true
): Promise<Uint8Array> {
  const masterDoc = await PDFDocument.create();
  const boldFont = await masterDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await masterDoc.embedFont(StandardFonts.Helvetica);

  if (includeCoverPage) {
    const cover = masterDoc.addPage([595.28, 841.89]);
    const { width, height } = cover.getSize();

    // Blue banner
    cover.drawRectangle({
      x: 0,
      y: height - 120,
      width: width,
      height: 120,
      color: rgb(0.08, 0.2, 0.45),
    });

    cover.drawText("DOCUMENTS D'EXAMENS ACADÉMIQUES", {
      x: 50,
      y: height - 60,
      size: 19,
      font: boldFont,
      color: rgb(1, 1, 1),
    });

    cover.drawText('ARCHIVE MAÎTRESSE RÉASSEMBLÉE', {
      x: 50,
      y: height - 85,
      size: 13,
      font: regularFont,
      color: rgb(0.8, 0.9, 1),
    });

    // Date & stats
    cover.drawText(`Compilé le : ${new Date().toLocaleDateString('fr-FR')} | Total Épreuves : ${exams.length}`, {
      x: 50,
      y: height - 150,
      size: 11,
      font: regularFont,
      color: rgb(0.3, 0.4, 0.5),
    });

    // Table of contents header
    cover.drawText('TABLE DES MATIÈRES', {
      x: 50,
      y: height - 190,
      size: 14,
      font: boldFont,
      color: rgb(0.1, 0.15, 0.25),
    });

    let currentY = height - 225;
    for (let i = 0; i < exams.length; i++) {
      const ex = exams[i];
      if (currentY < 80) break; // prevent overflow

      cover.drawRectangle({
        x: 45,
        y: currentY - 24,
        width: width - 90,
        height: 38,
        color: i % 2 === 0 ? rgb(0.96, 0.97, 0.99) : rgb(1, 1, 1),
        borderColor: rgb(0.88, 0.9, 0.94),
        borderWidth: 1,
      });

      cover.drawText(`${i + 1}. ${ex.subject} — ${ex.examTitle}`, {
        x: 60,
        y: currentY,
        size: 12,
        font: boldFont,
        color: rgb(0.1, 0.15, 0.25),
      });

      cover.drawText(`Date : ${ex.date}  |  Code : ${ex.courseCode || 'N/A'}  |  Barème : ${ex.totalMarks || '100 pts'}`, {
        x: 60,
        y: currentY - 14,
        size: 9.5,
        font: regularFont,
        color: rgb(0.4, 0.45, 0.55),
      });

      currentY -= 44;
    }
  }

  // Append pages of all exams in their current sorted/reordered sequence
  for (const exam of exams) {
    const examPdfBytes = await generateExamPdf(exam, masterPages);
    const subDoc = await PDFDocument.load(examPdfBytes);
    const copiedPages = await masterDoc.copyPages(subDoc, subDoc.getPageIndices());
    for (const p of copiedPages) {
      masterDoc.addPage(p);
    }
  }

  return await masterDoc.save();
}

/**
 * Triggers a client-side file download
 */
export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
