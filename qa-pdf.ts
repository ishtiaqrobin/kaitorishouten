import { jsPDF } from "jspdf";
import fs from "fs";
const orig = jsPDF.prototype.save;
(jsPDF.prototype as any).save = function (name: string) {
  fs.writeFileSync("/tmp/pdfqa/out.pdf", Buffer.from(this.output("arraybuffer")));
  return this;
};
const { downloadReservationPdf } = await import("@/lib/reservation-pdf");
downloadReservationPdf({
  reference: "KS-20260806-A1B2", status: "edited", createdAt: new Date().toISOString(),
  name: "Yuki Tanaka", email: "yuki@example.com", phone: "090-1234-5678", method: "mail",
  preferredDate: new Date().toISOString(), timeSlot: "12:00 – 15:00",
  notes: "Please call before pickup. ".repeat(10),
  items: [
    { productId: "a", name: "Nintendo Switch OLED Model with a Very Long Product Title Example Here", condition: "good" as any, quantity: 2, lineTotal: 38000 },
    { productId: "b", name: "Sony WH-1000XM5", condition: "fair" as any, quantity: 1, lineTotal: 15500 },
  ],
  total: 53500,
});
console.log("written");
