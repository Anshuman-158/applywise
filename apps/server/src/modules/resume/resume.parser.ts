import { createRequire } from 'node:module';
import path from 'node:path';
import mammoth from 'mammoth';
import { ValidationError } from '../../core/errors/app-error.js';

const require = createRequire(import.meta.url);

type PdfParseFn = (buffer: Buffer) => Promise<{ text: string }>;

function loadPdfParse(): PdfParseFn {
  // Loading internal lib avoids pdf-parse's top-level test-file side effect in ESM
  return require('pdf-parse/lib/pdf-parse.js') as PdfParseFn;
}

export function cleanAndNormalizeText(raw: string): string {
  return raw
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u2022\u2023\u25E6\u2043\u2219]/g, '- ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim();
}

export async function extractResumeText(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
}): Promise<{ cleanedText: string; extension: '.pdf' | '.docx' }> {
  const ext = path.extname(params.originalName).toLowerCase();

  let rawText = '';
  let extension: '.pdf' | '.docx';

  if (ext === '.pdf' || params.mimeType === 'application/pdf') {
    extension = '.pdf';
    const pdfParse = loadPdfParse();
    const parsed = await pdfParse(params.buffer);
    rawText = parsed.text ?? '';
  } else if (
    ext === '.docx' ||
    params.mimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    extension = '.docx';
    const result = await mammoth.extractRawText({ buffer: params.buffer });
    rawText = result.value ?? '';
  } else {
    throw new ValidationError('Unsupported resume format. Please upload a PDF or DOCX file.');
  }

  const cleanedText = cleanAndNormalizeText(rawText);
  if (cleanedText.length < 50) {
    throw new ValidationError(
      'Could not extract enough readable text from this file. If it is a scanned image PDF, please paste your resume text instead.',
    );
  }

  return { cleanedText, extension };
}
