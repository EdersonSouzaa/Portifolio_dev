// Usado na página inicial e nas páginas dos projetos
const nav = document.querySelector('.nav');
const menu = document.getElementById('menu');
const menuBtn = document.querySelector('.menu-btn');

// Menu do celular
function setMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
    }
});

// Brilho da borda dos cartões acompanha o mouse
document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.card');
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - box.left}px`);
    card.style.setProperty('--my', `${e.clientY - box.top}px`);
}, { passive: true });

// Luz neon viva da abertura e do rodapé (WebGL). Sem suporte, fica o degradê do CSS.
// É lenta e difusa de propósito: por isso continua mesmo com "reduzir movimento" ligado,
// que segue desligando todas as outras animações do site.
function light(canvas, horizon, textEnd, ceiling) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { canvas.remove(); return; }
    const vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fragment = `
precision highp float;
uniform vec2 r; uniform float t; uniform float h; uniform float s; uniform vec3 m;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }
vec3 veil(vec2 p, float k, vec3 low, vec3 high, float reach){
  // a cortina balança: quanto mais alto, mais ela se curva
  float up = max(p.y - h, 0.);
  p.x += sin(up * 3.2 - t * .32 + k * 2.3) * (.018 + up * .07) + sin(t * .13 + k * 1.7) * .05;
  float w = fbm(vec2(p.x * 1.3 + k * 5.7, t * .022 + k * 2.));
  float y = h + (w - .5) * .3 + sin(p.x * 1.7 + k * 2.1 + t * .17) * .05 - p.x * p.x * .1;
  float d = p.y - y;
  float g = d > 0. ? exp(-d / reach) : exp(d * 46.);
  float q = fbm(vec2(p.x * 6. + w * 7. + k * 9., t * .045 + k));
  float rays = .12 + 3.1 * q * q * q + .5 * q;
  // a luz sobe pelos raios e cada véu respira no seu ritmo
  float flow = 1. + .2 * sin(d * 8. - t * .7 + w * 9. + k * 2.);
  float breath = .9 + .14 * sin(t * .38 + k * 2.1 + p.x * 1.4);
  return mix(low, high, smoothstep(0., reach * 1.5, d)) * g * rays * flow * breath;
}
void main(){
  vec2 p = vec2((gl_FragCoord.x - .5 * r.x) / s, gl_FragCoord.y / s);
  vec3 c = vec3(.0196, .0196, .0235);
  c += veil(p, 0., vec3(.10, .62, 1.), vec3(.05, .20, .90), .20) * .95;
  c += veil(p, 1., vec3(.36, .30, 1.), vec3(.42, .10, .85), .27) * .80;
  c += veil(p, 2., vec3(.0, .85, .95), vec3(.06, .30, .95), .11) * .55;
  c *= 1. - .55 * smoothstep(.25, .85, abs(p.x));
  c = 1. - exp(-c * 1.3);
  // teto de brilho atrás dos textos, para continuarem legíveis nos picos de luz
  float text = smoothstep(m.x - m.y, m.x, p.y) * (1. - smoothstep(.36, .56, abs(p.x)));
  float lum = dot(c * c, vec3(.2126, .7152, .0722));
  float over = lum / mix(.8, m.z, text);
  c *= pow(1. + over * over * over * over, -.125);
  c += (hash(gl_FragCoord.xy) - .5) / 90.;
  gl_FragColor = vec4(c, 1.);
}`;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const at = (name) => gl.getUniformLocation(program, name);
    const u = { r: at('r'), t: at('t'), h: at('h'), s: at('s'), m: at('m') };
    let request = 0;
    let last = 0;

    function draw(ms) {
        gl.uniform1f(u.t, ms / 1000 + 20);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function resize() {
        // metade da resolução: a luz é difusa e assim pesa pouco
        const q = .5;
        const w = canvas.clientWidth;
        const H = canvas.clientHeight;
        canvas.width = Math.round(w * q);
        canvas.height = Math.round(H * q);
        const scale = Math.min(Math.max(w, 620), 1500) * q;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.r, canvas.width, canvas.height);
        gl.uniform1f(u.s, scale);
        gl.uniform1f(u.h, horizon(H, scale / q) * q / scale);
        gl.uniform3f(u.m, textEnd(H) * q / scale, 200 * q / scale, ceiling);
        draw(last);
    }
    function frame(ms) {
        // cerca de 30 quadros por segundo bastam para um movimento lento
        if (ms - last > 30) { last = ms; draw(ms); }
        request = requestAnimationFrame(frame);
    }
    new ResizeObserver(resize).observe(canvas);
    // só gasta energia enquanto a luz está na tela
    new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(request);
        if (entry.isIntersecting) request = requestAnimationFrame(frame);
    }).observe(canvas);
}
