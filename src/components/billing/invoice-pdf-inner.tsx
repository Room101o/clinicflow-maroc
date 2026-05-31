"use client";

import { jsPDF } from "jspdf";
import { FileDown } from "lucide-react";

export interface InvoiceFacure {
  id: string;
  montant: number;
  statut: string;
  date_emission: string;
  patients: { nom: string; prenom: string } | null;
}

const STATUT: Record<string, string> = {
  en_attente: "En attente",
  payee: "Payée",
  annulee: "Annulée",
};

function fmt(n: number) {
  return new Intl.NumberFormat("fr-MA", { style: "currency", currency: "MAD" }).format(n);
}

function generateInvoicePDF(facture: InvoiceFacure, cabinetName: string) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = 210;
  const margin = 20;
  const contentW = pageW - margin * 2;

  // Header — cabinet name + invoice ref
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(29, 78, 216); // blue-700
  doc.text(cabinetName, margin, 28);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128); // gray-500
  doc.text("Cabinet Médical — Maroc", margin, 34);

  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text(`Facture #${facture.id.slice(0, 8).toUpperCase()}`, pageW - margin, 28, { align: "right" });
  doc.text(`Date : ${facture.date_emission}`, pageW - margin, 34, { align: "right" });

  // Title
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(26, 26, 26);
  doc.text("FACTURE", margin, 52);

  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(margin, 57, pageW - margin, 57);

  let y = 66;

  // Patient section
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text("PATIENT", margin, y);
  y += 5;

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(26, 26, 26);
  const patientName = facture.patients
    ? `${facture.patients.prenom} ${facture.patients.nom}`
    : "—";
  doc.text(patientName, margin, y);
  y += 12;

  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // Line item
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text("DESCRIPTION", margin, y);
  doc.text("MONTANT", pageW - margin, y, { align: "right" });
  y += 5;

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(26, 26, 26);
  doc.text("Consultation médicale", margin, y);
  doc.text(fmt(facture.montant), pageW - margin, y, { align: "right" });
  y += 10;

  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // Total row
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(26, 26, 26);
  doc.text("Total", margin, y);

  doc.setFontSize(18);
  doc.setTextColor(29, 78, 216);
  doc.text(fmt(facture.montant), pageW - margin, y, { align: "right" });
  y += 14;

  // Status
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);
  doc.text("STATUT", margin, y);
  y += 5;

  doc.setFontSize(11);
  doc.setTextColor(26, 26, 26);
  doc.text(STATUT[facture.statut] ?? facture.statut, margin, y);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text(
    `${cabinetName} — Document généré par ClinicFlow Maroc`,
    pageW / 2,
    285,
    { align: "center" }
  );

  // Border accent line at top
  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, pageW, 4, "F");

  doc.save(`facture-${facture.id.slice(0, 8)}.pdf`);
}

export function InvoicePDFButtonInner({ facture, cabinetName }: { facture: InvoiceFacure; cabinetName: string }) {
  return (
    <button
      type="button"
      onClick={() => generateInvoicePDF(facture, cabinetName)}
      className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
    >
      <FileDown className="h-3.5 w-3.5" />
      PDF
    </button>
  );
}
