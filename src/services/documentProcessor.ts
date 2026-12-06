import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import { MasterPage } from '../types';

// Configure pdfjs worker locally for offline PWA stability and zero CDN failure
if (typeof window !== 'undefined' && pdfjsLib) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
  } catch (err) {
    console.warn('Failed to assign pdfjs workerSrc:', err);
  }
}

/**
 * Detects text angle and aspect ratio to determine the straightening rotation needed
 */
function calculateAutoRotation(
  pageRotate: number,
  textItems: any[],
  baseWidth: number,
  baseHeight: number
): { autoRotationDelta: number; autoStraightened: boolean } {
  let autoRotationDelta = 0;
  let autoStraightened = false;

  // 1. Analyze text transform angle if text items exist
  if (textItems && textItems.length > 0) {
    const angleWeights: Record<number, number> = { 0: 0, 90: 0, 180: 0, 270: 0 };
    let totalTextChars = 0;

    for (const item of textItems) {
      if (item.transform && Array.isArray(item.transform) && item.str && item.str.trim().length > 0) {
        const a = item.transform[0];
        const b = item.transform[1];
        let deg = Math.round((Math.atan2(b, a) * 180) / Math.PI);
        deg = (deg + 360) % 360;
        const snapped = (Math.round(deg / 90) * 90) % 360;
        angleWeights[snapped] = (angleWeights[snapped] || 0) + item.str.length;
        totalTextChars += item.str.length;
      }
    }

    if (totalTextChars > 15) {
      let maxWeight = 0;
      let dominantTextAngle = 0;
      for (const [angStr, weight] of Object.entries(angleWeights)) {
        if (weight > maxWeight) {
          maxWeight = weight;
          dominantTextAngle = Number(angStr);
        }
      }

      // If text is running vertically or upside down, straighten to horizontal
      if (dominantTextAngle === 90) {
        autoRotationDelta = 270;
        autoStraightened = true;
      } else if (dominantTextAngle === 270) {
        autoRotationDelta = 90;
        autoStraightened = true;
      } else if (dominantTextAngle === 180) {
        autoRotationDelta = 180;
        autoStraightened = true;
      }
    }
  }

  // 2. Aspect ratio check: if still not straightened, and page is landscape (width > height * 1.18),
  // academic exam sheets are portrait documents that were scanned horizontally.
  // Straighten to vertical portrait!
  if (!autoStraightened && baseWidth > baseHeight * 1.18) {
    autoRotationDelta = 90;
    autoStraightened = true;
  }

  return { autoRotationDelta, autoStraightened };
}

/**
 * Converts a PDF file into MasterPage array with automatic orientation detection and straightening
 */
export async function processPdfFile(file: File, fileIndex: number): Promise<MasterPage[]> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  const pages: MasterPage[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdfDoc.getPage(i);
    
    // Extract text content first to detect text orientation
    let extractedText = '';
    let textItems: any[] = [];
    try {
      const textContent = await page.getTextContent();
      textItems = textContent.items || [];
      extractedText = textItems
        .map((item: any) => ('str' in item ? item.str : ''))
        .join(' ');
    } catch (e) {
      console.warn(`Could not extract text from PDF page ${i}:`, e);
    }

    // Determine initial dimensions & automatic orientation
    const rawViewport = page.getViewport({ scale: 1.5 });
    const { autoRotationDelta, autoStraightened } = calculateAutoRotation(
      page.rotate || 0,
      textItems,
      rawViewport.width,
      rawViewport.height
    );

    // Apply native target rotation
    let targetRotation = ((page.rotate || 0) + autoRotationDelta + 360) % 360;
    let viewport = page.getViewport({ scale: 1.5, rotation: targetRotation });
    let wasStraightened = autoStraightened;

    // Sanity check: Ensure page is vertical (height >= width for academic reading)
    if (viewport.width > viewport.height * 1.05) {
      targetRotation = (targetRotation + 90) % 360;
      viewport = page.getViewport({ scale: 1.5, rotation: targetRotation });
      wasStraightened = true;
    }

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport: viewport,
    }).promise;

    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.88);

    pages.push({
      id: `file_${fileIndex}_page_${i}_${Date.now()}`,
      pageNumber: pages.length + 1,
      originalFileName: file.name,
      originalFileType: 'pdf',
      originalPageNumber: i,
      rotation: 0,
      imageDataUrl,
      text: extractedText,
      width: viewport.width,
      height: viewport.height,
      autoStraightened: wasStraightened,
    });
  }

  return pages;
}

/**
 * Converts a Word document (.docx/.doc) into MasterPage array
 */
export async function processWordFile(file: File, fileIndex: number): Promise<MasterPage[]> {
  const arrayBuffer = await file.arrayBuffer();
  let rawText = '';
  let html = '';

  try {
    const textResult = await mammoth.extractRawText({ arrayBuffer });
    rawText = textResult.value || '';
    const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
    html = htmlResult.value || '';
  } catch (err) {
    console.warn('Mammoth extraction fallback:', err);
    // Fallback text if docx format is non-standard
    rawText = await file.text().catch(() => 'Academic Examination Document');
  }

  // Split text into pages of approximately 350-400 words or logical paragraph chunks
  const paragraphs = rawText.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const wordsPerPage = 320;
  const pageChunks: string[][] = [];
  let currentChunk: string[] = [];
  let currentCount = 0;

  for (const para of paragraphs) {
    const wordCount = para.split(/\s+/).length;
    if (currentCount + wordCount > wordsPerPage && currentChunk.length > 0) {
      pageChunks.push(currentChunk);
      currentChunk = [para];
      currentCount = wordCount;
    } else {
      currentChunk.push(para);
      currentCount += wordCount;
    }
  }
  if (currentChunk.length > 0) {
    pageChunks.push(currentChunk);
  }
  if (pageChunks.length === 0) {
    pageChunks.push([rawText || 'Word Academic Examination Document']);
  }

  const pages: MasterPage[] = [];

  for (let i = 0; i < pageChunks.length; i++) {
    const chunkText = pageChunks[i].join('\n\n');
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1130;
    const ctx = canvas.getContext('2d')!;

    // Draw document page
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle page border
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 40, 720, 1050);

    // Header banner for Word document in French
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(48, 48, 704, 75);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(48, 48, 704, 75);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`DOCUMENT : ${file.name.toUpperCase().replace('.DOCX', '').replace('.DOC', '')}`, 65, 80);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`Converti depuis Word (.docx) • Page ${i + 1} sur ${pageChunks.length}`, 65, 104);

    // Render text paragraphs cleanly
    ctx.fillStyle = '#1e293b';
    ctx.font = '13px system-ui, sans-serif';
    const lineHeight = 20;
    let y = 160;
    const maxWidth = 680;

    for (const paragraph of pageChunks[i]) {
      const words = paragraph.split(' ');
      let line = '';

      // Check if line looks like a header/question
      const isHeader = paragraph.toLowerCase().includes('question') || 
                       paragraph.toLowerCase().includes('exercice') || 
                       paragraph.toLowerCase().includes('examen') || 
                       paragraph.toLowerCase().includes('date:');
      if (isHeader) {
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.fillStyle = '#0f172a';
      } else {
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillStyle = '#334155';
      }

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          ctx.fillText(line, 65, y);
          line = words[n] + ' ';
          y += lineHeight;
          if (y > 1030) break;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 65, y);
      y += lineHeight + 8;
      if (y > 1030) break;
    }

    // Page footer
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Page ${i + 1} sur ${pageChunks.length} • Fichier Maître Converti`, 400, 1060);
    ctx.textAlign = 'left';

    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.90);

    pages.push({
      id: `file_${fileIndex}_wordpage_${i + 1}_${Date.now()}`,
      pageNumber: pages.length + 1,
      originalFileName: file.name,
      originalFileType: file.name.endsWith('.doc') ? 'doc' : 'docx',
      originalPageNumber: i + 1,
      rotation: 0,
      imageDataUrl,
      text: chunkText,
      width: 800,
      height: 1130,
    });
  }

  return pages;
}

/**
 * Merges multiple files (1 to 10 files) into a unified sequential Master File page array
 * Automatically ensures all pages are straight and oriented vertically
 */
export async function mergeUploadedFiles(files: File[]): Promise<MasterPage[]> {
  const masterPages: MasterPage[] = [];

  for (let fileIdx = 0; fileIdx < files.length; fileIdx++) {
    const file = files[fileIdx];
    const extension = file.name.split('.').pop()?.toLowerCase();

    let filePages: MasterPage[] = [];
    if (extension === 'pdf') {
      filePages = await processPdfFile(file, fileIdx + 1);
    } else if (extension === 'docx' || extension === 'doc') {
      filePages = await processWordFile(file, fileIdx + 1);
    } else {
      throw new Error(`Format de fichier non pris en charge : .${extension}. Veuillez téléverser des documents PDF (.pdf) ou Word (.docx/.doc).`);
    }

    masterPages.push(...filePages);
  }

  // Double verification: Auto-straighten any remaining page that is wider than tall
  const verticallyStraightenedPages: MasterPage[] = [];
  for (const p of masterPages) {
    if (p.width > p.height * 1.05) {
      const rotated = await rotatePage(p, 90);
      verticallyStraightenedPages.push({
        ...rotated,
        autoStraightened: true,
      });
    } else {
      verticallyStraightenedPages.push(p);
    }
  }

  // Renumber sequentially 1..N
  return verticallyStraightenedPages.map((p, idx) => ({
    ...p,
    pageNumber: idx + 1,
  }));
}

/**
 * Rotate a master page clockwise by 90 degrees and update its image preview
 */
export async function rotatePage(page: MasterPage, degreesDelta: number): Promise<MasterPage> {
  const newRotation = (page.rotation + degreesDelta + 360) % 360;

  // Render rotated canvas image
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = page.imageDataUrl;
  });

  const canvas = document.createElement('canvas');
  if (degreesDelta === 90 || degreesDelta === -90 || degreesDelta === 270) {
    canvas.width = img.height;
    canvas.height = img.width;
  } else {
    canvas.width = img.width;
    canvas.height = img.height;
  }

  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degreesDelta * Math.PI) / 180);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);

  const rotatedDataUrl = canvas.toDataURL('image/jpeg', 0.90);

  return {
    ...page,
    rotation: newRotation,
    imageDataUrl: rotatedDataUrl,
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * Automatically straightens all pages to ensure they are oriented vertically (portrait reading format)
 */
export async function autoStraightenAllPages(pages: MasterPage[]): Promise<{ pages: MasterPage[]; adjustedCount: number }> {
  let adjustedCount = 0;
  const updatedPages: MasterPage[] = [];

  for (const page of pages) {
    // If width > height * 1.15, it's currently oriented sideways (landscape)
    if (page.width > page.height * 1.15) {
      const straightened = await rotatePage(page, 90);
      updatedPages.push({
        ...straightened,
        autoStraightened: true,
      });
      adjustedCount++;
    } else {
      updatedPages.push(page);
    }
  }

  return { pages: updatedPages, adjustedCount };
}

