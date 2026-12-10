# Project rules

- Gift card PDFs are generated in `src/lib/giftCardPdf.ts`; preserve the supplied logo, outlined heading and frame while replacing only typed content, so the original artwork stays intact.
- Render gift card previews from the generated PDF using `src/lib/giftCardPreview.ts` and the installed PDF.js worker, so mobile previews and downloaded files match.