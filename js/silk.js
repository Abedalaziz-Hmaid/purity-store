// ستان وورق تغليف بحركة قماش حقيقية للهدية (WebGL خفيف بدون مكتبات).
// الشرايط شبكة نقط بتنحسب عليها الجاذبية والهوا، والورقة قطعة وحدة بتلتف من الزاوية وبتنشال.
window.Silk = (() => {
'use strict';
const V3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const PROJ = `uniform vec2 uR;uniform vec4 uSh;const float P=1500.;
vec4 proj(vec3 p){if(uSh.w>.5){p.xy+=p.z*uSh.xy+vec2(uSh.z,uSh.z*1.4);p.z=0.;}p.z=min(p.z,P*.72);vec2 c=uR*.5;p.xy=(p.xy-c)*(P/(P-p.z))+c;return vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,-p.z/2400.,1.);}`;
const LIGHT = `precision highp float;const vec3 L1=vec3(-.36,-.52,.775),L2=vec3(.72,.12,.683);`;
// الستان: لون الشريطة نفسه وهي مشدودة، ولما تتحرك بتطلع اللمعة والعتمة من طيّاتها
const RV = `attribute vec3 aP,aN,aT;attribute vec2 aU;varying vec3 vN,vT;varying vec2 vU;varying float vZ;${PROJ}void main(){vN=aN;vT=aT;vU=aU;vZ=aP.z;gl_Position=proj(aP);}`;
const RF = `${LIGHT}uniform sampler2D uX;uniform vec4 uSh;uniform float uM,uF;uniform vec3 uE;varying vec3 vN,vT;varying vec2 vU;varying float vZ;
float sp(vec3 L,vec3 N,vec3 T,vec3 B,float a,float b){vec3 H=normalize(L+vec3(0.,0.,1.));float n=max(dot(H,N),.05),t=dot(H,T)/a,w=dot(H,B)/b;return exp(-(t*t+w*w)/(n*n))*smoothstep(-.1,.35,dot(L,N));}
void main(){if(uE.z>0.&&min(vU.x-uE.x,uE.y-vU.x)<uE.z*(1.-abs(2.*vU.y-1.)))discard;if(uSh.w>.5){gl_FragColor=vec4(1./(1.+max(vZ,0.)/260.));return;}
vec3 N=normalize(vN)*uF,T=normalize(vT);float back=step(N.z,0.);N*=1.-2.*back;vec3 B=normalize(cross(N,T));
float u=vU.x*21.,v=vU.y,w=sin(u+2.2*sin(v*3.1+u*.31))*.6+sin(u*2.3-v*5.+1.7*sin(u*.7))*.4;N=normalize(N+(T*.05*w+B*.10*sin(u*.8+v*7.+w))*uM);
vec3 c=mix(texture2D(uX,vec2(vU.x,v)).rgb,vec3(.945,.352,.585),uM*.72);
float d=(dot(N,L1)*.5+.5)/(L1.z*.5+.5),e=max(dot(N,L2),0.)/L2.z;d=mix(d,d*.8+e*.2,.6);d=pow(clamp(d,.0,1.3),2.1);d=mix(1.,d,uM);
float m=min(d,1.);vec3 k=c*vec3(pow(m,.60),pow(m,1.30),pow(m,1.02));k=mix(k,vec3(1.,.70,.82),max(d-1.,0.)*.8*uM);k=mix(k,c*vec3(.62,.16,.36),(1.-clamp(d,0.,1.))*.35);k*=1.-.10*back*uM;
float s=sp(L1,N,T,B,.42,.17)*.85+sp(L2,N,T,B,.5,.2)*.35;k=mix(k,vec3(1.,.835,.905),clamp(s*.72,0.,.9)*uM);
k*=1.-.20*smoothstep(.955,1.,v);k+=.07*smoothstep(.03,0.,v);gl_FragColor=vec4(k,1.);}`;
// الورقة: قطعة وحدة. uS = خط اللفّة، واللي بعده بيلتف على أسطوانة وبيقلب لجوّا
const PV = `attribute vec2 aG;uniform vec2 uD,uO;uniform vec4 uK;varying vec3 vN,vA,vB;varying vec2 vQ;varying float vC,vZ;${PROJ}
float cu(vec2 q){float w=dot(q-uO,vec2(-uD.y,uD.x));return dot(q-uO,uD)-uK.x-30.*sin(w*.0052+1.+uK.w*1.3)-13.*sin(w*.0131+uK.w*2.6);}
vec3 df(vec2 q){float u=cu(q);if(u<=0.)return vec3(q,0.);float w=dot(q-uO,vec2(-uD.y,uD.x)),r=uK.y*(1.+.32*sin(w*.0043+2.+uK.w)),a=u/r,s,z,l=max(u-r*uK.z,0.);a=min(a,uK.z);s=r*sin(a)+l*cos(uK.z);z=r*(1.-cos(a))+l*sin(uK.z);
float f=smoothstep(0.,320.,u);z+=f*(26.*sin(w*.011+u*.006-uK.w*5.)+15.*sin(u*.017+w*.006+uK.w*4.));s+=f*14.*sin(w*.014-uK.w*3.);return vec3(q+uD*(s-u),max(z,0.));}
void main(){vec2 q=aG;vec3 p=df(q);vA=(df(q+vec2(3.,0.))-df(q-vec2(3.,0.)))/6.;vB=(df(q+vec2(0.,3.))-df(q-vec2(0.,3.)))/6.;vN=cross(vA,vB);vQ=q;vC=cu(q);vZ=p.z;gl_Position=proj(p);}`;
const PF = `${LIGHT}uniform sampler2D uX,uY;uniform vec4 uSh;uniform vec2 uR,uPart;uniform vec3 uBk;varying vec3 vN,vA,vB;varying vec2 vQ;varying float vC,vZ;
void main(){if(vC<uPart.x||vC>uPart.y)discard;if(uSh.w>.5){gl_FragColor=vec4(.95/(1.+vZ/420.));return;}
vec3 N=normalize(vN);float back=step(N.z,0.);float up=smoothstep(-40.,190.,vC);vec2 g=(texture2D(uY,vQ/620.).rg-.5)*2.;N=normalize(N-(normalize(vA)*g.x+normalize(vB)*g.y)*(.035+.34*up));N*=1.-2.*back;
vec3 c=mix(texture2D(uX,vQ/88.).rgb,uBk,back);float d=(dot(N,L1)*.5+.5)/(L1.z*.5+.5),e=max(dot(N,L2),0.)/L2.z;d=mix(d,e,.18);d=pow(clamp(d,0.,1.16),1.5);
float m=min(d,1.);c=c*vec3(pow(m,.30),pow(m,.95),pow(m,.62))+max(d-1.,0.)*.5*up;vec3 H=normalize(L1+vec3(0.,0.,1.));c+=.16*up*(1.-back)*pow(max(dot(N,H),0.),26.);gl_FragColor=vec4(min(c,1.),1.);}`;
const QV = `attribute vec2 aG;varying vec2 v;void main(){v=aG;gl_Position=vec4(aG*2.-1.,0.,1.);}`;
const BF = `precision mediump float;uniform sampler2D uX;uniform vec2 uD;varying vec2 v;void main(){float s=texture2D(uX,v).a*.2;s+=(texture2D(uX,v+uD).a+texture2D(uX,v-uD).a)*.175;s+=(texture2D(uX,v+uD*2.1).a+texture2D(uX,v-uD*2.1).a)*.12;s+=(texture2D(uX,v+uD*3.3).a+texture2D(uX,v-uD*3.3).a)*.07;s+=(texture2D(uX,v+uD*4.6).a+texture2D(uX,v-uD*4.6).a)*.035;gl_FragColor=vec4(s);}`;
const SF = `precision mediump float;uniform sampler2D uX;uniform float uM;varying vec2 v;void main(){float a=texture2D(uX,v).a*uM;gl_FragColor=vec4(vec3(.43,.06,.24)*a,a);}`;

/* ---------- شريطة قماش ---------- */
const J = 4, SUB = 4, UP = 3, DT = 1 / 240; // 4 نقط بالعرض، وبنّعّمها للرسم
function strip(at, n, o) { // at(سطر, عمود -.5...5) -> [x,y,z]
  const N = n * J, p = new Float32Array(N * 3), q = new Float32Array(N * 3), pin = new Uint8Array(n), C = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < J; j++) { const a = at(i, j / (J - 1) - .5), k = (i * J + j) * 3; p[k] = q[k] = a[0]; p[k + 1] = q[k + 1] = a[1]; p[k + 2] = q[k + 2] = a[2]; }
  const da = o.step, dc = o.w / (J - 1), sh = Math.hypot(da, dc), add = (i, j, a, b, L, s) => { if (a < n && b >= 0 && b < J) C.push((i * J + j) * 3, (a * J + b) * 3, L, s); };
  for (let i = 0; i < n; i++) for (let j = 0; j < J; j++) { add(i, j, i + 1, j, da, 1); add(i, j, i, j + 1, dc, 1); add(i, j, i + 1, j + 1, sh, .6); add(i, j, i + 1, j - 1, sh, .6); add(i, j, i + 2, j, da * 2, .035); add(i, j, i, j + 2, dc * 2, .10); add(i, j, i + 4, j, da * 4, .012); }
  const R = (n - 1) * UP + 1, K = (J - 1) * SUB + 1, S = { p, q, pin, C: new Float32Array(C), n, N, R, K, o, live: false, age: 0, seed: o.seed || 0, vb: new Float32Array(R * K * 11), dirty: true };
  const ix = new Uint16Array((R - 1) * (K - 1) * 6); let t = 0; for (let i = 0; i < R - 1; i++) for (let j = 0; j < K - 1; j++) { const a = i * K + j; ix[t++] = a; ix[t++] = a + 1; ix[t++] = a + K; ix[t++] = a + 1; ix[t++] = a + K + 1; ix[t++] = a + K; } S.ix = ix; return S;
}
function step(S, G, T) {
  const { p, q, C, n, pin, o } = S, dt2 = DT * DT; S.age += DT; const e = Math.max(0, S.age); S.move?.(S, e);
  for (let i = 0; i < n; i++) {
    if (pin[i]) continue; const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
    for (let j = 0; j < J; j++) {
      const k = (i * J + j) * 3, a = (i0 * J + j) * 3, b = (i1 * J + j) * 3, c = (i * J + Math.max(0, j - 1)) * 3, d = (i * J + Math.min(J - 1, j + 1)) * 3;
      const ax = p[b] - p[a], ay = p[b + 1] - p[a + 1], az = p[b + 2] - p[a + 2], bx = p[d] - p[c], by = p[d + 1] - p[c + 1], bz = p[d + 2] - p[c + 2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const x = p[k], y = p[k + 1], z = p[k + 2], vx = (x - q[k]) / DT, vy = (y - q[k + 1]) / DT, vz = (z - q[k + 2]) / DT, f = S.seed;
      const wx = o.wind * (Math.sin(y * .011 + T * 5.1 + f) + .7 * Math.sin(y * .023 - x * .009 - T * 7.3 + f * 2)), wy = o.wind * .5 * Math.sin(x * .013 + T * 4.7 + f), wz = o.wind * (1.1 * Math.sin(x * .016 + y * .014 + T * 6.2 + f) + .8 * Math.sin(y * .031 - T * 8.1 + x * .01));
      const rn = (vx - wx) * nx + (vy - wy) * ny + (vz - wz) * nz, dr = Math.min(o.drag, .4 / DT); // الهوا بيقاوم وجه القماش مش حرفه، ومنه بتيجي الرفرفة
      const fx = -dr * rn * nx - .55 * vx, fy = G - dr * rn * ny - .55 * vy, fz = -dr * rn * nz - .8 * vz;
      p[k] = x + vx * DT + fx * dt2; p[k + 1] = y + vy * DT + fy * dt2; p[k + 2] = z + vz * DT + fz * dt2; q[k] = x; q[k + 1] = y; q[k + 2] = z;
    }
  }
  const L = C.length;
  for (let it = 0; it < 9; it++) for (let m = 0; m < L; m += 4) {
    const a = C[m], b = C[m + 1], dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l = Math.hypot(dx, dy, dz) || 1, wa = pin[(a / 12) | 0] ? 0 : 1, wb = pin[(b / 12) | 0] ? 0 : 1, w = wa + wb; if (!w) continue;
    const g = (l - C[m + 2]) / l * C[m + 3] / w; p[a] += dx * g * wa; p[a + 1] += dy * g * wa; p[a + 2] += dz * g * wa; p[b] -= dx * g * wb; p[b + 1] -= dy * g * wb; p[b + 2] -= dz * g * wb;
  }
  for (let k = 2; k < p.length; k += 3) if (p[k] < o.z) { p[k] = o.z; } else if (p[k] > 620) p[k] = 620; // سطح العلبة من ورا
  S.peg && S.peg(S, e); S.dirty = true;
}
// تنعيم كاتمول-روم بالعرض وبالطول، وبعده اتجاه كل نقطة للإضاءة
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
let tmp = new Float32Array(0);
function skin(S) {
  if (!S.dirty) return; S.dirty = false; const { p, n, R, K, vb, o } = S; if (tmp.length < n * K * 3) tmp = new Float32Array(n * K * 3); const m = tmp;
  const id = (v, M) => v < 0 ? 0 : v > M ? M : v;
  for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const f = Math.min((k / SUB) | 0, J - 2), t = k / SUB - f, r = i * J; for (let c = 0; c < 3; c++) { const b = p[(r + f) * 3 + c], d = p[(r + f + 1) * 3 + c], a = f ? p[(r + f - 1) * 3 + c] : 2 * b - d, e = f < J - 2 ? p[(r + f + 2) * 3 + c] : 2 * d - b; m[(i * K + k) * 3 + c] = cr(a, b, d, e, t); } }
  for (let i = 0; i < R; i++) { const f = Math.min((i / UP) | 0, n - 2), t = i / UP - f, a = id(f - 1, n - 1) * K, b = f * K, d = (f + 1) * K, e = id(f + 2, n - 1) * K; for (let k = 0; k < K; k++) { const v = (i * K + k) * 11; for (let c = 0; c < 3; c++) vb[v + c] = cr(m[(a + k) * 3 + c], m[(b + k) * 3 + c], m[(d + k) * 3 + c], m[(e + k) * 3 + c], t); vb[v + 9] = o.u0 + i / UP * o.step / o.per; vb[v + 10] = k / (K - 1); } }
  for (let i = 0; i < R; i++) for (let k = 0; k < K; k++) {
    const v = (i * K + k) * 11, a = (id(i - 1, R - 1) * K + k) * 11, b = (id(i + 1, R - 1) * K + k) * 11, c = (i * K + id(k - 1, K - 1)) * 11, d = (i * K + id(k + 1, K - 1)) * 11;
    const ax = vb[b] - vb[a], ay = vb[b + 1] - vb[a + 1], az = vb[b + 2] - vb[a + 2], bx = vb[d] - vb[c], by = vb[d + 1] - vb[c + 1], bz = vb[d + 2] - vb[c + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; vb[v + 3] = x / l; vb[v + 4] = y / l; vb[v + 5] = z / l; l = Math.hypot(ax, ay, az) || 1; vb[v + 6] = ax / l; vb[v + 7] = ay / l; vb[v + 8] = az / l;
  }
}

/* ---------- مشهد: لوحة وحدة عليها شرايط، وممكن ورقة ---------- */
function scene(cv, { paper } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true }); if (!gl) return null;
  const prog = (v, f, at) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(P, h); } at.forEach((a, i) => gl.bindAttribLocation(P, i, a)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error('link'); const U = {}; return { P, u: n => n in U ? U[n] : U[n] = gl.getUniformLocation(P, n) }; };
  const rib = prog(RV, RF, ['aP', 'aN', 'aT', 'aU']), blur = prog(QV, BF, ['aG']), shade = prog(QV, SF, ['aG']), pap = paper && prog(PV, PF, ['aG']);
  const buf = (d, t = gl.ARRAY_BUFFER, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u); return b; }, quad = buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
  const tex = (src, rep) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; };
  let W = 0, H = 0, D = 1, fb = [], grid = null, strips = []; const X = { M: 0, peel: null, time: 0, sh: .34 };
  X.size = () => { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D); fb.forEach(f => { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t); }); const w = Math.ceil(W / 4), h = Math.ceil(H / 4);
    fb = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (paper) { const m = 30, a = Math.min(150, Math.ceil((W + 2 * m) / 13)), b = Math.min(150, Math.ceil((H + 2 * m) / 13)), g = new Float32Array((a + 1) * (b + 1) * 2), ix = new Uint16Array(a * b * 6); let t = 0; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { g[t++] = -m + (W + 2 * m) * i / a; g[t++] = -m + (H + 2 * m) * j / b; } t = 0; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; ix[t++] = k; ix[t++] = k + 1; ix[t++] = k + a + 1; ix[t++] = k + 1; ix[t++] = k + a + 2; ix[t++] = k + a + 1; } grid = { v: buf(g), i: buf(ix, gl.ELEMENT_ARRAY_BUFFER), n: ix.length }; }
    return [W, H]; };
  X.tex = tex; X.set = a => { strips.forEach(s => { gl.deleteBuffer(s.gv); gl.deleteBuffer(s.gi); }); strips = a; for (const s of a) { s.gv = gl.createBuffer(); s.gi = buf(s.ix, gl.ELEMENT_ARRAY_BUFFER); } }; X.strips = () => strips;
  X.step = dt => { X.time += dt; let k = Math.min(10, Math.round(dt / DT)); while (k--) for (const s of strips) if (s.live) step(s, 2.35 * Math.min(H, 1000), X.time - (k * DT)); };
  const attr = (n, sz, st, of) => { for (let i = 0; i < 4; i++) i < n ? (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, sz[i], gl.FLOAT, false, st, of[i])) : gl.disableVertexAttribArray(i); };
  const ribbons = sh => { gl.useProgram(rib.P); gl.uniform2f(rib.u('uR'), W, H); gl.uniform4f(rib.u('uSh'), .30, .46, 3, sh ? 1 : 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(rib.u('uX'), 0);
    for (const s of strips) { if (s.gone) continue; if (!sh) gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, s.gv); if (!sh || s.up !== s.age) { gl.bufferData(gl.ARRAY_BUFFER, s.vb, gl.DYNAMIC_DRAW); s.up = s.age; } attr(4, [3, 3, 3, 2], 44, [0, 12, 24, 36]); gl.uniform1f(rib.u('uM'), s.m ?? X.M); gl.uniform1f(rib.u('uF'), s.o.face); gl.uniform3f(rib.u('uE'), s.o.u0, s.o.u0 + (s.n - 1) * s.o.step / s.o.per, s.o.cut || 0); gl.bindTexture(gl.TEXTURE_2D, s.o.tex); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.gi); gl.drawElements(gl.TRIANGLES, s.ix.length, gl.UNSIGNED_SHORT, 0); } };
  const sheet = (sh, a, b) => { const c = X.peel; gl.useProgram(pap.P); gl.uniform2f(pap.u('uR'), W, H); gl.uniform4f(pap.u('uSh'), .20, .30, 5, sh ? 1 : 0); gl.uniform2f(pap.u('uPart'), a, b); gl.uniform2f(pap.u('uD'), c.d[0], c.d[1]); gl.uniform2f(pap.u('uO'), c.o[0], c.o[1]); gl.uniform4f(pap.u('uK'), c.s, c.r, c.th, c.t); gl.uniform3f(pap.u('uBk'), .985, .925, .950); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, paper.crumple); gl.uniform1i(pap.u('uY'), 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, paper.front); gl.uniform1i(pap.u('uX'), 0); gl.bindBuffer(gl.ARRAY_BUFFER, grid.v); attr(1, [2], 0, [0]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid.i); gl.drawElements(gl.TRIANGLES, grid.n, gl.UNSIGNED_SHORT, 0); };
  const flat = (p, t) => { gl.useProgram(p.P); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u('uX'), 0); gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(1, [2], 0, [0]); };
  X.draw = () => {
    for (const s of strips) if (!s.gone) skin(s); const lift = paper && X.peel.on;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[0].f); gl.viewport(0, 0, fb[0].w, fb[0].h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); ribbons(1); if (lift) sheet(1, 6, 1e6);
    gl.disable(gl.BLEND); for (const [i, x, y] of [[1, 1, 0], [0, 0, 1]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb[i].f); flat(blur, fb[1 - i].t); gl.uniform2f(blur.u('uD'), x / fb[0].w, y / fb[0].h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    if (paper) sheet(0, -1e6, lift ? 1.5 : 1e6);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); flat(shade, fb[0].t); gl.uniform1f(shade.u('uM'), X.sh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    if (lift) sheet(0, 0, 1e6); ribbons(0);
  };
  X.gl = gl; X.paper = p => paper = p; X.free = () => gl.getExtension('WEBGL_lose_context')?.loseContext(); return X;
}

/* ---------- الهدية ---------- */
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function crumple(n = 512) { // تجعيد ورق: وجوه صغيرة كل وجه إله ميل، وبينهم طيّات حادة
  const g = new Float32Array(n * n * 2), O = new Uint8ClampedArray(n * n * 4).fill(255); let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (const [m, w] of [[4, .62], [9, .34], [19, .12]]) {
    const T = Array.from({ length: m * m }, () => [rnd(), rnd(), rnd() * 1.6 - .8, rnd() * 1.6 - .8]);
    for (let y = 0; y < n; y++) { if (!(y & 63)) await new Promise(ok => setTimeout(ok)); /* ع دفعات حتى ما تعلّق الصفحة */ for (let x = 0; x < n; x++) {
      const u = x / n * m, v = y / n * m, i = u | 0, j = v | 0; let best = 9, bx = 0, by = 0, t = T[0];
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const c = T[((j + b + m) % m) * m + (i + a + m) % m], dx = i + a + c[0] - u, dy = j + b + c[1] - v, d = dx * dx + dy * dy; if (d < best) { best = d; bx = dx; by = dy; t = c; } }
      const o = (y * n + x) * 2; g[o] += w * (t[2] - bx * .5); g[o + 1] += w * (t[3] - by * .5);
    } }
  }
  const M = n - 1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 2; c++) { let q = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) q += g[((y + b & M) * n + (x + a & M)) * 2 + c]; O[(y * n + x) * 4 + c] = 127.5 + q / 9 * 127; }
  return paint(n, n, c => c.putImageData(new ImageData(O, n, n), 0, 0));
}
async function make({ back, front, blush, img, pics = {}, lost }) {
  const [vi, hi, cr2] = await Promise.all([picture(pics.v || img + 'v.webp'), picture(pics.h || img + 'h.webp'), crumple()]);
  const A = scene(back, { paper: {} }), B = A && scene(front); if (!A || !B) throw Error('webgl');
  const long = (im, turn) => paint(1024, 128, c => { if (turn) { c.translate(0, 128); c.rotate(-Math.PI / 2); c.scale(-1, 1); c.translate(-128, 0); c.drawImage(im, 0, 0, 128, 1024); } else c.drawImage(im, 0, 0, 1024, 128); });
  const pat = paint(256, 256, c => { c.fillStyle = blush; c.fillRect(0, 0, 256, 256); c.scale(256 / 88, 256 / 88); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(new Path2D('M22 22C14 11 3 12 4 19s11 7 18 3c7 4 17 4 18-3s-10-8-18 3zM66 66c-8-11-19-10-18-3s11 7 18 3c7 4 17 4 18-3s-10-8-18 3z')); for (const [x, y] of [[66, 22], [22, 66]]) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); } });
  const lv = long(vi, true), lh = long(hi), tv = A.tex(lv, true), th = A.tex(lh, true), tb = B.tex(lv, true); A.paper({ front: A.tex(pat, true), crumple: A.tex(cr2, true) });
  let dead = false; for (const c of [back, front]) c.addEventListener('webglcontextlost', () => { if (!dead) { dead = true; cancelAnimationFrame(raf); lost?.(); } });
  let W, H, on = false, t0 = 0, raf = 0, last = 0, stage = 0; const Z = {};
  function lay() {
    [W, H] = A.size(); B.size(); const w = 58, per = 1484 / 116 * w, cy = H * .42, st = 17, ex = 90; Z.g = Math.min(W, 900) * .20; Z.x = ex + Z.g;
    // الطويلة من فوق لتحت، والعريضة فوقها، وكل وحدة فيها زيادة برّا الشاشة
    const nv = Math.ceil((H + 2 * ex) / st) + 1, nh = Math.ceil((W + 2 * Z.x) / st) + 1;
    Z.v = strip((i, c) => [W / 2 + c * w, -ex + i * st, 2], nv, { w, step: st, per, u0: -ex / per, tex: tv, face: -1, z: 2, wind: 260, drag: 9, seed: 1.3 });
    Z.h = strip((i, c) => [-Z.x + i * st, cy + c * w, 5], nh, { w, step: st, per, u0: (-Z.x - W / 2) / per + .5, tex: th, face: 1, z: 5, wind: 230, drag: 8, seed: 4.1 });
    A.set([Z.v, Z.h]); A.M = 0; A.time = 0;
    A.peel = { on: false, d: V3(.62, -.78, 0), o: [W / 2, H / 2], s: 1e5, r: 70, th: 2.7, t: 0 }; B.set([]); on = false; stage = 0;
  }
  // شريطة الفيونكة بعد ما تنحلّ العقدة: قطعة وحدة متعلّقة من نصها وذيلينها لتحت
  function loose() {
    const k = Math.min(440, W) / 440, w = 74 * k, st = 17 * k, L = 400 * k, n = Math.ceil(2 * L / st) + 1, m = (n - 1) / 2, cx = W / 2, cy = H * .42, r = 13 * k;
    Z.b = strip((i, c) => { const s = (i - m) * st, a = Math.abs(s), f = s < 0 ? 1 : -1, arc = r * Math.PI / 2; let y, z; if (a < arc) { y = cy - r * Math.cos(a / r); z = 16 + r + f * r * Math.sin(a / r); } else { y = cy + a - arc; z = 16 + r + f * r; } const q = clamp((y - cy) / L, 0, 1), side = f > 0 ? -1 : 1, open = .34 + .66 * ease(q * 1.7); return [cx + side * (26 * k * Math.pow(q, .8) + 20 * k * q) + c * w * open, y, z + Math.cos(c * 9 + s * .02) * 7 * k * (1 - open)]; }, n, { w, step: st, per: 12.79 * w, u0: 0, tex: tb, face: 1, z: 10, wind: 300, drag: 7, seed: 2.2, cut: .032 });
    B.set([Z.b]); B.M = 1; B.sh = .30; B.time = 0; Z.b.live = true;
    // بتسحب من ذيلها الشمال وبتنزلق عن مكان العقدة، وبعدها بتطيح لحالها
    Z.b.peg = (S, e) => { if (e > .30) return; const p = S.p, R = r * .9; for (let q = 0; q < p.length; q += 3) { const dy = p[q + 1] - cy, dz = p[q + 2] - (16 + r), l = Math.hypot(dy, dz); if (l < R && l > .01 && Math.abs(p[q] - cx) < 90 * k) { p[q + 1] = cy + dy / l * R; p[q + 2] = 16 + r + dz / l * R; } } };
    for (let i = 0; i < Z.b.n; i++) for (let j = 0; j < J; j++) { const q = (i * J + j) * 3; Z.b.q[q + 1] -= (i < m ? 1 : -.35) * 520 * k * DT; Z.b.q[q] -= (i < m ? -1 : 1) * 60 * DT; }
  }
  const drag = (S, i, f) => { S.pin[i] = 1; for (let j = 0; j < J; j++) { const k = (i * J + j) * 3; const a = f(j); for (let c = 0; c < 3; c++) S.p[k + c] = S.q[k + c] = a[c]; } };
  function release() {
    if (on) return; on = true; t0 = last = 0; stage = 1; loose(); const w = 58, cy = H * .42, ex = 90, nv = Z.v.n, nh = Z.h.n;
    const jig = (S, a) => { for (let i = 1; i < S.n - 1; i++) for (let j = 0; j < J; j++) { const k = (i * J + j) * 3; S.p[k + 2] += a * (1 + Math.sin(i * .55 + S.seed) + .5 * Math.sin(i * 1.3 + j)); } }; jig(Z.v, 1.6); jig(Z.h, 1.6); Z.v.live = Z.h.live = true;
    // الطويلة: راسها بينزل وتحتها لسا ماسك، فبتتكوّم أمواج، وبعدها بتطيح
    Z.v.move = (S, e) => { if (e < .40) { const k = ease(e / .5); drag(S, 0, j => [W / 2 + (j / (J - 1) - .5) * w * Math.cos(k * 1.1) + 34 * k * Math.sin(e * 9), -ex + H * .42 * k * k, 2 + 90 * k]); } else S.pin[0] = 0; if (e < .20) S.pin[nv - 1] = 1; else S.pin[nv - 1] = 0; };
    // العريضة: بترتخي من النص، بعدين طرفها اليمين بيفلت وبتتمرجح وبتقع
    Z.h.move = (S, e) => { const k = ease(e / .5), g = Z.g, x0 = -Z.x; if (e < .62) drag(S, 0, j => [x0 + g * k, cy + (j / (J - 1) - .5) * w, 5 + 20 * k]); else S.pin[0] = 0; if (e < .36) drag(S, nh - 1, j => [x0 + (nh - 1) * 17 - g * k, cy + (j / (J - 1) - .5) * w, 5 + 20 * k]); else S.pin[nh - 1] = 0; };
  }
  const PEEL0 = .60, PEEL = 1.70; // متى بتبدأ الورقة تنشال، وقديش بتاخذ
  function tick(dt) { // بترجع false لما يخلص كل إشي
    t0 += dt; A.M = ease(t0 / .16); A.step(dt); B.step(dt); const e = (t0 - PEEL0) / PEEL, R = Math.hypot(W, H);
    if (e > 0) { const k = clamp(e, 0, 1), m = k * (.35 + .65 * k) * (1.25 - .25 * k), a = -.90 - .30 * k; A.peel.on = true; A.peel.d = [Math.cos(a), Math.sin(a)]; const c = Math.abs(A.peel.d[0]) * W / 2 + Math.abs(A.peel.d[1]) * H / 2; A.peel.s = c + 60 - m * (2 * c + 150 + R * .16); A.peel.r = 46 + 40 * k + Math.min(W, 900) * .04; A.peel.th = 2.2 + .55 * ease(k * 2.5); A.peel.t = t0; }
    for (const s of [Z.v, Z.h, Z.b]) { let y = 1e9; for (let q = 1; q < s.p.length; q += 12) y = Math.min(y, s.p[q]); s.gone = y > H + 60; }
    A.draw(); B.draw(); return e < 1;
  }
  function run(done) { release(); const f = n => { const dt = last ? Math.min((n - last) / 1000, .042) : 1 / 60; last = n; tick(dt) ? raf = requestAnimationFrame(f) : done?.(); }; raf = requestAnimationFrame(f); }
  function rest() { cancelAnimationFrame(raf); lay(); A.draw(); B.draw(); }
  rest(); const fit = () => { if (!on) rest(); }; addEventListener('resize', fit);
  return { rest, run, release, tick, get on() { return on; }, stop() { dead = true; removeEventListener('resize', fit); cancelAnimationFrame(raf); A.free(); B.free(); } };
}
return { make };
})();
