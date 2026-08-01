export function formatCardMoney(
  amount: string | number,
  currency: string,
): string {
  const numeric = Number(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

export function formatCardExpiry(month: number, year: number): string {
  return `${String(month).padStart(2, "0")}/${String(year).slice(-2)}`;
}

export function maskCardNumber(last4: string): string {
  return `•••• •••• •••• ${last4}`;
}

export function formatCardDate(value: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function getCardName(type: string, network: string): string {
  return `Novera ${network === "VISA" ? "Visa" : "Mastercard"} ${
    type === "VIRTUAL" ? "Virtual" : "Debit"
  }`;
}
