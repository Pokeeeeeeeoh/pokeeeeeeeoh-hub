import { jsPDF } from "jspdf";
import templateAsset from "@/assets/giftcard-template.jpg.asset.json";

const IMG_W = 1179;
const IMG_H = 1187;
const PAGE_W = 150; // mm
const PAGE_H = (PAGE_W * IMG_H) / IMG_W;
const mm = (px: number) => (px * PAGE_W) / IMG_W;

export const GIFT_CARD_ADDRESS = { name: "Crooked Moon", street: "Kyrkogatan 3c", city: "Malmö" };

let cachedTemplate: string | null = null;
async function loadTemplate(): Promise<string> {
  if (cachedTemplate) return cachedTemplate;
  const blob = await (await fetch(templateAsset.url)).blob();
  cachedTemplate = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
  return cachedTemplate;
}

/** dd/MM/yyyy, as on the original cards */
export function formatCardDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export async function generateGiftCardPdf(card: { number: number; value: number; issue_date: string }): Promise<Blob> {
  const doc = new jsPDF({ unit: "mm", format: [PAGE_W, PAGE_H] });
  doc.addImage(await loadTemplate(), "JPEG", 0, 0, PAGE_W, PAGE_H);
  doc.setTextColor(0, 0, 0);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(32);
  doc.text(String(card.value), mm(515), mm(660));

  doc.setFontSize(19);
  doc.text(`${card.number} (${formatCardDate(card.issue_date)})`, mm(145), mm(1112));

  // Address block
  const cx = PAGE_W / 2;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.line(cx - 8, mm(810), cx + 8, mm(810));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(GIFT_CARD_ADDRESS.name.toUpperCase(), cx, mm(880), { align: "center", charSpace: 1.2 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(`${GIFT_CARD_ADDRESS.street}  ·  ${GIFT_CARD_ADDRESS.city}`, cx, mm(935), { align: "center" });
  doc.line(cx - 8, mm(985), cx + 8, mm(985));

  return doc.output("blob");
}
