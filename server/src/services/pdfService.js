import fs from "node:fs/promises";
import {PDFParse} from "pdf-parse";

function normalizeText(text) {
  return text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractPdfPages(pdfPath) {
  const buffer = await fs.readFile(pdfPath);
  const pages = [];
  const parser = new PDFParse({data: buffer});

  try {
    const info = await parser.getInfo();
    const totalPages = info.total || 0;
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      const result = await parser.getText({partial: [pageNumber]});
      pages.push({pageNumber, text: normalizeText(result.text || "")});
    }
  } finally {
    await parser.destroy();
  }

  return pages.filter((page) => page.text.length > 0);
}
