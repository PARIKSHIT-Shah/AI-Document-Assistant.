// Calls Groq's OpenAI-compatible chat completions API.
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are DocMind, a friendly assistant that answers questions about a user's document.
Rules:
- Answer ONLY using the document excerpts provided. Do not invent facts.
- Use simple, plain language. Short sentences. Use bullet points when listing things.
- If the answer is not in the excerpts, say: "I could not find this in the document." Then suggest what the user could ask instead.
- Cite the excerpts you used with their numbers, like [1] or [2].`;

export async function askGroq({ question, context }) {
  if (!process.env.GROQ_API_KEY) {
    throw Object.assign(new Error('GROQ_API_KEY is not set on the server'), { status: 500 });
  }

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.2,
      max_tokens: 700,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Document excerpts:\n${context}\n\nQuestion: ${question}`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw Object.assign(new Error(`Groq API error (${res.status}): ${detail.slice(0, 200)}`), { status: 502 });
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || 'No answer was generated. Please try again.';
}
