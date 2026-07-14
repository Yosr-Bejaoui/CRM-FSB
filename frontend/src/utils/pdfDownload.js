const escapePdfText = (text) =>
  String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const wrapLines = (text, maxLen = 80) => {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLen) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) lines.push(current);
  return lines.length ? lines : [''];
};

export function downloadDocumentPdf({ title, lines, filename }) {
  const safeTitle = escapePdfText(title);
  const contentLines = [
    `BT /F1 16 Tf 50 780 Td (${safeTitle}) Tj ET`,
    'BT /F1 11 Tf 50 755 Td (FSB EduCRM - Faculte des Sciences de Bizerte) Tj ET',
  ];

  let y = 730;
  lines.forEach((line) => {
    wrapLines(line).forEach((part) => {
      if (y < 60) return;
      contentLines.push(`BT /F1 11 Tf 50 ${y} Td (${escapePdfText(part)}) Tj ET`);
      y -= 18;
    });
  });

  const stream = `${contentLines.join('\n')}\n`;
  const streamLength = stream.length;

  const pdf = [
    '%PDF-1.4',
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${streamLength} >> stream\n${stream}endstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    'xref',
    '0 6',
    '0000000000 65535 f ',
    '0000000009 00000 n ',
    '0000000058 00000 n ',
    '0000000115 00000 n ',
    '0000000262 00000 n ',
    '0000000360 00000 n ',
    'trailer << /Size 6 /Root 1 0 R >>',
    'startxref',
    '430',
    '%%EOF',
  ].join('\n');

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
