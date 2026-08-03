import PDFDocument from 'pdfkit';
export function pdfExport(res, title, rows) { res.setHeader('Content-Type','application/pdf'); res.setHeader('Content-Disposition',`attachment; filename="${title}.pdf"`); const doc = new PDFDocument(); doc.pipe(res); doc.fontSize(18).text(title); rows.forEach((row) => doc.fontSize(10).text(JSON.stringify(row))); doc.end(); }
