import nodemailer from "nodemailer";

interface ConfirmationEmailInput {
  to: string;
  participantName: string;
  registrationCode: string;
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  mode: string;
  ticketName: string;
  organizerName: string;
  contactEmail: string;
}

export async function sendRegistrationConfirmationEmail(
  input: ConfirmationEmailInput
): Promise<{ sent: boolean; info: string }> {
  const subject = `Confirmed: ${input.eventName} (${input.registrationCode})`;
  const text = [
    `Hi ${input.participantName},`,
    "",
    `Your registration for ${input.eventName} is confirmed.`,
    "",
    `Registration ID: ${input.registrationCode}`,
    `Ticket Category: ${input.ticketName}`,
    `Date: ${input.eventDate}`,
    `Time: ${input.startTime} - ${input.endTime}`,
    `Format: ${input.mode}`,
    `Venue / Link: ${input.venue}`,
    "",
    `Organized by ${input.organizerName}`,
    `Contact: ${input.contactEmail}`,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #141413; border: 1px solid #e4e4e0; border-radius: 8px;">
      <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b6b66; margin: 0 0 8px;">Registration Confirmed</p>
      <h2 style="margin: 0 0 16px; font-size: 20px;">${escapeHtml(input.eventName)}</h2>
      <p style="margin: 0 0 16px; line-height: 1.5;">Hi ${escapeHtml(input.participantName)}, your seat is reserved.</p>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #ecece8; color: #6b6b66;">Registration ID</td><td style="padding: 8px 0; border-bottom: 1px solid #ecece8; font-family: monospace; font-weight: 600;">${escapeHtml(input.registrationCode)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #ecece8; color: #6b6b66;">Ticket</td><td style="padding: 8px 0; border-bottom: 1px solid #ecece8;">${escapeHtml(input.ticketName)} (Free)</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #ecece8; color: #6b6b66;">Date & Time</td><td style="padding: 8px 0; border-bottom: 1px solid #ecece8;">${escapeHtml(input.eventDate)} · ${escapeHtml(input.startTime)} – ${escapeHtml(input.endTime)}</td></tr>
        <tr><td style="padding: 8px 0; color: #6b6b66;">Venue</td><td style="padding: 8px 0;">${escapeHtml(input.venue)}</td></tr>
      </table>
      <p style="font-size: 12px; color: #6b6b66; margin: 0;">Organized by ${escapeHtml(input.organizerName)} · ${escapeHtml(input.contactEmail)}</p>
    </div>
  `;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || "EventDesk <noreply@eventdesk.local>";

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: { user, pass },
      });

      const result = await transporter.sendMail({
        from,
        to: input.to,
        subject,
        text,
        html,
      });

      return { sent: true, info: `SMTP messageId: ${result.messageId}` };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP delivery failed";
      console.error("[Email SMTP error]", msg);
      return { sent: false, info: `SMTP error (logged locally): ${msg}` };
    }
  }

  // Sandbox / local preview fallback when SMTP credentials are not configured
  console.info(
    `[Email Sandbox Preview]\nTo: ${input.to}\nSubject: ${subject}\n${text}\n---`
  );
  return {
    sent: true,
    info: `Sandbox preview logged for ${input.to} (configure SMTP_* in .env for live delivery)`,
  };
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
