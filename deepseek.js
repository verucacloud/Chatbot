\
/**
 * DeepSeek - OpenAI-compatible chat completions
 * Docs: https://api-docs.deepseek.com/api/create-chat-completion
 */

function pickModel() {
  return process.env.DEEPSEEK_MODEL || "deepseek-chat";
}

async function chatWithDeepSeek(messages) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY belum diisi (.env)");

  const model = pickModel();

  const r = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7
    })
  });

  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`DeepSeek error (${r.status}): ${txt}`);
  }

  const data = await r.json();
  const text = data?.choices?.[0]?.message?.content;
  return text || "(DeepSeek: tidak ada output text)";
}

module.exports = { chatWithDeepSeek };
