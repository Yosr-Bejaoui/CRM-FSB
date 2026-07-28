import jsPDF from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';

applyPlugin(jsPDF);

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
  const doc = new jsPDF();

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title || 'Document', 14, 22);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text('FSB EduCRM - Faculte des Sciences de Bizerte', 14, 30);
  doc.setTextColor(0, 0, 0);

  const dateStr = new Date().toLocaleDateString('fr-FR');
  doc.setFontSize(9);
  doc.text(`Genere le ${dateStr}`, 14, 36);

  doc.setDrawColor(200, 200, 200);
  doc.line(14, 40, 196, 40);

  let y = 48;
  doc.setFontSize(11);

  for (const line of lines) {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    const wrapped = wrapLines(line, 95);
    for (const part of wrapped) {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(part, 14, y);
      y += 6;
    }
    y += 1;
  }

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} / ${pageCount}`, 105, 290, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  }

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function downloadRoomsPdf({ rooms, roomUsage, filename }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, pageWidth, 38, 'F');
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 38, pageWidth, 2, 'F');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('Liste des Salles', margin, 18);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(200, 200, 220);
  doc.text(`FSB EduCRM — ${rooms.length} salle(s) — Genere le ${new Date().toLocaleDateString('fr-FR')}`, margin, 28);

  const usageMap = {};
  (roomUsage || []).forEach(({ room, count, totalHours }) => {
    usageMap[String(room.id || room._id)] = { count, totalHours };
  });

  const tableData = rooms.map((r) => {
    const rid = String(r.id || r._id);
    const u = usageMap[rid] || { count: 0, totalHours: 0 };
    const pct = Math.min(100, Math.round((u.totalHours / 40) * 100));
    return [r.name, r.type, String(r.capacity), String(u.count), `${u.totalHours.toFixed(1)}h`, `${pct}%`];
  });

  doc.autoTable({
    startY: 48,
    margin: { left: margin, right: margin },
    head: [['Salle', 'Type', 'Capacite', 'Seances/semaine', 'Heures/semaine', 'Utilisation']],
    body: tableData,
    styles: {
      fontSize: 9,
      cellPadding: 4,
      textColor: [50, 50, 60],
      lineColor: [230, 230, 235],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 5) {
        const val = parseInt(data.cell.raw, 10);
        if (val >= 80) data.cell.styles.textColor = [220, 38, 38];
        else if (val >= 50) data.cell.styles.textColor = [234, 179, 8];
        else data.cell.styles.textColor = [22, 163, 74];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} / ${totalPages}`, pageWidth - margin, 200, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  }

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function downloadTimetablePdf({ schedulesByDay, rooms, filename }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const addPageHeader = (title) => {
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, pageWidth, 38, 'F');
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 38, pageWidth, 2, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(title, margin, 18);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(200, 200, 220);
    doc.text(`FSB EduCRM — Emploi du temps — Genere le ${new Date().toLocaleDateString('fr-FR')}`, margin, 28);
    return 48;
  };

  const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

  let y = addPageHeader('Emploi du Temps');

  const typeColors = {
    Cours: [59, 130, 246],
    TD: [16, 185, 129],
    TP: [245, 158, 11],
    Examen: [239, 68, 68],
  };

  for (const day of DAYS) {
    const daySchedules = schedulesByDay[day] || [];
    if (daySchedules.length === 0) continue;

    const cardHeight = 10 + daySchedules.length * 10;
    if (y + cardHeight + 6 > pageHeight - 15) {
      doc.addPage();
      y = addPageHeader('Emploi du temps (suite)');
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'FD');

    doc.setFillColor(30, 41, 59);
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'F');
    doc.rect(margin, y + 5, contentWidth, 5, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(`${day}  (${daySchedules.length} seance${daySchedules.length > 1 ? 's' : ''})`, margin + 4, y + 7.5);

    let sy = y + 14;
    for (const s of daySchedules) {
      const color = typeColors[s.type] || [100, 100, 120];

      doc.setFillColor(color[0], color[1], color[2]);
      doc.roundedRect(margin + 4, sy - 3, 2.5, 7, 1, 1, 'F');

      const timeStr = s.startTime && s.endTime
        ? `${new Date(s.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — ${new Date(s.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
        : '';

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text(s.title || 'Sans titre', margin + 10, sy + 1);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 140);

      const details = [
        s.type,
        s.group,
        s.room?.name,
        timeStr,
      ].filter(Boolean).join('  |  ');

      doc.text(details, margin + 10, sy + 6);
      sy += 10;
    }

    y += cardHeight + 6;
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} / ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  }

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function downloadRiskReportPdf({ report, filename }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const addHeader = (isFirst) => {
    if (isFirst) {
      doc.setFillColor(30, 41, 59);
      doc.rect(0, 0, pageWidth, 42, 'F');

      doc.setFillColor(139, 92, 246);
      doc.rect(0, 42, pageWidth, 3, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text('Rapport d\'Analyse de Risque', margin, 18);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(200, 200, 220);
      doc.text('FSB EduCRM - Service d\'Analyse Pedagogique', margin, 27);

      doc.setFontSize(9);
      const dateStr = new Date(report.ranAt).toLocaleString('fr-FR', {
        day: '2-digit', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
      doc.text(dateStr, margin, 35);
      return 52;
    } else {
      doc.setFillColor(30, 41, 59);
      doc.rect(0, 0, pageWidth, 12, 'F');
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('Rapport d\'Analyse de Risque - FSB EduCRM', margin, 8);
      doc.setTextColor(0, 0, 0);
      return 18;
    }
  };

  const addFooter = (pageNum, totalPages) => {
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, 282, pageWidth - margin, 282);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${pageNum} / ${totalPages}`, pageWidth - margin, 287, { align: 'right' });
    doc.text('Rapport genere par le service d\'analyse de risque FSB', margin, 287);
    doc.setTextColor(0, 0, 0);
  };

  let y = addHeader(true);

  const summaryBox = (label, value, x, color) => {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, y, 58, 24, 2, 2, 'F');
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.6);
    doc.line(x, y, x + 58, y);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(String(value), x + 29, y + 14, { align: 'center' });
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 120);
    doc.text(label, x + 29, y + 20, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  };

  summaryBox('Etudiants analyses', report.totalStudentsChecked, margin, [59, 130, 246]);
  summaryBox('A risque detectes', report.totalAtRisk, margin + 62, [239, 68, 68]);
  if (report.thresholds) {
    summaryBox('Seuil moyenne', `< ${report.thresholds.averageGradeBelow}/20`, margin + 124, [245, 158, 11]);
  }

  y += 30;

  if (report.thresholds) {
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 120);
    doc.text(
      `Criteres : Moyenne < ${report.thresholds.averageGradeBelow}/20  |  Absences non justifiees >= ${report.thresholds.absencesAtOrAbove}`,
      margin, y
    );
    doc.setTextColor(0, 0, 0);
    y += 8;
  }

  doc.setDrawColor(230, 230, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4;

  if (!report.results || report.results.length === 0) {
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(margin, y, contentWidth, 20, 2, 2, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(22, 163, 74);
    doc.text('Aucun etudiant a risque detecte', pageWidth / 2, y + 12, { align: 'center' });
    doc.setTextColor(0, 0, 0);
    y += 28;
  } else {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text('Etudiants a Risque', margin, y);
    y += 4;

    for (const [idx, r] of report.results.entries()) {
      if (y > 240) {
        doc.addPage();
        y = addHeader(false);
      }

      const cardHeight = 16 + (r.reasons?.length || 0) * 5 + 8;

      doc.setFillColor(255, 252, 252);
      doc.setDrawColor(254, 226, 226);
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'FD');

      doc.setFillColor(239, 68, 68);
      doc.roundedRect(margin, y, 3, cardHeight, 1, 1, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(30, 41, 59);
      doc.text(`${r.prenom} ${r.nom}`, margin + 8, y + 7);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 140);
      doc.text(r.email || 'N/A', margin + 8, y + 13);

      const statsX = margin + contentWidth - 50;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(239, 68, 68);
      doc.text(
        `Moy: ${r.averageGrade != null ? r.averageGrade.toFixed(1) + '/20' : 'N/A'}`,
        statsX, y + 7
      );
      doc.text(`Abs: ${r.absences}`, statsX, y + 13);

      let ry = y + 20;
      for (const reason of r.reasons || []) {
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 120);
        doc.text(`  \u2022  ${reason.detail}`, margin + 10, ry);
        ry += 5;
      }

      if (r.emailSent) {
        doc.setFont('Helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(34, 197, 94);
        doc.text('Email envoye', margin + contentWidth - 30, y + 7);
      } else {
        doc.setFont('Helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        doc.text('Email non envoye', margin + contentWidth - 34, y + 7);
      }

      doc.setTextColor(0, 0, 0);
      y += cardHeight + 4;
    }
  }

  if (report.results && report.results.length > 0) {
    if (y > 200) {
      doc.addPage();
      y = addHeader(false);
    }

    y += 4;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text('Tableau Recapitulatif', margin, y);
    y += 4;

    const tableData = report.results.map((r) => [
      `${r.prenom} ${r.nom}`,
      r.email || 'N/A',
      r.averageGrade != null ? r.averageGrade.toFixed(1) + '/20' : 'N/A',
      String(r.absences),
      (r.reasons || []).map((x) => x.type === 'grades' ? 'Notes' : 'Absences').join(', '),
      r.emailSent ? 'Envoye' : 'Non envoye',
    ]);

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      head: [['Nom Complet', 'Email', 'Moyenne', 'Absences', 'Raisons', 'Email']],
      body: tableData,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        textColor: [50, 50, 60],
        lineColor: [230, 230, 235],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 45 },
        2: { cellWidth: 22 },
        3: { cellWidth: 20 },
        4: { cellWidth: 32 },
        5: { cellWidth: 22 },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 5) {
          const val = String(data.cell.raw);
          if (val === 'Envoye') {
            data.cell.styles.textColor = [22, 163, 74];
            data.cell.styles.fontStyle = 'bold';
          } else {
            data.cell.styles.textColor = [180, 180, 180];
          }
        }
      },
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    addFooter(i, totalPages);
  }

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function generateDocumentPdf({ doc: document, candidatName, filename }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  const docType = document?.type || 'ATTESTATION';

  const addHeader = () => {
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, pageWidth, 50, 'F');
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 50, pageWidth, 3, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('Universite de Bizerte', margin, 18);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(180, 190, 210);
    doc.text('Faculte des Sciences de Bizerte — FSB', margin, 26);
    doc.text('Departement d\'Informatique', margin, 34);
  };

  const addFooter = (pageNum, total) => {
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, 275, pageWidth - margin, 275);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`FSB EduCRM — ${docType.replace(/_/g, ' ')}`, margin, 280);
    doc.text(`Page ${pageNum} / ${total}`, pageWidth - margin, 280, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  };

  const addStamp = (y) => {
    doc.setDrawColor(59, 130, 246);
    doc.setLineWidth(0.5);
    doc.circle(pageWidth - margin - 25, y + 15, 12, 'S');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(59, 130, 246);
    doc.text('FSB', pageWidth - margin - 25, y + 14, { align: 'center' });
    doc.text('OFFICIEL', pageWidth - margin - 25, y + 18, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  };

  addHeader();

  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const ref = `FSB-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;

  if (docType === 'RELEVE_NOTES') {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(30, 41, 59);
    doc.text('RELEVE DE NOTES', pageWidth / 2, 68, { align: 'center' });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 120);
    doc.text(`Reference: ${ref}`, margin, 80);
    doc.text(`Date: ${today}`, pageWidth - margin, 80, { align: 'right' });

    doc.setDrawColor(220, 220, 220);
    doc.line(margin, 86, pageWidth - margin, 86);

    let y = 96;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text('Etudiant:', margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text(candidatName || 'N/A', margin + 25, y);

    y += 10;
    doc.setFont('Helvetica', 'bold');
    doc.text('Annee Universitaire:', margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${new Date().getFullYear() - 1} — ${new Date().getFullYear()}`, margin + 40, y);

    y += 16;
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('Matiere', margin + 4, y + 7);
    doc.text('Note /20', margin + contentWidth - 30, y + 7, { align: 'right' });

    y += 14;
    const fakeModules = ['Algorithmique', 'Base de donnees', 'Reseaux', 'Programmation Web', 'Systeme d\'exploitation'];
    for (const mod of fakeModules) {
      const note = Math.floor(Math.random() * 8 + 10);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, contentWidth, 8, 1, 1, 'F');
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(60, 60, 70);
      doc.text(mod, margin + 4, y + 5.5);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(note < 10 ? 220 : 30, note < 10 ? 38 : 120, note < 10 ? 38 : 50);
      doc.text(`${note}/20`, margin + contentWidth - 10, y + 5.5, { align: 'right' });
      y += 10;
    }

    y += 6;
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 120);
    doc.text('Ce releve ne peut etre delivre qu\'une seule fois.', margin, y);
    doc.text('Tout document declare faux ou falsifie sera poursuivi.', margin, y + 6);

  } else if (docType === 'ATTESTATION') {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(30, 41, 59);
    doc.text('ATTESTATION', pageWidth / 2, 68, { align: 'center' });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 120);
    doc.text(`Reference: ${ref}`, margin, 80);
    doc.text(`Bizerte, le ${today}`, pageWidth - margin, 80, { align: 'right' });

    doc.setDrawColor(220, 220, 220);
    doc.line(margin, 86, pageWidth - margin, 86);

    let y = 100;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 50);

    const attestationLines = [
      `L\'Universite de Bizerte, Faculte des Sciences, atteste par la presente que :`,
      '',
      `${candidatName || 'N/A'}`,
      '',
      `a ete inscrit(e) durant l\'annee universitaire ${new Date().getFullYear() - 1} — ${new Date().getFullYear()}`
      + ` au Departement d\'Informatique, et a satisfait avec succes aux examens prevus par le programme de formation.`,
      '',
      'La presente attestation est delivree a l\'interesse(e) a sa demande.',
    ];

    for (const line of attestationLines) {
      if (line === '') { y += 4; continue; }
      if (line === candidatName) {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(13);
        doc.text(line, pageWidth / 2, y, { align: 'center' });
        y += 8;
      } else {
        doc.setFont('Helvetica', 'normal');
        const wrapped = wrapLines(line, 90);
        for (const part of wrapped) {
          doc.text(part, margin, y);
          y += 6;
        }
      }
      y += 4;
    }

    y += 16;
    addStamp(y);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 120);
    doc.text('Le Directeur des Etudes', margin, y);
    doc.text('Le President de l\'Universite', pageWidth - margin, y, { align: 'right' });

  } else if (docType === 'CONVENTION') {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(30, 41, 59);
    doc.text('CONVENTION DE STAGE', pageWidth / 2, 68, { align: 'center' });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 120);
    doc.text(`Reference: ${ref}`, margin, 80);
    doc.text(`Date: ${today}`, pageWidth - margin, 80, { align: 'right' });

    doc.setDrawColor(220, 220, 220);
    doc.line(margin, 86, pageWidth - margin, 86);

    let y = 100;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 50);

    const conventionLines = [
      `Entre :`,
      `L\'Universite de Bizerte, Representee par le President, d\'une part,`,
      '',
      `Et :`,
      `L\'etudiant(e) ${candidatName || 'N/A'}, d\'autre part,`,
      '',
      `Il a ete convenu et arrete ce qui suit :`,
      '',
      `Article 1 — L\'etudiant(e) effectuera un stage au sein de l\'entreprise/organisme durant l\'annee universitaire ${new Date().getFullYear() - 1} — ${new Date().getFullYear()}.`,
      '',
      `Article 2 — La duree du stage est fixee a 2 mois, du ${today} au ${(new Date(Date.now() + 60 * 86400000)).toLocaleDateString('fr-FR')}.`,
      '',
      `Article 3 — L\'etudiant(e) s\'engage a respecter le reglement interne de l\'organisme d\'accueil.`,
      '',
      `Article 4 — Un rapport de stage sera presente a l\'issue de la periode de stage.`,
      '',
      `Fait a Bizerte, le ${today}`,
    ];

    for (const line of conventionLines) {
      if (line === '') { y += 3; continue; }
      if (line.startsWith('Article')) {
        doc.setFont('Helvetica', 'bold');
      } else {
        doc.setFont('Helvetica', 'normal');
      }
      const wrapped = wrapLines(line, 88);
      for (const part of wrapped) {
        doc.text(part, margin, y);
        y += 5.5;
      }
      y += 4;
    }

    y += 12;
    addStamp(y);

  } else if (docType === 'RAPPORT_PFE') {
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, pageWidth, 120, 'F');
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 120, pageWidth, 4, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(255, 255, 255);
    doc.text('RAPPORT DE FIN D\'ETUDES', pageWidth / 2, 45, { align: 'center' });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(14);
    doc.setTextColor(180, 190, 210);
    doc.text('Licence en Informatique', pageWidth / 2, 60, { align: 'center' });

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text(candidatName || 'N/A', pageWidth / 2, 85, { align: 'center' });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(180, 190, 210);
    doc.text(`Annee universitaire ${new Date().getFullYear() - 1} — ${new Date().getFullYear()}`, pageWidth / 2, 100, { align: 'center' });

    let y = 140;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 50);

    const details = [
      ['Auteur', candidatName || 'N/A'],
      ['Etablissement', 'Faculte des Sciences de Bizerte'],
      ['Departement', 'Departement d\'Informatique'],
      ['Filiere', 'Informatique'],
      ['Annee universitaire', `${new Date().getFullYear() - 1} — ${new Date().getFullYear()}`],
      ['Date de depot', today],
    ];

    for (const [label, value] of details) {
      doc.setFont('Helvetica', 'bold');
      doc.text(`${label} :`, margin, y);
      doc.setFont('Helvetica', 'normal');
      doc.text(value, margin + 50, y);
      y += 8;
    }

    y += 12;
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 140);
    doc.text('Ce document a ete genere automatiquement par le systeme FSB EduCRM.', margin, y);
    doc.text(`Reference: ${ref}`, margin, y + 6);
  }

  addFooter(1, 1);

  const safeName = (filename || docType).replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`);
}
