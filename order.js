// Vercel serverless: токен фақат серверда туради
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const {BOT_TOKEN, CHAT_ID, SUPABASE_URL, SUPABASE_KEY} = process.env;
  const {name, surname, phone, cart} = req.body || {};
  const ids = Object.keys(cart || {}).filter(i => /^\d+$/.test(i)).slice(0, 50);
  if (!name || !surname || !/^[0-9+ ()-]{9,20}$/.test(phone || "") || !ids.length) return res.status(400).end();
  // Нархни брауздан эмас, базадан оламиз
  const r = await fetch(`${SUPABASE_URL}/rest/v1/products?id=in.(${ids})`, {headers:{apikey:SUPABASE_KEY}});
  if (!r.ok) return res.status(500).end();
  let total = 0;
  const lines = (await r.json()).map(p => {
    const q = Math.min(Math.max(parseInt(cart[p.id]) || 1, 1), p.stock);
    total += p.price * q;
    return `• ${p.name} (#${p.id}) × ${q} = ${p.price * q} сом`;
  });
  if (!total) return res.status(400).end();
  const text = `🛒 Новый заказ\n👤 ${String(name).slice(0,40)} ${String(surname).slice(0,40)}\n📞 ${phone}\n\n${lines.join("\n")}\n\n💰 Итого: ${total} сом`;
  const t = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({chat_id:CHAT_ID, text:text.slice(0,4000)})});
  res.status(t.ok ? 200 : 502).end();
};
