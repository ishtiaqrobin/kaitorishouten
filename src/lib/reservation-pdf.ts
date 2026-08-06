import { jsPDF } from "jspdf";
import { format } from "date-fns";
import { conditionLabels, formatYen } from "@/data/catalog";
import { methodLabels, type ReservationRequest } from "@/lib/reservation-request";

const statusLabels: Record<string, string> = {
  pending: "Pending",
  edited: "Edited",
  cancelled: "Cancelled",
};

function yen(value: number) {
  // jsPDF core fonts lack the ¥ glyph, so use an ASCII-safe form.
  return formatYen(value).replace(/¥/g, "JPY ");
}

export function downloadReservationPdf(request: ReservationRequest) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  const line = (label: string, value: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(label, margin, y);
    doc.setFontSize(11);
    doc.setTextColor(20);
    doc.text(value || "—", margin + 130, y);
    y += 20;
  };

  const pageBreak = (needed = 40) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(20);
  doc.text("Kaitori Shouten", margin, y);
  y += 20;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(90);
  doc.text("Buyback reservation confirmation", margin, y);
  y += 24;

  doc.setDrawColor(210);
  doc.line(margin, y, pageWidth - margin, y);
  y += 26;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(20);
  doc.text(`Reference ${request.reference}`, margin, y);
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(
    `Status: ${statusLabels[request.status ?? "pending"]}  ·  Requested ${format(
      new Date(request.createdAt),
      "d MMM yyyy, HH:mm",
    )}`,
    margin,
    y,
  );
  y += 30;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(20);
  doc.text("Request details", margin, y);
  y += 20;

  line("Name", request.name);
  line("Email", request.email);
  line("Phone", request.phone);
  line("Method", methodLabels[request.method]);
  line(
    "Requested date",
    request.preferredDate
      ? format(new Date(request.preferredDate), "EEEE d MMMM yyyy")
      : "No preference",
  );
  line("Time slot", request.timeSlot);

  if (request.notes) {
    pageBreak(60);
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text("Notes", margin, y);
    y += 14;
    doc.setFontSize(10);
    doc.setTextColor(40);
    const notes = doc.splitTextToSize(request.notes, pageWidth - margin * 2);
    doc.text(notes, margin, y);
    y += notes.length * 13;
  }

  y += 16;
  pageBreak(80);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(20);
  doc.text("Reserved items", margin, y);
  y += 18;

  doc.setDrawColor(220);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  request.items.forEach((item) => {
    pageBreak(44);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(20);
    const name = doc.splitTextToSize(item.name, pageWidth - margin * 2 - 120);
    doc.text(name, margin, y);
    doc.text(yen(item.lineTotal), pageWidth - margin, y, { align: "right" });
    y += name.length * 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(`${conditionLabels[item.condition]} x ${item.quantity}`, margin, y);
    y += 18;
  });

  pageBreak(50);
  doc.setDrawColor(180);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(20);
  doc.text("Estimated total", margin, y);
  doc.text(yen(request.total), pageWidth - margin, y, { align: "right" });
  y += 34;

  pageBreak(50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(140);
  const footer = doc.splitTextToSize(
    "Quoted prices are held for seven days from the request date and are subject to inspection on arrival. Demo document: no data was transmitted.",
    pageWidth - margin * 2,
  );
  doc.text(footer, margin, y);

  doc.save(`kaitori-reservation-${request.reference}.pdf`);
}
