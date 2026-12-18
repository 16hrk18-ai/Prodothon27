/**
 * End-to-end smoke test against a RUNNING server (default http://localhost:3100).
 * Start the server with a throwaway data dir first, e.g.:
 *   DEV_DATA_DIR=.data-smoke npx next start -p 3100
 * then: node scripts/smoke.mjs
 */
const BASE = process.env.SMOKE_BASE || "http://localhost:3100";
const PASSWORD = process.env.DEV_AUTH_PASSWORD;
if (!PASSWORD) {
  console.error("Set DEV_AUTH_PASSWORD (same value the server uses) before running the smoke test.");
  process.exit(2);
}
const ADMIN_EMAIL = process.env.DEV_MAIN_ADMIN_EMAIL || "admin@example.invalid";

let passed = 0;
const failures = [];
function check(name, cond, extra = "") {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`  ✗ ${name} ${extra}`);
  }
}

async function req(path, { method = "GET", body, cookie, headers = {}, raw } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: { ...(body && !raw ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...headers },
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, text, json, headers: res.headers };
}

async function login(email) {
  const res = await fetch(BASE + "/api/admin/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  const set = res.headers.get("set-cookie") || "";
  return { status: res.status, cookie: set.split(";")[0] };
}

const section = (t) => console.log(`\n${t}`);

(async () => {
  section("Public pages");
  for (const [path, needle] of [
    ["/", "Beyond"], ["/about", "Vision"], ["/events", "The Production Meishu"], ["/events/paper-project-presentation", "Register for this event"],
    ["/workshops", "Gishnu Gears"], ["/workshops/gishnu-gears-workshop", "Register for this workshop"], ["/schedule", "timetable"],
    ["/sponsors", "Title"], ["/speakers", "Speaker 1"], ["/editions", "Prodothon 2026"], ["/faqs", "How do I register"],
    ["/contact", "Send an enquiry"], ["/announcements", "Welcome to the Prodothon 2027 website"], ["/robots.txt", "Disallow: /admin"], ["/sitemap.xml", "/events/paper-project-presentation"],
  ]) {
    const r = await req(path);
    check(`${path} → 200 and contains “${needle}”`, r.status === 200 && r.text.includes(needle), `(status ${r.status})`);
  }
  const home = await req("/");
  for (const id of ["countdown", "about-title", "feat-title", "cat-title", "ws-title", "sch-title", "dir-title", "ppl-title", "spn-title", "ed-title", "ann-title", "faq-title", "contact-title", "cta-title"]) {
    check(`home has section #${id}`, home.text.includes(`id="${id}"`));
  }
  const ev1 = await req("/events/paper-project-presentation");
  check("event page registration link opens in new tab safely", /target="_blank"[^>]*rel="noopener noreferrer"|rel="noopener noreferrer"[^>]*target="_blank"/.test(ev1.text));
  check("event page uses placeholder Google link", ev1.text.includes("docs.google.com/forms"));
  check("404 for unknown page", (await req("/nope-nothing")).status === 404);
  check("404 for unknown event slug", (await req("/events/does-not-exist")).status === 404);
  check("brochure placeholder downloadable", (await req("/brochure/prodothon-2027-brochure-placeholder.pdf")).status === 200);

  section("Admin is private");
  const adminRedirect = await req("/admin");
  check("/admin redirects to login when signed out", [307, 308, 302].includes(adminRedirect.status) && (adminRedirect.headers.get("location") || "").includes("/admin/login"));
  check("API 401 when signed out", (await req("/api/admin/resources/events")).status === 401);
  check("activity API 401 when signed out", (await req("/api/admin/activity")).status === 401);
  check("users API 401 when signed out", (await req("/api/admin/users")).status === 401);
  check("forged session cookie rejected", (await req("/api/admin/resources/events", { cookie: "prodothon_admin=abc.def" })).status === 401);

  section("Sign-in rules");
  const bad = await fetch(BASE + "/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: ADMIN_EMAIL, password: "wrong" }) });
  check("wrong password → 401", bad.status === 401);
  const stranger = await fetch(BASE + "/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "stranger@example.com", password: PASSWORD }) });
  check("unauthorised email (right password) → 401", stranger.status === 401);
  const cross = await fetch(BASE + "/api/admin/login", { method: "POST", headers: { "content-type": "application/json", origin: "https://evil.example" }, body: JSON.stringify({ email: ADMIN_EMAIL, password: PASSWORD }) });
  check("cross-origin login POST blocked", cross.status === 403);

  const admin = await login(ADMIN_EMAIL);
  const c1 = await login("coordinator.event1@example.invalid");
  const c2 = await login("coordinator.media@example.invalid");
  check("Main Admin can sign in", admin.status === 200 && !!admin.cookie);
  check("Coordinator 1 can sign in", c1.status === 200 && !!c1.cookie);
  check("Coordinator 2 can sign in", c2.status === 200 && !!c2.cookie);
  check("admin dashboard renders for Main Admin", (await req("/admin", { cookie: admin.cookie })).text.includes("Pending approvals"));
  check("approval inbox page renders", (await req("/admin/approvals", { cookie: admin.cookie })).status === 200);
  check("coordinator cannot open Admin users page (404)", (await req("/admin/users", { cookie: c1.cookie })).status === 404);
  check("coordinator cannot open Settings module (404)", (await req("/admin/m/settings", { cookie: c1.cookie })).status === 404);

  section("Coordinator permissions (server-side)");
  const list1 = await req("/api/admin/resources/events", { cookie: c1.cookie });
  check("Coordinator 1 only sees Event 1", list1.json?.items?.length === 1 && list1.json.items[0].id === "evt_paper");
  const edit2 = await req("/api/admin/resources/events/evt_stick", { method: "PATCH", cookie: c1.cookie, body: { data: { shortDescription: "hacked" } } });
  check("Coordinator 1 editing Event 2 → 403", edit2.status === 403);
  const gal = await req("/api/admin/resources/gallery", { cookie: c1.cookie });
  check("Coordinator 1 has no Gallery access → 403", gal.status === 403);
  const set = await req("/api/admin/resources/settings/site", { method: "PATCH", cookie: c1.cookie, body: { data: { tagline: "pwn" } } });
  check("Coordinator cannot change website settings → 403", set.status === 403);
  const mkUser = await req("/api/admin/users", { method: "POST", cookie: c1.cookie, body: { email: "x@y.test", name: "Sneaky", grants: [] } });
  check("Coordinator cannot create users → 403", mkUser.status === 403);
  const activity = await req("/api/admin/activity", { cookie: c1.cookie });
  check("Coordinator cannot read activity log → 403", activity.status === 403);
  const approveSelf = await req("/api/admin/submissions/anything", { method: "POST", cookie: c1.cookie, body: { decision: "approve" } });
  check("Coordinator cannot approve → 403", approveSelf.status === 403);

  section("Approval workflow: event edit");
  const before = await req("/events/paper-project-presentation");
  const newText = "Coordinator proposed description " + Date.now();
  const sub = await req("/api/admin/resources/events/evt_paper", { method: "PATCH", cookie: c1.cookie, body: { data: { shortDescription: newText } } });
  check("coordinator edit is submitted, not applied", sub.status === 200 && sub.json?.mode === "submitted");
  const during = await req("/events/paper-project-presentation");
  check("public page unchanged while pending", !during.text.includes(newText) && before.text.includes("An academic platform to present technical papers"));
  const inbox = await req("/api/admin/submissions?status=pending", { cookie: admin.cookie });
  const s1 = inbox.json?.submissions?.find((s) => s.id === sub.json.submissionId);
  check("submission appears in Main Admin inbox with previous + proposed", !!s1 && s1.previous?.shortDescription && s1.proposed?.shortDescription === newText && s1.eventId === "evt_paper");
  const mine = await req("/api/admin/submissions", { cookie: c2.cookie });
  check("other coordinator cannot see it", !mine.json?.submissions?.some((s) => s.id === sub.json.submissionId));
  const noReason = await req(`/api/admin/submissions/${sub.json.submissionId}`, { method: "POST", cookie: admin.cookie, body: { decision: "reject" } });
  check("reject without reason → 422", noReason.status === 422);
  const rev = await req(`/api/admin/submissions/${sub.json.submissionId}`, { method: "POST", cookie: admin.cookie, body: { decision: "revision", reason: "Please shorten it" } });
  check("request revision works", rev.status === 200 && rev.json?.submission?.status === "revision_requested");
  const earlyApprove = await req(`/api/admin/submissions/${sub.json.submissionId}`, { method: "POST", cookie: admin.cookie, body: { decision: "approve" } });
  check("cannot approve while awaiting revision → 409", earlyApprove.status === 409);
  const reSub = await req(`/api/admin/submissions/${sub.json.submissionId}`, { method: "PUT", cookie: c1.cookie, body: { data: { shortDescription: newText + " (shorter)" } } });
  check("author resubmits", reSub.status === 200 && reSub.json?.submission?.status === "pending");
  const otherResub = await req(`/api/admin/submissions/${sub.json.submissionId}`, { method: "PUT", cookie: c2.cookie, body: { data: {} } });
  check("other coordinator cannot resubmit someone else’s → 403/409", [403, 409].includes(otherResub.status));
  const ok = await req(`/api/admin/submissions/${sub.json.submissionId}`, { method: "POST", cookie: admin.cookie, body: { decision: "approve" } });
  check("Main Admin approves & publishes", ok.status === 200 && ok.json?.submission?.status === "approved");
  const after = await req("/events/paper-project-presentation");
  check("public page now shows approved text", after.text.includes(newText + " (shorter)"));

  section("Announcement workflow");
  const ann = await req("/api/admin/resources/announcements", { method: "POST", cookie: c2.cookie, body: { data: { title: "Smoke test announcement", description: "Typo hree", category: "General", priority: "high" } } });
  check("coordinator announcement is pending", ann.json?.mode === "submitted");
  check("not public before approval", !(await req("/announcements")).text.includes("Smoke test announcement"));
  const annOk = await req(`/api/admin/submissions/${ann.json.submissionId}`, { method: "POST", cookie: admin.cookie, body: { decision: "approve", edits: { description: "Fixed typo here" } } });
  check("Main Admin edits + approves", annOk.status === 200);
  const annPage = await req("/announcements");
  check("published on website with admin’s edit", annPage.text.includes("Smoke test announcement") && annPage.text.includes("Fixed typo here"));
  check("appears in the news ticker", (await req("/")).text.includes('class="ticker"'));

  section("Main Admin direct editing, drafts and validation");
  const draft = await req("/api/admin/resources/events", { method: "POST", cookie: admin.cookie, body: { status: "draft", data: { name: "Smoke Draft Event", shortDescription: "hidden draft" } } });
  check("admin creates draft event", draft.json?.mode === "applied" && draft.json.item.status === "draft");
  check("draft event not on public site", !(await req("/events")).text.includes("Smoke Draft Event"));
  const bogus = await req("/api/admin/resources/events/evt_paper", { method: "PATCH", cookie: admin.cookie, body: { data: { registrationUrl: "javascript:alert(1)" } } });
  check("javascript: URL rejected → 422", bogus.status === 422 && !!bogus.json?.fieldErrors?.registrationUrl);
  const reg = await req("/api/admin/resources/events/evt_stick", { method: "PATCH", cookie: admin.cookie, body: { data: { registrationUrl: "https://docs.google.com/forms/d/e/REAL-LINK-2/viewform" } } });
  check("admin updates registration link", reg.status === 200);
  check("roborush page has arena figures", (await req("/events/roborush")).text.includes("/arenas/roborush-round-1.jpg"));
  check("event 2 page links to new registration URL", (await req("/events/stick-it-structure-it")).text.includes("REAL-LINK-2"));
  const catDel = await req("/api/admin/resources/categories/cat_technical", { method: "DELETE", cookie: admin.cookie });
  check("category in use cannot be deleted → 409", catDel.status === 409);

  section("Forms & spam protection");
  const badContact = await req("/api/public/contact", { method: "POST", body: { name: "A", email: "nope", subject: "", message: "short" } });
  check("contact form validation → 422 with field errors", badContact.status === 422 && !!badContact.json?.fieldErrors?.email);
  const goodContact = await req("/api/public/contact", { method: "POST", body: { name: "Smoke Tester", email: "smoke@example.com", subject: "Hello", message: "This is a smoke test enquiry." } });
  check("contact form accepts valid enquiry", goodContact.status === 200);
  const hp = await req("/api/public/contact", { method: "POST", body: { name: "Bot Bot", email: "bot@example.com", subject: "spam", message: "buy things now please", website: "http://spam" } });
  check("honeypot returns generic success", hp.status === 200);
  const news = await req("/api/public/newsletter", { method: "POST", body: { email: "reader@example.com" } });
  check("newsletter subscribe", news.status === 200);
  check("newsletter rejects bad email", (await req("/api/public/newsletter", { method: "POST", body: { email: "bad" } })).status === 422);
  const msgs = await req("/api/admin/messages", { cookie: admin.cookie });
  check("admin sees enquiry + subscriber, honeypot message not stored", msgs.json?.enquiries?.some((e) => e.email === "smoke@example.com") && !msgs.json.enquiries.some((e) => e.email === "bot@example.com") && msgs.json.subscribers.some((s) => s.email === "reader@example.com"));
  check("coordinator cannot read enquiries → 403", (await req("/api/admin/messages", { cookie: c1.cookie })).status === 403);
  const csv = await req("/api/admin/messages?format=csv&kind=subscribers", { cookie: admin.cookie });
  check("subscriber CSV export", csv.status === 200 && csv.text.includes("reader@example.com"));

  section("Uploads");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const fd = new FormData();
  fd.append("file", new Blob([png], { type: "image/png" }), "x.png");
  const up = await fetch(BASE + "/api/admin/upload", { method: "POST", headers: { cookie: admin.cookie }, body: fd });
  const upJson = await up.json();
  check("image upload", up.status === 200 && upJson.url?.startsWith("/api/media/"));
  const media = await req(upJson.url);
  check("uploaded file served with nosniff + sandbox CSP", media.status === 200 && media.headers.get("x-content-type-options") === "nosniff" && (media.headers.get("content-security-policy") || "").includes("sandbox"));
  const fd2 = new FormData();
  fd2.append("file", new Blob(["<?php echo 1;"], { type: "text/html" }), "x.html");
  const bad2 = await fetch(BASE + "/api/admin/upload", { method: "POST", headers: { cookie: admin.cookie }, body: fd2 });
  check("disallowed file type rejected", bad2.status === 422);
  check("path traversal in media name blocked", (await req("/api/media/..%2F..%2Fdb.json")).status === 404);
  const gUp = await req("/api/admin/resources/gallery", { method: "POST", cookie: c2.cookie, body: { data: { image: upJson.url, caption: "Smoke upload" } } });
  check("coordinator gallery upload goes to approval", gUp.json?.mode === "submitted");

  section("Revocation");
  const users = await req("/api/admin/users", { cookie: admin.cookie });
  const coord1 = users.json.users.find((u) => u.email === "coordinator.event1@example.invalid");
  check("Main Admin lists users", users.status === 200 && !!coord1);
  check("Main Admin account cannot be revoked", (await req("/api/admin/users/usr_main_admin", { method: "PATCH", cookie: admin.cookie, body: { active: false } })).status === 403);
  const revoke = await req(`/api/admin/users/${coord1.id}`, { method: "PATCH", cookie: admin.cookie, body: { active: false } });
  check("Main Admin revokes coordinator", revoke.status === 200);
  check("revoked coordinator’s existing session stops working immediately", (await req("/api/admin/resources/events", { cookie: c1.cookie })).status === 401);
  const relog = await fetch(BASE + "/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "coordinator.event1@example.invalid", password: PASSWORD }) });
  check("revoked coordinator cannot sign in again", relog.status === 401);
  const newCoord = await req("/api/admin/users", { method: "POST", cookie: admin.cookie, body: { email: "new.coord@example.com", name: "New Coord", role: "main_admin", grants: [{ module: "faqs", scope: "all" }, { module: "events", scope: "events", eventIds: ["evt_cad"] }] } });
  check("Main Admin authorises new coordinator (role forced to coordinator)", newCoord.status === 200 && newCoord.json.user.role === "coordinator" && newCoord.json.user.grants.length === 2);
  const nc = await login("new.coord@example.com");
  check("newly authorised coordinator can sign in", nc.status === 200);
  const ncMulti = await req("/api/admin/resources/events", { cookie: nc.cookie });
  check("multi-responsibility: sees only Event 3", ncMulti.json?.items?.length === 1 && ncMulti.json.items[0].id === "evt_cad");
  check("multi-responsibility: FAQ access works", (await req("/api/admin/resources/faqs", { cookie: nc.cookie })).status === 200);

  section("Activity log");
  const log = await req("/api/admin/activity", { cookie: admin.cookie });
  const actions = new Set(log.json?.entries?.map((e) => e.action));
  for (const a of ["login", "submit", "approve", "request_revision", "resubmit", "create", "update", "user.revoke", "user.create"]) {
    check(`log contains “${a}”`, actions.has(a));
  }
  const filtered = await req("/api/admin/activity?action=approve&user=" + encodeURIComponent(ADMIN_EMAIL), { cookie: admin.cookie });
  check("log filter by action + user", filtered.json?.entries?.length >= 2 && filtered.json.entries.every((e) => e.action === "approve"));
  const searched = await req("/api/admin/activity?q=smoke", { cookie: admin.cookie });
  check("log search", searched.json?.entries?.length > 0);

  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log("Failed:\n - " + failures.join("\n - "));
    process.exit(1);
  }
})().catch((e) => {
  console.error("Smoke test crashed:", e);
  process.exit(2);
});
