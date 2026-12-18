import { NextRequest, NextResponse } from "next/server";
import { getTransporter } from "@/lib/mailer";
import { quoteSchema } from "@/lib/quote";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Validate input server-side
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { need, size, phone } = parsed.data;

    const toEmail = process.env.EMAIL_USER;

    // 2. Send email via Nodemailer
    const transporter = getTransporter();

    await transporter.sendMail({
      // from must match the authenticated Gmail user
      from: `"Portfolio Quote" <${toEmail}>`,
      to: toEmail,
      subject: `New quote request: ${need} (${size})`,
      text: `New Quote Request\nNeed: ${need}\nProject Size: ${size}\nWhatsApp: +${phone} (https://wa.me/${phone})`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;background:#1A1A1A;color:#F5F5F5;border-radius:12px">
          <h2 style="color:#D4AF37;margin-top:0">New quote request</h2>
          <p style="margin:8px 0"><strong>Need:</strong> ${need}</p>
          <p style="margin:8px 0"><strong>Project Size:</strong> ${size}</p>
          <p style="margin:8px 0"><strong>WhatsApp:</strong> <a href="https://wa.me/${phone}" style="color:#25D366">+${phone}</a></p>
        </div>`,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
