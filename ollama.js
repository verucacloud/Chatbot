\
/**
 * Ollama - local /api/chat
 * Docs: https://docs.ollama.com/api/chat
 */

function pickModel() {
  return process.env.OLLAMA_MODEL || "llama3.1";
}

async function chatWithOllama(messages) {
  const base = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  const model = pickModel();

  const r = await fetch(`${base.replace(/\/+$/, "")}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: false
    })
  });

  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`Ollama error (${r.status}): ${txt}`);
  }

  const data = await r.json();
  const text = data?.message?.content;
  return text || "(Ollama: tidak ada output text)";
}

module.exports = { chatWithOllama };
