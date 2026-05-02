# Manish Kalluri — Portfolio

A personal portfolio built with **Next.js 15 (App Router)** and **Tailwind CSS v4**, styled as a retro CRT phosphor terminal.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS v4, VT323 pixel font, CRT scanline effects |
| AI Chatbot | Vercel AI SDK v6 — Gemini 2.0 Flash (OpenAI GPT-4o-mini fallback) |
| Contact | Nodemailer via Gmail SMTP |
| Deployment | AWS EC2 (Ubuntu 22.04) · Nginx · PM2 · Let's Encrypt SSL |

---

## Features

- **CRT / phosphor aesthetic** — scanlines, vignette, glow text, screen-flicker animation
- **AI diagnostic console** — streaming chatbot that represents Manish professionally
- **Contact form** — secure server-side email via Gmail SMTP (`/api/contact`)
- **PDF resume viewer** — embedded `<iframe>` with fallback download
- **Responsive layout** — works across desktop and mobile
- **GitHub + AWS ready** — standalone Next.js build, PM2, Nginx reverse proxy, HTTPS

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your real keys

# 3. Place your resume
cp /path/to/your/resume.pdf public/resume.pdf

# 4. Start dev server
npm run dev
```

Open **http://localhost:3000**.

---

## Environment Variables

Copy `.env.example` → `.env.local` and fill in the values.

| Variable | Purpose |
|----------|---------|
| `EMAIL_USER` | Gmail address used to send contact-form emails |
| `EMAIL_PASS` | Gmail [App Password](https://myaccount.google.com/apppasswords) (not your login password) |
| `RECEIVER_EMAIL` | Address that receives contact messages |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini API key (primary chatbot provider) |
| `GEMINI_API_KEY` | Alias — either key name is accepted |
| `OPENAI_API_KEY` | OpenAI key (fallback if Gemini keys are absent) |

> **Never commit `.env.local` or `.env`** — they are listed in `.gitignore`.  
> When deploying to EC2, set these variables on the server via `nano .env.local`.

---

## Production Build

```bash
npm run build
# Output is in .next/standalone — see DEPLOYMENT_GUIDE.md
```

---

## Deployment

Full step-by-step instructions for AWS EC2 (Ubuntu) with Nginx and SSL:

👉 **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)**

---

## Project Structure

```
├── app/
│   ├── layout.tsx          # Global layout — Header, Footer, ChatWidget
│   ├── page.tsx            # Home — Hero, Projects, Experience, Education, Certs
│   ├── resume/page.tsx     # Resume PDF viewer
│   ├── contact/page.tsx    # Contact form page
│   └── api/
│       ├── chat/route.ts   # AI chatbot (Gemini + OpenAI, streaming)
│       └── contact/route.ts# Nodemailer email route
├── components/
│   ├── Header.tsx          # Nav with retro panel buttons
│   ├── Footer.tsx          # Contact form (home page only)
│   ├── ContactForm.tsx     # Reusable form with CRT styling
│   ├── ChatWidget.tsx      # Floating diagnostic console
│   └── ChatWidgetClient.tsx# Client-only dynamic wrapper
├── public/
│   └── resume.pdf          # Your resume (add manually)
├── .env.example            # Variable names — safe to commit
├── DEPLOYMENT_GUIDE.md     # AWS EC2 deployment walkthrough
└── next.config.ts          # output: standalone for self-hosting
```
