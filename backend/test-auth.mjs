const base = "http://localhost:3103";
let cookie = "";

async function req(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + path, { ...options, headers });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const data = await res.json().catch(() => null);
  return { status: res.status, data, setCookie };
}

function check(name, condition, extra) {
  console.log(`${condition ? "PASS" : "FAIL"} - ${name}${extra ? " :: " + JSON.stringify(extra) : ""}`);
  if (!condition) process.exitCode = 1;
}

const j = (obj) => ({ method: "POST", body: JSON.stringify(obj) });

(async () => {
  let r = await req("/api/auth/status");
  check("status no CEO / bootstrap available", r.status === 200 && r.data.hasCEO === false && r.data.bootstrapAvailable === true, r.data);

  r = await req("/api/auth/bootstrap", j({ secret: "wrong", firstName: "Test", lastName: "CEO", phone: "+998901000001", username: "ceo", email: "ceo@test.uz", password: "StrongPass123", passwordConfirmation: "StrongPass123", role: "CEO", consent: true }));
  check("bootstrap wrong secret rejected", r.status === 403, r.data);

  r = await req("/api/auth/bootstrap", j({
    secret: "test-bootstrap-secret",
    firstName: "Ablahod",
    lastName: "Topolov",
    phone: "+998901000001",
    username: "ceo",
    email: "ceo@test.uz",
    password: "StrongPass123",
    passwordConfirmation: "StrongPass123",
    role: "CEO",
    consent: true,
  }));
  check("bootstrap creates ACTIVE CEO", r.status === 201 && r.data.user?.status === "ACTIVE" && r.data.user?.role === "CEO", r.data);

  r = await req("/api/auth/bootstrap", j({
    secret: "test-bootstrap-secret",
    firstName: "Another",
    lastName: "CEO",
    phone: "+998901000002",
    username: "ceo2",
    password: "StrongPass123",
    passwordConfirmation: "StrongPass123",
    role: "CEO",
    consent: true,
  }));
  check("bootstrap one-time blocked after CEO", r.status === 409, r.data);

  r = await req("/api/auth/login", j({ login: "ceo", password: "StrongPass123", remember: true }));
  check("CEO login", r.status === 200 && r.data.user?.status === "ACTIVE" && r.data.user?.role === "CEO", r.data);
  check("CEO cookie HttpOnly/SameSite", /HttpOnly/i.test(r.setCookie || "") && /SameSite=Lax/i.test(r.setCookie || ""), r.setCookie);

  r = await req("/api/auth/me");
  check("CEO /me active", r.status === 200 && r.data.user?.username === "ceo", r.data);

  r = await req("/api/admin/users?status=PENDING");
  check("CEO admin list pending", r.status === 200 && Array.isArray(r.data.users), r.data);

  const teacher = {
    firstName: "Dilnoza",
    lastName: "Karimova",
    phone: "+998901000011",
    username: "dilnoza_teacher",
    email: "dilnoza@test.uz",
    specialty: "Ingliz tili",
    password: "TeacherPass123",
    passwordConfirmation: "TeacherPass123",
    role: "TEACHER",
    consent: true,
  };
  r = await req("/api/auth/register", j(teacher));
  check("teacher register pending", r.status === 201 && r.data.status === "PENDING" && r.data.user?.role === "TEACHER", r.data);

  r = await req("/api/auth/login", j({ login: "dilnoza_teacher", password: "WrongPass123" }));
  check("teacher wrong password rejected", r.status === 401, r.data);

  r = await req("/api/auth/login", j({ login: "+998901000011", password: "TeacherPass123" }));
  check("pending teacher cannot login", r.status === 403 && r.data.code === "PENDING", r.data);

  r = await req("/api/admin/users/2/approve", { method: "POST" });
  check("CEO approves teacher", r.status === 200 && r.data.user?.status === "ACTIVE", r.data);

  r = await req("/api/auth/login", j({ login: "dilnoza_teacher", password: "TeacherPass123", remember: false }));
  check("approved teacher login", r.status === 200 && r.data.user?.status === "ACTIVE", r.data);

  r = await req("/api/auth/me");
  check("teacher /me active", r.status === 200 && r.data.user?.role === "TEACHER", r.data);

  r = await req("/api/admin/users", { headers: { "X-Forwarded-For": "10.9.9.9" } });
  check("non-CEO blocked from admin users", r.status === 403, r.data);

  r = await req("/api/auth/register", j({ ...teacher, username: "dilnoza_teacher", phone: "+998901000099" }));
  check("duplicate username rejected", r.status === 409 && r.data.errors?.username, r.data);

  r = await req("/api/auth/register", j({ ...teacher, username: "another_teacher", phone: "+998901000011" }));
  check("duplicate phone rejected", r.status === 409 && r.data.errors?.phone, r.data);

  const student = {
    firstName: "Javohir",
    lastName: "Rahimov",
    phone: "+998901000021",
    username: "javohir_student",
    email: "",
    birthDate: "2010-05-12",
    password: "StudentPass123",
    passwordConfirmation: "StudentPass123",
    role: "STUDENT",
    consent: true,
  };
  r = await req("/api/auth/register", j(student));
  check("student register pending", r.status === 201 && r.data.status === "PENDING", r.data);

  r = await req("/api/auth/login", j({ login: "javohir_student", password: "StudentPass123" }));
  check("pending student cannot login", r.status === 403 && r.data.code === "PENDING", r.data);

  r = await req("/api/auth/logout", { method: "POST" });
  cookie = "";
  r = await req("/api/auth/login", j({ login: "ceo", password: "StrongPass123" }));
  check("CEO login for approvals", r.status === 200, r.data);

  const secondCeo = {
    firstName: "Saodatt",
    lastName: "Yusupov",
    phone: "+998901000031",
    username: "saodatt_ceo",
    email: "saodatt@test.uz",
    password: "CeoPass12345",
    passwordConfirmation: "CeoPass12345",
    role: "CEO",
    consent: true,
  };
  r = await req("/api/auth/register", j(secondCeo));
  check("second CEO registers pending", r.status === 201 && r.data.status === "PENDING" && r.data.user?.role === "CEO", r.data);
  r = await req("/api/admin/users/4/approve", { method: "POST" });
  check("CEO approves second CEO", r.status === 200 && r.data.user?.status === "ACTIVE", r.data);
  r = await req("/api/auth/login", j({ login: "saodatt_ceo", password: "CeoPass12345" }));
  check("second CEO active login", r.status === 200 && r.data.user?.role === "CEO", r.data);

  const secondStudent = {
    firstName: "Madina",
    lastName: "Saidova",
    phone: "+998901000041",
    username: "madina_student",
    birthDate: "2012-09-03",
    password: "Student2Pass123",
    passwordConfirmation: "Student2Pass123",
    role: "STUDENT",
    consent: true,
  };
  r = await req("/api/auth/register", j(secondStudent));
  check("second student registers pending", r.status === 201 && r.data.status === "PENDING", r.data);
  r = await req("/api/admin/users/5/approve", { method: "POST" });
  check("CEO approves second student", r.status === 200 && r.data.user?.status === "ACTIVE", r.data);
  r = await req("/api/auth/login", j({ login: "madina_student", password: "Student2Pass123" }));
  check("approved student login", r.status === 200 && r.data.user?.role === "STUDENT", r.data);

  r = await req("/api/auth/forgot-password", j({ identifier: "dilnoza_teacher" }));
  check("forgot password returns dev token", r.status === 200 && !!r.data.devResetToken, r.data);

  const resetToken = r.data.devResetToken;
  r = await req("/api/auth/reset-password", j({ token: resetToken, password: "NewTeacherPass123", passwordConfirmation: "NewTeacherPass123" }));
  check("reset password works", r.status === 200, r.data);

  r = await req("/api/auth/login", j({ login: "dilnoza_teacher", password: "TeacherPass123" }));
  check("old password rejected after reset", r.status === 401, r.data);

  r = await req("/api/auth/login", j({ login: "dilnoza_teacher", password: "NewTeacherPass123" }));
  check("new password login works", r.status === 200 && r.data.user?.status === "ACTIVE", r.data);

  r = await req("/api/auth/logout", { method: "POST" });
  cookie = "";
  r = await req("/api/auth/me");
  check("logout clears session", r.status === 401, r.data);

  r = await req("/api/auth/login", j({ login: "ceo", password: "StrongPass123" }));
  check("CEO re-login", r.status === 200, r.data);
  r = await req("/api/auth/logout", { method: "POST" });
  cookie = "";

  console.log("\nDone.");
})();