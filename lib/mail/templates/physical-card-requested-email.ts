type BaseInput = {
  firstName: string;
  cardName: string;
  maskedCardNumber: string;
  actionUrl: string;
  supportUrl?: string;
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[c] ?? c);
}

export function shell(input: {
  preheader: string;
  title: string;
  body: string;
  actionLabel: string;
  actionUrl: string;
  supportUrl?: string;
}): string {
  const supportUrl = input.supportUrl?.trim() || "https://my-novera.com/support";

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(input.title)}</title></head>
<body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(input.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#fff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden">
<tr><td style="padding:28px;background:linear-gradient(135deg,#145bff,#7c2cff);color:#fff">
<div style="font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase">Novera Bank</div>
<h1 style="margin:12px 0 0;font-size:28px;line-height:1.25">${escapeHtml(input.title)}</h1>
</td></tr>
<tr><td style="padding:30px">
${input.body}
<a href="${escapeHtml(input.actionUrl)}" style="display:inline-block;margin-top:24px;padding:14px 20px;border-radius:14px;background:#4f46e5;color:#fff;text-decoration:none;font-size:14px;font-weight:800">${escapeHtml(input.actionLabel)}</a>
<p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#64748b">If you did not request or recognize this action, contact Novera Bank support immediately.</p>
<p style="margin:8px 0 0"><a href="${escapeHtml(supportUrl)}" style="font-size:12px;color:#4f46e5;text-decoration:none;font-weight:700">Contact support</a></p>
</td></tr>
</table>
<p style="margin:18px 0 0;font-size:11px;color:#94a3b8;text-align:center">Automated notification from Novera Bank.</p>
</td></tr>
</table>
</body>
</html>`;
}

export type PhysicalCardRequestedEmailInput = BaseInput & {
  orderReference: string;
  deliveryAddress: string;
  shippingMethod: string;
  estimatedDelivery: string;
  formattedTotal: string;
  requestedAt: string;
};

export function renderPhysicalCardRequestedEmail(input: PhysicalCardRequestedEmailInput): string {
  return shell({
    preheader: "Your Novera physical card request has been received.",
    title: "Physical card request received",
    actionLabel: "View card request",
    actionUrl: input.actionUrl,
    supportUrl: input.supportUrl,
    body: `<p>Hello ${escapeHtml(input.firstName)},</p>
<p>We received your request for a <strong>${escapeHtml(input.cardName)}</strong>.</p>
<div style="margin-top:22px;padding:18px;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0">
<p><strong>Order reference:</strong> ${escapeHtml(input.orderReference)}</p>
<p><strong>Card:</strong> ${escapeHtml(input.maskedCardNumber)}</p>
<p><strong>Delivery address:</strong> ${escapeHtml(input.deliveryAddress)}</p>
<p><strong>Shipping:</strong> ${escapeHtml(input.shippingMethod)}</p>
<p><strong>Estimated delivery:</strong> ${escapeHtml(input.estimatedDelivery)}</p>
<p><strong>Total:</strong> ${escapeHtml(input.formattedTotal)}</p>
<p><strong>Requested at:</strong> ${escapeHtml(input.requestedAt)}</p>
</div>`,
  });
}
