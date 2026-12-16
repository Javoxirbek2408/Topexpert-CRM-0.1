# Topex Platforma (LC-UP yangi nusxasi) — Texnik topshiriq (TZ) v0.1

Holat belgilari: ✅ asosda bor · 🔧 qayta ishlash kerak · ➕ yangi · ❓ qaror kerak

## 1. Maqsad va doira
- Topex o'quv markazi / texnikum uchun o'z CRM platformasi: topex-school.lc-up.com (LC-UP) o'rnini bosuvchi yoki to'ldiruvchi.
- Asos: `topex-school-crm` (maktab/sinf rejimi), papka `D:\Hermes Agents\projects\lcup-v2`.
- ❓ Maqsad: LC-UP dan to'liq ko'chish yoki LC-UP yonida qo'shimcha tizim?

## 2. Foydalanuvchilar va rollar
- ✅ Administrator, Buxgalter, Kassir, Marketolog, Operator (ruxsatlar: students, groups, teachers, finance, lids, reports, settings, archive).
- ➕ O'qituvchi kabineti (davomat, baho, o'z guruhlari).
- ➕ Ota-ona / o'quvchi kabineti (baho, davomat, qarz) — ❓ veb yoki Telegram bot.

## 3. Modullar
| Modul | Holat | Izoh |
|---|---|---|
| Dashboard (faol/sinov/muzlatilgan o'quvchi, konversiya, moliya) | ✅ | |
| Lidlar (bosqichlar, sabablar, teglar) | ✅ | |
| Talabalar | ✅ | ➕ LC-UP dan import (~300 talaba) |
| Yo'nalishlar → Guruh (sinf) → Fanlar, A/B bo'linish | ✅ | |
| Guruhlar: davomat, baholash | ✅ | 🔧 o'qituvchi kabinetiga ulash |
| O'qituvchilar, ish haqi ulushi | ✅ | |
| Moliya: to'lovlar, kassa, xarajat, qarzdorlar | ✅ | 🔧 Payme/Click ❓ |
| Hisobotlar, Retention | ✅ | ➕ Excel/PDF eksport |
| Xodimlar davomati, Arxiv, Market, Kutubxona, Tadbirlar | ✅ | ❓ kerakmi |
| SMS / Kommunikatsiya | 🔧 | ➕ real SMS provayder (Eskiz.uz ❓) |
| Telegram ota-onalar boti | ➕ | |
| Dars jadvali (xona, vaqt) | ➕ ❓ | |

## 3.1 Guruh qismi: MAKTAB rejimi (LC-UP'dagi o'quv markaz rejimi o'rniga)
LC-UP'da: kurs (masalan Ingliz tili to'garagi) → guruh → o'quvchi; har guruh alohida to'lanadi.
Yangi platformada:
1. **Yo'nalish** ochiladi (Aniq fanlar, IT, Iqtisod...): nomi, oylik to'lov, o'quv reja (fan + o'qituvchi + haftalik soat).
2. Yo'nalish ichida **guruh (sinf)** ochiladi: 9-A, 9-B. O'quvchi sinfga biriktiriladi.
3. **Fanlar** reja bo'yicha sinfga avtomatik biriktiriladi; sinf ichida fan/o'qituvchini o'zgartirish mumkin.
4. Oddiy fanlarni (Ona tili, Tarix, Fizika...) **butun sinf birga** o'qiydi.
5. **Matematika va Ingliz tili** bilim darajasiga qarab **A (kuchli)** va **B (boshlang'ich)** guruhga bo'linadi:
   - asos: daraja testi bali yoki o'qituvchi bahosi; chegara ball sozlamada belgilanadi (masalan ≥60 → A);
   - test topshirmagan o'quvchi "taqsimlanmagan" ro'yxatida turadi, admin qo'lda joylaydi;
   - A va B ning o'z o'qituvchisi va xonasi bo'ladi, darslar parallel;
   - har chorakda natija bo'yicha A↔B o'tkazish (tarixi saqlanadi).
6. **Davomat va baho FAN ICHIDA olinadi** (foydalanuvchi aniqlashtirgan): guruh → fan → ichiga kiriladi → davomat, baho, imtihon, mavzular shu fan bo'yicha. Sinf bo'yicha umumiy kunlik davomat yo'q. A/B fanlarda faqat o'sha kichik guruh o'quvchilari ko'rinadi.
6a. Guruhlar raqam bilan nomlanadi: 101, 102, 103... (bitta guruh = bitta sinf). Har sinf-fanning o'z o'qituvchisi bor.
6b. Guruhga qo'shilgan o'quvchi avtomatik shu guruhning hamma fanlariga o'tadi (A/B fanlarda darajasiga qarab A yoki B ga).
7. To'lov: o'quvchi yo'nalish uchun bitta oylik to'laydi (fanlar alohida emas). O'qituvchi maoshi o'tgan soatlari bo'yicha.

🔧 Hozirgi `lcup-v2` dan farqlar (kodda o'zgartirish kerak):
- A/B bo'linish bor, lekin o'quvchilar **teng** taqsimlanadi → **daraja testi/bahoga qarab** taqsimlash.
- Davomat butun sinf uchun **kunlik** → **har fan ichida** olinadigan qilish.
Sxema: `docs/maktab_rejimi.png`.

## 4. Ma'lumotlar modeli
- Hozir: bitta `records(col, data JSON)` jadvali, ~55 kolleksiya (students, groups, enrollments, attendance, payments, grades, directions, classSubjects ...).
- 🔧 Asosiy obyektlar uchun alohida jadval va indekslar (students, payments, attendance) — tezlik va hisobotlar uchun.

## 5. Texnik talablar
- Backend: Node 22+, `node:sqlite`, tashqi bog'liqliksiz (tasdiqlangan).
- Frontend: vanilla JS SPA (`public/js/*`).
- ❓ Joylashuv: lokal kompyuter / VPS / domen.
- Kod: GitHub (private), har bosqich alohida branch.

## 6. Nofunksional talablar
- Xavfsizlik: parol bilan kirish majburiy (hozir parolsiz rejim o'chiriladi), sessiya muddati, rol bo'yicha cheklov.
- Zaxira: kunlik `app.db` nusxasi, 30 kun saqlash.
- Tezlik: 500 talaba ro'yxati 1 s ichida ochiladi.
- Mobil: telefonda (360 px) barcha asosiy sahifalar ishlaydi.

## 7. Bosqichlar
- **0-bosqich: asos.** Klon ishga tushgan ✅, parol yoqilgan, zaxira nusxa. Qabul: login + backup fayl paydo bo'ladi.
- **1-bosqich: MVP.** Talabalar/guruhlar/to'lovlar real ma'lumot bilan; LC-UP dan import. Qabul: 300 talaba va guruhlar ko'rinadi, to'lov qo'shilsa qarzdorlik o'zgaradi.
- **2-bosqich:** O'qituvchi kabineti, davomat/baho, hisobot eksporti.
- **3-bosqich:** Telegram ota-ona boti, SMS, onlayn to'lov.

## 8. Ochiq savollar
1. LC-UP dan to'liq ko'chamizmi yoki yonida ishlaydimi?
2. Platforma qayerda ishlaydi (lokal / VPS / domen)?
3. Qaysi modullar ortiqcha (Market, Kutubxona, Tadbirlar ...)?
4. Ota-onalar uchun: Telegram bot yoki veb kabinet?
5. Onlayn to'lov va SMS kerakmi (Payme/Click, Eskiz)?

## 9. O'zgarishlar tarixi
- v0.1 (2026-12-13): asos tahlili bo'yicha birinchi qoralama.
