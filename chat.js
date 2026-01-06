\
const chatEl = document.getElementById("chat");
const form = document.getElementById("form");
const textEl = document.getElementById("text");
const providerEl = document.getElementById("provider");
const btnClear = document.getElementById("btnClear");

const STORAGE_KEY = "multi_ai_chat_v1";
const PROVIDER_KEY = "multi_ai_provider_v1";

let messages = [];

function nowTime() {
  return new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function addBubble(role, content, meta) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role === "user" ? "user" : "bot"}`;

  const m = document.createElement("div");
  m.className = "meta";
  m.textContent = meta || (role === "user" ? "Kamu" : "AI") + " • " + nowTime();

  const b = document.createElement("div");
  b.textContent = content;

  wrap.appendChild(m);
  wrap.appendChild(b);
  chatEl.appendChild(wrap);
  chatEl.scrollTop = chatEl.scrollHeight;
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  localStorage.setItem(PROVIDER_KEY, providerEl.value);
}

function load() {
  const p = localStorage.getItem(PROVIDER_KEY);
  providerEl.value = p || window.__DEFAULT_PROVIDER__ || "openai";

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    messages = JSON.parse(raw) || [];
    for (const m of messages) {
      if (m.role === "system") continue;
      addBubble(m.role, m.content, m.role === "user" ? "Kamu (history)" : "AI (history)");
    }
  } catch {}
}

function ensureSystem() {
  if (messages.length && messages[0].role === "system") return;
  messages.unshift({
    role: "system",
    content: "Kamu adalah asisten yang membantu dengan bahasa Indonesia yang jelas dan sopan."
  });
}

function setTyping(on) {
  let el = document.getElementById("typing");
  if (on) {
    if (el) return;
    el = document.createElement("div");
    el.id = "typing";
    el.className = "typing";
    el.textContent = "AI sedang mengetik...";
    chatEl.appendChild(el);
    chatEl.scrollTop = chatEl.scrollHeight;
  } else {
    if (el) el.remove();
  }
}

async function sendMessage(text) {
  ensureSystem();
  messages.push({ role: "user", content: text });
  addBubble("user", text, `Kamu • ${nowTime()}`);
  save();

  setTyping(true);

  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: providerEl.value,
        messages
      })
    });
    const data = await r.json();
    if (!data.ok) throw new Error(data.error || "Request gagal");

    messages.push({ role: "assistant", content: data.text });
    addBubble("assistant", data.text, `${providerEl.value.toUpperCase()} • ${nowTime()}`);
    save();
  } catch (e) {
    addBubble("assistant", `Error: ${e.message}`, `SYSTEM • ${nowTime()}`);
  } finally {
    setTyping(false);
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = (textEl.value || "").trim();
  if (!text) return;
  textEl.value = "";
  sendMessage(text);
});

textEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});

btnClear.addEventListener("click", () => {
  if (!confirm("Hapus semua chat di browser?")) return;
  messages = [];
  chatEl.innerHTML = "";
  localStorage.removeItem(STORAGE_KEY);
});

providerEl.addEventListener("change", save);

load();
