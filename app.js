// strips: pick a gadget, its offer opens (home only; both panels exist in the HTML)
const strips = [...document.querySelectorAll(".strip")];
function pick(s) {
  strips.forEach(x => {
    const on = x === s;
    x.setAttribute("aria-selected", on);
    x.tabIndex = on ? 0 : -1;
    document.getElementById("p-" + x.dataset.k).hidden = !on;
  });
}
strips.forEach((s, i) => {
  s.addEventListener("click", () => pick(s));
  s.addEventListener("keydown", e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const n = strips[(i + d + strips.length) % strips.length];
    pick(n); n.focus();
  });
});
// the air: a slow warped field of cream and amber veils; the pointer parts it. Paused when no zone is on screen.
const cv = document.getElementById("air");
const gl = cv.getContext("webgl", { antialias: false, alpha: false });
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (gl) {
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;
uniform vec2 R;uniform float T;uniform vec3 M;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/R;vec2 p=uv*vec2(R.x/R.y,1.)*1.6;
  vec2 m=M.xy*vec2(R.x/R.y,1.)*1.6;vec2 d=p-m;
  p+=normalize(d+1e-4)*exp(-dot(d,d)*2.2)*M.z*.45;
  p.y-=T*.035;
  vec2 q=vec2(fbm(p+vec2(0,T*.02)),fbm(p+vec2(5.2,1.3)));
  float r=fbm(p+3.2*q+vec2(T*.015,0.));
  vec3 paper=vec3(.925,.910,.884),cream=vec3(.968,.952,.915),amber=vec3(.965,.878,.730);
  vec3 c=mix(paper,cream,smoothstep(.25,.7,r));
  c=mix(c,amber,smoothstep(.55,.9,q.x)*.55);
  gl_FragColor=vec4(c,1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "R"), uT = gl.getUniformLocation(pr, "T"), uM = gl.getUniformLocation(pr, "M");
    const size = () => { cv.width = Math.max(2, innerWidth >> 1); cv.height = Math.max(2, innerHeight >> 1); gl.viewport(0, 0, cv.width, cv.height); };
    size(); addEventListener("resize", size);
    let mx = .5, my = .5, sx = .5, sy = .5, force = 0, t = 4, last = performance.now(), run = false, onScreen = 0;
    addEventListener("pointermove", e => { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; force = Math.min(1, force + .25); }, { passive: true });
    const draw = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      t += dt; sx += (mx - sx) * .08; sy += (my - sy) * .08; force *= .96;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t); gl.uniform3f(uM, sx, sy, force);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (run) requestAnimationFrame(draw);
    };
    draw(last); // one still frame is the reduced-motion and fallback state
    if (!reduce) {
      const go = () => { const want = onScreen > 0 && !document.hidden; if (want && !run) { run = true; last = performance.now(); requestAnimationFrame(draw); } else if (!want) run = false; };
      const zs = [...document.querySelectorAll(".zone")];
      const io = new IntersectionObserver(es => { es.forEach(e => { e.target._on = e.isIntersecting; }); onScreen = zs.filter(x => x._on).length; go(); });
      zs.forEach(z => io.observe(z));
      document.addEventListener("visibilitychange", go);
    }
  }
}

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
  if (!keys.length) { root.innerHTML = `<div class="empty"><p class="lead">Your cart is empty.</p><p class="actions"><a class="btn btn--fill" href="shop.html">Shop the range</a></p></div>`; return; }
  root.innerHTML = `<div class="cart-grid">
    <div><ul class="lines">${keys.map(k => { const p = CAT[k], q = cart[k]; return `<li class="line" data-k="${k}">
      <a href="${p.url}"><img src="${p.img}" width="96" height="96" alt=""></a>
      <div><h3><a href="${p.url}">${esc(p.name)}</a></h3><p class="label muted num">${sar(p.price)} each, VAT included</p>
        <div class="line-meta"><div class="qty" role="group" aria-label="Quantity for ${esc(p.name)}"><button type="button" data-d="-1" aria-label="Decrease quantity">-</button><output class="num">${q}</output><button type="button" data-d="1" aria-label="Increase quantity">+</button></div>
        <button class="linkbtn" type="button" data-rm>Remove</button></div></div>
      <p class="line-total">${sar(p.price * q)}</p></li>`; }).join("")}</ul>
      <p><button class="linkbtn" type="button" data-clear>Clear cart</button></p></div>
    <aside class="stock summary" aria-label="Order summary"><h2>Send your order</h2>
      <dl class="sum-rows"><div><dt>Items</dt><dd>${count()}</dd></div><div><dt>Delivery</dt><dd>Free</dd></div><div><dt>Payment</dt><dd>Cash on delivery</dd></div><div class="tot"><dt>Total (VAT included)</dt><dd>${sar(total())}</dd></div></dl>
      <form id="order-form" class="form" novalidate>
        <div class="field"><label for="o-name">Full name</label><input id="o-name" name="name" autocomplete="name" required><p class="err" data-err></p></div>
        <div class="field"><label for="o-phone">Phone (WhatsApp)</label><input id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" pattern="[+0-9 ]{9,16}" data-msg="Enter a phone number, 9 to 15 digits." required><p class="err" data-err></p></div>
        <div class="field"><label for="o-city">City</label><input id="o-city" name="city" autocomplete="address-level2" required><p class="err" data-err></p></div>
        <div class="field"><label for="o-addr">Delivery address</label><textarea id="o-addr" name="addr" rows="3" autocomplete="street-address" required></textarea><p class="err" data-err></p></div>
        <div class="field"><label for="o-note">Colour or notes (optional)</label><textarea id="o-note" name="note" rows="2"></textarea></div>
        <button class="btn btn--fill" type="submit">Send order on WhatsApp</button>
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
