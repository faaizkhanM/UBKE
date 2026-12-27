// Needs a MongoDB server for testing:
//   TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test
// It never reads MONGO_URI, and uses its own database which it drops afterwards.
const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = "test-secret";

const mails = [];
require.cache[require.resolve("../utils/sendEmail")] = {
  exports: async (to, subject, html) => {
    mails.push({ to, code: html.match(/\d{6}(?=\s*<\/h1>)/)[0] });
  },
};

const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const PasswordReset = require("../models/PasswordReset");
const User = require("../models/User");

const EMAIL = "admin@example.com";
const OLD = "old-password";
const NEW = "new-password";

let server;
let base;
let nextIp = 1;

const post = async (path, body, { ip = `10.0.0.${nextIp++}`, token } = {}) => {
  const res = await fetch(`${base}/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Forwarded-For": ip,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });

  return { status: res.status, body: await res.json() };
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const requestCode = async () => {
  const count = mails.length;
  assert.equal((await post("forgot-password", { email: EMAIL })).status, 200);
  for (let i = 0; i < 100 && mails.length === count; i++) await wait(20);
  assert.equal(mails.length, count + 1, "an email should be sent");
  return mails.at(-1).code;
};

const wrongCode = (code) => (code === "111111" ? "222222" : "111111");
const reset = (otp, newPassword = NEW) =>
  post("reset-password", { email: EMAIL, otp, newPassword });
const canLogin = async (password) =>
  (await post("login", { email: EMAIL, password })).status === 200;

before(async () => {
  assert.ok(process.env.TEST_MONGO_URI, "Set TEST_MONGO_URI to run these tests");
  await mongoose.connect(process.env.TEST_MONGO_URI, {
    dbName: `ubke_test_${process.pid}_${Date.now()}`,
  });
  await Promise.all([User.init(), PasswordReset.init()]);

  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.use("/", require("../routes/authRoutes"));
  await new Promise((resolve) => (server = app.listen(0, resolve)));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Promise.all([User.deleteMany(), PasswordReset.deleteMany()]);
  mails.length = 0;
  await User.create({
    fullName: "Admin",
    email: EMAIL,
    password: OLD,
    role: "Super Admin",
  });
});

test("a valid code resets the password exactly once", async () => {
  const code = await requestCode();

  assert.equal((await post("verify-otp", { email: EMAIL, otp: code })).status, 200);
  assert.equal((await reset(code)).status, 200);
  assert.ok(await canLogin(NEW));
  assert.ok(!(await canLogin(OLD)));

  assert.equal((await reset(code, "third-password")).status, 400);
  assert.equal((await post("verify-otp", { email: EMAIL, otp: code })).status, 400);
});

test("parallel resets with one code succeed only once", async () => {
  const code = await requestCode();
  const results = await Promise.all(
    [1, 2, 3, 4].map((n) => reset(code, `parallel-${n}`))
  );
  assert.equal(results.filter((r) => r.status === 200).length, 1);
});

test("query operators and malformed input are rejected", async () => {
  await requestCode();

  for (const bad of [{ $ne: "x" }, { $gt: "" }, { $regex: "." }, ["1"], null, 123456, ""]) {
    assert.equal((await reset(bad)).status, 400);
    assert.equal((await post("verify-otp", { email: EMAIL, otp: bad })).status, 400);
    assert.equal(
      (await post("reset-password", { email: bad, otp: "123456", newPassword: NEW })).status,
      400
    );
  }

  assert.equal((await post("forgot-password", { email: { $ne: "" } })).status, 400);
  assert.ok(await canLogin(OLD));
});

test("expired codes are rejected", async () => {
  const code = await requestCode();
  await PasswordReset.updateOne({ email: EMAIL }, { expiresAt: new Date(Date.now() - 1) });
  assert.equal((await reset(code)).status, 400);
  assert.ok(await canLogin(OLD));
});

test("a code stops working after 5 attempts, even in parallel", async () => {
  const code = await requestCode();
  await Promise.all(Array.from({ length: 12 }, () => reset(wrongCode(code))));
  assert.equal((await PasswordReset.findOne({ email: EMAIL })).attempts, 5);
  assert.equal((await reset(code)).status, 400);
});

test("a short password does not use up the code", async () => {
  const code = await requestCode();
  assert.equal((await reset(code, "abc")).status, 400);
  assert.equal((await reset(code)).status, 200);
});

test("codes per account are limited by cooldown and hourly cap", async () => {
  await Promise.all([1, 2, 3].map(() => post("forgot-password", { email: EMAIL })));
  await wait(300);
  assert.equal(mails.length, 1);

  const skipCooldown = () =>
    PasswordReset.updateOne({ email: EMAIL }, { lastSentAt: new Date(Date.now() - 61000) });

  for (let i = 0; i < 6; i++) {
    await skipCooldown();
    await post("forgot-password", { email: EMAIL });
    await wait(80);
  }
  assert.equal(mails.length, 5);

  await skipCooldown();
  await PasswordReset.updateOne(
    { email: EMAIL },
    { windowStart: new Date(Date.now() - 61 * 60 * 1000) }
  );
  await requestCode();
});

test("responses do not reveal whether an account exists", async () => {
  await User.create({
    fullName: "Off",
    email: "off@example.com",
    password: OLD,
    isActive: false,
  });

  const [known, unknown, disabled] = await Promise.all(
    [EMAIL, "nobody@example.com", "off@example.com"].map((email) =>
      post("forgot-password", { email })
    )
  );
  assert.deepEqual(known, unknown);
  assert.deepEqual(known, disabled);

  await wait(300);
  assert.deepEqual(mails.map((m) => m.to), [EMAIL]);

  const otp = wrongCode(mails[0].code);
  assert.deepEqual(
    await post("reset-password", { email: EMAIL, otp, newPassword: NEW }),
    await post("reset-password", { email: "nobody@example.com", otp, newPassword: NEW })
  );
});

test("the code is not stored in plain text", async () => {
  const code = await requestCode();
  const record = await PasswordReset.findOne({ email: EMAIL }).lean();
  assert.ok(!JSON.stringify(record).includes(code));
});

test("reset requests are limited per IP", async () => {
  const ip = "10.9.9.9";
  const statuses = [];
  for (let i = 0; i < 31; i++) {
    statuses.push(
      (await post("verify-otp", { email: "x@example.com", otp: "123456" }, { ip })).status
    );
  }
  assert.deepEqual([...new Set(statuses.slice(0, 30))], [400]);
  assert.equal(statuses[30], 429);
});

test("only a Super Admin can register accounts", async () => {
  const account = {
    fullName: "New",
    email: "new@example.com",
    password: OLD,
    role: "Super Admin",
  };
  const manager = await User.create({ ...account, email: "cm@example.com", role: "Content Manager" });
  const admin = await User.findOne({ email: EMAIL });
  const sign = (user, secret = process.env.JWT_SECRET) =>
    jwt.sign({ id: user._id, role: "Super Admin" }, secret);

  assert.equal((await post("register", account)).status, 401);
  assert.equal((await post("register", account, { token: sign(admin, "wrong") })).status, 401);
  assert.equal((await post("register", account, { token: sign(manager) })).status, 403);
  assert.equal(await User.countDocuments(), 2);
  assert.equal((await post("register", account, { token: sign(admin) })).status, 201);
});
