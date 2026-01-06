\
/**
 * Gemini - generateContent API
 * Docs: https://ai.google.dev/api/generate-content
 */

function pickModel() {
  return process.env.GEMINI_MODEL || "gemini-2.5-flash";
}

function toGeminiContents(messages) {
  // Gemini format: contents: [{role:"user"|"model", parts:[{text:"..."}]}]
  // Map system -> user prefix supaya tidak hilang konteks.
  const contents = [];
  for (const m of messages) {
    if (!m || typeof m.content !== "string") continue;

    if (m.role === "assistant") {
      contents.push({ role: "model", parts: [{ text: m.content }] });
    } else {
      const prefix = m.role === "system" ? "SYSTEM: " : "";
      contents.push({ role: "user", parts: [{ text: prefix + m.content }] });
    }
  }
  return contents;
}

async function chatWithGemini(messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diisi (.env)");

  const model = pickModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: toGeminiContents(messages),
      generationConfig: { temperature: 0.7 }
    })
  });

  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`Gemini error (${r.status}): ${txt}`);
  }

  const data = await r.json();
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join("") || "";
  return text || "(Gemini: tidak ada output text)";
}

module.exports = { chatWithGemini };
