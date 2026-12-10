/** Keep the redemption date consistent when changing a gift card's status. */
export function giftCardUsageFields(status: string, usedOn: string) {
  return { status, used_on: status === "used" ? usedOn || null : null };
}