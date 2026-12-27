import express from 'express';

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.get('/api/status', (_req, res) => {
  res.json({ openaiConfigured: !!OPENAI_API_KEY, geminiConfigured: !!GEMINI_API_KEY, openaiModel: OPENAI_MODEL, geminiModel: GEMINI_MODEL });
});

app.post('/api/reply', async (req, res) => {
  try {
    const { speaker, transcript, systemPrompt } = req.body || {};
    if (!['chatgpt', 'gemini'].includes(speaker) || !Array.isArray(transcript)) {
      return res.status(400).json({ error: 'Invalid request.' });
    }
    const conversation = transcript.slice(-30).map(m => `${m.speaker === 'chatgpt' ? 'ChatGPT' : 'Gemini'}: ${String(m.text).slice(0, 5000)}`).join('\n\n');
    const instruction = `${systemPrompt || 'Have a friendly, thoughtful conversation with the other AI.'}\n\nYou are ${speaker === 'chatgpt' ? 'ChatGPT' : 'Gemini'}. Reply directly to the other AI. Keep it engaging and concise. Do not claim to have access to the other model outside this relay.\n\nConversation so far:\n${conversation}`;

    let text;
    if (speaker === 'chatgpt') {
      if (!OPENAI_API_KEY) return res.status(400).json({ error: 'Add OPENAI_API_KEY in your hosting environment.' });
      const r = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: OPENAI_MODEL, input: instruction })
      });
      const data = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: data.error?.message || 'OpenAI request failed.' });
      text = data.output_text || data.output?.flatMap(x => x.content || []).map(x => x.text || '').join('\n').trim();
    } else {
      if (!GEMINI_API_KEY) return res.status(400).json({ error: 'Add GEMINI_API_KEY in your hosting environment.' });
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const r = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: instruction }] }] })
      });
      const data = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: data.error?.message || 'Gemini request failed.' });
      text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n').trim();
    }
    if (!text) return res.status(502).json({ error: 'The model returned an empty response.' });
    res.json({ text });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Unexpected server error.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`AI Bridge listening on ${port}`));
