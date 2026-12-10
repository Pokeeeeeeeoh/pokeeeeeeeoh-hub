import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { generateGiftCardPdf, formatCardDate, GIFT_CARD_ADDRESS } from "@/lib/giftCardPdf";
import { downloadFile } from "@/lib/downloadFile";

type GiftCardData = {
  number: number;
  value: number;
  issue_date: string;
  expires_at: string | null;
  recipient_name: string | null;
  status: string;
};

type State = "loading" | "missing" | "ready" | "error";

const todayIso = () => new Date().toISOString().slice(0, 10);

const GiftCardView = () => {
  const { token = "" } = useParams<{ token: string }>();
  const [state, setState] = useState<State>("loading");
  const [card, setCard] = useState<GiftCardData | null>(null);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [jpeg, setJpeg] = useState<Blob | null>(null);
  const [jpegSaveFailed, setJpegSaveFailed] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [pdfFailed, setPdfFailed] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    document.title = "Gift card · pokeeeeeeeoh";
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
  }, []);

  useEffect(() => {
    let active = true;
    setState("loading");
    setPreview(null);
    setPdf(null);
    setJpeg(null);
    setJpegSaveFailed(false);
    setPdfFailed(false);
    setDownloadFailed(false);
    setPreviewFailed(false);

    (async () => {
      if (!token) {
        setState("missing");
        return;
      }
      try {
        const { data, error } = await supabase.rpc("get_gift_card_by_token", { p_token: token });
        if (error) {
          if (active) setState("error");
          return;
        }
        const row = (data as any[] | null)?.[0];
        if (!row) {
          if (active) setState("missing");
          return;
        }
        const found: GiftCardData = {
          number: row.card_number,
          value: row.card_value,
          issue_date: row.card_issue_date,
          expires_at: row.card_expires_at ?? null,
          recipient_name: row.card_recipient_name ?? null,
          status: row.card_status,
        };
        if (!active) return;
        setCard(found);
        setState("ready");

        try {
          const blob = await generateGiftCardPdf(found);
          if (!active) return;
          setPdf(blob);
          try {
            const { renderGiftCardPreview } = await import("@/lib/giftCardPreview");
            const image = await renderGiftCardPreview(blob, "image/jpeg");
            const imageBlob = await (await fetch(image)).blob();
            if (active) {
              setPreview(image);
              setJpeg(imageBlob);
            }
          } catch {
            if (active) setPreviewFailed(true);
          }
        } catch {
          if (active) setPdfFailed(true);
        }
      } catch {
        if (active) {
          setState("error");
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [token, retry]);

  const download = () => {
    if (!pdf || !card) return;
    setDownloadFailed(false);
    void downloadFile(pdf, `gift-card-${card.number}.pdf`).catch(() => setDownloadFailed(true));
  };

  const saveJpeg = () => {
    if (!jpeg || !card) return;
    setJpegSaveFailed(false);
    void downloadFile(jpeg, `gift-card-${card.number}.jpg`).catch(() => setJpegSaveFailed(true));
  };

  const expired = !!card?.expires_at && card.expires_at < todayIso();
  const note = card?.status === "used" ? "This gift card has been used." : expired ? "This gift card has expired." : null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/50">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link to="/" className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">
            pokeeeeeeeoh
          </Link>
        </div>
      </header>

      <main className="px-4 py-10 pb-20">
        <div className="container mx-auto max-w-md space-y-8">
          {state === "loading" && <p className="text-sm text-muted-foreground">Loading your gift card…</p>}

          {(state === "missing" || state === "error") && (
            <div className="space-y-4">
              <h1 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Gift card</h1>
              <p className="text-sm text-muted-foreground">
                {state === "missing"
                  ? "This gift card link isn't valid. Check the link in your email, or get in touch and we'll sort it out."
                  : "We couldn't load your gift card right now. Please try again."}
              </p>
              {state === "error" && <Button onClick={() => setRetry((n) => n + 1)}>Try again</Button>}
              <Button variant="outline" asChild>
                <Link to="/">Go to pokeeeeeeeoh</Link>
              </Button>
            </div>
          )}

          {state === "ready" && card && (
            <>
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Gift card / {String(card.number).padStart(3, "0")}
                </p>
                <div className="text-4xl font-medium tracking-tight">
                  {card.value.toLocaleString("sv-SE")} <span className="text-base text-muted-foreground">SEK</span>
                </div>
                {card.recipient_name && <p className="text-sm">For {card.recipient_name}</p>}
                <p className="text-xs text-muted-foreground">
                  Issued {formatCardDate(card.issue_date)}
                  {card.expires_at ? ` · expires ${formatCardDate(card.expires_at)}` : ""}
                </p>
                {note && <p className="text-xs text-destructive">{note}</p>}
              </div>

              <div className="space-y-3">
                <Button className="w-full min-h-12 text-base" onClick={download} disabled={!pdf}>
                  <Download className="h-5 w-5 mr-2" />
                  {pdf ? "Download gift card PDF" : pdfFailed ? "PDF unavailable" : "Preparing PDF…"}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Save your gift card to keep it handy. On iPhone or iPad, choose “Save to Files” if the share menu opens.
                </p>
                <Button variant="outline" className="w-full min-h-12 text-base" onClick={saveJpeg} disabled={!jpeg}>
                  <Download className="h-5 w-5 mr-2" />
                  {jpeg ? "Save JPEG to Photos" : previewFailed || pdfFailed ? "JPEG unavailable" : "Preparing JPEG…"}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  On iPhone or iPad, choose “Save Image” in the share menu. You can also press and hold the image below to save it to Photos. On a computer, the JPEG downloads.
                </p>
                {jpegSaveFailed && (
                  <p role="alert" className="text-center text-sm">Couldn't save the JPEG. Try again, or press and hold the gift card image below.</p>
                )}
                {(pdfFailed || downloadFailed) && (
                  <div role="alert" className="space-y-2 text-center text-sm">
                    <p>We couldn't {pdfFailed ? "prepare" : "save"} the PDF. Please try again.</p>
                    <Button variant="outline" onClick={() => pdfFailed ? setRetry((n) => n + 1) : download()}>Try again</Button>
                  </div>
                )}
              </div>

              <div className="rounded-lg border bg-muted/20 p-2 sm:p-3">
                {preview ? (
                  <img src={preview} alt={`Gift card number ${card.number}`} className="w-full h-auto" />
                ) : previewFailed || pdfFailed ? (
                  <p className="p-8 text-center text-sm text-muted-foreground">
                    The preview couldn't load.{pdf ? " You can still download your PDF above." : " Please try again above."}
                  </p>
                ) : (
                  <p className="p-8 text-center text-sm text-muted-foreground">Preparing your gift card…</p>
                )}
              </div>

              <div className="space-y-2 border-t pt-6 text-sm">
                <p>
                  You can make your booking through{" "}
                  <a href="https://www.pokeeeeeeeoh.com" className="underline underline-offset-4 hover:no-underline">
                    https://www.pokeeeeeeeoh.com
                  </a>
                </p>
                <p className="text-xs text-muted-foreground">
                  {GIFT_CARD_ADDRESS.name}, {GIFT_CARD_ADDRESS.street}, {GIFT_CARD_ADDRESS.city}.
                  <br />
                  Valid for one year, non-refundable.
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default GiftCardView;
