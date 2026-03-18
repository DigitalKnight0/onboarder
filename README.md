# Candidate Screening App

Multi-step React app for a voiceover artist screening round for the Channel Hiring Team, built with Next.js and ready to deploy on Vercel.

## Features

- Step 1: role overview and candidate email capture
- Step 2: personal details, background, experience, and file upload for a recent photograph
- Step 3: voiceover test instructions, anti-AI warning, script display, and audio upload
- Step 4: thank-you confirmation
- Server-side email delivery with candidate data and uploaded files attached

## Local development

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.example .env.local
```

3. Fill in SMTP settings in `.env.local`.

4. Start the app:

```bash
npm run dev
```

## Email delivery

The app posts candidate data to `app/api/submit/route.ts`, which sends an email using SMTP via `nodemailer`.

Recommended setup options:

- Resend SMTP
- Google Workspace / Gmail app password
- Any transactional SMTP provider supported by Vercel

The email includes:

- Candidate details in HTML and plain text
- Recent photograph as an attachment
- Voice sample file as an attachment

## Vercel deployment

1. Push the project to GitHub.
2. Import it into Vercel as a Next.js project.
3. Add the environment variables from `.env.example`.
4. Deploy.

## Notes

- Keep audio uploads reasonably small so they can be attached to email reliably.
- If you expect large media files, switch the upload flow to Vercel Blob or S3 and email download links instead of attachments.

