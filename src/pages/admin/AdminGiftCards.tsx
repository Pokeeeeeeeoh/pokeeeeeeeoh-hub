import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Download, Send, Pencil, ArrowUpRight, Loader2, Link2, RefreshCw, Trash2 } from "lucide-react";
import { generateGiftCardPdf, formatCardDate } from "@/lib/giftCardPdf";
import { giftCardLinkUrl } from "@/lib/giftCardLink";
import { giftCardUsageFields } from "@/lib/giftCardUsage";

interface GiftCard {
  id: string;
  number: number;
  issue_date: string;
  expires_at: string | null;
  value: number;
  recipient_name: string | null;
  recipient_email: string | null;
  status: string;
  used_on: string | null;
  notes: string | null;
  pdf_path: string | null;
  access_token: string;
  emailed_at: string | null;
}

const todayIso = () => new Date().toISOString().slice(0, 10);
const plusYear = (iso: string) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

type Form = { id?: string; number: number; issue_date: string; expires_at: string; value: string; recipient_name: string; recipient_email: string; status: string; used_on: string; notes: string };

const AdminGiftCards = () => {
  const [cards, setCards] = useState<GiftCard[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "used" | "expired">("all");
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailCard, setEmailCard] = useState<GiftCard | null>(null);
  const [emailTo, setEmailTo] = useState("");
  const [emailName, setEmailName] = useState("");
  const [previewCard, setPreviewCard] = useState<GiftCard | null>(null);
  const [preview, setPreview] = useState<{ blob: Blob; image: string } | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [deleteCard, setDeleteCard] = useState<GiftCard | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [usageCard, setUsageCard] = useState<GiftCard | null>(null);
  const [usedOn, setUsedOn] = useState("");
  const [savingUsage, setSavingUsage] = useState(false);

  const openUsage = (c: GiftCard) => {
    setUsedOn(c.used_on || (c.status === "used" ? "" : todayIso()));
    setUsageCard(c);
  };

  const saveUsage = async () => {
    if (!usageCard || !usedOn || savingUsage) return;
    setSavingUsage(true);
    try {
      const { data, error } = await supabase.from("gift_cards")
        .update(giftCardUsageFields("used", usedOn)).eq("id", usageCard.id).select().single();
      if (error || !data) throw error || new Error("Not saved");
      setCards((current) => current.map((c) => c.id === data.id ? data as GiftCard : c));
      toast.success(`Gift card ${usageCard.number} marked as used`);
      setUsageCard(null);
    } catch { toast.error("Couldn't record gift card use"); }
    finally { setSavingUsage(false); }
  };

  useEffect(() => {
    let active = true;
    setPreview(null);
    setPreviewError(false);
    if (previewCard) {
      (async () => {
        try {
          const blob = await generateGiftCardPdf(previewCard);
          const { renderGiftCardPreview } = await import("@/lib/giftCardPreview");
          const image = await renderGiftCardPreview(blob);
          if (active) setPreview({ blob, image });
        } catch {
          if (active) setPreviewError(true);
        }
      })();
    }
    return () => { active = false; };
  }, [previewCard]);

  const load = async () => {
    const { data, error } = await supabase.from("gift_cards").select("*").order("number", { ascending: false });
    if (error) toast.error("Couldn't load gift cards");
    else setCards(data as GiftCard[]);
  };
  useEffect(() => { load(); }, []);

  const today = todayIso();
  const isExpired = (c: GiftCard) => c.status === "active" && !!c.expires_at && c.expires_at < today;
  const shown = useMemo(() => cards.filter((c) =>
    filter === "all" ? true : filter === "expired" ? isExpired(c) : filter === "active" ? c.status === "active" && !isExpired(c) : c.status === filter
  ), [cards, filter, today]);
  const outstanding = cards.filter((c) => c.status === "active" && !isExpired(c)).reduce((s, c) => s + c.value, 0);

  const openNew = async () => {
    const { data: next, error } = await supabase.rpc("get_next_gift_card_number");
    if (error) return toast.error("Couldn't get the next gift card number");
    const d = todayIso();
    setForm({ number: next, issue_date: d, expires_at: plusYear(d), value: "1800", recipient_name: "", recipient_email: "", status: "active", used_on: "", notes: "" });
  };
  const removeCard = async () => {
    if (!deleteCard || deleting) return;
    setDeleting(true);
    try {
      const { data, error } = await supabase.from("gift_cards").delete().eq("id", deleteCard.id).select("id").single();
      if (error || !data) throw error || new Error("Not deleted");
      if (deleteCard.pdf_path) {
        const { error: storageError } = await supabase.storage.from("gift-cards").remove([deleteCard.pdf_path]);
        if (storageError) toast.error("Card deleted, but its private stored PDF couldn't be removed");
      }
      if (previewCard?.id === deleteCard.id) setPreviewCard(null);
      toast.success(`Gift card ${deleteCard.number} deleted. Its number won't be reused.`);
      setDeleteCard(null);
      await load();
    } catch { toast.error("Couldn't delete gift card"); }
    finally { setDeleting(false); }
  };
  const openEdit = (c: GiftCard) => setForm({
    id: c.id, number: c.number, issue_date: c.issue_date, expires_at: c.expires_at ?? "", value: String(c.value),
    recipient_name: c.recipient_name ?? "", recipient_email: c.recipient_email ?? "", status: c.status, used_on: c.used_on ?? "", notes: c.notes ?? "",
  });

  const makePdf = async (card: Pick<GiftCard, "id" | "number" | "value" | "issue_date">) => {
    const blob = await generateGiftCardPdf(card);
    const path = `gift-card-${card.number}.pdf`;
    const { error } = await supabase.storage.from("gift-cards").upload(path, blob, { upsert: true, contentType: "application/pdf" });
    if (error) throw error;
    await supabase.from("gift_cards").update({ pdf_path: path }).eq("id", card.id);
    return { blob, path };
  };

  const download = (blob: Blob, number: number) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `gift-card-${number}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const copyLink = async (c: GiftCard) => {
    if (!c.access_token) return toast.error("This card has no link yet");
    try {
      await navigator.clipboard.writeText(giftCardLinkUrl(c.access_token));
      toast.success(`Link for gift card ${c.number} copied`);
    } catch { toast.error("Couldn't copy the link"); }
  };

  const newLink = async (c: GiftCard) => {
    const token = crypto.randomUUID().replace(/-/g, "");
    const { error } = await supabase.from("gift_cards").update({ access_token: token }).eq("id", c.id);
    if (error) return toast.error("Couldn't make a new link");
    toast.success(`New link for gift card ${c.number}. The old one no longer works.`);
    if (previewCard?.id === c.id) setPreviewCard({ ...c, access_token: token });
    load();
  };

  const save = async () => {
    if (!form) return;
    const value = parseInt(form.value, 10);
    if (!value || value <= 0) return toast.error("Enter a value");
    setBusy(true);
    const row = {
      issue_date: form.issue_date, expires_at: form.expires_at || null, value,
      recipient_name: form.recipient_name.trim() || null, recipient_email: form.recipient_email.trim() || null,
      ...giftCardUsageFields(form.status, form.used_on), notes: form.notes.trim() || null,
    };
    try {
      const res = form.id
        ? await supabase.from("gift_cards").update(row).eq("id", form.id).select().single()
        : await supabase.from("gift_cards").insert({ ...row, number: form.number }).select().single();
      if (res.error) throw res.error;
      const saved = res.data as GiftCard;
      if (!form.id) {
        toast.success(`Gift card ${saved.number} created`);
        if (saved.recipient_email) { setEmailCard(saved); setEmailTo(saved.recipient_email); setEmailName(saved.recipient_name ?? ""); }
      } else {
        if (saved.pdf_path) await makePdf(saved);
        toast.success("Saved");
      }
      setForm(null);
      load();
    } catch (e: any) {
      toast.error(e?.message?.includes("duplicate") ? "That number is already used" : "Couldn't save gift card");
    } finally { setBusy(false); }
  };

  const downloadCard = async (c: GiftCard) => {
    try { const { blob } = await makePdf(c); download(blob, c.number); } catch { toast.error("Couldn't create the PDF"); }
  };

  const sendEmail = async () => {
    if (!emailCard) return;
    const to = emailTo.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return toast.error("Enter a valid email");
    setBusy(true);
    try {
      if (!emailCard.access_token) throw new Error("no link");
      const link = giftCardLinkUrl(emailCard.access_token);
      const name = emailName.trim();
      const expiry = emailCard.expires_at ? formatCardDate(emailCard.expires_at) : null;
      const html = `<div style="font-family:Arial,sans-serif;color:#111;max-width:520px">
<p>${name ? `Hi ${escape(name)},` : "Hi,"}</p>
<p>Here is your pokeeeeeeeoh gift card.</p>
<p style="font-size:18px"><strong>Value: ${emailCard.value} SEK</strong><br/>Gift card nr. ${emailCard.number}${expiry ? `<br/>Valid until ${expiry}` : ""}</p>
<p><a href="${link}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;text-decoration:none">Open your gift card</a></p>
<p>You can download it as a PDF from that page.</p>
<p>You can make your booking through <a href="https://www.pokeeeeeeeoh.com">https://www.pokeeeeeeeoh.com</a></p>
<p>Crooked Moon, Kyrkogatan 3c, Malmö.<br/>The gift card is valid for one year and non-refundable.</p>
</div>`;
      const { error } = await supabase.functions.invoke("send-template-email", {
        body: { templateKey: "gift_card", to, subjectOverride: `Your pokeeeeeeeoh gift card (${emailCard.value} SEK)`, htmlOverride: html },
      });
      if (error) throw error;
      await supabase.from("gift_cards").update({
        emailed_at: new Date().toISOString(), recipient_email: to, recipient_name: name || emailCard.recipient_name,
      }).eq("id", emailCard.id);
      toast.success(`Gift card sent to ${to}`);
      setEmailCard(null);
      load();
    } catch { toast.error("Couldn't send the gift card"); }
    finally { setBusy(false); }
  };

  const statusBadge = (c: GiftCard) =>
    c.status === "used" ? <Badge variant="secondary">Used</Badge>
    : isExpired(c) ? <Badge variant="outline">Expired</Badge>
    : <Badge variant="outline">Active</Badge>;

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Gift cards</h1>
          <p className="text-sm text-muted-foreground">Active, unused value: {outstanding.toLocaleString("sv-SE")} SEK</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-1" />New gift card</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "active", "used", "expired"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">{f}</Button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => (
          <article key={c.id} className="min-w-0 overflow-hidden rounded-lg border bg-background transition-shadow hover:shadow-md">
            <button type="button" aria-label={`Preview gift card #${c.number}`} onClick={() => setPreviewCard(c)} className="w-full text-left p-5 space-y-5 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs tracking-widest text-muted-foreground">GIFT CARD / {String(c.number).padStart(3, "0")}</span>
                {statusBadge(c)}
              </div>
              <div>
                <div className="text-3xl font-medium tracking-tight">{c.value.toLocaleString("sv-SE")} <span className="text-sm text-muted-foreground">SEK</span></div>
                <p className="mt-1 text-sm text-muted-foreground truncate">{c.recipient_name || "No recipient added"}</p>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div className="text-xs leading-relaxed text-muted-foreground">
                  <p>Issued {formatCardDate(c.issue_date)}</p>
                  <p>{c.expires_at ? `Expires ${formatCardDate(c.expires_at)}` : "No expiry set"}</p>
                  {c.status === "used" && <p>{c.used_on ? `Used ${formatCardDate(c.used_on)}` : "Used date not recorded"}</p>}
                </div>
                <span className="flex items-center gap-1 text-xs">View PDF <ArrowUpRight className="h-3.5 w-3.5" /></span>
              </div>
            </button>
            {c.notes && <p className="px-5 pb-3 text-xs text-muted-foreground break-words">{c.notes}</p>}
            <div className="px-4 pb-3">
              <Button size="sm" variant="outline" className="w-full" onClick={() => openUsage(c)} aria-label={`${c.status === "used" ? "Edit used date for" : "Mark as used:"} gift card #${c.number}`}>
                {c.status === "used" ? "Edit used date" : "Mark as used"}
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
              <span className="text-xs text-muted-foreground">{c.emailed_at ? "Emailed" : "Not emailed"}</span>
              <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => openEdit(c)} aria-label={`Edit gift card #${c.number}`}><Pencil className="h-4 w-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => setDeleteCard(c)} aria-label={`Delete gift card #${c.number}`}><Trash2 className="h-4 w-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => copyLink(c)} aria-label={`Copy link for gift card #${c.number}`}><Link2 className="h-4 w-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => downloadCard(c)} aria-label="Download PDF"><Download className="h-4 w-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => { setEmailCard(c); setEmailTo(c.recipient_email ?? ""); setEmailName(c.recipient_name ?? ""); }}>
                <Send className="h-4 w-4 mr-1" />Email
              </Button>
              </div>
            </div>
          </article>
        ))}
        {shown.length === 0 && <p className="p-4 text-sm text-muted-foreground">No gift cards here.</p>}
      </div>

      <Dialog open={!!previewCard} onOpenChange={(o) => !o && setPreviewCard(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-xl max-h-[90dvh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Gift card #{previewCard?.number}</DialogTitle>
            <DialogDescription>Preview of your PDF, ready to download or email.</DialogDescription>
          </DialogHeader>
          <div className="rounded-md border bg-muted/30 p-2 sm:p-4">
            {preview ? <img src={preview.image} alt={`PDF preview of gift card #${previewCard?.number}`} className="w-full h-auto" />
              : previewError ? <p role="alert" className="p-8 text-center text-sm">Couldn't load the PDF. Close this preview and try again.</p>
              : <div role="status" className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Preparing PDF…</div>}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={!preview} onClick={() => preview && previewCard && download(preview.blob, previewCard.number)}><Download className="h-4 w-4 mr-2" />Download PDF</Button>
            <Button variant="outline" disabled={!previewCard?.access_token} onClick={() => previewCard && copyLink(previewCard)}><Link2 className="h-4 w-4 mr-2" />Copy link</Button>
            <Button variant="outline" disabled={!previewCard?.access_token} onClick={() => previewCard && newLink(previewCard)}><RefreshCw className="h-4 w-4 mr-2" />New link</Button>
            <Button disabled={!preview} onClick={() => { if (!previewCard) return; setEmailCard(previewCard); setEmailTo(previewCard.recipient_email ?? ""); setEmailName(previewCard.recipient_name ?? ""); setPreviewCard(null); }}><Send className="h-4 w-4 mr-2" />Email gift card</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>{form?.id ? `Edit gift card #${form.number}` : `New gift card #${form?.number}`}</DialogTitle>
            {!form?.id && <DialogDescription>The next number is assigned when you create it. Deleted numbers are never reused.</DialogDescription>}
          </DialogHeader>
          {form && (
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Value (SEK)</Label><Input inputMode="numeric" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value.replace(/\D/g, "") })} /></div>
                <div><Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v, used_on: v === "used" ? form.used_on || todayIso() : "" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="used">Used</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Issue date</Label><Input type="date" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value, expires_at: form.id ? form.expires_at : (e.target.value ? plusYear(e.target.value) : "") })} /></div>
                <div><Label>Expires</Label><Input type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} /></div>
              </div>
              {form.status === "used" && <div><Label htmlFor="edit-used-on">Date used</Label><Input id="edit-used-on" type="date" value={form.used_on} onChange={(e) => setForm({ ...form, used_on: e.target.value })} /><p className="mt-1 text-xs text-muted-foreground">Leave blank if the date is unknown.</p></div>}
              <div><Label>Recipient name</Label><Input value={form.recipient_name} onChange={(e) => setForm({ ...form, recipient_name: e.target.value })} /></div>
              <div><Label>Recipient email</Label><Input type="email" value={form.recipient_email} onChange={(e) => setForm({ ...form, recipient_email: e.target.value })} /></div>
              <div><Label>Notes</Label><Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
            <Button onClick={save} disabled={busy}>{form?.id ? "Save" : "Create gift card"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!usageCard} onOpenChange={(o) => !o && !savingUsage && setUsageCard(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Record use of gift card #{usageCard?.number}</DialogTitle>
            <DialogDescription>Enter the date it was redeemed. This marks the card as used and removes its value from the active total. No email is sent.</DialogDescription>
          </DialogHeader>
          <div><Label htmlFor="used-on">Date used</Label><Input id="used-on" type="date" value={usedOn} onChange={(e) => setUsedOn(e.target.value)} disabled={savingUsage} /></div>
          <DialogFooter>
            <Button variant="outline" disabled={savingUsage} onClick={() => setUsageCard(null)}>Cancel</Button>
            <Button disabled={savingUsage || !usedOn} onClick={saveUsage}>{savingUsage ? "Saving…" : "Save used date"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteCard} onOpenChange={(o) => !o && !deleting && setDeleteCard(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Delete gift card #{deleteCard?.number}?</DialogTitle>
            <DialogDescription>This permanently deletes the card and stops its website link from working. No email is sent. Its number will never be used again. Copies already downloaded cannot be removed.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={deleting} onClick={() => setDeleteCard(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleting} onClick={removeCard}>{deleting ? "Deleting…" : "Delete gift card"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!emailCard} onOpenChange={(o) => !o && !busy && setEmailCard(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Email gift card #{emailCard?.number}</DialogTitle>
            <DialogDescription>The recipient gets an email with a private link to their gift card on your website.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div><Label>Recipient name</Label><Input value={emailName} onChange={(e) => setEmailName(e.target.value)} /></div>
            <div><Label>Recipient email</Label><Input type="email" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailCard(null)} disabled={busy}>Cancel</Button>
            <Button onClick={sendEmail} disabled={busy}><Send className="h-4 w-4 mr-1" />{busy ? "Sending…" : "Send"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
};

function escape(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default AdminGiftCards;
