export function maskIban(
  iban: string | null | undefined,
): string | null {
  if (!iban) return null;
  const normalized = iban.replace(/\s+/g, "").toUpperCase();
  return `${normalized.slice(0, 2)}•• •••• •••• ${normalized.slice(-4)}`;
}

export function maskCard(
  last4: string | null | undefined,
): string | null {
  return last4 ? `•••• •••• •••• ${last4}` : null;
}

export function maskEmail(
  email: string | null | undefined,
): string | null {
  if (!email) return null;
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  return `${local.slice(0, 1)}${"*".repeat(
    Math.max(3, local.length - 1),
  )}@${domain}`;
}

export function maskPhone(
  phone: string | null | undefined,
): string | null {
  if (!phone) return null;
  const normalized = phone.replace(/\s+/g, "");
  return `${normalized.slice(0, 3)} ••• ••• ${normalized.slice(-4)}`;
}

export function maskWalletIdentifier(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  if (value.includes("@")) return maskEmail(value);
  if (/^\+?\d+$/.test(value.replace(/\s+/g, ""))) {
    return maskPhone(value);
  }
  return `${value.slice(0, 2)}${"*".repeat(
    Math.max(4, value.length - 4),
  )}${value.slice(-2)}`;
}
