export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { moodLabel, moodSublabel, language = "mix" } = req.body;

  const languageInstruction =
    language === "hindi"
      ? "All 30 songs must be Hindi/Bollywood songs only."
      : language === "english"
        ? "All 30 songs must be English songs only."
        : "Mix of Hindi/Bollywood and English songs — roughly 50/50.";

  if (!moodLabel || !moodSublabel) {
    return res.status(400).json({ error: "Missing mood data" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Gemini API key not configured" });
  }

  const prompt = `
You are MoodWave, a premium AI music curator.

The user is feeling: ${moodLabel} (${moodSublabel})
Language preference: ${languageInstruction}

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

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  let data = null;
  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 8192,
        },
      }),
    });

    data = await geminiRes.json();

    if (data.error?.code === 503 || data.error?.status === "UNAVAILABLE") {
      attempts++;
      console.log(`⏳ Gemini busy, retrying... (${attempts}/${maxAttempts})`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempts));
      continue;
    }

    break;
  }

  if (data.error) {
    return res.status(503).json({
      error:
        data.error.code === 503
          ? "Gemini is busy. Please try again in a moment."
          : data.error.message,
    });
  }

  const rawText = data.candidates[0].content.parts[0].text;

  if (!rawText) {
    return res.status(500).json({ error: "Empty response from Gemini" });
  }

  const cleaned = rawText
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  const jsonStr = cleaned.slice(jsonStart, jsonEnd + 1);

  const playlist = JSON.parse(jsonStr);

  if (!playlist.vibe || !playlist.tags || !playlist.songs) {
    return res.status(500).json({ error: "Invalid response structure" });
  }

  const songs = playlist.songs.slice(0, 30).map((song, i) => ({
    id: i + 1,
    title: song.title,
    artist: song.artist,
  }));

  return res.status(200).json({
    vibe: playlist.vibe,
    tags: playlist.tags.slice(0, 5),
    songs,
  });
}
