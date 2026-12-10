// the strips: pick a gadget, its offer opens (both panels exist in the HTML, the first shows without script)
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
