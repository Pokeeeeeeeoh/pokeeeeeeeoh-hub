import { jsPDF } from "jspdf";
import "svg2pdf.js";
import templateAsset from "@/assets/giftcard-artwork-sharp.svg.asset.json";

const IMG_W = 1179;
const IMG_H = 1187;
const PAGE_W = 150; // mm
const PAGE_H = (PAGE_W * IMG_H) / IMG_W;
const mm = (px: number) => (px * PAGE_W) / IMG_W;

export const GIFT_CARD_ADDRESS = { name: "Crooked Moon", street: "Kyrkogatan 3c", city: "Malmö" };

let cachedTemplate: string | null = null;
async function loadTemplate(): Promise<string> {
  if (cachedTemplate) return cachedTemplate;
  const response = await fetch(templateAsset.url);
  if (!response.ok) throw new Error("Couldn't load gift card artwork");
  cachedTemplate = await response.text();
  return cachedTemplate;
}

/** dd/MM/yyyy, as on the original cards */
export function formatCardDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export async function generateGiftCardPdf(card: { number: number; value: number; issue_date: string }): Promise<Blob> {
  const doc = new jsPDF({ unit: "mm", format: [PAGE_W, PAGE_H] });
  // Trace the supplied artwork, not a replacement font/logo: crisp at any zoom.
  const artwork = new DOMParser().parseFromString(await loadTemplate(), "image/svg+xml").documentElement;
  await doc.svg(artwork, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
  doc.setTextColor(0, 0, 0);

  // Replace only the typed area; keep the logo, outlined title and frame intact.
  doc.setFillColor(255, 255, 255);
  doc.rect(mm(60), mm(595), mm(1055), mm(535), "F");
  const cx = PAGE_W / 2;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("VALUE", cx, mm(640), { align: "center", charSpace: 0.7 });
  doc.setFontSize(32);
  doc.text(`${card.value.toLocaleString("sv-SE").replace(/\s/g, " ")} SEK`, cx, mm(730), { align: "center" });

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.15);
  doc.line(cx - 10, mm(795), cx + 10, mm(795));
  doc.setFontSize(13);
  doc.text(GIFT_CARD_ADDRESS.name, cx, mm(865), { align: "center" });
  doc.setFontSize(10.5);
  doc.text(`${GIFT_CARD_ADDRESS.street} · ${GIFT_CARD_ADDRESS.city}`, cx, mm(910), { align: "center" });
  doc.setFontSize(11);
  doc.text(`Nr. ${card.number} · ${formatCardDate(card.issue_date)}`, cx, mm(1025), { align: "center" });
  doc.setFontSize(10);
  doc.text("Valid 1 year, non-refundable", cx, mm(1075), { align: "center" });

  return doc.output("blob");
}
