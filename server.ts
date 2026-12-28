import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Server-side Gemini AI Coach endpoint
app.post('/api/ai-coach', async (req, res) => {
  try {
    const { prompt, history } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction =
      'You are Lumina, the MindEase empathetic wellness AI Coach. Your purpose is to provide warm, gentle, grounding, non-judgmental guidance for stress, anxiety, focus, sleep, relationship mindfulness, and personal growth. Keep your tone calm, concise, supportive, and restorative. Avoid long robotic bullet lists; speak like an empathetic human mentor.';

    let chatContents = '';
    if (Array.isArray(history) && history.length > 0) {
      chatContents = history
        .map((h: { sender: string; content: string }) => `${h.sender === 'user' ? 'User' : 'Lumina'}: ${h.content}`)
        .join('\n');
    }

    const fullPrompt = `${systemInstruction}\n\nRecent conversation:\n${chatContents}\nUser: ${prompt}\nLumina:`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
    });

    const replyText = response.text || "I'm right here with you. Take a deep breath. How can I support your peace today?";

    return res.json({ reply: replyText });
  } catch (err: any) {
    console.error('AI Coach Error:', err);
    return res.status(500).json({
      error: 'Failed to generate AI response',
      message: err?.message || String(err),
    });
  }
});

// Server-side reverse geocoding proxy (replaces legacy client-side Geocoder and avoids CORS)
app.get('/api/reverse-geocode', async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Invalid latitude or longitude coordinates.' });
    }

    const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_PLATFORM_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: 'Google Maps API key is not configured.' });
    }

    const params = new URLSearchParams({
      latlng: `${lat},${lng}`,
      key: apiKey,
    });

    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`);

    if (response.status === 429) {
      return res.status(429).json({ error: 'quota_exceeded' });
    }

    const data = (await response.json()) as {
      status?: string;
      results?: Array<{ formatted_address?: string }>;
      error_message?: string;
    };

    if (data.status === 'OVER_QUERY_LIMIT' || data.status === 'RESOURCE_EXHAUSTED') {
      return res.status(429).json({ error: 'quota_exceeded' });
    }

    if (data.status === 'OK' && data.results?.[0]?.formatted_address) {
      return res.json({ address: data.results[0].formatted_address });
    }

    return res.status(404).json({ error: 'Address not found for those coordinates.' });
  } catch (err) {
    console.error('Reverse Geocode Error:', err);
    return res.status(500).json({ error: 'Failed to reverse geocode location.' });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'MindEase Express Backend' });
});

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MindEase server running on http://0.0.0.0:${PORT}`);
  });
}

start();
