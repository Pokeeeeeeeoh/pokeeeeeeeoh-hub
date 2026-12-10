# Project rules

- Gift card PDFs are generated in `src/lib/giftCardPdf.ts`; preserve the supplied logo, outlined heading and frame while replacing only typed content, so the original artwork stays intact.
- Render gift card previews from the generated PDF using `src/lib/giftCardPreview.ts` and the installed PDF.js worker, so mobile previews and downloaded files match.
- Public gift card pages read card data only through the security-definer lookup `get_gift_card_by_token`; rebuild the PDF client-side so the gift card storage bucket stays administrator-only.
- Prepare recipient PDFs independently of preview rendering; deliver prepared files from the click using `src/lib/downloadFile.ts` so mobile saving keeps user activation.
- Render recipient JPEG exports from the generated PDF using the preview renderer at 432 dpi and maximum JPEG quality, so saved images preserve the same artwork and sharp typed text.