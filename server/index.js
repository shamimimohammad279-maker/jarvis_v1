import express from "express";
const app = express();
app.use(express.json({ limit: "1mb" }));
const allowed = new Set(["http:", "https:"]);
app.post("/api/chat", async (req, res) => {
  try {
    const { baseUrl, model, apiKey, messages } = req.body || {};
    if (!baseUrl || !model || !apiKey || !Array.isArray(messages)) {
      return res.status(400).json({ error: "baseUrl, model, apiKey and messages are required." });
    }
    const parsed = new URL(baseUrl);
    if (!allowed.has(parsed.protocol)) return res.status(400).json({ error: "Only HTTP(S) endpoints are supported." });
    if (messages.length > 40) return res.status(400).json({ error: "Conversation is too long." });
    const endpoint = baseUrl.replace(/\/+$/, "") + "/chat/completions";
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature: 0.7, stream: false })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status).json({ error: data?.error?.message || data?.message || "Provider request failed." });
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return res.status(502).json({ error: "Provider returned no message content." });
    return res.json({ content });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error." });
  }
});
const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`JARVIS API bridge listening on http://localhost:${port}`));
