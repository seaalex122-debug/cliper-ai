export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { audioBase64, mimeType } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-8b:generateContent?key=${apiKey}`;
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [
        { text: "Transkripsikan audio video reaction ini jadi teks Bahasa Indonesia lengkap, termasuk reaksi seperti ketawa, kaget, teriak." },
        { inlineData: { mimeType: mimeType || "audio/mp4", data: audioBase64 } }
      ]}]
    })
  });
  const data = await r.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Gagal transkrip";
  res.status(200).json({ transcript: text });
}
