\
const express = require("express");
const path = require("path");

const { chatWithOpenAI } = require("./providers/openai");
const { chatWithDeepSeek } = require("./providers/deepseek");
const { chatWithGemini } = require("./providers/gemini");
const { chatWithOllama } = require("./providers/ollama");

// Simple .env loader (tanpa dependency). Boleh ganti pakai dotenv kalau mau.
(function loadEnv() {
  const fs = require("fs");
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const idx = t.indexOf("=");
    if (idx === -1) continue;
    const k = t.slice(0, idx).trim();
    const v = t.slice(idx + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
})();

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const DEFAULT_PROVIDER = (process.env.DEFAULT_PROVIDER || "openai").toLowerCase();

app.get("/", (req, res) => {
  res.render("index", { defaultProvider: DEFAULT_PROVIDER });
});

/**
 * POST /api/chat
 * body:
 *  - provider: openai | deepseek | gemini | ollama
 *  - messages: [{role:"system"|"user"|"assistant", content:"..."}]
 */
app.post("/api/chat", async (req, res) => {
  try {
    const provider = String(req.body.provider || DEFAULT_PROVIDER).toLowerCase();
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];

    if (messages.length === 0) {
      return res.status(400).json({ ok: false, error: "messages kosong" });
    }

    let text = "";
    if (provider === "openai") text = await chatWithOpenAI(messages);
    else if (provider === "deepseek") text = await chatWithDeepSeek(messages);
    else if (provider === "gemini") text = await chatWithGemini(messages);
    else if (provider === "ollama") text = await chatWithOllama(messages);
    else return res.status(400).json({ ok: false, error: "provider tidak dikenal" });

    res.json({ ok: true, text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message || "Server error" });
  }
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`Running: http://localhost:${PORT}`));
