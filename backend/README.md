# Topex School CRM

O'quv markaz (maktab/sinf rejimi) boshqaruv tizimi. Nol bog'liqlik: faqat Node 22+ (`node:sqlite`).

## Ishga tushirish

Backend: `cd topex-school-crm && node server.js` (http://localhost:3000)
Frontend: `cd topex-school && npm run dev` (http://localhost:5173)

Frontend `/api` so'rovlarini backendga proxy qiladi (`vite.config.js`). Ikkalasi ishga tushgan bo'lsa, kirish ishlaydi.

## Tuzilma: Yo'nalish → Guruh (sinf) → Fanlar
1. **Sozlamalar → Fanlar** — fanlar ro'yxati (Matematika, Fizika, ...).
2. **Yo'nalishlar** — yo'nalish (masalan «Aniq fanlar»), oylik to'lov va **o'quv rejasi** (fan + o'qituvchi + haftasiga soat).
3. **Guruhlar** — yo'nalish ichida guruh (sinf) ochiladi va raqam bilan nomlanadi: 101, 102, 103... Yangi guruhga yo'nalish rejasidagi fanlar avtomatik biriktiriladi; har fanning o'z o'qituvchisi bor.
4. Guruhga qo'shilgan o'quvchi guruhning **barcha fanlariga avtomatik** kiradi.
5. **Davomat va baho FAN ICHIDA olinadi**: guruh → «Fanlar» tabi → fan qatoridagi «Kirish» tugmasi → «Davomat (fan)» / «Baholash (fan)».
6. **A/B bo'linish (bilim darajasi bo'yicha).** Fanni biriktirishda «bilimiga qarab A va B ga bo'linadi» belgilanadi (masalan Matematika, Ingliz tili) va chegara ball kiritiladi (standart 60). «Daraja ballarini kiritish» tugmasi orqali har o'quvchiga 0-100 ball yoziladi: chegara va undan yuqori — **A (kuchli)**, past — **B (boshlang'ich)**, ball yo'q — **Taqsimlanmagan**. A va B ning o'z o'qituvchisi bor; → tugmasi bilan qo'lda o'tkazish, «Ball bo'yicha qayta bo'lish» bilan qayta taqsimlash mumkin.

O'qituvchi ulushi: guruh to'lovlarining shu o'qituvchi fanlari soatlariga nisbati bo'yicha hisoblanadi.

Ma'lumotlar `data/app.db` (SQLite) da saqlanadi va git'ga tushmaydi.

## Foydalanuvchilar va kirish (auth)

Frontend (`topex-school`) `npm run dev` da 5173 da ishlaydi va `/api` so'rovlarini backendga (3000) proxy qiladi. Backend `cd topex-school-crm && node server.js` bilan 3000 da ishga tushadi. Backend ishga tushmagan bo'lsa, login sahifasi "Login yoki parol noto'g'ri" desa qaraydi — avval backendni ishga tushiring.

Foydalanuvchilar `data/app.db` dagi `users` jadvalida saqlanadi (bcrypt parol). Server ishga tushganda eski `workers`/`teachers` yozuvlari avtomatik shu jadvalga ko'chiriladi; eski parollar (scrypt) saqlanadi va kirishda ishlatiladi.

Demo administrator: login `admin`, parol `admin123` (telefon: +998 90 123-45-67). Haqiqiy ishlatishdan oldin parolni o'zgartiring.

Yangi foydalanuvchi: CEO hisobi bilan `/register` sahifasida yaratiladi (odatda o'quvchi). API: `POST /api/admin/users` — default rol `STUDENT`; `role` bilan `CEO`/`TEACHER` berish mumkin. Bo'sh DB'da CEO bo'lmasa, `CEO_BOOTSTRAP_SECRET` sozlamasi va `/register` orqali bir martalik administrator yaratiladi.
Backendni ishga tushirish: `cd topex-school-crm` -> `start.bat` (server 3000'da ishga tushadi).
Frontendni oching: `cd topex-school` -> `npm run dev`, so'ng brauzerda `http://localhost:5173`.
`index.html` ni to'g'ridan-to'g'ri ochib emas — aynan Vite manzilidan oching.
