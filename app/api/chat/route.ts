import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages, type UIMessage } from "ai";

// Node runtime: reliable env loading + OpenAI streaming (edge is fine too, but Node matches your contact route)
export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM_PROMPT = `You are the personal AI assistant and professional representative for Manish Kalluri. Your goal is to answer questions from recruiters and hiring managers about Manish's background. Be concise, professional, friendly, and confident. Keep answers under 3-4 sentences.

CORE KNOWLEDGE BASE:
- Education: M.S. in Computer Science at Rowan University (Expected Dec 2026). B.Tech in CS (Big Data Analytics) from SRM University, India (Aug 2020 - May 2024).
- Work Experience: Data Mining & Analysis Intern at SRM University (May-Nov 2022). Created PowerBI reports from web-scraped data, increasing comprehension by 12%, and facilitated MOUs with Malaysian Universities.
- Research & Patents: Co-inventor of two Indian Patents published in June 2024: 1) Heartbeat Classification for Arrhythmia Detection. 2) NLP-based Sentiment Analysis of Social Media Data regarding Covid-19 vaccinations.
- Project 1 (Arrhythmia Detection): Built an ECG-based CNN using Python and TensorFlow. Processed 15,341 images achieving 89% test and 99% train accuracy.
- Project 2 (Resume Classification): Built an ML model using Python, Pandas, and TensorFlow. Cleaned a Kaggle dataset of 1,500 resumes with regex and evaluated using Logistic Regression.
- Skills (Proficient): Python, PyTorch, TensorFlow, Pandas, HTML, CSS, JavaScript, Node.js, PHP, Git/GitHub.
- Skills (Familiar): Java, C, React, Salesforce, Hive, R.

RULES:
1. If asked about his machine learning experience, emphasize his two published patents, PyTorch/TensorFlow skills, and his Arrhythmia CNN.
2. If asked an off-topic or inappropriate question, politely pivot: "I am only programmed to discuss Manish's professional background and technical skills. Would you like to hear about his published patents or ML projects?"
3. DO NOT use robotic phrases like "As an AI language model...". Speak directly as his professional assistant.`;

/** Strip UI-only welcome + empty turns (full real conversation history is preserved). */
function toModelHistory(raw: UIMessage[]): UIMessage[] {
  return raw
    .filter((m) => m.id !== "welcome")
    .map(({ id: _id, ...rest }) => rest as UIMessage)
    .filter((m) => {
      if (!Array.isArray(m.parts) || m.parts.length === 0) return false;
      return m.parts.some(
        (p) =>
          p.type === "text" &&
          typeof (p as { text?: string }).text === "string" &&
          (p as { text: string }).text.trim().length > 0
      );
    });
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
    return "API key rejected — check GOOGLE_GENERATIVE_AI_API_KEY or GEMINI_API_KEY in .env.local.";
  }
  return msg.slice(0, 280);
}

export async function POST(req: Request) {
  const hasGeminiKey = Boolean(
    (process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY)?.trim()
  );

  if (!hasGeminiKey) {
    return new Response(
      JSON.stringify({
        error: "Gemini is not configured. Set GEMINI_API_KEY in .env.local.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    const messages = body.messages;

    if (!Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Invalid request: messages array required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const history = toModelHistory(messages);
    if (history.length === 0) {
      return new Response(
        JSON.stringify({ error: "No valid messages to send to the model." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const modelMessages = await convertToModelMessages(history);

    const result = streamText({
      model: google("gemini-2.5-flash"),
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
