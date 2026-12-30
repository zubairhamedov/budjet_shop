const db = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
const $ = id => document.getElementById(id), form = $("product"), say = t => $("msg").textContent = t;
let rows = [];
form.category.innerHTML = Object.entries(CATS).map(([k,v]) => `<option value="${k}">${v}</option>`).join("");
async function load() {
  const {data, error} = await db.from("products").select("*").order("id", {ascending:false});
  if (error) return say(error.message);
  rows = data;
  $("list").innerHTML = data.map(p => `<div class="row"><span>${esc(p.name)}<br><small>${p.price} сом, ${p.stock} шт.</small></span><button data-e="${p.id}">✎</button><button data-x="${p.id}">🗑</button></div>`).join("");
}
async function start() {
  const {data} = await db.auth.getSession();
  if (!data.session) return;
  $("login").hidden = true; $("panel").hidden = false; load();
}
$("login").onsubmit = async e => {
  e.preventDefault();
  const {error} = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
  if (error) return say("Неверный email или пароль");
  say(""); start();
};
form.onsubmit = async e => {
  e.preventDefault(); say("Сохраняем…");
  const {id, photo, ...p} = Object.fromEntries(new FormData(form));
  if (photo.size) {
    const path = Date.now() + "." + photo.name.split(".").pop();
    const {error} = await db.storage.from("products").upload(path, photo);
    if (error) return say(error.message);
    p.image_url = db.storage.from("products").getPublicUrl(path).data.publicUrl;
  } else if (!id) return say("Добавьте фото");
  const {error} = id ? await db.from("products").update(p).eq("id", id) : await db.from("products").insert(p);
  if (error) return say(error.message);
  form.reset(); form.id.value = ""; say("Сохранено ✓"); load();
};
$("list").onclick = async e => {
  const d = e.target.dataset;
  if (d.e) {
    const p = rows.find(r => r.id == d.e);
    for (const k of ["id","name","category","description","price","stock"]) form.elements[k].value = p[k];
    scrollTo(0,0);
  }
  if (d.x) {
    if (!confirm("Удалить товар?")) return;
    const {error} = await db.from("products").delete().eq("id", d.x);
    error ? say(error.message) : load();
  }
};
start();
