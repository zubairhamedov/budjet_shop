const $ = id => document.getElementById(id);
let products = [], cat = "all", cart = {};
try { cart = JSON.parse(localStorage.cart || "{}"); } catch {}
const money = n => Number(n).toLocaleString("ru-RU") + " сом";

// Контактлар
const links = [["📞 Позвонить","PHONE","tel:"],["WhatsApp","WHATSAPP","https://wa.me/"],["Telegram","TELEGRAM","https://t.me/"],["Instagram","INSTAGRAM","https://instagram.com/"]];
$("contacts").innerHTML = links.map(([t,k,u]) => CONFIG[k] ? `<a href="${u+esc(CONFIG[k])}">${t}</a>` : `<span>${t}: скоро</span>`).join("");

function chips() {
  $("cats").innerHTML = Object.entries({all:"Всё", ...CATS}).map(([k,v]) => `<button data-c="${k}" class="${k===cat?"on":""}">${v}</button>`).join("");
}
function render() {
  const order = {cheap:(a,b)=>a.price-b.price, rich:(a,b)=>b.price-a.price, many:(a,b)=>b.stock-a.stock, few:(a,b)=>a.stock-b.stock}[$("sort").value];
  const list = products.filter(p => cat==="all" || p.category===cat);
  if (order) list.sort(order);
  $("grid").innerHTML = list.map((p,i) => `<article class="card" style="animation-delay:${Math.min(i,10)*60}ms">
    <img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy">
    <h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
    <div class="price">${money(p.price)}</div>
    <small>${p.stock > 0 ? "В наличии: "+p.stock+" шт." : "Нет в наличии"}</small>
    <button class="main" data-add="${p.id}" ${p.stock>0?"":"disabled"}>В корзину</button></article>`).join("") || "<p>Скоро здесь появятся товары.</p>";
}
function drawCart() {
  let total = 0, count = 0;
  $("items").innerHTML = Object.entries(cart).map(([id,q]) => {
    const p = products.find(x => x.id == id);
    if (!p || p.stock < 1) { delete cart[id]; return ""; }
    q = cart[id] = Math.min(q, p.stock);
    total += p.price*q; count += q;
    return `<div class="row"><span>${esc(p.name)}<br><small>${money(p.price)}</small></span><button data-q="${id}" data-d="-1">−</button><b>${q}</b><button data-q="${id}" data-d="1">+</button></div>`;
  }).join("") || "<p>Корзина пока пуста.</p>";
  $("total").textContent = "Итого: " + money(total);
  $("count").textContent = count;
  try { localStorage.cart = JSON.stringify(cart); } catch {}
}
function fly(img) {
  const a = img.getBoundingClientRect(), b = $("cartBtn").getBoundingClientRect(), f = img.cloneNode();
  f.className = "fly";
  Object.assign(f.style, {left:a.left+"px", top:a.top+"px", width:a.width+"px", height:a.height+"px"});
  document.body.append(f);
  requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(f.style, {left:b.left+30+"px", top:b.top+"px", width:"30px", height:"30px", opacity:.3})));
  setTimeout(() => { f.remove(); $("cartBtn").classList.remove("bump"); void $("cartBtn").offsetWidth; $("cartBtn").classList.add("bump"); }, 700);
}
document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.c) { cat = d.c; chips(); render(); }
  if (d.add) { cart[d.add] = (cart[d.add]||0)+1; fly(e.target.closest(".card").querySelector("img")); drawCart(); }
  if (d.q) { cart[d.q] += +d.d; if (cart[d.q] < 1) delete cart[d.q]; drawCart(); }
});
$("sort").onchange = render;
$("cartBtn").onclick = () => { $("msg").textContent = ""; $("cart").showModal(); };
$("close").onclick = () => $("cart").close();
$("order").onsubmit = async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector(".main");
  if (!Object.keys(cart).length) return $("msg").textContent = "Сначала выберите товар.";
  btn.disabled = true; $("msg").textContent = "Отправляем…";
  try {
    const r = await fetch("/api/order", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...Object.fromEntries(new FormData(form)), cart})});
    if (!r.ok) throw 0;
    cart = {}; form.reset(); drawCart(); $("msg").textContent = "✨ Заказ принят! Мы скоро вам позвоним.";
  } catch { $("msg").textContent = "Не удалось отправить заказ. Попробуйте ещё раз."; }
  btn.disabled = false;
};

// Учар юлдузлар
const c = $("sky"), x = c.getContext("2d");
let stars = [];
function resize() {
  c.width = innerWidth; c.height = innerHeight;
  stars = Array.from({length: Math.min(110, innerWidth/10|0)}, () => ({x:Math.random()*c.width, y:Math.random()*c.height, r:Math.random()*2+.6, v:Math.random()*.5+.2}));
}
function draw(t) {
  x.clearRect(0,0,c.width,c.height);
  for (const s of stars) {
    s.x += s.v; s.y += s.v/2;
    if (s.x > c.width) s.x = 0;
    if (s.y > c.height) s.y = 0;
    x.globalAlpha = .5 + .5*Math.sin(t/500 + s.r*9);
    x.fillStyle = s.r > 1.8 ? "#2563eb" : "#fff";
    x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill();
  }
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) requestAnimationFrame(draw);
}
onresize = resize; resize(); draw(0); chips();
fetch(CONFIG.SUPABASE_URL+"/rest/v1/products?select=*&order=id.desc", {headers:{apikey:CONFIG.SUPABASE_KEY}})
  .then(r => { if (!r.ok) throw 0; return r.json(); })
  .then(d => { products = d; render(); drawCart(); })
  .catch(() => $("grid").textContent = "Не удалось загрузить товары. Обновите страницу.");
