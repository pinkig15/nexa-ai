import { GoogleGenerativeAI } from "@google/generative-ai";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000";

const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY;

const GEMINI_MODEL =
  import.meta.env.VITE_GEMINI_MODEL ||
  "gemini-1.5-flash";

const ALLOW_BACKEND_FALLBACK =
  import.meta.env
    .VITE_ALLOW_BACKEND_FALLBACK ===
  "true";

async function askGemini(
  prompt: string
) {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "Missing VITE_GEMINI_API_KEY"
    );
  }

  const genAI =
    new GoogleGenerativeAI(
      GEMINI_API_KEY
    );

  const model =
    genAI.getGenerativeModel({
      model: GEMINI_MODEL,
    });

  const result =
    await model.generateContent(prompt);

  const text = result.response
    .text()
    .trim();

  if (!text) {
    throw new Error(
      "Gemini returned an empty response"
    );
  }

  return text;
}

async function askBackend(
  prompt: string
) {
  const response = await fetch(
    `${API_BASE_URL}/agent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_input: prompt,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Backend API error: ${response.status}`
    );
  }

  const data = await response.json();
  return data.response;
}

export async function askAI(
  prompt: string
) {
  try {
    return await askGemini(prompt);
  } catch (error) {
    if (!ALLOW_BACKEND_FALLBACK) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown Gemini error";

      throw new Error(
        `Real model call failed: ${message}`
      );
    }

    return askBackend(prompt);
  }
}