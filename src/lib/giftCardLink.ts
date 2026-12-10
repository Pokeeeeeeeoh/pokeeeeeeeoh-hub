const PRODUCTION_ORIGIN = "https://www.pokeeeeeeeoh.com";

/**
 * Gift cards are opened through a private address on the studio's own domain.
 * Local and preview runs keep using the current host so the flow stays testable.
 */
export function giftCardLinkUrl(token: string): string {
  const host = window.location.hostname;
  const useCurrentHost =
    host === "localhost" || host === "127.0.0.1" || host.endsWith(".lovable.app");
  const origin = useCurrentHost ? window.location.origin : PRODUCTION_ORIGIN;
  return `${origin}/gift-card/${encodeURIComponent(token)}`;
}
