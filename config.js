// Supabase → Project Settings → API дан олинг. service_role / secret калитни БУ ЕРГА ЁЗМАНГ!
const CONFIG = {
  SUPABASE_URL: "https://zgatqmnxhxlmrglgsrif.supabase.co",
  SUPABASE_KEY: "sb_publishable_VkVUOWFXM5zr9Cq8s0ppYA_d9YewZ-Y",
  // Аккаунтлар тайёр бўлганда тўлдиринг
  PHONE: "",      // +996...
  WHATSAPP: "",   // 996...
  TELEGRAM: "",   // username
  INSTAGRAM: ""   // username
};
const CATS = {watch:"Часы", phone:"Аксессуары для телефона", gym:"Форма для зала", football:"Футбольная форма"};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
