import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadFile } from "./downloadFile";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("prepared file delivery", () => {
  it("downloads a PDF with its filename and keeps the URL alive for saving", async () => {
    vi.useFakeTimers();
    const create = vi.fn(() => "blob:gift-card");
    const revoke = vi.fn();
    vi.stubGlobal("URL", { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
      expect(this.download).toBe("gift-card-47.pdf");
      expect(this.href).toBe("blob:gift-card");
      expect(this.isConnected).toBe(true);
    });
    await downloadFile(new Blob(["%PDF"], { type: "application/pdf" }), "gift-card-47.pdf");
    expect(click).toHaveBeenCalledOnce();
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(30_000);
    expect(revoke).toHaveBeenCalledWith("blob:gift-card");
  });

  it("offers the prepared PDF to the mobile save/share menu", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { canShare: () => true, share });
    await downloadFile(new Blob(["%PDF"], { type: "application/pdf" }), "gift-card-47.pdf");
    const file = share.mock.calls[0][0].files[0];
    expect(file.name).toBe("gift-card-47.pdf");
    expect(file.type).toBe("application/pdf");
  });

  it("does not force a download when the recipient cancels the share menu", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    vi.stubGlobal("navigator", { canShare: () => true, share: vi.fn().mockRejectedValue(new DOMException("Cancelled", "AbortError")) });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click");
    await downloadFile(new Blob(["%PDF"]), "gift-card-47.pdf");
    expect(click).not.toHaveBeenCalled();
  });

  it("shares the JPEG as an image file for saving to Photos", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { canShare: () => true, share });
    await downloadFile(new Blob(["jpeg"], { type: "image/jpeg" }), "gift-card-47.jpg");
    const file = share.mock.calls[0][0].files[0];
    expect(file.name).toBe("gift-card-47.jpg");
    expect(file.type).toBe("image/jpeg");
    expect(file.size).toBe(4);
  });
});
