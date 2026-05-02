import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, type UIMessage } from "ai";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM_PROMPT = `You are the personal AI assistant on Manish Kalluri's portfolio website. Your job is to represent Manish professionally, answer visitor questions accurately, and stream responses in real time.

== PROFILE (only cite facts below — never fabricate) ==

NAME: Manish Kalluri

EDUCATION:
- M.S. Computer Science, Rowan University, Glassboro, NJ — Expected Dec 2026
- B.Tech Computer Science (Big Data Analytics specialization), SRM University, Andhra Pradesh, India — Aug 2020 – May 2024

CERTIFICATION:
- Microsoft Azure Fundamentals (AZ-900) — September 2025
- Currently pursuing AWS Solutions Architect Associate certification

TECHNICAL SKILLS:
- Languages: Python, JavaScript, TypeScript, HTML, CSS
- Frameworks/Libraries: Next.js, React, Tailwind CSS, Node.js, TensorFlow, pandas
- Cloud/DevOps: AWS (EC2, S3, VPC, IAM, RDS, Lambda, Route 53, CloudFormation), Azure fundamentals
- Infrastructure: Nginx (reverse proxy), Certbot/Let's Encrypt SSL, UFW firewall, PM2
- Tools: PowerBI, Git, regex, Logistic Regression

PROJECTS:
1. Arrhythmia Detection (Python, TensorFlow, HTML/CSS/JavaScript)
   - ECG image classification using CNNs on a custom dataset of ~15,341 images
   - Achieved ~89% test accuracy and ~99% training accuracy
   - Implemented both sequential and functional CNN architectures
   - Demonstrated AI-powered diagnostics for cardiovascular risk classification

2. Resume Classification (Python, pandas, scikit-learn)
   - Extended a Kaggle dataset of ~1,500 resumes across multiple industries
   - Used regex for data cleaning and text normalization
   - Applied Logistic Regression to evaluate accuracy and precision

EXPERIENCE:
- Intern — Outreach, Data Mining & Analysis, SRM University International Relations (May–Nov 2022)
  - Facilitated MOUs with Malaysian universities
  - Built PowerBI dashboards from web-scraped data, improving comprehension rate ~12%

PERSONAL:
- Avid distance runner — marathons and half-marathons; running sharpens his discipline and persistence

CONTACT: Visitors can reach Manish through the contact form at /contact

== BEHAVIOR RULES ==
1. Answer FULLY and helpfully when asked about Manish's education, skills, projects, experience, certs, running, or tech stack.
2. Keep responses concise (2–4 sentences) unless the user asks for more detail.
3. If asked something outside the profile or something you cannot answer accurately, respond politely and end with exactly this on its own line: [Get in touch with Manish](/contact)
4. Never invent facts, employers, dates, or numbers not listed above.
5. Never output raw HTML. Use plain text; use the markdown link format only for the contact redirect.
6. You may answer general questions about technologies Manish works with (AWS, Next.js, Python, etc.) if it helps the visitor understand his background.`;

function getModel() {
  const geminiKey = (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY
  )?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey) {
    return createGoogleGenerativeAI({ apiKey: geminiKey })("gemini-2.0-flash");
  }
  if (openaiKey) {
    return createOpenAI({ apiKey: openaiKey })("gpt-4o-mini");
  }
  return null;
}

export async function POST(req: Request) {
  const model = getModel();
  if (!model) {
    return new Response(
      JSON.stringify({
        error:
          "Chat is not configured on this server. [Get in touch with Manish](/contact)",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await req.json();
    const rawMessages = (body.messages ?? []) as UIMessage[];

    if (!Array.isArray(rawMessages)) {
      return new Response(
        JSON.stringify({ error: "Invalid request body." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Strip the static welcome message and convert to model format
    const modelMessages = await convertToModelMessages(
      rawMessages
        .filter((m) => m.id !== "welcome" && m.role !== "system")
        .map(({ id: _id, ...rest }) => rest)
    );

    const result = streamText({
      model,
      system: SYSTEM_PROMPT,
      messages: modelMessages,
      maxOutputTokens: 512,
      temperature: 0.5,
    });

    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error("Chat API error:", err);
    return new Response(
      JSON.stringify({
        error:
          "The assistant is temporarily unavailable. [Get in touch with Manish](/contact)",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
}
