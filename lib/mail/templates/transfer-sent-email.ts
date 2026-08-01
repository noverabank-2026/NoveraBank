export type TransferEmailTemplateInput = {
  firstName: string;
  counterpartyName: string;
  formattedAmount: string;
  reference: string;
  date: string;
  account: string;
  actionUrl: string;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[char] ?? char);
}

function shell(title: string, body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a"><div style="max-width:620px;margin:0 auto;padding:32px 16px"><div style="overflow:hidden;border:1px solid #e2e8f0;border-radius:20px;background:#fff"><div style="padding:24px;background:linear-gradient(135deg,#145bff,#7c2cff);color:#fff"><div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Novera Bank</div><h1 style="margin:10px 0 0;font-size:24px">${escapeHtml(title)}</h1></div><div style="padding:28px">${body}</div></div><p style="margin:18px 0 0;text-align:center;font-size:11px;color:#94a3b8">Automated transfer notification from Novera Bank.</p></div></body></html>`;
}

export function renderTransferSentEmail(input: TransferEmailTemplateInput): string {
  return shell("Transfer completed", `<p>Hello ${escapeHtml(input.firstName)},</p><p>Your transfer of <strong>${escapeHtml(input.formattedAmount)}</strong> to ${escapeHtml(input.counterpartyName)} was completed.</p><div style="margin-top:20px;padding:16px;border-radius:12px;background:#f8fafc"><div>Reference: <strong>${escapeHtml(input.reference)}</strong></div><div style="margin-top:8px">Account: ${escapeHtml(input.account)}</div><div style="margin-top:8px">Date: ${escapeHtml(input.date)}</div></div><a href="${escapeHtml(input.actionUrl)}" style="display:inline-block;margin-top:20px;padding:13px 18px;border-radius:12px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:700">View transfer</a>`);
}
