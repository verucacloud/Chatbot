\
/**
 * OpenAI (ChatGPT) - Responses API
 * Docs: https://platform.openai.com/docs/guides/migrate-to-responses
 */

function pickModel() {
  return process.env.OPENAI_MODEL || "gpt-5";
}

function extractOutputText(respJson) {
  const out = respJson && respJson.output;
  if (Array.isArray(out)) {
    for (const item of out) {
      if (item && item.type === "message" && Array.isArray(item.content)) {
        for (const c of item.content) {
          if (c && c.type === "output_text" && typeof c.text === "string") {
            return c.text;
          }
        }
      }
    }
  }
  if (typeof respJson?.output_text === "string") return respJson.output_text;
  return "";
}

async function chatWithOpenAI(messages) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY belum diisi (.env)");

  const model = pickModel();

  const r = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      input: messages,
      store: false
    })
  });

  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`OpenAI error (${r.status}): ${txt}`);
  }

  const data = await r.json();
  const text = extractOutputText(data);
  return text || "(OpenAI: tidak ada output text)";
}

module.exports = { chatWithOpenAI };
