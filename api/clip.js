export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Hanya bisa POST' });
  try {
    const { text, duration } = req.body || {};
    if (!text) return res.status(400).json({ error: 'Teks / transkrip videonya kosong' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'API key belum kepasang di Vercel' });
    const prompt = `Kamu adalah AI Clipper untuk TikTok / Reels. Dari transkrip video ini, carikan 5 momen paling menarik. Durasi total video: ${duration || 'tidak diketahui'} detik. Transkrip: ${text} Balas HANYA dalam format JSON seperti ini, tanpa teks lain: [{"start": 0, "end": 30, "title": "Judul Klip 1", "caption": "Caption TikTok-nya"}, {"start": 30, "end": 60, "title": "Judul Klip 2", "caption": "Caption TikTok-nya"}]`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await response.json();
    let hasilText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    hasilText = hasilText.replace(/```json|```/g, '').trim();
    const clips = JSON.parse(hasilText);
    return res.status(200).json({ success: true, clips });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal manggil AI', detail: String(err) });
  }
}
