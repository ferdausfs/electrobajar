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
  el.innerHTML = el.textContent.split(" ").map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span> `).join("");
});
const big = $("[data-split-big]");
big.innerHTML = [...big.textContent].map((c, i) => `<span class="ch${i >= 7 ? " g" : ""}" style="--i:${i}">${c}</span>`).join("");

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
$$(".rv,.split,.big").forEach(el => io.observe(el));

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

if (!reduce && matchMedia("(hover:hover)").matches) {
  // subtle parallax on hero visual
  const hero = $(".hero"), sl = $("#slider");
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    sl.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5) * -18 + "px");
    sl.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5) * -14 + "px");
  });
  // magnetic buttons
  $$(".mag").forEach(b => {
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener("pointerleave", () => b.style.transform = "");
  });
}
