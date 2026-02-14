import { PDFDocument, degrees } from 'pdf-lib';

export interface PDFFile {
  name: string;
  data: ArrayBuffer;
  pageCount: number;
}

export interface PDFPageInfo {
  index: number;
  rotation: number;
}

export async function loadPDF(file: File): Promise<PDFFile> {
  const data = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(data);
  return {
    name: file.name,
    data,
    pageCount: pdfDoc.getPageCount(),
  };
}

export async function mergePDFs(files: PDFFile[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  
  for (const file of files) {
    const pdf = await PDFDocument.load(file.data);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }
  
  return mergedPdf.save();
}

export async function splitPDF(file: PDFFile, pageIndices: number[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(file.data);
  const newPdf = await PDFDocument.create();
  
  const validIndices = pageIndices.filter(i => i >= 0 && i < pdf.getPageCount());
  const copiedPages = await newPdf.copyPages(pdf, validIndices);
  copiedPages.forEach((page) => newPdf.addPage(page));
  
  return newPdf.save();
}

export async function extractAllPages(file: PDFFile): Promise<Uint8Array[]> {
  const pdf = await PDFDocument.load(file.data);
  const pages: Uint8Array[] = [];
  
  for (let i = 0; i < pdf.getPageCount(); i++) {
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, [i]);
    newPdf.addPage(copiedPages[0]);
    pages.push(await newPdf.save());
  }
  
  return pages;
}

export async function organizePDF(
  file: PDFFile, 
  pageOrder: number[], 
  rotations: Map<number, number>
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(file.data);
  const newPdf = await PDFDocument.create();
  
  for (const pageIndex of pageOrder) {
    const [copiedPage] = await newPdf.copyPages(pdf, [pageIndex]);
    const rotation = rotations.get(pageIndex) || 0;
    if (rotation !== 0) {
      copiedPage.setRotation(degrees(copiedPage.getRotation().angle + rotation));
    }
    newPdf.addPage(copiedPage);
  }
  
  return newPdf.save();
}

export async function rotatePDF(file: PDFFile, pageIndex: number, angle: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(file.data);
  const page = pdf.getPage(pageIndex);
  page.setRotation(degrees(page.getRotation().angle + angle));
  return pdf.save();
}

export async function compressPDF(file: PDFFile, quality: 'low' | 'medium' | 'high'): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(file.data);
  
  for (let i = 0; i < pdf.getPageCount(); i++) {
    const page = pdf.getPage(i);
    const { width, height } = page.getSize();
    
    const scaleFactors = { low: 0.5, medium: 0.75, high: 1.0 };
    const scale = scaleFactors[quality];
    
    page.setWidth(Math.round(width * scale));
    page.setHeight(Math.round(height * scale));
  }
  
  return pdf.save();
}

export function downloadPDF(data: Uint8Array, filename: string): void {
  const blob = new Blob([new Uint8Array(data)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
