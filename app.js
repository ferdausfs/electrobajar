// products live here; owner edits this list (images: add real exact-SKU URLs for the car holder)
const WA = "https://wa.me/966XXXXXXXXX"; // shortcut: placeholder number, replace before launch
const P = [
  { slug: "car", sku: "CJSJSJSJ00933", name: "Magnetic Car Phone Holder - Air Vent Magnet Mount", price: 79, was: 99, tag: "Best seller", img: null, claims: ["Strong magnet", "Universal grip", "360 rotation"] },
  { slug: "desk", sku: "CJJT1229164", name: "Foldable Phone Stand - Ring Buckle Retractable Desktop", price: 49, was: null, tag: "Best value",
    img: "https://cf.cjdropshipping.com/a2d6dd90-32b8-4266-a305-09b6d6d85596.jpg", claims: ["Foldable design", "Ring buckle", "Retractable desktop stand"] }
];
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const grid = document.getElementById("grid");

function render(f) {
  grid.innerHTML = P.filter(p => f === "all" || p.slug === f).map(p => {
    const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    const msg = encodeURIComponent(`Hi ElectroBAJAR, I want to order: ${p.name} (SKU ${p.sku})`);
    const media = p.img
      ? `<img src="${p.img}" width="400" height="400" alt="${esc(p.name)}" loading="lazy" onerror="this.parentNode.classList.add('noimg');this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${esc(p.name)}'}))">`
      : `<span>${esc(p.name)}</span>`;
    return `<article class="pcard">
      <div class="pimg${p.img ? "" : " noimg"}">${off ? `<em class="badge">${off}% OFF</em>` : ""}${media}
        <a class="quick" href="${WA}?text=${msg}" rel="noopener">Order on WhatsApp</a></div>
      <h3>${esc(p.name)}</h3>
      <p class="price">${p.price} SAR ${p.was ? `<s>${p.was} SAR</s>` : ""} <small>VAT included</small></p>
      <ul>${p.claims.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
    </article>`;
  }).join("");
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.f === f));
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-f]");
  if (t) render(t.dataset.f);
});
render("all");
