// Billfinch concept site: shared behaviour, then one init per page (body[data-page]).
// Everything a visitor types is written back with textContent, never as HTML.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const round2 = x => Math.round((x + Number.EPSILON) * 100) / 100;

const fmt2 = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt0 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inr = n => "₹" + fmt2.format(n);
const inr0 = n => "₹" + fmt0.format(Math.round(n));
const one = x => String(Math.round(x * 10) / 10);
const compact = n => n >= 1e7 ? "₹" + one(n / 1e7) + "Cr" : n >= 1e5 ? "₹" + one(n / 1e5) + "L" : n >= 1e3 ? "₹" + one(n / 1e3) + "K" : "₹" + n;
const fmtDate = d => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtShort = d => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const TODAY = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function mk(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.includes("-") || k === "for" || k === "role") e.setAttribute(k, v);
    else e[k] = v;
  }
  e.append(...kids);
  return e;
}
const SVGNS = "http://www.w3.org/2000/svg";
function sv(tag, attrs = {}, text) {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
}

// ---------- amount in words (Indian system: thousand, lakh, crore) ----------
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
const three = n => [Math.floor(n / 100) ? ONES[Math.floor(n / 100)] + " Hundred" : "", n % 100 ? two(n % 100) : ""].filter(Boolean).join(" ");
function words(n) {
  if (n === 0) return "Zero";
  const parts = [];
  const crore = Math.floor(n / 1e7); n %= 1e7;
  const lakh = Math.floor(n / 1e5); n %= 1e5;
  const th = Math.floor(n / 1e3); n %= 1e3;
  if (crore) parts.push(words(crore) + " Crore");
  if (lakh) parts.push(two(lakh) + " Lakh");
  if (th) parts.push(two(th) + " Thousand");
  if (n) parts.push(three(n));
  return parts.join(" ");
}
function amountInWords(x) {
  const paise = Math.round(x * 100);
  const r = Math.floor(paise / 100), p = paise % 100;
  return "Rupees " + words(r) + (p ? " and " + two(p) + " Paise" : "") + " Only";
}

// ---------- GSTIN: format, check digit and state code ----------
const STATES = { "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh" };
const CP = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
function gstinDigit(g14) {
  let f = 2, s = 0;
  for (let i = g14.length - 1; i >= 0; i--) {
    const a = f * CP.indexOf(g14[i]);
    f = f === 2 ? 1 : 2;
    s += Math.floor(a / 36) + (a % 36);
  }
  return CP[(36 - (s % 36)) % 36];
}
function checkGstin(v) {
  if (!v) return { ok: null, msg: "" };
  if (v.length < 15) return { ok: false, msg: `${15 - v.length} more character${v.length === 14 ? "" : "s"} to go` };
  if (!GSTIN_RE.test(v)) return { ok: false, msg: "Not a GSTIN pattern: 2 digits, a 10-character PAN, then 3 more" };
  if (gstinDigit(v.slice(0, 14)) !== v[14]) return { ok: false, msg: "The last character, the check digit, doesn't match" };
  const st = STATES[v.slice(0, 2)];
  if (!st) return { ok: false, msg: `${v.slice(0, 2)} isn't a state code` };
  return { ok: true, msg: `Valid, registered in ${st}`, state: v.slice(0, 2) };
}
const cleanGstin = input => { const v = input.value.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 15); if (v !== input.value) input.value = v; return v; };
function setHint(el, input, r) {
  el.textContent = r.msg;
  el.className = "hint" + (r.ok === true ? " good" : r.ok === false ? " bad" : "");
  if (input) input.setAttribute("aria-invalid", r.ok === false ? "true" : "false");
}

// ---------- shared ----------
function initShared() {
  const nav = $("#nav"), btn = $(".menu-btn");
  const setOpen = open => { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? "Close the menu" : "Open the menu"); };
  btn?.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); btn.focus(); } });
  $$("[data-year]").forEach(e => { e.textContent = TODAY.getFullYear(); });
  $$("[data-today]").forEach(e => { e.textContent = fmtDate(TODAY); });
  const els = $$(".reveal");
  if (reduce || !("IntersectionObserver" in window)) els.forEach(e => e.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  }
}
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3600);
}
function pressGroup(sel, attr, value) { $$(sel).forEach(b => b.setAttribute("aria-pressed", String(b.dataset[attr] === value))); }

// ---------- sample receivables (dates are relative to today, so the demo always looks current) ----------
const INVOICES = [
  ["Monsoon Bakers", "BF-0158", 3, 15, 39530],
  ["Tarang Textiles", "BF-0157", 9, 15, 84960],
  ["Copperleaf Interiors", "BF-0156", 14, 30, 112100],
  ["Lotus Yoga Studio", "BF-0155", 20, 15, 14160, 6],
  ["Kaveri Dental Care", "BF-0154", 24, 15, 23600],
  ["Pinecone Architects", "BF-0153", 27, 30, 206500, 2],
  ["Saffron Lane Foods", "BF-0152", 31, 15, 35400, 12],
  ["Rangoli Events", "BF-0150", 38, 15, 47200],
  ["Ferngrove School", "BF-0149", 40, 30, 59000, 15],
  ["Bluegate Logistics", "BF-0146", 61, 15, 29500],
  ["Hilltop Organics", "BF-0139", 95, 15, 18880],
].map(([client, no, ago, terms, amt, paidAgo]) => {
  const issued = addDays(TODAY, -ago), due = addDays(issued, terms);
  const paid = paidAgo != null;
  return { client, no, issued, due, amt, paid, paidOn: paid ? addDays(TODAY, -paidAgo) : null, late: Math.round((TODAY - due) / 864e5), days: paid ? ago - paidAgo : null, reminded: false };
});
const BUCKETS = [
  { label: "Not due yet", test: l => l <= 0, color: "var(--age-1)" },
  { label: "1–30 days late", test: l => l >= 1 && l <= 30, color: "var(--age-2)" },
  { label: "31–60 days late", test: l => l > 30 && l <= 60, color: "var(--age-3)" },
  { label: "Over 60 days late", test: l => l > 60, color: "var(--age-4)" },
];
function agingRows() {
  const unpaid = INVOICES.filter(i => !i.paid);
  return BUCKETS.map(b => {
    const list = unpaid.filter(i => b.test(i.late));
    return { label: b.label, color: b.color, value: list.reduce((s, i) => s + i.amt, 0), note: `${list.length} invoice${list.length === 1 ? "" : "s"}` };
  });
}

// ---------- charts (dataviz method: thin marks, 4px data ends, 2px gaps, hairline grid, tooltip + table view) ----------
function makeTip(host) {
  const tip = mk("div", { class: "tip", "aria-hidden": "true" });
  return {
    el: tip,
    show(head, rows, x, y) {
      tip.replaceChildren(mk("div", { class: "t-head", text: head }), ...rows.map(r => {
        const key = mk("i"); key.style.background = r.color;
        return mk("div", { class: "t-row" }, key, mk("b", { text: r.value }), mk("span", { text: r.label }));
      }));
      tip.classList.add("show");
      const w = host.clientWidth;
      let left = x + 16;
      if (left + tip.offsetWidth > w) left = x - tip.offsetWidth - 16;
      tip.style.left = Math.max(0, left) + "px";
      tip.style.top = Math.max(0, y - tip.offsetHeight / 2) + "px";
    },
    hide() { tip.classList.remove("show"); },
  };
}
function niceScale(max, ticks) {
  const raw = Math.max(max, 1) / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(f => f * mag).find(s => s >= raw);
  return { step, top: Math.ceil(max / step) * step || step };
}
const colPath = (x, y, w, h, r) => { r = Math.min(r, w / 2, h); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; };
const rowPath = (x, y, w, h, r) => { r = Math.min(r, h / 2, w); return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`; };
function onWidth(host, draw) {
  let last = 0;
  const run = () => { const w = Math.round(host.clientWidth); if (w && w !== last) { last = w; draw(w); } };
  if ("ResizeObserver" in window) new ResizeObserver(run).observe(host);
  else addEventListener("resize", run);
  run();
}
function hover(g, host, tip, head, rows, anchor) {
  const at = e => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  g.addEventListener("pointermove", e => { const [x, y] = at(e); tip.show(head, rows, x, y); });
  g.addEventListener("pointerleave", () => tip.hide());
  g.addEventListener("focus", () => { const [x, y] = anchor(); tip.show(head, rows, x, y); });
  g.addEventListener("blur", () => tip.hide());
}

function columnChart(host, months, series, sub) {
  const tip = makeTip(host);
  onWidth(host, W => {
    const H = 260, m = { l: 46, r: 6, t: 10, b: 26 };
    const idx = months.map((_, i) => i).slice(W < 520 ? -6 : 0);
    if (sub) sub.textContent = idx.length === months.length ? "Each month, in rupees. This month so far." : "The last 6 months, in rupees. This month so far.";
    const max = Math.max(...idx.flatMap(i => series.map(s => s.values[i])));
    const { step, top } = niceScale(max, 4);
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const y = v => m.t + ph - (v / top) * ph;
    const band = pw / idx.length;
    const gw = Math.min(band * 0.7, series.length * 24 + (series.length - 1) * 2);
    const bw = (gw - (series.length - 1) * 2) / series.length;
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "group", "aria-label": "Invoiced and collected by month" });
    const grid = sv("g", { class: "grid" });
    for (let v = 0; v <= top + step / 1000; v += step) {
      grid.append(sv("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: v === 0 ? "baseline" : "" }));
      svg.append(sv("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, compact(v)));
    }
    svg.prepend(grid);
    idx.forEach((i, k) => {
      const mo = months[i];
      const x0 = m.l + k * band, gx = x0 + (band - gw) / 2;
      const head = mo.long + (i === months.length - 1 ? " (so far)" : "");
      const rows = series.map(s => ({ color: s.color, value: inr0(s.values[i]), label: s.name }));
      const g = sv("g", { class: "col", tabindex: "0", role: "img", "aria-label": `${head}: ` + series.map(s => `${s.name.toLowerCase()} ${inr0(s.values[i])}`).join(", ") });
      g.append(sv("rect", { class: "hit", x: x0 + 1, y: m.t, width: band - 2, height: ph + 2 }));
      series.forEach((s, j) => {
        const v = s.values[i], x = gx + j * (bw + 2);
        if (v > 0) g.append(sv("path", { class: "seg-fill", d: colPath(x, y(v), bw, y(0) - y(v), 4), fill: s.color }));
      });
      g.append(sv("text", { x: x0 + band / 2, y: H - 8, "text-anchor": "middle" }, mo.short));
      hover(g, host, tip, head, rows, () => [x0 + band / 2 + gw / 2, y(Math.max(...series.map(s => s.values[i])))]);
      svg.append(g);
    });
    host.replaceChildren(svg, tip.el);
  });
}

function barChart(host, rows) {
  const tip = makeTip(host);
  onWidth(host, W => {
    const rowH = 52, barH = 18, valW = 84;
    const H = rows.length * rowH - 6;
    const max = Math.max(...rows.map(r => r.value), 1);
    const sx = v => (v / max) * (W - valW);
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "group", "aria-label": "Unpaid amount by days past due" });
    rows.forEach((r, i) => {
      const y0 = i * rowH, w = sx(r.value);
      const g = sv("g", { class: "row", tabindex: "0", role: "img", "aria-label": `${r.label}: ${inr0(r.value)}, ${r.note}` });
      g.append(sv("rect", { class: "hit", x: 0, y: y0, width: W, height: rowH - 6 }));
      g.append(sv("text", { x: 0, y: y0 + 13, style: "font-size:12px;fill:var(--navy-70)" }, r.label));
      g.append(sv("line", { x1: 0.5, x2: 0.5, y1: y0 + 19, y2: y0 + 22 + barH + 3, class: "baseline" }));
      if (w > 0) g.append(sv("path", { class: "seg-fill", d: rowPath(0, y0 + 22, w, barH, 4), fill: r.color }));
      g.append(sv("text", { x: w + 8, y: y0 + 22 + barH / 2 + 4, class: "val" }, inr0(r.value)));
      hover(g, host, tip, r.label, [{ color: r.color, value: inr0(r.value), label: r.note }], () => [Math.min(w + 8, W - 40), y0 + 30]);
      svg.append(g);
    });
    host.replaceChildren(svg, tip.el);
  });
}

function fillTable(table, head, body) {
  const tr = mk("tr", {}, ...head.map(h => mk("th", { scope: "col", text: h })));
  table.replaceChildren(mk("thead", {}, tr), mk("tbody", {}, ...body.map(r => mk("tr", {}, ...r.map(c => mk("td", { text: c }))))));
}

// ---------- home ----------
function initHome() {
  const demo = $("#tax-demo");
  const taxRows = {
    intra: [["Taxable value", "₹10,000.00"], ["CGST 9%", "₹900.00", 1], ["SGST 9%", "₹900.00", 1], ["Total", "₹11,800.00"]],
    inter: [["Taxable value", "₹10,000.00"], ["IGST 18%", "₹1,800.00", 1], ["Total", "₹11,800.00"]],
  };
  const showTax = mode => demo.replaceChildren(...taxRows[mode].map(([a, b, hl]) => mk("div", { class: hl ? "hl" : "" }, mk("span", { text: a }), mk("span", { text: b }))));
  $$("[data-tax-demo]").forEach(b => b.addEventListener("click", () => { pressGroup("[data-tax-demo]", "taxDemo", b.dataset.taxDemo); showTax(b.dataset.taxDemo); }));
  showTax("intra");

  const wi = $("#words-in"), wo = $("#words-out");
  const showWords = () => {
    const v = wi.value.replace(/[,\s₹]/g, "");
    if (!v) wo.textContent = "Type an amount in rupees.";
    else if (!/^\d{1,12}(\.\d{0,2})?$/.test(v)) wo.textContent = "Use digits, with at most two after the point.";
    else wo.textContent = amountInWords(parseFloat(v));
  };
  wi.addEventListener("input", showWords);
  showWords();

  const gi = $("#gstin-in"), go = $("#gstin-out");
  const showGstin = () => { const r = checkGstin(cleanGstin(gi)); setHint(go, gi, r.msg ? r : { ok: null, msg: "Type a 15-character GSTIN." }); };
  gi.addEventListener("input", showGstin);
  showGstin();

  const ag = agingRows();
  $("#teaser-total").textContent = inr0(ag.reduce((s, r) => s + r.value, 0));
  barChart($("#teaser-age"), ag);
  liveInvoice();
}

async function liveInvoice() {
  const live = $("#live");
  const el = id => $("#lv-" + id);
  const CLIENT = "Monsoon Bakers";
  const ITEMS = [["Brand identity design", 18000], ["Menu card design", 6500], ["Packaging labels, 3 designs", 9000]];
  const setMoney = v => { el("sub").textContent = inr(v); el("cgst").textContent = inr(v * 0.09); el("sgst").textContent = inr(v * 0.09); el("total").textContent = inr0(v * 1.18); };
  const addRow = () => { const d = mk("span"), a = mk("span"); el("rows").append(mk("div", { class: "live-row" }, d, a)); return [d, a]; };
  const total = ITEMS.reduce((s, [, a]) => s + a, 0);
  const finish = () => { el("words").textContent = amountInWords(Math.round(total * 1.18)); };
  if (reduce) {
    el("client").textContent = CLIENT;
    for (const [d, a] of ITEMS) { const [ds, as] = addRow(); ds.textContent = d; as.textContent = inr(a); }
    setMoney(total); finish();
    ["sent", "viewed", "paid"].forEach(k => el(k).classList.add("on"));
    el("stamp").classList.add("on");
    return;
  }
  const type = async (node, text, ms = 45) => { node.classList.add("caret"); for (let i = 1; i <= text.length; i++) { node.textContent = text.slice(0, i); await sleep(ms); } node.classList.remove("caret"); };
  const count = (from, to, ms) => new Promise(res => { const t0 = performance.now(); const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); setMoney(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
  live.classList.add("fade");
  for (;;) {
    while (document.hidden) await sleep(600);
    el("client").textContent = ""; el("rows").replaceChildren(); el("words").textContent = ""; setMoney(0);
    ["sent", "viewed", "paid"].forEach(k => el(k).classList.remove("on"));
    el("stamp").classList.remove("on");
    live.style.opacity = "1";
    await sleep(500);
    await type(el("client"), CLIENT);
    let sub = 0;
    for (const [d, a] of ITEMS) {
      await sleep(250);
      const [ds, as] = addRow();
      await type(ds, d, 26);
      as.textContent = inr(a);
      await count(sub, sub + a, 550);
      sub += a;
    }
    finish();
    await sleep(800); el("sent").classList.add("on");
    await sleep(1100); el("viewed").classList.add("on");
    await sleep(1100); el("paid").classList.add("on"); el("stamp").classList.add("on");
    await sleep(3800);
    live.style.opacity = "0.25";
    await sleep(450);
  }
}

// ---------- invoice builder ----------
const RATES = [0, 3, 5, 18, 40];
const TERMS = [0, 7, 15, 30, 45];
const MAX_ITEMS = 12;
const DRAFT_KEY = "billfinch-draft";
const sample = () => ({
  s: { name: "Kestrel Print Studio", gstin: "29AAAAA0000A1ZY", state: "29", addr: "14 Sample Road, Indiranagar, Bengaluru 560038" },
  b: { name: "Monsoon Bakers", gstin: "29BBBBB0000B1ZP", state: "29", addr: "22 Example Street, Koramangala, Bengaluru 560034" },
  no: "BF-0158", date: isoDate(TODAY), terms: 15,
  notes: "Thank you for your business. Please pay by UPI or bank transfer.",
  items: [
    { desc: "Brand identity design", hsn: "998391", qty: "1", rate: "18000", gst: 18 },
    { desc: "Menu card design", hsn: "998391", qty: "1", rate: "6500", gst: 18 },
    { desc: "Packaging labels, 3 designs", hsn: "998391", qty: "3", rate: "3000", gst: 18 },
  ],
});
const num = s => { s = String(s).replace(/,/g, "").trim(); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
const str = (v, max) => (typeof v === "string" ? v : "").slice(0, max);

function loadDraft() {
  let d;
  try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch { d = null; }
  if (!d || typeof d !== "object" || !Array.isArray(d.items) || !d.s || !d.b) return null;
  const party = p => ({ name: str(p.name, 60), gstin: str(p.gstin, 15).toUpperCase().replace(/[^0-9A-Z]/g, ""), state: STATES[p.state] ? p.state : "29", addr: str(p.addr, 100) });
  const items = d.items.slice(0, MAX_ITEMS).map(it => ({
    desc: str(it?.desc, 80), hsn: str(it?.hsn, 8).replace(/\D/g, ""), qty: str(it?.qty, 12), rate: str(it?.rate, 12),
    gst: RATES.includes(it?.gst) ? it.gst : 18,
  }));
  if (!items.length) return null;
  return {
    s: party(d.s), b: party(d.b), no: str(d.no, 16), terms: TERMS.includes(d.terms) ? d.terms : 15, notes: str(d.notes, 200), items,
    date: /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : isoDate(TODAY),
  };
}

function initBuilder() {
  let st = loadDraft();
  const hadDraft = !!st;
  if (!st) st = sample();
  const F = id => $("#" + id);
  const itemsBox = F("items"), addBtn = F("add-item");

  function compute() {
    const intra = st.s.state === st.b.state;
    const lines = st.items.map(it => {
      const q = num(it.qty), r = num(it.rate);
      const qOk = Number.isFinite(q) && q > 0 && q <= 100000;
      const rOk = Number.isFinite(r) && r <= 1e8;
      const taxable = qOk && rOk ? round2(q * r) : 0;
      return { ...it, q, r, qOk, rOk, ok: qOk && rOk, taxable };
    });
    const byRate = new Map();
    for (const l of lines) if (l.gst > 0 && l.taxable > 0) byRate.set(l.gst, (byRate.get(l.gst) || 0) + l.taxable);
    const taxes = [];
    let taxTotal = 0;
    for (const [rate, base] of [...byRate].sort((a, b) => a[0] - b[0])) {
      if (intra) { const half = round2(base * rate / 200); taxes.push([`CGST @ ${rate / 2}%`, half], [`SGST @ ${rate / 2}%`, half]); taxTotal += 2 * half; }
      else { const t = round2(base * rate / 100); taxes.push([`IGST @ ${rate}%`, t]); taxTotal += t; }
    }
    const sub = round2(lines.reduce((s, l) => s + l.taxable, 0));
    const exact = round2(sub + taxTotal);
    const grand = Math.round(exact);
    return { intra, lines, taxes, sub, roundOff: round2(grand - exact), grand };
  }

  function validate(c) {
    const s = cleanGstin(F("s-gstin")), b = cleanGstin(F("b-gstin"));
    const rs = checkGstin(s);
    if (rs.ok && rs.state !== st.s.state) setHint(F("s-gstin-hint"), F("s-gstin"), { ok: false, msg: `Starts with ${rs.state} (${STATES[rs.state]}), but your state is ${STATES[st.s.state]}` });
    else setHint(F("s-gstin-hint"), F("s-gstin"), rs.msg ? rs : { ok: false, msg: "Add your GSTIN: a tax invoice needs it" });
    const rb = checkGstin(b);
    if (rb.ok && rb.state !== st.b.state) setHint(F("b-gstin-hint"), F("b-gstin"), { ok: true, msg: `Valid, registered in ${STATES[rb.state]}; supplied to ${STATES[st.b.state]}` });
    else setHint(F("b-gstin-hint"), F("b-gstin"), rb.msg ? rb : { ok: null, msg: "Leave it blank for a client without GST" });
    const no = st.no;
    setHint(F("i-no-hint"), F("i-no"), !no ? { ok: false, msg: "An invoice needs a number" } : /^[A-Za-z0-9/-]+$/.test(no) ? { ok: null, msg: "" } : { ok: false, msg: "Use letters, numbers, / and -" });
    let msg = "";
    $$(".item", itemsBox).forEach((row, i) => {
      const l = c.lines[i];
      const d = $(".f-desc input", row), q = $(".f-qty input", row), r = $(".f-rate input", row);
      d.setAttribute("aria-invalid", String(!l.desc.trim()));
      q.setAttribute("aria-invalid", String(!l.qOk));
      r.setAttribute("aria-invalid", String(!l.rOk));
      if (!msg && !l.desc.trim()) msg = `Line ${i + 1} needs a description`;
      if (!msg && !l.qOk) msg = `Line ${i + 1}: the quantity should be a number above 0`;
      if (!msg && !l.rOk) msg = `Line ${i + 1}: the rate should be a number, without the ₹ sign`;
    });
    const ih = F("items-hint");
    if (msg) setHint(ih, null, { ok: false, msg });
    else setHint(ih, null, { ok: null, msg: st.items.length >= MAX_ITEMS ? `${MAX_ITEMS} lines at most in this demo` : "" });
  }

  function render() {
    const c = compute();
    validate(c);
    const sName = st.s.name.trim() || "Your business";
    F("p-sname").textContent = sName;
    F("p-sname2").textContent = sName;
    F("p-sgstin").textContent = st.s.gstin ? "GSTIN " + st.s.gstin : "GSTIN not added";
    F("p-saddr").textContent = st.s.addr;
    F("p-bname").textContent = st.b.name.trim() || "Client name";
    F("p-bgstin").textContent = st.b.gstin ? "GSTIN " + st.b.gstin : "Unregistered client";
    F("p-baddr").textContent = st.b.addr;
    F("p-pos").textContent = `${STATES[st.b.state]} (${st.b.state})`;
    F("p-mode").textContent = c.intra ? "Same state: CGST and SGST" : "Another state: IGST";
    F("p-no").textContent = st.no || "—";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(st.date) ? new Date(st.date + "T00:00:00") : TODAY;
    F("p-date").textContent = fmtDate(date);
    F("p-due").textContent = st.terms ? fmtDate(addDays(date, st.terms)) : "On receipt";
    F("p-rows").replaceChildren(...c.lines.map(l => {
      const item = mk("td", {}, mk("span", { text: l.desc.trim() || "Untitled item" }));
      if (l.hsn) item.append(mk("span", { class: "mono muted", style: "display:block;font-size:.72rem", text: (l.hsn.length === 6 && l.hsn.startsWith("99") ? "SAC " : "HSN ") + l.hsn }));
      item.append(mk("span", { class: "m-qty mono muted", text: l.ok ? `${+l.q.toFixed(3)} × ${inr(l.r)}` : "—" }));
      return mk("tr", {}, item,
        mk("td", { class: "r c-qty", text: l.qOk ? String(+l.q.toFixed(3)) : "—" }),
        mk("td", { class: "r c-rate", text: l.rOk ? inr(l.r) : "—" }),
        mk("td", { class: "r", text: l.gst + "%" }),
        mk("td", { class: "r", text: l.ok ? inr(l.taxable) : "—" }));
    }));
    const sumRows = [["Taxable value", inr(c.sub)], ...c.taxes.map(([k, v]) => [k, inr(v)])];
    if (c.roundOff) sumRows.push(["Round off", (c.roundOff > 0 ? "+" : "−") + inr(Math.abs(c.roundOff))]);
    F("p-sum").replaceChildren(...sumRows.map(([k, v]) => mk("div", {}, mk("span", { text: k }), mk("span", { text: v }))),
      mk("div", { class: "grand" }, mk("span", { text: "Total" }), mk("span", { text: inr(c.grand) })));
    F("p-words").textContent = amountInWords(c.grand);
    F("p-notes").textContent = st.notes;
    const tm = F("tax-mode");
    tm.replaceChildren(mk("b", { text: `${st.s.state} → ${st.b.state}` }),
      mk("span", { text: c.intra ? `Both in ${STATES[st.s.state]}, so the tax is split into CGST and SGST.` : `${STATES[st.s.state]} to ${STATES[st.b.state]}, so it's charged as IGST.` }));
    F("item-count").textContent = `${st.items.length} of ${MAX_ITEMS}`;
    addBtn.disabled = st.items.length >= MAX_ITEMS;
  }

  function itemRow(it, i) {
    const id = k => `it-${k}-${i}`;
    const field = (cls, label, control) => mk("div", { class: "field " + cls }, mk("label", { for: control.id }, mk("span", { class: "sr-only", text: `Line ${i + 1} ` }), label), control);
    const inp = (k, props) => mk("input", { class: "input" + (k === "hsn" || k === "qty" || k === "rate" ? " mono" : ""), id: id(k), value: it[k], ...props });
    const desc = inp("desc", { maxLength: 80 });
    const hsn = inp("hsn", { maxLength: 8, inputMode: "numeric" });
    const qty = inp("qty", { maxLength: 12, inputMode: "decimal" });
    const rate = inp("rate", { maxLength: 12, inputMode: "decimal" });
    const gst = mk("select", { class: "select", id: id("gst") }, ...RATES.map(r => mk("option", { value: String(r), text: r + "%", selected: r === it.gst })));
    desc.addEventListener("input", () => { it.desc = desc.value; render(); });
    hsn.addEventListener("input", () => { const v = hsn.value.replace(/\D/g, ""); if (v !== hsn.value) hsn.value = v; it.hsn = v; render(); });
    qty.addEventListener("input", () => { it.qty = qty.value; render(); });
    rate.addEventListener("input", () => { it.rate = rate.value; render(); });
    gst.addEventListener("change", () => { it.gst = +gst.value; render(); });
    const del = mk("button", { class: "icon-btn", type: "button", "aria-label": `Remove line ${i + 1}`, disabled: st.items.length === 1 });
    del.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>');
    del.addEventListener("click", () => {
      st.items.splice(i, 1);
      drawItems();
      const next = $$(".f-desc input", itemsBox)[Math.min(i, st.items.length - 1)];
      (next || addBtn).focus();
      render();
    });
    return mk("div", { class: "item" }, field("f-desc", "Description", desc), field("f-hsn", "HSN/SAC", hsn), field("f-qty", "Qty", qty),
      field("f-rate", "Rate (₹)", rate), field("f-gst", "GST", gst), del);
  }
  const drawItems = () => itemsBox.replaceChildren(...st.items.map(itemRow));

  const bind = (id, get, set) => { const e = F(id); e.addEventListener(e.tagName === "SELECT" ? "change" : "input", () => { set(e.value); render(); }); return () => { e.value = get(); }; };
  const fillers = [
    bind("s-name", () => st.s.name, v => { st.s.name = v; }),
    bind("s-addr", () => st.s.addr, v => { st.s.addr = v; }),
    bind("s-state", () => st.s.state, v => { st.s.state = v; }),
    bind("s-gstin", () => st.s.gstin, () => {
      st.s.gstin = cleanGstin(F("s-gstin"));
      const r = checkGstin(st.s.gstin);
      if (r.ok) { st.s.state = r.state; F("s-state").value = r.state; }
    }),
    bind("b-name", () => st.b.name, v => { st.b.name = v; }),
    bind("b-addr", () => st.b.addr, v => { st.b.addr = v; }),
    bind("b-state", () => st.b.state, v => { st.b.state = v; }),
    bind("b-gstin", () => st.b.gstin, () => {
      st.b.gstin = cleanGstin(F("b-gstin"));
      const r = checkGstin(st.b.gstin);
      if (r.ok) { st.b.state = r.state; F("b-state").value = r.state; }
    }),
    bind("i-no", () => st.no, v => { st.no = v.trim(); }),
    bind("i-date", () => st.date, v => { st.date = v || isoDate(TODAY); }),
    bind("i-terms", () => String(st.terms), v => { st.terms = +v; }),
    bind("i-notes", () => st.notes, v => { st.notes = v; }),
  ];
  const fillForm = () => { fillers.forEach(f => f()); drawItems(); render(); };

  addBtn.addEventListener("click", () => {
    if (st.items.length >= MAX_ITEMS) return;
    st.items.push({ desc: "", hsn: "", qty: "1", rate: "0", gst: 18 });
    drawItems();
    render();
    $$(".f-desc input", itemsBox).at(-1).focus();
  });
  F("print").addEventListener("click", () => window.print());
  F("save").addEventListener("click", () => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(st)); toast("Draft saved in this browser only."); }
    catch { toast("This browser won't let the page save a draft."); }
  });
  F("reset").addEventListener("click", () => {
    let had = false;
    try { had = localStorage.getItem(DRAFT_KEY) != null; localStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ }
    st = sample();
    fillForm();
    toast(had ? "Back to the sample invoice. Your saved draft was cleared." : "Back to the sample invoice.");
  });
  F("builder").addEventListener("submit", e => e.preventDefault());
  fillForm();
  if (hadDraft) toast("Your saved draft is back.");
}

// ---------- pricing ----------
const PLANS = { starter: { name: "Starter", m: 0, y: 0 }, growth: { name: "Growth", m: 499, y: 4990 }, business: { name: "Business", m: 1299, y: 12990 } };
const COMPARE = [
  ["Invoices a month", "10", "Unlimited", "Unlimited"], ["People", "1", "3", "10, then ₹149 each"],
  ["CGST, SGST and IGST worked out", 1, 1, 1], ["Amount in words", 1, 1, 1], ["Print or save as PDF", 1, 1, 1],
  ["Your logo on invoices", 0, 1, 1], ["WhatsApp and email reminders", 0, 1, 1], ["Receivables dashboard", 0, 1, 1],
  ["Several GSTINs and branches", 0, 0, 1], ["Roles and approvals", 0, 0, 1], ["Export for your accountant", 0, 0, 1],
];
function initPricing() {
  let period = "month";
  const est = () => {
    const inv = +$("#est-inv").value, users = +$("#est-users").value, multi = $("#est-gstin").checked;
    $("#est-inv-out").textContent = inv;
    $("#est-users-out").textContent = users;
    let plan, why;
    if (multi || users > 3) { plan = "business"; why = multi ? "More than one GSTIN needs Business." : `${users} people is more than Growth's 3.`; }
    else if (inv > 10 || users > 1) { plan = "growth"; why = inv > 10 ? `${inv} invoices a month is more than Starter's 10.` : "Starter is for one person."; }
    else { plan = "starter"; why = "Up to 10 invoices a month for one person is free."; }
    const extra = plan === "business" ? Math.max(0, users - 10) : 0;
    if (extra) why += ` That includes ${extra} extra ${extra === 1 ? "person" : "people"} at ₹149 a month each.`;
    const p = PLANS[plan];
    const price = period === "month" ? p.m + extra * 149 : p.y + extra * 1490;
    $("#est-plan").textContent = p.name;
    $("#est-price").textContent = `${inr0(price)} per ${period}`;
    $("#est-why").textContent = why;
    $$("[data-plan]").forEach(el => el.classList.toggle("fit", el.dataset.plan === plan));
  };
  const setPeriod = p => {
    period = p;
    pressGroup("[data-period]", "period", p);
    $$("[data-price-month]").forEach(el => {
      const v = +(p === "month" ? el.dataset.priceMonth : el.dataset.priceYear);
      el.textContent = inr0(v);
      const per = el.parentElement.querySelector("[data-per]");
      per.textContent = p === "month" ? "per month" : v ? `per year, ${inr0(v / 12)} a month` : "per year";
    });
    est();
  };
  $$("[data-period]").forEach(b => b.addEventListener("click", () => setPeriod(b.dataset.period)));
  ["est-inv", "est-users", "est-gstin"].forEach(id => $("#" + id).addEventListener("input", est));
  const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  $("#compare").replaceChildren(...COMPARE.map(([name, ...cells]) => mk("tr", {}, mk("th", { scope: "row", text: name, style: "font-weight:500" }), ...cells.map(c => {
    const td = mk("td");
    if (c === 1) { td.insertAdjacentHTML("beforeend", tick); td.append(mk("span", { class: "sr-only", text: "Included" })); }
    else if (c === 0) td.append(mk("span", { "aria-hidden": "true", class: "muted", text: "—" }), mk("span", { class: "sr-only", text: "Not included" }));
    else td.textContent = c;
    return td;
  }))));
  setPeriod("month");
}

// ---------- dashboard ----------
const MONTHLY = {
  inv: [312000, 348000, 401000, 366000, 438000, 472000, 455000, 498000, 541000, 586000, 572000, 488000],
  col: [298000, 331000, 372000, 359000, 401000, 455000, 431000, 470000, 509000, 548000, 566000, 402000],
};
function initDashboard() {
  const months = MONTHLY.inv.map((_, i) => {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - 11 + i, 1);
    return { short: d.toLocaleDateString("en-IN", { month: "short" }), long: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) };
  });
  $("#asof").textContent = `Sample figures as of ${fmtDate(TODAY)}`;

  const unpaid = INVOICES.filter(i => !i.paid), overdue = unpaid.filter(i => i.late > 0), paid = INVOICES.filter(i => i.paid);
  $("#out-total").textContent = inr0(unpaid.reduce((s, i) => s + i.amt, 0));
  $("#out-sub").textContent = `${unpaid.length} unpaid invoices, ${overdue.length} of them overdue`;
  const last = MONTHLY.col[10], prev = MONTHLY.col[9];
  $(".stat .label").textContent = `Collected in ${months[10].long.split(" ")[0]}`;
  $("#st-coll").textContent = inr0(last);
  const pct = Math.round(((last - prev) / prev) * 100);
  const d = $("#st-coll-d");
  d.textContent = `${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct)}% on ${months[9].long.split(" ")[0]}`;
  d.className = "delta " + (pct >= 0 ? "good" : "bad");
  $("#st-over").textContent = inr0(overdue.reduce((s, i) => s + i.amt, 0));
  $("#st-over-d").textContent = `${overdue.length} invoices past their due date`;
  $("#st-days").textContent = `${Math.round(paid.reduce((s, i) => s + i.days, 0) / paid.length)} days`;
  $("#st-days-d").textContent = `Across the last ${paid.length} paid invoices`;

  const series = [{ name: "Invoiced", values: MONTHLY.inv, color: "var(--series-1)" }, { name: "Collected", values: MONTHLY.col, color: "var(--series-2)" }];
  columnChart($("#cols"), months, series, $("#cols-sub"));
  fillTable($("#cols-table"), ["Month", "Invoiced", "Collected"], months.map((m, i) => [m.long + (i === 11 ? " (so far)" : ""), inr0(MONTHLY.inv[i]), inr0(MONTHLY.col[i])]));
  const ag = agingRows();
  barChart($("#age"), ag);
  fillTable($("#age-table"), ["Days past due", "Unpaid", "Invoices"], ag.map(r => [r.label, inr0(r.value), r.note.split(" ")[0]]));

  // invoices table
  let show = "all";
  const tbody = $("#inv-rows");
  const status = i => i.paid ? ["sent", `Paid ${fmtShort(i.paidOn)}`] : i.late > 0 ? ["late", `Overdue ${i.late} day${i.late === 1 ? "" : "s"}`] : i.late === 0 ? ["soon", "Due today"] : ["soon", `Due in ${-i.late} day${i.late === -1 ? "" : "s"}`];
  const filters = { all: () => true, unpaid: i => !i.paid, overdue: i => !i.paid && i.late > 0, paid: i => i.paid };
  function rows() {
    const list = INVOICES.filter(filters[show]);
    if (!list.length) { tbody.replaceChildren(mk("tr", {}, mk("td", { colSpan: 7, class: "muted", text: "No invoices here." }))); return; }
    tbody.replaceChildren(...list.map(i => {
      const [cls, label] = status(i);
      const act = mk("td");
      if (!i.paid) {
        const b = mk("button", { class: "btn btn-ghost btn-sm", type: "button", text: i.reminded ? "Reminded ✓" : "Remind", "data-no": i.no, "aria-label": i.reminded ? `Reminder sent to ${i.client}` : `Preview a reminder to ${i.client}` });
        if (i.reminded) b.setAttribute("aria-disabled", "true");
        b.addEventListener("click", () => { if (!i.reminded) openSheet(i, b); });
        act.append(b);
      }
      act.className = "t-act";
      return mk("tr", {}, mk("td", { class: "t-client" }, mk("b", { text: i.client, style: "font-weight:550" })), mk("td", { class: "mono t-no", text: i.no }),
        mk("td", { class: "t-issued", text: fmtShort(i.issued) }), mk("td", { class: "t-due", text: fmtShort(i.due) }), mk("td", { class: "r t-amt", text: inr0(i.amt) }),
        mk("td", { class: "t-status" }, mk("span", { class: "status " + cls, text: label })), act);
    }));
  }
  $$("[data-show]").forEach(b => b.addEventListener("click", () => { show = b.dataset.show; pressGroup("[data-show]", "show", show); rows(); }));
  rows();

  // reminder preview sheet
  const sheet = $("#sheet"), scrim = $("#scrim");
  let cur = null, opener = null, ch = "wa", tone = "friendly";
  function msg() {
    const i = cur, amt = inr0(i.amt), due = fmtDate(i.due);
    const when = i.late > 0 ? `was due on ${due}, ${i.late} day${i.late === 1 ? "" : "s"} ago` : i.late === 0 ? "is due today" : `is due on ${due}`;
    const text = {
      friendly: `Hi ${i.client}, a quick reminder that invoice ${i.no} for ${amt} ${when}. You can pay by UPI or bank transfer. Thank you!`,
      firm: `Hello ${i.client}, invoice ${i.no} for ${amt} ${when}. Please arrange the payment this week, or tell us if something on the invoice needs fixing.`,
      final: `Dear ${i.client}, this is a final reminder: invoice ${i.no} for ${amt} ${when}. Please pay within 3 days so we can keep working together without a pause.`,
    }[tone];
    const box = $("#msg");
    if (ch === "wa") box.replaceChildren(mk("div", { class: "phone" }, mk("div", { class: "bubble" }, document.createTextNode(text), mk("small", { text: "10:02 ✓✓" }))));
    else box.replaceChildren(mk("div", { class: "mail" }, mk("b", { text: `Subject: Invoice ${i.no} from Kestrel Print Studio` }), document.createTextNode(`${text}\n\nKestrel Print Studio`)));
    $("#send").lastChild.textContent = ch === "wa" ? "Send on WhatsApp (demo)" : "Send by email (demo)";
  }
  function openSheet(i, btn) {
    cur = i; opener = btn;
    tone = i.late > 30 ? "firm" : "friendly";
    pressGroup("[data-tone]", "tone", tone);
    $("#sheet-title").textContent = `Reminder to ${i.client}`;
    msg();
    scrim.classList.add("show");
    sheet.classList.add("show");
    sheet.focus();
  }
  function closeSheet() {
    sheet.classList.remove("show");
    scrim.classList.remove("show");
    if (opener && document.contains(opener)) opener.focus();
  }
  $$("[data-ch]").forEach(b => b.addEventListener("click", () => { ch = b.dataset.ch; pressGroup("[data-ch]", "ch", ch); msg(); }));
  $$("[data-tone]").forEach(b => b.addEventListener("click", () => { tone = b.dataset.tone; pressGroup("[data-tone]", "tone", tone); msg(); }));
  $("#sheet-close").addEventListener("click", closeSheet);
  scrim.addEventListener("click", closeSheet);
  $("#send").addEventListener("click", () => {
    cur.reminded = true;
    const who = cur.client, no = cur.no, how = ch === "wa" ? "on WhatsApp" : "by email";
    closeSheet();
    rows();
    $(`#inv-rows button[data-no="${no}"]`)?.focus();
    toast(`Demo only: nothing was sent. In Billfinch, this would reach ${who} ${how}.`);
  });
  sheet.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); closeSheet(); return; }
    if (e.key !== "Tab") return;
    const f = $$("button:not([disabled])", sheet);
    const first = f[0], lastEl = f.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });
}

initShared();
({ home: initHome, builder: initBuilder, pricing: initPricing, dashboard: initDashboard })[document.body.dataset.page]?.();
