// The pressure-washing showcase's wash: every [data-wash] scene starts on its
// dirty photo, and scrolling through it clears the grime in place, in soft
// patches, the way a soft wash rinses off. WebGL draws it from the two photos
// the browser already picked (tall or wide, AVIF or WebP); without WebGL the
// dirty photo fades out instead. Each scene gets --t (wash, 0 to 1) and
// --done (copy reveal) on its section.

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";

// d: dirty, c: clean. t: wash 0-1, m: mist from scroll speed. The wet sheen
// and mist show only where grime is clearing (e), never on the sky. s/o: cover-fit
// scale and offset in texture space. a: screen aspect, so patches stay round.
const FRAG = `precision mediump float;
uniform sampler2D d,c;uniform float t,m;uniform vec2 s,o,a;varying vec2 v;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fbm(vec2 q){float r=0.,w=.5;for(int k=0;k<5;k++){r+=w*n(q);q*=2.03;w*=.5;}return r;}
void main(){
vec2 uv=vec2(v.x,1.-v.y)*s+o;
vec3 D=texture2D(d,uv).rgb,C=texture2D(c,uv).rgb;
float g=fbm(v*a*2.6)*.8+(1.-v.y)*.2;
float k=smoothstep(g-.05,g+.05,t*1.2-.1);
float e=k*(1.-k)*clamp(length(D-C)*5.,0.,1.);
vec3 col=mix(D,C,k)+e*.32;
col=mix(col,vec3(.93,.96,1.),m*e*1.6*fbm(v*a*7.+vec2(0.,t*4.)));
gl_FragColor=vec4(col,1.);}`;

type Scene = {
  el: HTMLElement;
  canvas: HTMLCanvasElement;
  clean: HTMLImageElement;
  dirty: HTMLImageElement;
  focus: number;
  gl?: WebGLRenderingContext;
  u?: Record<string, WebGLUniformLocation | null>;
  state: "idle" | "loading" | "gl" | "fade";
  t: number;
  mist: number;
  drawn: string;
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const out = (n: number) => 1 - (1 - n) ** 3;

function texture(gl: WebGLRenderingContext, unit: number, img: HTMLImageElement) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
}

function setupGL(sc: Scene) {
  const gl = sc.canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return false;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return false;
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  texture(gl, 0, sc.dirty);
  texture(gl, 1, sc.clean);
  sc.u = Object.fromEntries(["d", "c", "t", "m", "s", "o", "a"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.uniform1i(sc.u.d, 0);
  gl.uniform1i(sc.u.c, 1);
  sc.gl = gl;
  sc.canvas.addEventListener("webglcontextlost", () => fade(sc));
  return true;
}

function fade(sc: Scene) {
  sc.state = "fade";
  sc.el.classList.remove("gl-on");
  sc.el.classList.add("gl-off");
}

async function start(sc: Scene) {
  sc.state = "loading";
  try {
    await Promise.all([sc.clean.decode(), sc.dirty.decode()]);
    if (!setupGL(sc)) return fade(sc);
    sc.state = "gl";
    sc.drawn = "";
    draw(sc);
    sc.el.classList.add("gl-on");
  } catch {
    fade(sc);
  }
}

function draw(sc: Scene) {
  const { gl, u, canvas } = sc;
  if (!gl || !u) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  const key = `${w}x${h}:${sc.t.toFixed(4)}:${sc.mist.toFixed(3)}`;
  if (key === sc.drawn || !w || !h) return;
  sc.drawn = key;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
  // object-fit: cover, with the photo's focus point kept in frame.
  const ca = w / h;
  const ia = sc.clean.naturalWidth / sc.clean.naturalHeight;
  const sx = ca > ia ? 1 : ca / ia;
  const sy = ca > ia ? ia / ca : 1;
  gl.uniform2f(u.s, sx, sy);
  gl.uniform2f(u.o, (1 - sx) * 0.5, (1 - sy) * sc.focus);
  gl.uniform2f(u.a, ca, 1);
  gl.uniform1f(u.t, sc.t);
  gl.uniform1f(u.m, sc.mist);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

export function mountWash(els: HTMLElement[]) {
  const scenes: Scene[] = [];
  for (const el of els) {
    const canvas = el.querySelector<HTMLCanvasElement>("[data-wash-gl]");
    const clean = el.querySelector<HTMLImageElement>("[data-wash-clean]");
    const dirty = el.querySelector<HTMLImageElement>("[data-wash-dirty]");
    if (!canvas || !clean || !dirty) {
      el.classList.remove("is-armed");
      continue;
    }
    scenes.push({ el, canvas, clean, dirty, focus: Number(el.dataset.focus ?? 0.5), state: "idle", t: 0, mist: 0, drawn: "" });
  }

  let raf = 0;
  let last = performance.now();
  let lastY = scrollY;

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const moved = Math.abs(scrollY - lastY);
    lastY = scrollY;
    const vh = innerHeight;
    let again = false;

    for (const sc of scenes) {
      const r = sc.el.getBoundingClientRect();
      // Start the GL work a screen ahead, so the scene is ready when it arrives.
      if (sc.state === "idle" && r.top < vh * 2 && r.bottom > -vh) void start(sc);
      if (r.bottom <= 0 || r.top >= vh) continue;

      const range = Math.max(1, sc.el.offsetHeight - vh);
      const p = clamp(-r.top / range);
      sc.t = seg(p, 0.06, 0.74);
      const done = out(seg(p, 0.7, 0.86));
      sc.el.style.setProperty("--t", sc.t.toFixed(4));
      sc.el.style.setProperty("--done", done.toFixed(3));
      sc.el.classList.toggle("is-done", done > 0.02);

      // Mist rises while the scroll is washing, then settles.
      const washing = sc.t > 0 && sc.t < 1 ? clamp(moved / 8) : 0;
      sc.mist += (washing - sc.mist) * Math.min(1, dt * 6);
      if (sc.mist < 0.003) sc.mist = 0;
      else again = true;
      if (sc.state === "gl") draw(sc);
    }
    if (again) raf = requestAnimationFrame(frame);
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", () => {
    for (const sc of scenes) sc.drawn = "";
    kick();
  });
  kick();
}
