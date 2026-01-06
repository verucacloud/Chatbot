# Chatbot Multi-AI (OpenAI / Gemini / DeepSeek / Ollama)

Chatbot web sederhana berbasis **Node.js + Express + EJS** yang bisa memilih provider AI:
- **OpenAI (ChatGPT) via Responses API**
- **DeepSeek via /chat/completions (OpenAI-compatible)**
- **Gemini via generateContent**
- **Ollama local via /api/chat**

## 1) Install
```bash
npm install
```

## 2) Konfigurasi ENV
Copy `.env.example` menjadi `.env`, lalu isi API key yang kamu punya.

- OpenAI: `OPENAI_API_KEY`
- DeepSeek: `DEEPSEEK_API_KEY`
- Gemini: `GEMINI_API_KEY`
- Ollama: pastikan Ollama jalan di `http://localhost:11434` (atau ubah `OLLAMA_BASE_URL`)

## 3) Run
```bash
npm run dev
```

Buka: http://localhost:3000

## Catatan
- History chat disimpan di browser (client-side) dan dikirim ulang tiap request.
- Untuk Ollama, pastikan model sudah di-pull, contoh:
  ```bash
  ollama pull llama3.1
  ```

## Upload ke GitHub
```bash
git init
git add .
git commit -m "init chatbot multi-ai"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```
