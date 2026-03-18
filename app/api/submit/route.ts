import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

type UploadAttachment = {
  filename: string;
  content: Buffer;
  contentType: string;
};

const requiredEnvVars = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASSWORD",
  "MAIL_FROM",
  "MAIL_TO"
] as const;

function getMissingEnvVars() {
  return requiredEnvVars.filter((key) => !process.env[key]);
}

async function buildAttachment(file: File | null): Promise<UploadAttachment | null> {
  if (!file || file.size === 0) {
    return null;
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  return {
    filename: file.name,
    content: buffer,
    contentType: file.type || "application/octet-stream"
  };
}

export async function POST(request: Request) {
  const missingEnvVars = getMissingEnvVars();
  if (missingEnvVars.length > 0) {
    return NextResponse.json(
      {
        error: `Missing email configuration: ${missingEnvVars.join(", ")}`
      },
      { status: 500 }
    );
  }

  try {
    const formData = await request.formData();
    const photo = formData.get("photo");
    const voiceSample = formData.get("voiceSample");

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });

    const candidateFields = [
      "email",
      "fullName",
      "age",
      "identityNumber",
      "phone",
      "maritalStatus",
      "ethnicity",
      "address",
      "city",
      "country",
      "timezone",
      "languageStrengths",
      "accentProfile",
      "equipmentSetup",
      "recordingEnvironment",
      "availability",
      "priorExperience",
      "portfolioLink",
      "selfDescription",
      "aiDeclaration",
      "scriptAcknowledgement"
    ] as const;

    const details = candidateFields.map((field) => {
      const rawValue = formData.get(field);
      return [field, rawValue ? String(rawValue) : ""] as const;
    });

    const htmlRows = details
      .map(
        ([field, value]) =>
          `<tr><td style="padding:8px 12px;font-weight:600;border-bottom:1px solid #d7dce5;">${field}</td><td style="padding:8px 12px;border-bottom:1px solid #d7dce5;">${value || "-"}</td></tr>`
      )
      .join("");

    const textBody = details.map(([field, value]) => `${field}: ${value || "-"}`).join("\n");

    const attachments = (
      await Promise.all([
        buildAttachment(photo instanceof File ? photo : null),
        buildAttachment(voiceSample instanceof File ? voiceSample : null)
      ])
    ).filter((item): item is UploadAttachment => item !== null);

    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_TO,
      subject: `Voiceover screening application: ${formData.get("fullName") || "New candidate"}`,
      text: textBody,
      html: `
        <div style="font-family:Segoe UI,Arial,sans-serif;max-width:760px;padding:24px;background:#f6f4ef;">
          <h1 style="margin:0 0 12px;color:#132238;">New Voiceover Screening Submission</h1>
          <p style="margin:0 0 24px;color:#435267;">A new candidate has completed the screening form for the Channel Hiring Team.</p>
          <table style="width:100%;border-collapse:collapse;background:#ffffff;border-radius:16px;overflow:hidden;">
            ${htmlRows}
          </table>
        </div>
      `,
      attachments
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Submission error", error);
    return NextResponse.json(
      { error: "Unable to submit the application." },
      { status: 500 }
    );
  }
}

