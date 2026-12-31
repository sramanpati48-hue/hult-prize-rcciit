import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { EMAIL } from "../../../utils/data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const field = (key: string, max: number) => String(body?.[key] ?? "").trim().slice(0, max);
    const name = field("name", 100);
    const organization = field("organization", 150);
    const email = field("email", 200);
    if (!name || !organization || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    // Gmail accepts mail only from a signed-in account: the chapter's inbox writes to itself.
    const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ""); // Google shows it in groups of four
    if (!pass) throw new Error("GMAIL_APP_PASSWORD is not set (see .env)");

    // Plain text, so visitor input can never inject HTML into the inbox.
    await nodemailer.createTransport({ service: "gmail", auth: { user: EMAIL, pass } }).sendMail({
      from: { name: "Hult Prize RCCIIT website", address: EMAIL },
      to: EMAIL,
      replyTo: email,
      subject: "New Partnership Proposal – Hult Prize RCCIIT",
      text: [
        `Name: ${name}`,
        `Organization: ${organization}`,
        `Email: ${email}`,
        `Partnership type: ${field("type", 50)}`,
        `Message:\n${field("message", 5000)}`,
      ].join("\n"),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
