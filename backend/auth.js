// Topex School CRM — auth modul (Users, bootstrap, register/login, sesiya, parol tiklash)
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const ROLES = new Set(["CEO", "TEACHER", "STUDENT"]);
const COOKIE_NAME = "tt_session";
const RESET_TTL_MS = 30 * 60 * 1000;
const rateBuckets = new Map();

function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const hits = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    rateBuckets.set(key, hits);
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)) };
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return { allowed: true, retryAfter: 0 };
}

function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  let n = digits;
  if (n.startsWith("00998")) n = n.slice(2);
  if (n.length === 9) n = "998" + n;
  if (n.length === 12 && n.startsWith("998")) return "+" + n;
  return null;
}

function normalizeEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  if (!email) return "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  return email;
}

function validateText(value, min, max, label) {
  const text = String(value ?? "").trim();
  if (text.length < min || text.length > max) return `${label} ${min}-${max} belgi bo'lishi kerak.`;
  if (/[\u0000-\u001F\u007F]/.test(text)) return `${label} noto'g'ri.`;
  return null;
}

function validatePassword(value) {
  const pw = String(value ?? "");
  if (pw.length < 8) return "Parol kamida 8 belgi bo'lishi kerak.";
  if (pw.length > 128) return "Parol 128 belgidan oshmasligi kerak.";
  return null;
}

function validateCredentials(body) {
  const errors = {};
  const username = String(body.username ?? "").trim();
  if (!/^[A-Za-z0-9_]{3,32}$/.test(username)) errors.username = "Login 3-32 belgi, faqat harf, raqam va _.";

  const password = String(body.password ?? "");
  const confirmation = String(body.passwordConfirmation ?? body.confirmPassword ?? "");
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  if (password !== confirmation) errors.passwordConfirmation = "Parol va tasdiqlash bir xil bo'lishi kerak.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, values: { username, password } };
}

function uniquePlaceholderPhone(db) {
  for (let n = 0; n < 10000; n += 1) {
    const phone = `+998****0000${String(100000 + n).slice(-6)}`;
    if (!db.prepare("SELECT id FROM users WHERE phone = ?").get(phone)) return phone;
  }
  return `+998****0000${Date.now() % 1000000}`;
}

function hashPassword(password) {
  return bcrypt.hashSync(String(password), 12);
}

function verifyPassword(password, hash) {
  const value = String(hash || "");
  if (value.startsWith("$2")) return bcrypt.compareSync(String(password), value);
  // Legacy scrypt parol (salt:hex) — migratsiya qilingan eski foydalanuvchilar uchun.
  const [salt, digest] = value.split(":");
  if (salt && /^[0-9a-f]{16,}$/i.test(salt) && /^[0-9a-f]{64}$/i.test(digest || "")) {
    const calc = crypto.scryptSync(String(password), salt, 32).toString("hex");
    return calc === digest;
  }
  return false;
}

function splitName(fullname) {
  const parts = String(fullname || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Foydalanuvchi", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function uniqueLegacyUsername(db, base, taken) {
  let candidate = base;
  let n = 2;
  while (taken.has(candidate)) candidate = `${base}_${n++}`;
  return candidate;
}

// Eski (records jadvalidagi) workers/teachers foydalanuvchilarni yangi users jadvaliga
// ko'chirish. Parol xltsiz saqlanadi: scrypt hash'i verifyPassword'da qabul qilinadi.
function migrateLegacyUsers(db) {
  const phones = new Set(db.prepare("SELECT phone FROM users").all().map((r) => r.phone));
  const usernames = new Set(db.prepare("SELECT username FROM users").all().map((r) => r.username.toLowerCase()));
  const cols = [
    ["workers", "worker_"],
    ["teachers", "teacher_"],
  ];
  let migrated = 0;
  for (const [col, prefix] of cols) {
    const rows = db.prepare("SELECT id,data FROM records WHERE col=?").all(col);
    for (const row of rows) {
      let data;
      try { data = JSON.parse(row.data); } catch { continue; }
      if (!data || !data.password) continue;
      const phone = normalizePhone(data.phone);
      if (!phone || phones.has(phone)) continue;
      const name = splitName(data.fullname || data.fullName);
      const isWorker = col === "workers";
      const role = isWorker ? (Number(data.roleId) === 1 ? "CEO" : "TEACHER") : "TEACHER";
      const base = `${prefix}${row.id}`;
      const username = uniqueLegacyUsername(db, base, usernames);
      const now = new Date().toISOString();
      const info = db
        .prepare(
          `INSERT INTO users (firstName, lastName, username, phone, email, passwordHash, role, status, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)`,
        )
        .run(name.firstName, name.lastName, username, phone, null, data.password, role, now, now);
      const userId = Number(info.lastInsertRowid);
      db.prepare("INSERT INTO user_profiles (user_id, specialty, birthDate) VALUES (?, ?, NULL)").run(userId, null);
      phones.add(phone);
      usernames.add(username.toLowerCase());
      migrated += 1;
    }
  }
  if (migrated > 0) console.log(`[auth] Eski foydalanuvchilar ${migrated} ta yangi users jadvalga ko'chirildi.`);
}

function publicUser(row) {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    username: row.username,
    phone: row.phone,
    email: row.email || null,
    role: row.role,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    fullName: `${row.firstName} ${row.lastName}`.trim(),
  };
}

function getProfile(db, userId) {
  return db.prepare("SELECT specialty, birthDate FROM user_profiles WHERE user_id = ?").get(userId) || null;
}

function statusMessage(status) {
  if (status === "PENDING") return "Akkauntingiz administrator tomonidan tasdiqlanishini kuting.";
  if (status === "REJECTED") return "Akkauntingiz rad etilgan. Boshqaruv bilan bog'laning.";
  if (status === "BLOCKED") return "Akkauntingiz bloklangan. Boshqaruv bilan bog'laning.";
  return "Kirish mumkin emas.";
}

function ensureAuthSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      username TEXT NOT NULL COLLATE NOCASE,
      phone TEXT NOT NULL,
      email TEXT,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('CEO','TEACHER','STUDENT')),
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACTIVE','REJECTED','BLOCKED')),
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_nocase ON users(username COLLATE NOCASE);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
    CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      specialty TEXT,
      birthDate TEXT
    );
    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets(user_id);
    CREATE TABLE IF NOT EXISTS auth_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function findUserByLogin(db, login) {
  const value = String(login || "").trim();
  if (!value) return null;
  const phone = normalizePhone(value);
  if (phone) {
    return db.prepare("SELECT * FROM users WHERE phone = ? LIMIT 1").get(phone) || null;
  }
  return db.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE LIMIT 1").get(value) || null;
}

function validateRegistration(body) {
  const errors = {};
  const role = String(body.role || "").toUpperCase();
  if (!ROLES.has(role)) errors.role = "Rolni tanlang.";

  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const firstNameError = validateText(firstName, 2, 80, "Ism");
  const lastNameError = validateText(lastName, 2, 80, "Familiya");
  if (firstNameError) errors.firstName = firstNameError;
  if (lastNameError) errors.lastName = lastNameError;

  const phone = normalizePhone(body.phone);
  if (!phone) errors.phone = "Telefon raqami noto'g'ri (998XXXXXXXXX).";

  const username = String(body.username ?? "").trim();
  if (!/^[A-Za-z0-9_]{3,32}$/.test(username)) errors.username = "Login 3-32 belgi, faqat harf, raqam va _.";

  const emailRaw = String(body.email ?? "").trim();
  let email = "";
  if (emailRaw) {
    const normalized = normalizeEmail(emailRaw);
    if (normalized === null) errors.email = "Email formati noto'g'ri.";
    else email = normalized;
  }
  if (role === "TEACHER" && !email) errors.email = "O'qituvchi uchun email majburiy.";

  const password = String(body.password ?? "");
  const passwordConfirmation = String(body.passwordConfirmation ?? body.confirmPassword ?? "");
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  if (password !== passwordConfirmation) errors.passwordConfirmation = "Parol va tasdiqlash bir xil bo'lishi kerak.";

  const consent = body.consent === true || body.acceptedTerms === true;
  if (!consent) errors.consent = "Shartlarga rozilik belgilashingiz kerak.";

  if (role === "TEACHER") {
    const specialty = String(body.specialty ?? "").trim();
    if (specialty.length < 2 || specialty.length > 120) errors.specialty = "Mutaxassislik 2-120 belgi bo'lishi kerak.";
  }
  if (role === "STUDENT") {
    const birthDate = String(body.birthDate ?? "").trim();
    if (!birthDate) errors.birthDate = "Tug'ilgan sana kiriting.";
    else {
      const date = new Date(`${birthDate}T00:00:00Z`);
      if (Number.isNaN(date.getTime())) errors.birthDate = "Tug'ilgan sana noto'g'ri.";
      else if (date > new Date()) errors.birthDate = "Tug'ilgan sana kelajakda bo'lishi mumkin emas.";
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    values: {
      role,
      firstName,
      lastName,
      phone,
      username,
      email: email || null,
      password,
      specialty: role === "TEACHER" ? String(body.specialty ?? "").trim() : null,
      birthDate: role === "STUDENT" ? String(body.birthDate ?? "").trim() : null,
    },
  };
}

function createUser(db, values, status) {
  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO users (firstName, lastName, username, phone, email, passwordHash, role, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      values.firstName,
      values.lastName,
      values.username,
      values.phone,
      values.email,
      hashPassword(values.password),
      values.role,
      status,
      now,
      now,
    );
  const userId = Number(info.lastInsertRowid);
  db.prepare("INSERT INTO user_profiles (user_id, specialty, birthDate) VALUES (?, ?, ?)").run(
    userId,
    values.specialty,
    values.birthDate,
  );
  return db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
}

function sessionCookie(req, token, maxAge) {
  const secure =
    process.env.COOKIE_SECURE === "1" ||
    process.env.NODE_ENV === "production" ||
    req.headers["x-forwarded-proto"] === "https";
  const attrs = `Path=/; HttpOnly; SameSite=Lax${maxAge ? `; Max-Age=${maxAge}` : ""}${secure ? "; Secure" : ""}`;
  return `${COOKIE_NAME}=${token}; ${attrs}`;
}

function clearCookie(req) {
  const secure =
    process.env.COOKIE_SECURE === "1" ||
    process.env.NODE_ENV === "production" ||
    req.headers["x-forwarded-proto"] === "https";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

function getSessionUser(req, deps) {
  const token = deps.parseCookies(req)[COOKIE_NAME];
  if (!token) return null;
  const data = deps.unsign(token);
  if (!data || !data.id) return null;
  return deps.db.prepare("SELECT * FROM users WHERE id = ?").get(data.id) || null;
}

async function handleAuth(req, res, url, parts, deps) {
  const { db, send, readBody, sign, unsign, parseCookies } = deps;
  const method = req.method;
  const route = parts.join("/");
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "unknown";
  const sessionUser = () => getSessionUser(req, deps);

  if (route === "auth/status" && method === "GET") {
    const ceo = db.prepare("SELECT id FROM users WHERE role = 'CEO' LIMIT 1").get();
    const user = sessionUser();
    return send(res, 200, {
      ok: true,
      hasCEO: !!ceo,
      bootstrapAvailable: !ceo && !!process.env.CEO_BOOTSTRAP_SECRET,
      authenticated: !!user && user.status === "ACTIVE",
      user: user && user.status === "ACTIVE" ? publicUser(user) : null,
    });
  }

  if (route === "auth/bootstrap" && method === "POST") {
    const body = await readBody(req);
    const expected = process.env.CEO_BOOTSTRAP_SECRET;
    if (!expected) return send(res, 503, { error: "CEO_BOOTSTRAP_SECRET sozlanmagan." });
    if (String(body.secret ?? "") !== expected) return send(res, 403, { error: "Sozlash kaliti noto'g'ri." });
    if (db.prepare("SELECT id FROM users WHERE role = 'CEO' LIMIT 1").get()) {
      return send(res, 409, { error: "CEO allaqachon mavjud." });
    }
    if (db.prepare("SELECT value FROM auth_meta WHERE key = 'bootstrap_used'").get()) {
      return send(res, 409, { error: "Bootstrap allaqachon ishlatilgan." });
    }
    const validation = validateCredentials(body);
    if (!validation.ok) return send(res, 400, { error: "Tekshiruv xatolari", errors: validation.errors });
    db.exec("BEGIN");
    try {
      const phone = uniquePlaceholderPhone(db);
      const row = createUser(
        db,
        {
          firstName: "O'quvchi",
          lastName: validation.values.username,
          phone,
          username: validation.values.username,
          email: null,
          password: validation.values.password,
          specialty: null,
          birthDate: null,
        },
        "ACTIVE",
      );
      db.prepare("INSERT INTO auth_meta (key, value) VALUES ('bootstrap_used', '1') ON CONFLICT(key) DO UPDATE SET value = excluded.value").run();
      db.exec("COMMIT");
      return send(res, 201, {
        ok: true,
        user: publicUser(row),
        status: "ACTIVE",
        message: "Birinchi administrator yaratildi. Endi tizimga kiring.",
      });
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  if (route === "auth/register" && method === "POST") {
    return send(res, 403, { error: "O'quvchilar o'zi ro'yxatdan o'tmaydi. Administrator o'quvchi yaratadi." });
  }

  if (route === "auth/login" && method === "POST") {
    const body = await readBody(req);
    const login = String(body.login ?? body.identifier ?? "").trim();
    const password = String(body.password ?? "");
    if (!login || !password) return send(res, 400, { error: "Login yoki telefon va parol kiriting." });
    const rl = rateLimit(`login:${ip}:${normalizePhone(login) || login.toLowerCase()}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return send(res, 429, { error: "Ko'p urinish. Kiritishni keyinroq sinab ko'ring.", retryAfter: rl.retryAfter });
    }
    const user = findUserByLogin(db, login);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return send(res, 401, { error: "Login yoki parol noto'g'ri." });
    }
    if (user.status !== "ACTIVE") {
      return send(res, 403, { code: user.status, error: statusMessage(user.status), user: publicUser(user) });
    }
    const token = sign({ id: user.id, role: user.role, status: user.status, iat: Date.now() });
    const maxAge = body.remember === true || body.remember === "true" ? 30 * 24 * 60 * 60 : 0;
    return send(res, 200, { ok: true, user: publicUser(user) }, { "Set-Cookie": sessionCookie(req, token, maxAge) });
  }

  if (route === "auth/me" && method === "GET") {
    const user = sessionUser();
    if (!user) return send(res, 401, { authenticated: false });
    if (user.status !== "ACTIVE") {
      return send(res, 403, { code: user.status, error: statusMessage(user.status), user: publicUser(user) });
    }
    return send(res, 200, { ok: true, user: publicUser(user), profile: getProfile(db, user.id) });
  }

  if (route === "auth/logout" && method === "POST") {
    return send(res, 200, { ok: true }, { "Set-Cookie": clearCookie(req) });
  }

  if (route === "auth/forgot-password" && method === "POST") {
    const body = await readBody(req);
    const identifier = String(body.identifier ?? "").trim();
    if (!identifier) return send(res, 400, { error: "Login yoki email kiriting." });
    const rl = rateLimit(`forgot:${ip}`, 3, 60 * 60 * 1000);
    if (!rl.allowed) {
      return send(res, 429, { error: "Ko'p so'rov. Keyinroq urinningsiz.", retryAfter: rl.retryAfter });
    }
    const user = findUserByLogin(db, identifier);
    if (user) {
      const token = crypto.randomBytes(32).toString("base64url");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const expiresAt = new Date(Date.now() + RESET_TTL_MS).toISOString();
      db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(user.id);
      db.prepare("INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)").run(user.id, tokenHash, expiresAt);
      if (process.env.NODE_ENV !== "production") {
        const base = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
        console.log(`[auth] Reset parol havolasi (${user.username}): ${base}/reset-password?token=${token}`);
        if (process.env.AUTH_DEV_RESET === "1") {
          return send(res, 200, { ok: true, devResetToken: token, message: "Parol tiklash havolasi yuborildi." });
        }
      }
    }
    return send(res, 200, { ok: true, message: "Agar bunday hisob bo'lsa, parol tiklash havolasi yuborildi." });
  }

  if (route === "auth/reset-password" && method === "POST") {
    const body = await readBody(req);
    const token = String(body.token ?? "");
    const password = String(body.password ?? "");
    const confirmation = String(body.passwordConfirmation ?? body.confirmPassword ?? "");
    if (!token) return send(res, 400, { error: "Tiklash havolasi topilmadi." });
    const passwordError = validatePassword(password);
    if (passwordError) return send(res, 400, { error: passwordError });
    if (password !== confirmation) return send(res, 400, { error: "Parol va tasdiqlash bir xil bo'lishi kerak." });
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const reset = db.prepare("SELECT * FROM password_resets WHERE token_hash = ?").get(tokenHash);
    if (!reset || new Date(reset.expires_at) < new Date()) {
      return send(res, 400, { error: "Havola yaroqsiz yoki muddati o'tgan." });
    }
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(reset.user_id);
    if (!user) return send(res, 400, { error: "Foydalanuvchi topilmadi." });
    const now = new Date().toISOString();
    db.prepare("UPDATE users SET passwordHash = ?, updatedAt = ? WHERE id = ?").run(hashPassword(password), now, user.id);
    db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(user.id);
    return send(res, 200, { ok: true, message: "Parol yangilangan. Endi tizimga kiring." });
  }

  const adminMatch = route.match(/^admin\/users\/(\d+)\/(approve|reject|block|unblock)$/);
  if (route === "admin/users" && method === "GET") {
    const actor = sessionUser();
    if (!actor) return send(res, 401, { error: "Kirish talab qilinadi" });
    if (actor.role !== "CEO" || actor.status !== "ACTIVE") return send(res, 403, { error: "Ruxsat yo'q" });
    const status = url.searchParams.get("status");
    const rows = status
      ? db.prepare("SELECT * FROM users WHERE status = ? ORDER BY createdAt DESC").all(status)
      : db.prepare("SELECT * FROM users ORDER BY createdAt DESC").all();
    return send(res, 200, {
      ok: true,
      users: rows.map((row) => ({ ...publicUser(row), profile: getProfile(db, row.id) })),
    });
  }

  if (route === "admin/users" && method === "POST") {
    const actor = sessionUser();
    if (!actor) return send(res, 401, { error: "Kirish talab qilinadi" });
    if (actor.role !== "CEO" || actor.status !== "ACTIVE") return send(res, 403, { error: "Ruxsat yo'q" });
    const body = await readBody(req);
    const validation = validateCredentials(body);
    if (!validation.ok) return send(res, 400, { error: "Tekshiruv xatolari", errors: validation.errors });
    const duplicate = db
      .prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
      .get(validation.values.username);
    if (duplicate) return send(res, 409, { error: "Bu login band bo'lib qolgan." });
    const phone = uniquePlaceholderPhone(db);
    const role = ROLES.has(String(body.role || "").toUpperCase()) ? String(body.role).toUpperCase() : "STUDENT";
    const row = createUser(
      db,
      {
        firstName: "O'quvchi",
        lastName: validation.values.username,
        phone,
        username: validation.values.username,
        email: null,
        password: validation.values.password,
        specialty: null,
        birthDate: null,
        role,
      },
      "ACTIVE",
    );
    return send(res, 201, {
      ok: true,
      user: publicUser(row),
      message: "O'quvchi yaratildi. U berilgan login va parol bilan kira oladi.",
    });
  }

  if (adminMatch && method === "POST") {
    const actor = sessionUser();
    if (!actor) return send(res, 401, { error: "Kirish talab qilinadi" });
    if (actor.role !== "CEO" || actor.status !== "ACTIVE") return send(res, 403, { error: "Ruxsat yo'q" });
    const id = Number(adminMatch[1]);
    const action = adminMatch[2];
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    if (!row) return send(res, 404, { error: "Foydalanuvchi topilmadi" });
    if (action === "approve") {
      if (row.status !== "PENDING") return send(res, 400, { error: "Faqat pending foydalanuvchilar tasdiqlanadi" });
      db.prepare("UPDATE users SET status = 'ACTIVE', updatedAt = ? WHERE id = ?").run(new Date().toISOString(), id);
      return send(res, 200, { ok: true, user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
    }
    if (action === "reject") {
      if (row.status !== "PENDING") return send(res, 400, { error: "Faqat pending foydalanuvchilar rad etiladi" });
      db.prepare("UPDATE users SET status = 'REJECTED', updatedAt = ? WHERE id = ?").run(new Date().toISOString(), id);
      return send(res, 200, { ok: true, user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
    }
    if (action === "block") {
      db.prepare("UPDATE users SET status = 'BLOCKED', updatedAt = ? WHERE id = ?").run(new Date().toISOString(), id);
      return send(res, 200, { ok: true, user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
    }
    if (action === "unblock") {
      if (row.status !== "BLOCKED") return send(res, 400, { error: "Faqat bloklangan foydalanuvchilar ochiladi" });
      db.prepare("UPDATE users SET status = 'ACTIVE', updatedAt = ? WHERE id = ?").run(new Date().toISOString(), id);
      return send(res, 200, { ok: true, user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
    }
  }

  send(res, 404, { error: "Endpoint topilmadi" });
  return true;
}

module.exports = { ensureAuthSchema, handleAuth, migrateLegacyUsers, publicUser };