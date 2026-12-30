# Ишга тушириш

## 1. Telegram бот
1. @BotFather → /newbot → токенни сақланг.
2. Ўз ботингизга кириб Start босинг ва бирор нарса ёзинг.
3. Браузерда очинг: https://api.telegram.org/bot<ТОКЕН>/getUpdates
   "chat":{"id": ...} ичидаги рақам — CHAT_ID.

## 2. Supabase
1. New project.
2. SQL Editor → supabase.sql ичидагини қўйиб, Run.
3. Authentication → Users → Add user (email + парол, Auto Confirm).
4. SQL Editor'да (email'ни алмаштиринг):
   insert into admins select id from auth.users where email = 'SIZNING@EMAIL';
5. Project URL ва anon (publishable) калитни config.js га ёзинг.

## 3. GitHub
Янги репозиторий → ZIP ичидаги ҳамма файлни юкланг (api папкаси билан).

## 4. Vercel
1. Add New → Project → репозиторийни танланг.
2. Environment Variables: BOT_TOKEN, CHAT_ID, SUPABASE_URL, SUPABASE_KEY (anon/publishable).
3. Deploy. Ўзгарувчини кейин ўзгартирсангиз, Redeploy қилинг.

Админ панель: сайт-манзили/admin.html
