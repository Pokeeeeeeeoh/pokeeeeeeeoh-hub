import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** Render the actual PDF, rather than a separately styled approximation. */
export async function renderGiftCardPreview(blob: Blob, format: "image/png" | "image/jpeg" = "image/png"): Promise<string> {
  const task = pdfjs.getDocument({ data: await blob.arrayBuffer() });
  const pdf = await task.promise;
  try {
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    return canvas.toDataURL(format, 0.95);
  } finally {
    await task.destroy();
  }
}