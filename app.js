// ===== cart, forms (cart lives in this browser only; orders leave as a WhatsApp message) =====
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CAT = JSON.parse($("#catalog").textContent), KEY = "eb-cart", MAXQ = 10;
const sar = n => `${n} SAR`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let cart = (() => { try { const c = JSON.parse(localStorage.getItem(KEY) || "{}"); return Object.fromEntries(Object.entries(c).filter(([k, v]) => CAT[k] && Number.isInteger(v) && v > 0)); } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode: cart lasts this page view */ } };
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(cart).reduce((a, [k, q]) => a + CAT[k].price * q, 0);
function badge(bump) { $$("[data-cart-count]").forEach(e => { e.textContent = count(); if (bump) { e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); } }); }
let tt; function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2200); }
function setQty(k, q) { q = Math.max(0, Math.min(MAXQ, q)); if (q) cart[k] = q; else delete cart[k]; save(); badge(); }
badge();

// add to cart buttons (home, shop, product)
const qtyEl = $("#qty");
document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) { const k = add.dataset.add, n = qtyEl ? +qtyEl.textContent : 1; setQty(k, (cart[k] || 0) + n); badge(true); toast(`${CAT[k].name} added to cart`); }
  const q = e.target.closest("[data-q]");
  if (q && qtyEl) qtyEl.textContent = Math.max(1, Math.min(MAXQ, +qtyEl.textContent + +q.dataset.q));
  const th = e.target.closest(".thumb");
  if (th) {
    const img = $("#main-photo img"); img.src = th.dataset.src; img.alt = th.dataset.alt;
    $$(".thumb").forEach(t => t.removeAttribute("aria-current")); th.setAttribute("aria-current", "true");
  }
});

// WhatsApp helper
const wa = text => `${window.EB_WA}?text=${encodeURIComponent(text)}`;
function validate(form) {
  let ok = true, first;
  $$("input,textarea", form).forEach(f => {
    const err = f.parentElement.querySelector("[data-err]"), bad = !f.checkValidity() || !f.value.trim() && f.required;
    f.setAttribute("aria-invalid", bad); if (err) { err.textContent = bad ? (f.dataset.msg || "Please fill this in.") : ""; f.setAttribute("aria-describedby", err.id = err.id || f.id + "-e"); }
    if (bad) { ok = false; first = first || f; }
  });
  if (first) first.focus();
  return ok;
}

// contact form
const cf = $("#contact-form");
if (cf) cf.addEventListener("submit", e => {
  e.preventDefault(); if (!validate(cf)) return;
  const d = new FormData(cf);
  window.open(wa(`Hi ElectroBAJAR, I'm ${d.get("name").trim()}.\n${d.get("msg").trim()}`), "_blank", "noopener");
});

// cart page
const root = $("#cart-root");
function renderCart() {
  const keys = Object.keys(cart);
  if (!keys.length) { root.innerHTML = `<div class="empty"><p class="lead">Your cart is empty.</p><p class="actions"><a class="btn btn-p" href="shop.html">Shop the range</a></p></div>`; return; }
  root.innerHTML = `<div class="cart-grid">
    <div><ul class="lines">${keys.map(k => { const p = CAT[k], q = cart[k]; return `<li class="line" data-k="${k}">
      <a href="${p.url}"><img src="${p.img}" width="96" height="96" alt=""></a>
      <div><h3><a href="${p.url}">${esc(p.name)}</a></h3><p class="label muted num">${sar(p.price)} each, VAT included</p>
        <div class="line-meta"><div class="qty" role="group" aria-label="Quantity for ${esc(p.name)}"><button type="button" data-d="-1" aria-label="Decrease quantity">-</button><output class="num">${q}</output><button type="button" data-d="1" aria-label="Increase quantity">+</button></div>
        <button class="linkbtn" type="button" data-rm>Remove</button></div></div>
      <p class="line-total">${sar(p.price * q)}</p></li>`; }).join("")}</ul>
      <p><button class="linkbtn" type="button" data-clear>Clear cart</button></p></div>
    <aside class="card summary" aria-label="Order summary"><h2>Send your order</h2>
      <dl class="sum-rows"><div><dt>Items</dt><dd>${count()}</dd></div><div><dt>Delivery</dt><dd>Free</dd></div><div><dt>Payment</dt><dd>Cash on delivery</dd></div><div class="tot"><dt>Total (VAT included)</dt><dd>${sar(total())}</dd></div></dl>
      <form id="order-form" class="form" novalidate>
        <div class="field"><label for="o-name">Full name</label><input id="o-name" name="name" autocomplete="name" required><p class="err" data-err></p></div>
        <div class="field"><label for="o-phone">Phone (WhatsApp)</label><input id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" pattern="[+0-9 ]{9,16}" data-msg="Enter a phone number, 9 to 15 digits." required><p class="err" data-err></p></div>
        <div class="field"><label for="o-city">City</label><input id="o-city" name="city" autocomplete="address-level2" required><p class="err" data-err></p></div>
        <div class="field"><label for="o-addr">Delivery address</label><textarea id="o-addr" name="addr" rows="3" autocomplete="street-address" required></textarea><p class="err" data-err></p></div>
        <div class="field"><label for="o-note">Colour or notes (optional)</label><textarea id="o-note" name="note" rows="2"></textarea></div>
        <button class="btn btn-p" type="submit">Send order on WhatsApp</button>
        <p class="form-note">This opens WhatsApp with your order ready to send. We confirm it with you, then you pay cash on delivery.</p>
      </form><div id="sent" hidden></div></aside></div>`;
}
if (root) {
  renderCart();
  root.addEventListener("click", e => {
    const li = e.target.closest(".line"), d = e.target.closest("[data-d]");
    if (d && li) setQty(li.dataset.k, (cart[li.dataset.k] || 0) + +d.dataset.d);
    else if (e.target.closest("[data-rm]") && li) setQty(li.dataset.k, 0);
    else if (e.target.closest("[data-clear]")) { cart = {}; save(); badge(); }
    else return;
    renderCart();
  });
  root.addEventListener("submit", e => {
    if (e.target.id !== "order-form") return;
    e.preventDefault(); const f = e.target; if (!validate(f)) return;
    const d = Object.fromEntries(new FormData(f));
    const msg = ["New order from ElectroBAJAR website", "", ...Object.entries(cart).map(([k, q]) => `${q} x ${CAT[k].name} (SKU ${CAT[k].sku}) - ${sar(CAT[k].price * q)}`), "", `Total: ${sar(total())} (VAT included, free delivery, cash on delivery)`, "", `Name: ${d.name.trim()}`, `Phone: ${d.phone.trim()}`, `City: ${d.city.trim()}`, `Address: ${d.addr.trim()}`, d.note.trim() ? `Notes: ${d.note.trim()}` : ""].filter((l, i, a) => l || a[i - 1] !== "").join("\n");
    const url = wa(msg);
    window.open(url, "_blank", "noopener");
    const s = $("#sent"); s.hidden = false; s.className = "sent";
    s.innerHTML = `Your order message is ready. If WhatsApp did not open, <a class="ul" href="${url}" rel="noopener">tap here to send it</a>. Your cart stays here until you clear it.`;
  });
}

// shop search (?q=) filters product cards by name
(() => {
  const g = $("#shop-grid"); if (!g) return;
  const q = (new URLSearchParams(location.search).get("q") || "").trim().toLowerCase(), f = $("#found");
  if (!q) return;
  let n = 0; $$(".pc", g).forEach(c => { const m = c.dataset.name.includes(q); c.hidden = !m; if (m) n++; });
  f.hidden = false; f.textContent = n ? `${n} result${n > 1 ? "s" : ""} for "${q}"` : `No gadgets match "${q}".`;
})();
