/* Hanzi Bridge accounts: opening page with "Log in" / "Create new account" (same layout as the stats app).
   HB_API empty  -> test mode: accounts live in this browser only (passwords stored as salted SHA-256).
   HB_API set    -> the Google Apps Script web app (Sheet-backed accounts + progress sync).
   Every account keeps its own progress: app data keys are stored as "hb:<uid>:<key>". */
"use strict";
// online accounts (Google Sheet) on the public site; the claude.ai test page can't reach Google, so it keeps browser-only test accounts
const HB_API_URL = "https://script.google.com/macros/s/AKfycbwtZxJJpB9IRxZzwhrNO0TuwHDdw61XjzlBwWuoTTWnBvgYZQWFZrbCa9HOw5MWKpAB/exec";
const HB_API = /(^|\.)github\.io$/.test(location.hostname) || /[?&]online=1/.test(location.search) ? HB_API_URL : "";
const HBAuth = (() => {
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const SESS = "hb-session", EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const user = ls.get(SESS, null);
  const prefix = user ? `hb:${user.uid}:` : "";
  const L = {
    en: { intro: "Learn Chinese characters with stories from Chinese communities around the world. Your progress is saved to your account.",
      tabIn: "Log in", tabNew: "Create new account", email: "Email", email2: "Email (children: use a parent's email)", pw: "Password", pw6: "Password (at least 6 characters)",
      pw2: "Confirm password", name: "Your name", who: "Who is learning?", kids: "A child", kidsS: "pet, knight map", adult: "An adult", adultS: "simple lesson list",
      login: "Log in", create: "Create account", creator: "Creator info", wait: "Please wait…", out: "Log out",
      test: "Test version: accounts are saved in this browser only. Online accounts will come with the public website.",
      eFill: "Please enter your email and password.", eName: "Please enter your name.", eEmail: "Please enter a valid email address.",
      ePw6: "Password must be at least 6 characters.", ePw2: "The two passwords do not match. Please type them again.",
      eNo: "Email or password is not right. Please try again.", eTaken: "An account with this email already exists. Please log in.", eNet: "Could not reach the server. Please try again." },
    zh: { intro: "跟着世界各地华人社区的故事学汉字。学习进度会保存在你的账号里。",
      tabIn: "登录", tabNew: "创建新账号", email: "电子邮箱", email2: "电子邮箱（孩子请用家长的邮箱）", pw: "密码", pw6: "密码（至少 6 个字符）",
      pw2: "再输入一次密码", name: "你的名字", who: "谁来学习？", kids: "孩子", kidsS: "宠物、骑士地图", adult: "成人", adultS: "简洁的课程列表",
      login: "登录", create: "创建账号", creator: "作者信息", wait: "请稍候……", out: "退出登录",
      test: "测试版：账号只保存在这个浏览器里。正式网站上线后会改成网上账号。",
      eFill: "请输入电子邮箱和密码。", eName: "请输入你的名字。", eEmail: "请输入正确的电子邮箱。",
      ePw6: "密码至少要 6 个字符。", ePw2: "两次输入的密码不一样，请再输入一次。",
      eNo: "电子邮箱或密码不对，请再试一次。", eTaken: "这个电子邮箱已经有账号了，请直接登录。", eNet: "连不上服务器，请再试一次。" } };
  let ui = ls.get("hb-ui", "en") === "zh" ? "zh" : "en", mode = "kids", pane = "in";
  const $ = id => document.getElementById(id), t = k => L[ui][k];

  async function hash(salt, pw) {
    const b = new TextEncoder().encode(salt + "|" + pw);
    const d = await crypto.subtle.digest("SHA-256", b);
    return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  const rnd = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, "0")).join("");
  async function api(fn, args) {
    const r = await fetch(HB_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ fn }, args)) });
    const j = await r.json(); if (j.error) throw new Error(j.error); return j;
  }
  // local (test) accounts
  async function localLogin(email, pw) {
    const acc = ls.get("hb-accounts", {})[email.toLowerCase()];
    if (!acc || acc.hash !== await hash(acc.salt, pw)) throw new Error(t("eNo"));
    return { uid: acc.uid, name: acc.name, mode: acc.mode, email: acc.email };
  }
  async function localCreate(name, email, pw, m) {
    const all = ls.get("hb-accounts", {}), key = email.toLowerCase();
    if (all[key]) throw new Error(t("eTaken"));
    const salt = rnd(), uid = "u" + Date.now().toString(36) + rnd().slice(0, 4);
    all[key] = { uid, name, email, mode: m, salt, hash: await hash(salt, pw), created: new Date().toISOString() };
    ls.set("hb-accounts", all); return { uid, name, mode: m, email, fresh: true };
  }
  function enter(u) {
    // first visit of this account on this device: start its preferences from the opening-page choices
    const pk = `hb:${u.uid}:hb-pref`;
    if (u.fresh || !ls.get(pk, null)) ls.set(pk, Object.assign(ls.get(pk, {}), { ui, mode: u.mode || "kids" }));
    if (u.state) Object.entries(u.state).forEach(([k, v]) => { try { localStorage.setItem(`hb:${u.uid}:${k}`, v); } catch (e) { } });
    if (u.savedAt) ls.set(`hb:${u.uid}:_savedAt`, u.savedAt);
    ls.set(SESS, { uid: u.uid, name: u.name, email: u.email, tok: u.tok || null });
    location.hash = "#course"; location.reload();
  }
  function texts() {
    document.documentElement.lang = ui === "en" ? "en" : "zh-CN";
    $("lUi").textContent = ui === "en" ? "EN · 中" : "中 · EN"; $("lIntro").textContent = t("intro");
    $("tabIn").textContent = t("tabIn"); $("tabNew").textContent = t("tabNew");
    document.querySelectorAll("#login [data-l]").forEach(e => e.textContent = t(e.dataset.l));
    document.querySelectorAll("#nMode button").forEach(b => { b.innerHTML = `${t(b.dataset.m)}<small>${t(b.dataset.m + "S")}</small>`; b.setAttribute("aria-pressed", b.dataset.m === mode); });
    $("lTest").hidden = !!HB_API; $("lTest").textContent = t("test");
  }
  function show(which, msg) {
    pane = which || pane; $("login").hidden = false; texts();
    $("fIn").hidden = pane !== "in"; $("fNew").hidden = pane !== "new";
    $("tabIn").setAttribute("aria-selected", pane === "in"); $("tabNew").setAttribute("aria-selected", pane === "new");
    $("inErr").textContent = pane === "in" ? (msg || "") : ""; $("nErr").textContent = pane === "new" ? (msg || "") : "";
    setTimeout(() => { const f = $(pane === "in" ? "inEmail" : "nName"); if (f && !msg) f.focus(); }, 0);
  }
  async function ask(which, btn, job) {
    $(btn).disabled = true; $(which === "in" ? "inErr" : "nErr").textContent = t("wait");
    try { enter(await job()); }
    catch (e) { show(which, e instanceof TypeError ? t("eNet") : String(e.message || e)); }
    finally { $(btn).disabled = false; }
  }
  function wire() {
    $("lUi").onclick = () => { ui = ui === "en" ? "zh" : "en"; ls.set("hb-ui", ui); show(pane, ""); };
    $("tabIn").onclick = () => show("in", ""); $("tabNew").onclick = () => show("new", "");
    $("ltabs").onkeydown = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { show(pane === "in" ? "new" : "in", ""); $(pane === "in" ? "tabIn" : "tabNew").focus(); } };
    document.querySelectorAll("#nMode button").forEach(b => b.onclick = () => { mode = b.dataset.m; texts(); });
    $("fIn").onsubmit = e => { e.preventDefault(); const email = $("inEmail").value.trim(), pw = $("inPw").value;
      if (!email || !pw) return show("in", t("eFill"));
      ask("in", "inBtn", () => HB_API ? api("login", { email, pw }) : localLogin(email, pw)); };
    $("fNew").onsubmit = e => { e.preventDefault(); const name = $("nName").value.trim(), email = $("nEmail").value.trim(), pw = $("nPw").value;
      if (!name) return show("new", t("eName")); if (!EMAIL_RE.test(email)) return show("new", t("eEmail"));
      if (pw.length < 6) return show("new", t("ePw6")); if (pw !== $("nPw2").value) return show("new", t("ePw2"));
      ask("new", "nBtn", () => HB_API ? api("createAccount", { name, email, pw, mode }).then(u => Object.assign(u, { fresh: true })) : localCreate(name, email, pw, mode)); };
  }
  // online sync of this account's data (only with a backend)
  let syncT = null;
  function snapshot() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(prefix)) o[k.slice(prefix.length)] = localStorage.getItem(k); } return o; }
  function sync() { if (!HB_API || !user || !user.tok) return; clearTimeout(syncT); syncT = null;
    const at = Date.now(); ls.set(prefix + "_savedAt", at); const st = snapshot(); delete st._savedAt;
    let summary = {}; try { summary = window.HB_SUMMARY ? window.HB_SUMMARY() : {}; } catch (e) { }
    return api("save", { uid: user.uid, tok: user.tok, state: st, savedAt: at, summary }).catch(() => { syncT = setTimeout(sync, 8000); }); }
  // another device may have newer progress: fetch it once at start and reload if it is newer than this browser's copy
  if (HB_API && user && user.tok) api("load", { uid: user.uid, tok: user.tok }).then(r => {
    if (!r.state || !(r.savedAt > (ls.get(prefix + "_savedAt", 0) || 0))) return;
    Object.entries(r.state).forEach(([k, v]) => { try { localStorage.setItem(prefix + k, v); } catch (e) { } });
    ls.set(prefix + "_savedAt", r.savedAt); location.reload();
  }).catch(e => { if (/log in again/i.test(String(e.message))) { ls.del(SESS); location.reload(); } });
  function dirty() { if (!HB_API || !user) return; clearTimeout(syncT); syncT = setTimeout(sync, 1500); }
  function logout() { const p = sync(); Promise.resolve(p).finally(() => { ls.del(SESS); location.hash = ""; location.reload(); }); }
  addEventListener("beforeunload", () => { if (syncT) sync(); });
  function start() { wire(); show("in"); }
  return { user, prefix, start, dirty, logout, out: () => L[ui].out };
})();
