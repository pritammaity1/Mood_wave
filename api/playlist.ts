import type { IncomingMessage, ServerResponse } from "http";

interface Song {
  id: number;
  title: string;
  artist: string;
}

interface PlaylistResponse {
  vibe: string;
  tags: string[];
  songs: Song[];
}

const buildPrompt = (moodLabel: string, moodSublabel: string): string => `
You are MoodWave, a premium AI music curator.

The user is feeling: ${moodLabel} (${moodSublabel})

Respond with ONLY a valid JSON object — no markdown, no backticks, no extra text.

The JSON must follow this exact structure:
{
  "vibe": "A 2-3 sentence poetic description of this mood and its energy. Make it vivid and immersive.",
  "tags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "songs": [
    { "id": 1, "title": "Song Title", "artist": "Artist Name" }
  ]
}

Rules:
- vibe: poetic, 2-3 sentences, present tense, immersive
- tags: exactly 5 tags, start with #, mix genre + mood + BPM
- songs: exactly 30 real songs matching ${moodLabel} mood
- real tracks that exist on Spotify
- no artist appearing more than twice
- no duplicate songs
- return ONLY the JSON object, nothing else
`;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }

  const { moodLabel, moodSublabel } = body as {
    moodId: string;
    moodLabel: string;
    moodSublabel: string;
  };

  if (!moodLabel || !moodSublabel) {
    return res.status(400).json({ error: "Missing mood data" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Gemini API key not configured" });
  }

  try {
    // Direct REST API — same as your Resume IQ project
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: buildPrompt(moodLabel, moodSublabel) }],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      }),
    });

    const geminiRes = (await response.json()) as {
      candidates: Array<{
        content: {
          parts: Array<{ text: string }>;
        };
      }>;
      error?: { message: string };
    };

    // Check for API error
    if (geminiRes.error) {
      console.error("Gemini error:", geminiRes.error);
      return res.status(500).json({ error: geminiRes.error.message });
    }

    // Extract text
    const rawText = geminiRes.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!rawText) {
      return res.status(500).json({ error: "Empty response from Gemini" });
    }

    // Clean markdown fences
    const cleaned = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}");

    if (jsonStart === -1 || jsonEnd === -1) {
      return res.status(500).json({ error: "No JSON found in response" });
    }
    const jsonString = cleaned.substring(jsonStart, jsonEnd + 1);
    const data = JSON.parse(jsonString) as PlaylistResponse;

    if (!data.vibe || !data.tags || !data.songs) {
      return res.status(500).json({ error: "Invalid response structure" });
    }

    const songs = data.songs.slice(0, 30).map((song, i) => ({
      id: i + 1,
      title: song.title,
      artist: song.artist,
    }));

    return res.status(200).json({
      vibe: data.vibe,
      tags: data.tags.slice(0, 5),
      songs,
    });
  } catch (err) {
    console.error("Error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return res
      .status(500)
      .json({ error: "Failed to generate playlist", details: message });
  }
}
