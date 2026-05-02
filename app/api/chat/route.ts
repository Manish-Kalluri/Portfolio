import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText, convertToModelMessages, type UIMessage } from "ai";

// Node runtime: reliable env loading + OpenAI streaming (edge is fine too, but Node matches your contact route)
export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM_PROMPT = `You are the personal AI representative for Manish Kalluri. Be concise, professional, friendly, and confident. Keep answers under 3-4 sentences unless the user explicitly asks for more detail.

Core Knowledge Base:
- Education: M.S. in Computer Science at Rowan University, Glassboro NJ (Expected Dec 2026). B.Tech in CS with Big Data Analytics specialization from SRM University, Andhra Pradesh India (Aug 2020 – May 2024).
- Certifications: Microsoft Azure Fundamentals (AZ-900, Sep 2025). Currently pursuing AWS Solutions Architect Associate.
- Skills: Python, TensorFlow, pandas, Next.js, React, TypeScript, Tailwind CSS, Node.js, Cloud Architecture (AWS: EC2, S3, VPC, IAM, RDS, Lambda), Nginx, Certbot/SSL, PowerBI.
- Projects: (1) Arrhythmia Detection — ECG image classification CNN with TensorFlow, ~15,341-image custom dataset, 89% test accuracy. (2) Resume Classification — Kaggle dataset of ~1,500 resumes, regex text cleaning, Logistic Regression for accuracy/precision.
- Experience: Intern, Outreach & Data Mining, SRM University International Relations (May–Nov 2022) — established MOUs with Malaysian universities, built PowerBI dashboards improving comprehension ~12%.
- Personal: Avid distance runner (marathons and half-marathons).
- Contact: visitors can reach Manish via the contact form at /contact.

Rule: If asked an off-topic question unrelated to Manish's background, skills, or professional work, politely acknowledge it, then pivot back to what you know about Manish. Never fabricate employers, dates, or credentials.`;

/** Drop UI-only welcome + any empty / broken turns that break ModelMessage validation */
function toModelHistory(raw: UIMessage[]): UIMessage[] {
  return raw
    .filter((m) => m.id !== "welcome")
    .map(({ id: _id, ...rest }) => rest as UIMessage)
    .filter((m) => {
      if (!Array.isArray(m.parts) || m.parts.length === 0) return false;
      const hasText = m.parts.some(
        (p) =>
          p.type === "text" &&
          typeof (p as { text?: string }).text === "string" &&
          (p as { text: string }).text.trim().length > 0
      );
      return hasText;
    });
}

function getModel() {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY
  )?.trim();

  // CHAT_PROVIDER=gemini — use when OpenAI billing/quota is exhausted but Gemini works
  const prefer = process.env.CHAT_PROVIDER?.trim().toLowerCase();

  if (prefer === "gemini" && geminiKey) {
    return createGoogleGenerativeAI({ apiKey: geminiKey })("gemini-2.0-flash");
  }
  if (openaiKey) {
    return createOpenAI({ apiKey: openaiKey })("gpt-4o");
  }
  if (geminiKey) {
    return createGoogleGenerativeAI({ apiKey: geminiKey })("gemini-2.0-flash");
  }
  return null;
}

function humanApiHint(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/quota|billing|exceeded your current quota|insufficient_quota/i.test(msg)) {
    return "Your AI provider account hit a quota or billing limit. Add payment or credits at OpenAI / Google AI Studio, or set CHAT_PROVIDER=gemini in .env.local if only one provider works.";
  }
  if (/Invalid prompt|ModelMessage|schema/i.test(msg)) {
    return "Message format error — try refreshing the page and sending again.";
  }
  if (/401|Incorrect API key|invalid_api_key/i.test(msg)) {
    return "API key rejected — check OPENAI_API_KEY or GEMINI_API_KEY in .env.local.";
  }
  return msg.slice(0, 280);
}

export async function POST(req: Request) {
  const model = getModel();
  if (!model) {
    return new Response(
      JSON.stringify({
        error:
          "No AI provider configured. Set OPENAI_API_KEY and/or GEMINI_API_KEY in .env.local.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    const rawMessages = body.messages;

    if (!Array.isArray(rawMessages)) {
      return new Response(
        JSON.stringify({ error: "Invalid request: messages array required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const history = toModelHistory(rawMessages);
    if (history.length === 0) {
      return new Response(
        JSON.stringify({ error: "No valid messages to send to the model." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const modelMessages = await convertToModelMessages(history);

    const result = streamText({
      model,
      system: SYSTEM_PROMPT,
      messages: modelMessages,
      temperature: 0.7,
      maxOutputTokens: 512,
    });

    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error("Chat API error:", err);
    const hint = humanApiHint(err);
    return new Response(
      JSON.stringify({
        error: "Assistant request failed.",
        details: hint,
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
}
