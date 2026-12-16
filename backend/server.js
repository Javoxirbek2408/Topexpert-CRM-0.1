// Topex School CRM — nol bog'liqlikdagi server (Node 22+, node:sqlite)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { ensureAuthSchema, handleAuth, migrateLegacyUsers } = require('./auth');

const PORT = process.env.PORT || 3000;
const ON_VERCEL = !!process.env.VERCEL;
// Vercel'da faqat /tmp ga yozish mumkin (vaqtinchalik: instansiya qayta ishga tushsa demo qayta yaratiladi)
const DATA_DIR = process.env.DATA_DIR || (ON_VERCEL ? '/tmp/topex-data' : path.join(__dirname, 'data'));
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'app.db'));
db.exec(`
CREATE TABLE IF NOT EXISTS records(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  col TEXT NOT NULL,
  data TEXT NOT NULL,
  archived INTEGER DEFAULT 0,
  archived_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_col ON records(col, archived);
`);
ensureAuthSchema(db);
migrateLegacyUsers(db);

const hash = (pw, salt = crypto.randomBytes(8).toString('hex')) =>
  salt + ':' + crypto.scryptSync(String(pw), salt, 32).toString('hex');
const verify = (pw, h) => { const [s] = String(h).split(':'); return hash(pw, s) === h; };

const q = {
  list: db.prepare('SELECT id,data,archived,archived_at,created_at FROM records WHERE col=? AND archived=? ORDER BY id'),
  get: db.prepare('SELECT id,data,archived,archived_at,created_at FROM records WHERE col=? AND id=?'),
  ins: db.prepare('INSERT INTO records(col,data) VALUES(?,?)'),
  upd: db.prepare('UPDATE records SET data=? WHERE col=? AND id=?'),
  arch: db.prepare("UPDATE records SET archived=1, archived_at=datetime('now') WHERE col=? AND id=?"),
  rest: db.prepare('UPDATE records SET archived=0, archived_at=NULL WHERE col=? AND id=?'),
  del: db.prepare('DELETE FROM records WHERE col=? AND id=?'),
  count: db.prepare('SELECT COUNT(*) c FROM records'),
  all: db.prepare('SELECT col,id,data,archived,archived_at,created_at FROM records ORDER BY id'),
};
const row = r => ({ ...JSON.parse(r.data), id: r.id, _archived: !!r.archived, _archivedAt: r.archived_at, _createdAt: r.created_at });
const COLS = new Set(['courses','rooms','teachers','workers','roles','groups','students','enrollments','attendance','payments','paymentTypes','expenses','expenseCategories','incomes','products','salaries','bonuses','bonusTypes','transfers','lids','stages','holidays','tags','discountCategories','discounts','reasons','coinReasons','coinLogs','examTemplates','modules','vocab','books','smsTemplates','autoSms','smsLog','forms','referrals','news','events','tasks','notifications','workerAttendance','feedback','calls','settings','levelTests','kpi','grades','exams','removals','charges','contracts','timetable','directions','classSubjects','vocabCats','studentNotes','smsLog']);

function create(col, obj) {
  const r = q.ins.run(col, JSON.stringify(obj));
  return Number(r.lastInsertRowid);
}
function seedIfEmpty() {
  if (q.count.get().c > 0) return;
  const r = require('./seed')(create, hash);
  for (const sid of r.studentIds) {
    const rec = q.get.get('students', sid); const d = JSON.parse(rec.data);
    d.balance = r.balances[sid] || 0; q.upd.run(JSON.stringify(d), 'students', sid);
  }
  console.log('Demo ma\'lumotlar yaratildi. Kirish: 998901234567 / admin123');
}
seedIfEmpty();

// ---- sessions
// Sessiya imzolangan cookie'da (serverless'da ham saqlanadi)
const SECRET = process.env.SESSION_SECRET || 'topex-local-secret';
const sign = obj => { const b = Buffer.from(JSON.stringify(obj)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); };
const unsign = t => { const [b, m] = String(t || '').split('.'); if (!b || !m) return null; const ok = crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); if (ok.length !== m.length || !crypto.timingSafeEqual(Buffer.from(ok), Buffer.from(m))) return null; try { return JSON.parse(Buffer.from(b, 'base64url').toString()); } catch { return null; } };
const parseCookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(a => a[0]));
const userOf = req => unsign(parseCookies(req).sid || parseCookies(req).tt_session);

const send = (res, code, body, headers = {}) => {
  const isStr = typeof body === 'string' || Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isStr ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', ...headers });
  res.end(isStr ? body : JSON.stringify(body));
};
const readBody = req => new Promise(r => {
  let b = ''; req.on('data', c => { b += c; if (b.length > 25e6) req.destroy(); });
  req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch { r({}); } });
});
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };

async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p.startsWith('/api/')) {
      const parts = p.slice(5).split('/').filter(Boolean);
            if (parts[0] === 'auth' || parts[0] === 'admin') {
                    await handleAuth(req, res, url, parts, { db, send, readBody, sign, unsign, parseCookies });
                    return;
                  }
            if (parts[0] === 'login' && req.method === 'POST') {
        const { phone, password } = await readBody(req);
        const norm = String(phone || '').replace(/\D/g, '');
        const all = [...q.list.all('workers', 0).map(r => ({ ...row(r), _t: 0 })), ...q.list.all('teachers', 0).map(r => ({ ...row(r), _t: 1 }))];
        const OPEN = ON_VERCEL ? process.env.REQUIRE_PASSWORD === '0' : process.env.REQUIRE_PASSWORD !== '1'; // Vercel'da (ochiq havola) parol majburiy // parolsiz kirish (mahalliy ishlatish uchun); parol yoqish: REQUIRE_PASSWORD=1
        let u = all.find(w => String(w.phone || '').replace(/\D/g, '') === norm && w.password && (OPEN || verify(password, w.password)));
        if (!u && OPEN && !password) u = all.find(w => w._t === 0 && w.roleId) || all[0];
        if (!u) return send(res, 401, { error: "Telefon raqam yoki parol noto'g'ri" });
        const user = { id: u.id, fullname: u.fullname, phone: u.phone, roleId: u.roleId || null, isTeacher: !!u._t };
        const sid = sign(user);
        return send(res, 200, user, { 'Set-Cookie': `sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${ON_VERCEL ? '; Secure' : ''}` });
      }
      if (parts[0] === 'logout') {
        return send(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; Path=/; Max-Age=0' });
      }
      const user = userOf(req);
      if (!user) return send(res, 401, { error: 'Kirish talab qilinadi' });
      if (parts[0] === 'me') return send(res, 200, user);
      if (parts[0] === 'all') {
        const out = {}; const arch = url.searchParams.get('archived') === '1';
        for (const r of q.all.all()) {
          if (!!r.archived !== arch) continue;
          (out[r.col] = out[r.col] || []).push(row(r));
        }
        for (const c of COLS) out[c] = out[c] || [];
        // parollarni jo'natmaymiz
        for (const c of ['workers', 'teachers']) out[c] = out[c].map(({ password, ...x }) => ({ ...x, hasPassword: !!password }));
        return send(res, 200, out);
      }
      if (parts[0] === 'password' && req.method === 'POST') {
        const { col, id, password } = await readBody(req);
        const r = q.get.get(col, id); if (!r) return send(res, 404, { error: 'Topilmadi' });
        const d = JSON.parse(r.data); d.password = hash(password); q.upd.run(JSON.stringify(d), col, id);
        return send(res, 200, { ok: true });
      }
      if (parts[0] === 'export') {
        const out = {}; for (const r of q.all.all()) (out[r.col] = out[r.col] || []).push({ ...row(r) });
        return send(res, 200, out, { 'Content-Disposition': 'attachment; filename="topex-backup.json"' });
      }
      const col = parts[0];
      if (!COLS.has(col)) return send(res, 404, { error: "Noma'lum bo'lim" });
      const id = parts[1] ? Number(parts[1]) : null;
      if (req.method === 'GET') {
        if (id) { const r = q.get.get(col, id); return r ? send(res, 200, row(r)) : send(res, 404, { error: 'Topilmadi' }); }
        return send(res, 200, q.list.all(col, url.searchParams.get('archived') === '1' ? 1 : 0).map(row));
      }
      if (req.method === 'POST' && !id) {
        const body = await readBody(req);
        delete body.id; for (const k of Object.keys(body)) if (k.startsWith('_')) delete body[k];
        if (body.password) body.password = hash(body.password);
        body.createdAt = body.createdAt || new Date().toISOString();
        const nid = create(col, body); const r = q.get.get(col, nid);
        return send(res, 201, row(r));
      }
      if (req.method === 'POST' && id && parts[2] === 'restore') { q.rest.run(col, id); return send(res, 200, { ok: true }); }
      if (req.method === 'PUT' && id) {
        const r = q.get.get(col, id); if (!r) return send(res, 404, { error: 'Topilmadi' });
        const body = await readBody(req); const cur = JSON.parse(r.data);
        delete body.id; for (const k of Object.keys(body)) if (k.startsWith('_')) delete body[k];
        if ('password' in body) { if (body.password) body.password = hash(body.password); else delete body.password; }
        delete body.hasPassword;
        const next = { ...cur, ...body }; q.upd.run(JSON.stringify(next), col, id);
        return send(res, 200, row(q.get.get(col, id)));
      }
      if (req.method === 'DELETE' && id) {
        if (url.searchParams.get('hard') === '1') q.del.run(col, id); else q.arch.run(col, id);
        return send(res, 200, { ok: true });
      }
      return send(res, 405, { error: 'Metod qo\'llanmaydi' });
    }
    // statik fayllar
    let f = p === '/' ? '/index.html' : p;
    const full = path.normalize(path.join(__dirname, 'public', f));
    if (!full.startsWith(path.join(__dirname, 'public'))) return send(res, 403, 'Forbidden');
    fs.readFile(full, (err, buf) => {
      if (err) {
        return fs.readFile(path.join(__dirname, 'public', 'index.html'), (e2, b2) => e2 ? send(res, 404, 'Not found') : (res.writeHead(200, { 'Content-Type': MIME['.html'] }), res.end(b2)));
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(buf);
    });
  } catch (e) {
    console.error(e); send(res, 500, { error: String(e.message || e) });
  }
}
module.exports = handler;
if (require.main === module) http.createServer(handler).listen(PORT, () => console.log('Topex CRM: http://localhost:' + PORT));
