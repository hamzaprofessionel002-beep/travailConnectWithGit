/**
 * Devis PDF normalisé Tunisie (Phase 2 Showroom — ajouter aujourdhui).
 * Génère un PDF A4 conforme aux usages TN (en-tête pro, MF/RC optionnels,
 * lignes HT, TVA 19%, total TTC, mentions légales).
 */
import jsPDF from "jspdf";

export interface QuoteLine { label: string; qty: number; unitPrice: number; }
export interface QuotePdfData {
  proName: string;
  proPhone?: string;
  proAddress?: string;
  proMatriculeFiscal?: string;
  clientName: string;
  clientPhone?: string;
  clientAddress?: string;
  reference?: string;
  lines: QuoteLine[];
  tvaRate?: number; // défaut 19%
  notes?: string;
}

export function buildQuotePdf(d: QuotePdfData): jsPDF {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const tva = d.tvaRate ?? 19;
  const ref = d.reference ?? `DEV-${Date.now().toString().slice(-6)}`;

  pdf.setFont("helvetica", "bold"); pdf.setFontSize(18);
  pdf.text("DEVIS", 14, 18);
  pdf.setFontSize(10); pdf.setFont("helvetica", "normal");
  pdf.text(`Référence : ${ref}`, 14, 26);
  pdf.text(`Date : ${new Date().toLocaleDateString("fr-TN")}`, 14, 31);

  // Émetteur
  pdf.setFont("helvetica", "bold"); pdf.text("Émetteur", 14, 42);
  pdf.setFont("helvetica", "normal");
  pdf.text(d.proName, 14, 47);
  if (d.proAddress) pdf.text(d.proAddress, 14, 52);
  if (d.proPhone) pdf.text(`Tél : ${d.proPhone}`, 14, 57);
  if (d.proMatriculeFiscal) pdf.text(`MF : ${d.proMatriculeFiscal}`, 14, 62);

  // Client
  pdf.setFont("helvetica", "bold"); pdf.text("Client", 120, 42);
  pdf.setFont("helvetica", "normal");
  pdf.text(d.clientName, 120, 47);
  if (d.clientAddress) pdf.text(d.clientAddress, 120, 52);
  if (d.clientPhone) pdf.text(`Tél : ${d.clientPhone}`, 120, 57);

  // Lignes
  let y = 78;
  pdf.setFont("helvetica", "bold");
  pdf.text("Désignation", 14, y); pdf.text("Qté", 120, y);
  pdf.text("PU HT", 140, y); pdf.text("Total HT", 170, y);
  pdf.line(14, y + 2, 196, y + 2);
  y += 8;
  pdf.setFont("helvetica", "normal");
  let totalHt = 0;
  for (const l of d.lines) {
    const lineTotal = l.qty * l.unitPrice; totalHt += lineTotal;
    pdf.text(l.label.slice(0, 60), 14, y);
    pdf.text(String(l.qty), 120, y);
    pdf.text(l.unitPrice.toFixed(3), 140, y);
    pdf.text(lineTotal.toFixed(3), 170, y);
    y += 6;
    if (y > 260) { pdf.addPage(); y = 20; }
  }

  const tvaAmount = totalHt * (tva / 100);
  const totalTtc = totalHt + tvaAmount;
  y += 6; pdf.line(14, y, 196, y); y += 6;
  pdf.text(`Total HT : ${totalHt.toFixed(3)} DT`, 130, y); y += 6;
  pdf.text(`TVA ${tva}% : ${tvaAmount.toFixed(3)} DT`, 130, y); y += 6;
  pdf.setFont("helvetica", "bold");
  pdf.text(`Total TTC : ${totalTtc.toFixed(3)} DT`, 130, y);

  if (d.notes) {
    y += 14; pdf.setFont("helvetica", "italic"); pdf.setFontSize(9);
    pdf.text(`Notes : ${d.notes}`, 14, y, { maxWidth: 180 });
  }
  pdf.setFontSize(8); pdf.setFont("helvetica", "normal");
  pdf.text("Devis valable 30 jours. Acompte 30% à la commande.", 14, 285);
  pdf.text("Généré via TravailConnect — TN", 14, 290);
  return pdf;
}

export function downloadQuotePdf(d: QuotePdfData): void {
  const pdf = buildQuotePdf(d);
  pdf.save(`Devis-${d.reference ?? Date.now()}.pdf`);
}