import "dotenv/config";
import http from "http";

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/playlist") {
    res.writeHead(404);
    res.end();
    return;
  }

  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", async () => {
    try {
      const { moodLabel, moodSublabel, language = "mix" } = JSON.parse(body);
      const languageInstruction =
        language === "hindi"
          ? "All 30 songs must be Hindi/Bollywood songs only."
          : language === "english"
            ? "All 30 songs must be English songs only."
            : "Mix of Hindi/Bollywood and English songs — roughly 50/50.";

      if (!moodLabel || !moodSublabel) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Missing mood data" }));
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Gemini API key not configured" }));
        return;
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

        // If Gemini is busy, wait and retry
        if (data.error?.code === 503 || data.error?.status === "UNAVAILABLE") {
          attempts++;
          console.log(
            `⏳ Gemini busy, retrying... (${attempts}/${maxAttempts})`,
          );
          await new Promise((resolve) => setTimeout(resolve, 2000 * attempts));
          continue;
        }

        // Any other response — break out of loop
        break;
      }

      // Handle Gemini API errors after all retries
      if (data.error) {
        res.writeHead(503, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            error:
              data.error.code === 503
                ? "Gemini is busy. Please try again in a moment."
                : data.error.message,
          }),
        );
        return;
      }

      const rawText = data.candidates[0].content.parts[0].text;

      const cleaned = rawText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      const jsonStart = cleaned.indexOf("{");
      const jsonEnd = cleaned.lastIndexOf("}");
      const jsonStr = cleaned.slice(jsonStart, jsonEnd + 1);

      const playlist = JSON.parse(jsonStr);

      const songs = playlist.songs.slice(0, 30).map((song, i) => ({
        id: i + 1,
        title: song.title,
        artist: song.artist,
      }));

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          vibe: playlist.vibe,
          tags: playlist.tags.slice(0, 5),
          songs,
        }),
      );
    } catch (err) {
      console.error("Error:", err.message);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
    }
  });
});

server.listen(3001, () => console.log("🎵 MoodWave API running on port 3001"));
