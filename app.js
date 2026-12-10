// products live here; owner edits this list (add real exact-SKU photo URLs to img for the car holder)
const WA = "https://wa.me/966XXXXXXXXX"; // shortcut: placeholder number, replace before launch
const IMG = "https://cf.cjdropshipping.com/";
const P = [
  { slug: "car", sku: "CJSJSJSJ00933", name: "Magnetic Car Phone Holder - Air Vent Magnet Mount", price: 79, was: 99, tag: "Best seller", imgs: [], claims: ["Strong magnet", "Universal grip", "360 rotation"] },
  { slug: "desk", sku: "CJJT1229164", name: "Foldable Phone Stand - Ring Buckle Retractable Desktop", price: 49, was: null, tag: "Best value",
    imgs: ["a2d6dd90-32b8-4266-a305-09b6d6d85596.jpg", "20248302-37d7-4b87-83a5-e4094c1c9cae.jpg"].map(f => IMG + f), claims: ["Foldable design", "Ring buckle", "Retractable desktop stand"] }
];
const ART = `<svg viewBox="0 0 320 260" aria-hidden="true"><g stroke="#4a4448" stroke-width="3"><path d="M20 190h280M20 210h280M20 230h280"/></g><rect x="112" y="30" width="96" height="176" rx="16" fill="#2b2629" stroke="#f2d27a" stroke-width="2"/><rect x="120" y="42" width="80" height="150" rx="8" fill="#0e0c0d"/><circle cx="160" cy="215" r="14" fill="#f2d27a"/><circle cx="160" cy="215" r="6" fill="#141113"/></svg>`;
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const grid = $("#grid");

function render(f) {
  grid.innerHTML = P.filter(p => f === "all" || p.slug === f).map((p, i) => {
    const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    const msg = encodeURIComponent(`Hi ElectroBAJAR, I want to order: ${p.name} (SKU ${p.sku})`);
    const media = p.imgs.length ? p.imgs.map((u, k) => `<img src="${u}" width="500" height="500" alt="${k ? "" : esc(p.name)}" loading="lazy">`).join("") : ART;
    return `<article class="pcard" style="--d:${i * .1}s">
      <div class="pimg${p.imgs.length ? "" : " noimg"}">${off ? `<em class="badge">${off}% OFF</em>` : ""}<em class="badge gold">${esc(p.tag)}</em>${media}
        <a class="quick" href="${WA}?text=${msg}" rel="noopener">Order on WhatsApp</a></div>
      <h3>${esc(p.name)}</h3>
      <p class="price">${p.price} SAR ${p.was ? `<s>${p.was} SAR</s>` : ""} <small>VAT included</small></p>
      <ul>${p.claims.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
    </article>`;
  }).join("");
  $$(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.f === f));
}
document.addEventListener("click", e => { const t = e.target.closest("[data-f]"); if (t) render(t.dataset.f); });
render("all");

// split headline words / footer letters (aria-hidden copy is decorative; heading text stays in DOM)
$$("[data-split]").forEach(el => {
  el.setAttribute("aria-label", el.textContent);
  el.classList.add("sp");
  el.innerHTML = el.textContent.split(" ").map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span> `).join("");
});
$$("[data-fill]").forEach(el => {
  el.setAttribute("aria-label", el.textContent);
  el.innerHTML = el.textContent.split(" ").map(w => `<span class="fw" aria-hidden="true">${w}</span>`).join(" ");
});
const big = $("[data-split-big]");
big.innerHTML = [...big.textContent].map((c, i) => `<span class="ch${i >= 7 ? " g" : ""}" style="--i:${i}">${c}</span>`).join("");

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
$$(".rv,.sp,.big").forEach(el => io.observe(el));

// header state + progress bar
const hd = $("#hd"), bar = $(".progress i");
addEventListener("scroll", () => {
  hd.classList.toggle("sc", scrollY > 20);
  bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`;
}, { passive: true });

// hero slider with progress dots
const slides = $$("#slider img"), dots = $("#dots");
let cur = 0, timer;
slides.forEach((_, i) => { const b = document.createElement("button"); b.setAttribute("aria-label", `Slide ${i + 1}`); b.onclick = () => go(i); dots.append(b); });
function go(i) {
  cur = (i + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle("on", k === cur));
  $$("button", dots).forEach((b, k) => { b.classList.remove("on"); void b.offsetWidth; b.classList.toggle("on", k === cur); });
  clearTimeout(timer);
  if (!reduce) timer = setTimeout(() => go(cur + 1), 4500);
}
go(0);

const fine = !reduce && matchMedia("(hover:hover)").matches;
if (fine) {
  const hero = $(".hero"), sl = $("#slider");
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    sl.style.setProperty("--px", x * -18 + "px"); sl.style.setProperty("--py", y * -14 + "px");
    hero.style.setProperty("--cx", x * 34 + "px"); hero.style.setProperty("--cy", y * 26 + "px");
  });
  $$(".mag").forEach(b => {
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener("pointerleave", () => b.style.transform = "");
  });
  // 3D tilt on product images (delegated, grid re-renders)
  grid.addEventListener("pointermove", e => {
    const m = e.target.closest(".pimg"); if (!m) return;
    const r = m.getBoundingClientRect();
    m.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg");
    m.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -10 + "deg");
  });
  grid.addEventListener("pointerout", e => { const m = e.target.closest(".pimg"); if (m && !m.contains(e.relatedTarget)) { m.style.setProperty("--rx", "0deg"); m.style.setProperty("--ry", "0deg"); } });
  // trailing cursor ring, grows over links
  const cur = $("#cur"); let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; cur.classList.add("on"); cur.classList.toggle("big", !!e.target.closest("a,button,.card")); });
  document.addEventListener("pointerleave", () => cur.classList.remove("on"));
  (function loop() { cx += (tx - cx) * .18; cy += (ty - cy) * .18; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
}

// scroll-linked motion: one rAF loop, eased toward the real scroll position
if (!reduce) {
  const hero = $(".hero"), sl = $("#slider"), txt = $(".hero-txt"), orbs = $$(".orb"), pars = $$(".card img,.art"), fws = $$(".fw"), fill = $(".fill"), mq = $("#marq");
  let y = scrollY, last = y, mx = 0, dir = 1, half = 0;
  mq.innerHTML = mq.innerHTML.repeat(3);
  const calc = () => { half = mq.scrollWidth / 2; };
  calc(); addEventListener("resize", calc);
  (function tick() {
    const t = scrollY; y += (t - y) * .1;
    const v = y - last; last = y;
    if (Math.abs(v) > .05) dir = v > 0 ? 1 : -1;
    // hero: image drifts slower than text, shrinks and fades text as it leaves
    if (y < innerHeight * 1.2) {
      sl.style.setProperty("--sy", y * .14 + "px"); sl.style.setProperty("--ss", 1 - Math.min(y, 800) * .00018);
      txt.style.setProperty("--ty", y * -.1 + "px"); txt.style.setProperty("--to", Math.max(0, 1 - y / (innerHeight * .75)));
    }
    orbs.forEach((o, i) => o.style.setProperty("--oy", y * (i % 2 ? -.08 : .12) + "px"));
    // image parallax inside cards
    pars.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; el.style.setProperty("--pz", ((r.top + r.height / 2 - innerHeight / 2) * -.07).toFixed(1) + "px"); });
    // headline fills word by word while it crosses the screen
    const fr = fill.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - fr.top) / (innerHeight * .5 + fr.height)));
    fws.forEach((w, i) => w.style.setProperty("--o", Math.min(1, Math.max(.16, p * fws.length * 1.3 - i + .16)).toFixed(2)));
    // marquee: slow drift, speeds up and reverses with scroll
    mx -= dir * (.5 + Math.min(Math.abs(v), 40) * .5);
    if (mx <= -half) mx += half; if (mx > 0) mx -= half;
    mq.style.transform = `translate3d(${mx}px,0,0)`;
    requestAnimationFrame(tick);
  })();
}

// intro curtain: lifts after a short beat, then entrance animations start (failsafe timer in case anything stalls)
const pre = $("#pre");
const ready = () => { pre.classList.add("go"); document.body.classList.add("ready"); setTimeout(() => pre.remove(), 1200); };
reduce ? ready() : setTimeout(ready, 1100);
