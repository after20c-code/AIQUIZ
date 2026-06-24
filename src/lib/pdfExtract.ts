import * as pdfjsLib from 'pdfjs-dist'

// pdf.js worker 설정 (CDN 사용)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  const textParts: string[] = []

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()
    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (pageText) textParts.push(pageText)

    // 너무 많으면 앞 10페이지만 (토큰 절약)
    if (pageNum >= 10) {
      textParts.push(`\n...(총 ${pdf.numPages}페이지 중 앞 10페이지만 사용)`)
      break
    }
  }

  return textParts.join('\n\n')
}
