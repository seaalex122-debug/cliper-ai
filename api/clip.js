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
    const prompt = `Kamu adalah AI Clipper untuk video REACTION. Durasi total video ${duration} detik. Dari transkrip ini, pilih 5 momen REACTION paling lucu dan paling viral. Jangan dibagi rata. Cari momen dimana yang reaction: ketawa ngakak, kaget teriak, melongo, kesal, atau tidak percaya. Jangan pilih bagian yang datar / diam. Masing-masing klip 3-5 menit (180-300 detik). Balas hanya JSON array, contoh: [{"judul":"...", "mulai":120, "sampai":400, "alasan":"...", "caption":"..."}]. Transkrip: ${text}`;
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
