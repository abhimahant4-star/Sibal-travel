import "server-only";
import nodemailer from "nodemailer";
import { readSettings } from "./data";

export const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/**
 * Emails the owner, if SMTP is set up and email alerts are on. New bookings and
 * enquiries always appear in the admin panel, so a failure here loses nothing.
 */
export async function emailOwner(subject: string, lines: string[]) {
  try {
    const { notifications } = await readSettings();
    if (!notifications.emailEnabled || !notifications.email || !smtpConfigured()) return;
    const port = Number(process.env.SMTP_PORT ?? 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
      to: notifications.email,
      subject: subject.replace(/[\r\n]+/g, " "),
      text: lines.join("\n"),
    });
  } catch (error) {
    console.error("Could not send notification email:", error instanceof Error ? error.message : error);
  }
}
