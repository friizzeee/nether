/* La mer et les bougies, en WebGL 2, sans bibliothèque.
   La cire vient de Blender, une image par lumière. La page les remélange en direct : couleur du ciel, force de chaque flamme.
   Repère d'une scène : x vers la droite et y vers le haut, en pixels CSS, y = 0 à la surface de l'eau. */
"use strict";
const Mer = (() => {
  const COMMUN = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uR; uniform float uD, uT, uH, uB, uK, uVague, uFonce, uPortee, uSerre; uniform vec3 uC[4]; uniform vec3 uEau, uF; uniform vec4 uG[8]; // uF : la fenêtre où l'on peint, son milieu, son haut, son bas
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 bd(vec2 x){ // bruit de valeur et ses deux pentes
  vec2 i = floor(x), f = fract(x), u = f*f*f*(f*(f*6.-15.)+10.), du = 30.*f*f*(f*(f-2.)+1.);
  float a = h1(i), b = h1(i+vec2(1,0)), c = h1(i+vec2(0,1)), d = h1(i+vec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y, du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx)); }
vec3 ciel(float h){ // h : 0 à l'horizon, 1 en haut
  h = clamp(h * uSerre, 0., 1.); vec3 c = mix(uC[0], uC[1], smoothstep(0., .17, h)); c = mix(c, uC[2], smoothstep(.07, .42, h)); return mix(c, uC[3], smoothstep(.34, 1., h)); }
/* p : pixels CSS depuis le coin haut gauche. Le point de l'eau, en unités de scène, vu en perspective. */
vec2 sol(vec2 p){ float z = max(uB - uH, 6.) / max(p.y - uH, .6); return vec2((p.x - uF.x) / uK * z, z); }
vec2 pente(vec2 p){
  vec2 s = sol(p); float loin = clamp(1.5 / s.y, 0., 1.); vec2 q = vec2(s.x, s.y * 1.0);
  vec2 g = bd(q * vec2(1.5, 4.6) + vec2(uT * .10, uT * .30)).yz * vec2(.42, .85) + bd(q * vec2(3.4, 13.) + vec2(-uT * .17, uT * .55)).yz * vec2(.34, .62) + bd(q * vec2(7.5, 34.) + vec2(uT * .26, -uT * .9)).yz * vec2(.20, .46) * loin + bd(q * vec2(16., 80.) + vec2(-uT * .5, uT * 1.4)).yz * vec2(.09, .30) * loin * loin;
  g *= uVague;
  for (int i = 0; i < 8; i++) { vec4 d = uG[i]; if (d.w <= 0.) continue; float a = uT - d.z; if (a < 0. || a > 5.) continue; // les ronds que laisse la souris
    vec2 v = s - d.xy; v.y *= 1.6; float r = length(v) + 1e-4, o = r - a * .62; g += v / r * sin(o * 24.) * exp(-o * o * 26.) * exp(-a * 1.15) * d.w; }
  return g; }
float grain(vec2 p){ return (h1(p + fract(uT) * 7.) + h1(p * 1.7 + 3.1) - 1.) / 255. * 1.6; }
vec3 rampe(float f){ return f * vec3(1., .62, .29) * 1.9 + pow(max(f, 0.), .60) * vec3(.30, .082, .014); } // la cire rougit en s'éloignant de la flamme
vec3 doux(vec3 c){ return c / (1. + max(max(c.r, c.g), c.b) * .18) * 1.18; }
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
`;
  const PLEIN = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0, 1); }`;
  const F_FOND = COMMUN + `uniform vec4 uS; uniform vec3 uSc; uniform vec2 uN; out vec4 o; // uS : l'astre, x, y, rayon, force. uN : nuages, étoiles
vec3 voute(vec2 p, float h){ vec3 c = ciel(h);
  if (uN.y > .002) { vec2 g = p / 44., i = floor(g); float a = h1(i), b = h1(i + 19.7); vec2 d = fract(g) - .5 - vec2(a - .5, h1(i + 7.3) - .5) * .8; c += vec3(.86, .92, 1.) * exp(-dot(d, d) * mix(3400., 1100., b)) * smoothstep(.45, 1., b) * (.72 + .28 * sin(uT * (.5 + a * 1.6) + b * 40.)) * smoothstep(.16, .5, h) * uN.y; }
  if (uN.x > .002) { float z = 1. / (h + .12); vec2 q = vec2((p.x - uF.x) / max(uF.z - uF.y, 1.) * z * .9, z * .5); // des bandes qui fuient vers l'horizon, de sa couleur
    float n = bd(q * vec2(1.1, 2.9) + vec2(uT * .010, 2.)).x * .56 + bd(q * vec2(2.7, 7.) + vec2(uT * .016, 9.)).x * .29 + bd(q * vec2(6.5, 17.) + vec2(uT * .024, 5.)).x * .15;
    c = mix(c, mix(uC[1], uC[0], .5) + uSc * uS.w * exp(-length(p - uS.xy) / (uS.z * 6.)) * .35, smoothstep(.46, .76, n) * smoothstep(.0, .05, h) * smoothstep(.50, .16, h * uSerre) * uN.x); }
  return c; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y * uD - gl_FragCoord.y) / uD; float haut = max(uH - uF.y, (uF.z - uF.y) * .5), lever = smoothstep(-uS.z, uS.z * .3, uH - uS.y); vec3 c; // lever : 0 quand l'astre est sous l'horizon
  if (p.y < uH) { c = voute(p, (uH - p.y) / haut); float d = length(p - uS.xy) - uS.z, q = max(d, 0.) / haut; c += uSc * uS.w * (smoothstep(1., -1., d) * 1.4 + (exp(-q * 7.) * .4 + exp(-q * q * 14.) * .12) * mix(.35, 1., lever)); }
  else {
    vec2 g = pente(p); float e = (p.y - uH) / haut, z = sol(p).y, f = mix(.93, uFonce, smoothstep(0., uPortee, e)); // plus on regarde à ses pieds, plus on voit le fond
    vec3 r = ciel(e * 1.1 + g.y * .060 * clamp(1.5 / z, .10, 1.)); c = mix(uEau, r, clamp(f + g.y * .07, 0., 1.));
    float x = abs(p.x - uS.x + g.x * 60. * e * 3.); c += uSc * uS.w * exp(-x / (uS.z * 1.1)) * smoothstep(.12, .9, bd(sol(p) * vec2(9., 26.) + uT * .4).x) * .9 * lever * smoothstep(haut * .7, haut * .3, uH - uS.y); // couché, ou trop haut, il ne laisse plus de chemin sur l'eau
    c = mix(c, ciel(.03), exp(-(p.y - uH) / 5.) * .6); c = mix(c, uEau, smoothstep(uF.z - max((uF.z - uB) * .55, 60.), uF.z - 1., p.y)); }
  o = vec4(srgb(c) + grain(gl_FragCoord.xy), 1); }`;

  /* Une bougie de cire. iA : x, bas, largeur, hauteur. iB : variante, noir (0 à 1), flamme (0 à 1), présence. iC : miroir, penché, longueur du reflet (0 : entier) */
  const V_CIRE = COMMUN + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; out vec2 vP; flat out vec4 vA, vB, vC;
void main(){ vA = iA; vB = iB; vC = iC; vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); float m = iC.x; float bord = m * 26. + 3.;
  float g = .17 * iA.z, h = iA.w + iA.z * .54; // place pour la mèche
  vec2 a = vec2(iA.x - iA.z * .5 - g - bord, -bord * .3), b = vec2(iA.x + iA.z * .5 + g + bord, iA.y + h + bord); vec2 p = mix(a, b, q);
  vP = vec2(p.x, m > .5 ? uB + p.y : uB - p.y); gl_Position = vec4(vP / uR * vec2(2, -2) + vec2(-1, 1), 0, 1); }`;
  const F_CIRE = COMMUN + `in vec2 vP; flat in vec4 vA, vB, vC; uniform sampler2D tB; uniform vec3 uAmb, uDos, uFeu; uniform float uForce, uAtt; out vec4 o;
float lu(float v, float k){ return pow(v, 2.2) * k; }
void main(){
  vec2 p = vP; float m = vC.x, prof = max(p.y - uB, 0.); vec2 g = pente(p);
  if (m > .5) { p += (vec2(g.x * .075, g.y * .10) * prof + vec2(g.x, 0.) * 1.6) * mix(1., .35, vB.y); } // une bougie noire est vraiment là, sous l'eau : elle ondule moins qu'un reflet
  else if (p.y > uB + g.y * .9 - .2) discard;
  float y = m > .5 ? p.y - uB : uB - p.y; vec2 q = vec2(p.x - vA.x, y - vA.y); q.x -= vC.y * q.y * q.y / max(vA.w, 1.); // le bas de l'objet à zéro
  float w = vA.z / .97, t = (vA.w - q.y) / w; vec2 u = vec2(q.x / w / 1.32 + .5, (t + .52) / 3.02); if (u.x < 0. || u.x > 1. || u.y < 0. || vA.y > 0. && q.y < 0.) discard; // la planche donne le haut, le fût s'étire
  float bas = max(t - 2.44, 0.); u.y = min(u.y, .98); float col = mod(vB.x, 4.); // quatre variantes côte à côte, blanches à gauche, noires à droite
  vec2 c4 = vec2(1. / 8., 1. / 4.), a4 = (vec2(col, 0.) + u) * c4; a4 = clamp(a4, vec2(col, 0.) * c4 + .001, vec2(col + 1., 1.) * c4 - .001); vec2 n = vec2(c4.x * 4., 0.), r = vec2(0., c4.y);
  float A = texture(tB, a4).r, z = 1. / max(A, .3); // très fine, la bougie se mélange au noir de la planche : on lui rend sa part
  float C = lu(texture(tB, a4 + r).r * z, 1.05), D = lu(texture(tB, a4 + 2. * r).r * z, 1.3), F = lu(texture(tB, a4 + 3. * r).r * z, 1.6) * exp(-bas * 1.3) * 1.25;
  float K = lu(texture(tB, a4 + n).r, .55), E = lu(texture(tB, a4 + n + r).r, 1.3), G = lu(texture(tB, a4 + n + 2. * r).r, .8);
  float feu = vB.z * uForce; vec3 blanc = C * uAmb + D * uDos + rampe(F * feu), noir = (K * K * 3.4 + K * .16) * uAmb + E * uDos * .5 + G * feu * uFeu * 2.2;
  vec3 c = mix(blanc, noir, vB.y); float a = smoothstep(.02, .98, A);
  if (m > .5) { float e = prof / max(uF.z - uB, 200.); c = mix(c, uEau, clamp(uAtt * (.12 + e * .75), 0., 1.)); a *= mix(.96, .62, smoothstep(0., 1.1, e)) * smoothstep(-1., 1.5, y) * smoothstep(uF.z, uF.z - 70., vP.y); if (vC.z > 0.) a *= pow(1. - clamp(prof / vC.z, 0., 1.), 1.4); }
  else c += uAmb * .22 * smoothstep(2.4, 0., y) ; // le fil d'eau qui remonte le long de la cire
  o = vec4(srgb(doux(c)) + grain(gl_FragCoord.xy), 1) * a * vB.w; }`;

  /* Une flamme. iA : x, y de la mèche, hauteur, graine. iB : penché, force, miroir, teinte */
  const V_FEU = COMMUN + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; out vec2 vP; flat out vec4 vA, vB;
void main(){ vA = iA; vB = iB; vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); float s = iA.z, m = iB.z; vec2 a = vec2(iA.x - s * 2.3, iA.y - s * 1.7), b = vec2(iA.x + s * 2.3, iA.y + s * 2.9), p = mix(a, b, q);
  vP = vec2(p.x, m > .5 ? uB + p.y : uB - p.y); if (iB.y < .004) { gl_Position = vec4(2, 2, 0, 1); return; } gl_Position = vec4(vP / uR * vec2(2, -2) + vec2(-1, 1), 0, 1); }`;
  const F_FEU = COMMUN + `in vec2 vP; flat in vec4 vA, vB; uniform float uHalo; out vec4 o;
void main(){
  vec2 p = vP; float m = vB.z, prof = max(p.y - uB, 0.); if (m > .5) { if (p.y < uB) discard; vec2 g = pente(p); p += vec2(g.x * .11, g.y * .17) * prof; } else if (p.y > uB) discard;
  float s = vA.z, y = (m > .5 ? p.y - uB : uB - p.y) - vA.y, k = vB.y, G = vA.w * 17.; vec2 q = vec2(p.x - vA.x, y) / s;
  float v = clamp(q.y, 0., 1.2), b = vB.x; q.x -= b * v * v + ((bd(vec2(v * 1.7 - uT * 2.1, G)).x - .5) * .16 + (bd(vec2(v * 3.6 - uT * 3.7, G + 9.)).x - .5) * .07) * v;
  float H = k * (.93 + .07 * bd(vec2(uT * 2.6, G + 4.)).x), t = (q.y + .07) / (H + .07); // 0 au pied, 1 à la pointe
  float w = .36 * pow(clamp(t, 0., 1.), .50) * pow(clamp(1. - t, 0., 1.), .84) * (.55 + .45 * k), d = abs(q.x) / max(w, .001);
  float corps = (1. - smoothstep(.62, 1.04, d)) * step(0., t) * step(t, 1.), coeur = 1. - smoothstep(.0, .86, d), pied = smoothstep(.02, .34, t);
  vec3 c = mix(vec3(1., .44, .07), vec3(1., .80, .40), coeur) * 1.25; c = mix(c, vec3(1.25, 1.12, .82), coeur * smoothstep(.12, .42, t) * smoothstep(1., .52, t)); // orange au bord, presque blanc au milieu
  c = mix(vec3(.95, .42, .14) * .72, c, pied); c += vec3(.10, .28, 1.) * .75 * smoothstep(.20, .0, t) * smoothstep(.25, .95, d) ; // la base est sombre, avec son ourlet bleu
  float a = corps * mix(.52, 1., pied) * smoothstep(0., .12, k);
  vec2 r = q - vec2(b * .3, H * .42); r.y *= .82; float L = length(r); vec3 halo = vec3(1., .52, .19) * (exp(-L * 3.4) * .40 + exp(-L * 1.55) * .16) * k * uHalo * smoothstep(2.35, 1.2, L);
  float att = 1.; if (m > .5) { float e = prof / max(uF.z - uB, 200.); att = mix(.92, .5, smoothstep(0., 1.2, e)); halo *= .55; }
  o = vec4((srgb(c) * a + halo) * att, a * att); }`;

  /* La fumée d'une bougie soufflée. iA : x, y, taille, graine. iB : âge, -, miroir, - */
  const F_FUM = COMMUN + `in vec2 vP; flat in vec4 vA, vB; uniform vec3 uFum; out vec4 o;
void main(){ vec2 p = vP; float m = vB.z; if (m > .5) discard; float s = vA.z, g = vA.w * 13., age = vB.x, y = (uB - p.y - vA.y) / s; vec2 q = vec2((p.x - vA.x) / s, y); if (y < 0.) discard;
  float t = age * .85, tete = t * 2.3; float n = (bd(vec2(y * 1.25 - uT * .9, g)).x - .5) * 1.1 * smoothstep(.1, 1.7, y) + (bd(vec2(y * 3.1 - uT * 1.6, g + 5.)).x - .5) * .35 * smoothstep(.3, 2., y);
  float l = .022 + .10 * smoothstep(0., 2.6, y), d = abs(q.x - n), f = bd(vec2(q.x * 6. + g, y * 5. - uT * 2.2)).x; float a = exp(-d * d / (l * l)) * (.55 + .6 * f) + exp(-pow(abs(q.x - n * .6) / (l * 1.9), 2.)) * .22;
  a *= smoothstep(tete, tete - .8, y) * smoothstep(2.9, 1.1, y) * exp(-age * .62) * smoothstep(0., .12, age); o = vec4(uFum, 1.) * clamp(a, 0., 1.) * .62; }`;

  /* Un mot en lettres pleines, debout sur l'eau, derrière les bougies. uZone : le rectangle à peindre. uM : le bord gauche de ses lettres, sa ligne d'eau, sa largeur, sa hauteur. uL : la part sortie de l'eau, sa présence. uFl : la flamme d'à côté, x, y, portée, force */
  const V_MOT = COMMUN + `uniform vec4 uZone; void main(){ vec2 p = mix(uZone.xy, uZone.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1)); gl_Position = vec4(p / uR * vec2(2, -2) + vec2(-1, 1), 0, 1); }`;
  const F_MOT = COMMUN + `uniform sampler2D tM; uniform vec4 uM, uFl; uniform vec2 uL; out vec4 o;
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y * uD - gl_FragCoord.y) / uD, g = pente(p); float d = p.y - uM.y, prof = d - g.y * .5 * smoothstep(6., 0., abs(d)), m = step(0., prof), x = p.x, h = -prof; // les vagues mordent le pied, le haut reste net
  if (m > .5) { x += g.x * (1.2 + .10 * prof); h = prof * (1. + g.y * .20); }
  vec2 u = vec2((x - uM.x) / uM.z, h / uM.w + 1. - uL.x); if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) discard;
  float a = smoothstep(.12, .88, texture(tM, vec2(u.x, 1. - u.y)).r), haut = h / uM.w, vif = uFl.w * exp(-length(vec2(p.x, uM.y - h) - uFl.xy) / uFl.z) * (.9 + .2 * bd(vec2(uT * 2.6, 4.)).x);
  vec3 c = mix(mix(ciel(.05), vec3(1.), .5), vec3(1.), smoothstep(-.05, .5, haut)); c = mix(c, c * vec3(1., .80, .47), min(vif, 1.)); // son pied se perd dans la lumière de l'horizon, la flamme dore les lettres d'à côté
  if (m > .5) { float e = prof / uM.w; c = mix(c * .9, uEau, .25 + .5 * smoothstep(0., .7, e)); a *= .8 * pow(1. - clamp(e * 1.25, 0., 1.), 1.4) * (1. - .6 * smoothstep(.04, .42, abs(g.y)) * smoothstep(0., .2, e)); }
  a *= uL.y; o = vec4(srgb(c) + grain(gl_FragCoord.xy), 1) * a; }`;

  /* Un écran de PC debout dans l'eau, sur son pied. uP : son milieu, sa demi-taille. uQ : rayon des coins, épaisseur du cadre, ligne où l'eau coupe le pied. uV : 1 quand une autre mer est peinte derrière la vitre.
     Ce qu'il affiche est une image de la page, posée dessus (scenes.js) : d'un double-clic, la carte graphique n'a pas le droit de lire une image du disque. Ici, le cadre, le pied, et leur reflet. */
  const F_PC = COMMUN + `uniform vec4 uP; uniform vec3 uQ; uniform float uV; out vec4 o;
float bord(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y * uD - gl_FragCoord.y) / uD, g = pente(p); float prof = p.y - uQ.z - g.y * .9, m = step(0., prof);
  if (m > .5) p = vec2(p.x + g.x * (.075 * prof + 1.6), 2. * uQ.z - p.y + g.y * .10 * prof);
  vec2 c = p - uP.xy, n = c / uP.zw; float k = uQ.y / 11., d = bord(c, uP.zw, uQ.x), bas = c.y - uP.w, large = uP.z * .2;
  float vitre = smoothstep(.7, -.7, bord(c, uP.zw - uQ.y, 0.)), a = smoothstep(.7, -.7, d), pied = smoothstep(.7, -.7, max(abs(c.x) - large, -bas)), voir = max(a, pied); if (voir <= 0.) discard;
  vec3 cadre = mix(vec3(.004), mix(vec3(.10, .10, .11), vec3(.62, .60, .57), smoothstep(-1., 1., n.x * .8 + n.y * .5)), smoothstep(-2.6 * k, -1.2 * k, d)); // un liseré de métal autour du noir
  vec3 metal = vec3(.50, .49, .47) * mix(.10, 1., smoothstep(0., .8, bas / max(uQ.z - uP.y - uP.w, 1.))) * mix(.72, 1., smoothstep(-1., 1., c.x / large)); // sous l'écran, le pied est dans son ombre
  vec3 appli = mix(vec3(.018, .115, .140), vec3(.004, .023, .032), smoothstep(-.56, -.52, n.y)), t = mix(metal, mix(cadre, appli, vitre), a); // en haut la mer de l'appli, dessous ses panneaux
  if (m < .5) { voir *= 1. - vitre * uV; o = vec4(srgb(t) * voir, voir); return; }
  float f = clamp(prof / (uP.w * 1.5), 0., 1.); voir *= .96 * pow(1. - f, 1.3) * (1. - .62 * smoothstep(.03, .38, abs(g.y)) * smoothstep(0., .3, f)) * smoothstep(uF.z, uF.z - 70., uQ.z + prof); o = vec4(srgb(mix(t * .62, uEau, .05 + .5 * f)) * voir, voir); }`; // plus sombre que l'écran, sinon on ne voit pas où l'eau commence. Entre les rides, on voit le ciel

  let gl, toile, images, prog = {}, cire = null, mots = new Map, tampon, vaos = {}, pretes = false, scenes = [], active = null, dpr = 1, debut = 0, raf = 0, sourisX = -1e4, sourisY = -1e4, vx = 0, vy = 0, gouttes = [], lents = 0, dernier = 0, calme = false;
  function lier(v, f) { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([genre, source]) => { const s = gl.createShader(genre); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return p; }
  function programme(p) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error([gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s))].join("\n")); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); } return {p, u}; }
  const image = src => new Promise((ok, non) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => non(Error("image")); i.src = src; });
  function texture(img) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }

  const PENCHE = [.0133, .0014, -.0032, -.0128], CAPITALE = .719; // la hauteur d'une majuscule, pour un corps de 1

  /* Un mot n'est dessiné qu'une fois, dans la police du site : la carte graphique a le droit de lire une toile, même d'un double-clic. La toile est coupée au ras des lettres, son bas est la ligne d'eau. Rend, en hauteurs de majuscule : g le blanc avant la première lettre, l la largeur, h la hauteur. */
  function graver(texte) { let m = mots.get(texte); if (m) return m; const c = document.createElement("canvas").getContext("2d", {alpha: false}), H = 520, bord = 4, police = () => { c.font = `700 ${H / CAPITALE}px Nether, Repli, sans-serif`; c.letterSpacing = -.01 * H / CAPITALE + "px"; }; police();
    const r = c.measureText(texte), l = r.actualBoundingBoxLeft + r.actualBoundingBoxRight + 2 * bord, h = r.actualBoundingBoxAscent + bord; c.canvas.width = Math.ceil(l); c.canvas.height = Math.ceil(h); police(); c.fillStyle = "#fff"; c.fillText(texte, bord + r.actualBoundingBoxLeft, c.canvas.height);
    m = {tex: texture(c.canvas), g: (-r.actualBoundingBoxLeft - bord) / H, l: c.canvas.width / H, h: c.canvas.height / H}; mots.set(texte, m); return m; }

  /* La cire est rangée dans un .js : d'un double-clic, le navigateur interdit à la carte graphique de lire une image du disque. */
  const charger = nom => new Promise((ok, non) => document.head.append(Object.assign(document.createElement("script"), {src: nom + ".js", onload: ok, onerror: () => non(Error(nom))})));
  async function preparer() { // les six programmes se compilent ensemble pendant que la cire se télécharge, sans bloquer la page
    const K = gl.getExtension("KHR_parallel_shader_compile"), P = [lier(PLEIN, F_FOND), lier(V_CIRE, F_CIRE), lier(V_FEU, F_FEU), lier(V_FEU, F_FUM), lier(PLEIN, F_PC), lier(V_MOT, F_MOT)], [planche] = (gl.flush(), await images); // l'extension avant les programmes, sinon elle ne sert à rien
    while (K && P.some(p => !gl.getProgramParameter(p, K.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 16));
    prog = Object.fromEntries(["fond", "cire", "feu", "fumee", "pc", "mot"].map((n, i) => [n, programme(P[i])])); cire = texture(planche); mots.clear();
    tampon = gl.createBuffer(); for (const [n, k] of [["cire", 3], ["feu", 2]]) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, tampon); for (let i = 0; i < k; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } vaos[n] = v; }
    pretes = true; }
  async function demarrer() {
    toile = document.createElement("canvas"); toile.className = "mer"; toile.setAttribute("aria-hidden", "true");
    gl = toile.getContext("webgl2", {alpha: false, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true}); if (!gl) throw Error("pas de carte graphique");
    images = Promise.all([charger("cire-bougies").then(() => image(CIRE_BOUGIES[0])), document.fonts.load("700 99px Nether", "NETHER 0123456789$")]); await preparer();
    // un téléphone reprend parfois la carte graphique quand on change d'application : une image fixe prend la place, puis la mer repart
    toile.addEventListener("webglcontextlost", e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; toile.remove(); active = null; pretes = false; });
    toile.addEventListener("webglcontextrestored", () => preparer().then(choisir));
    debut = performance.now(); }

  function ouvrir(p, E, F) { gl.useProgram(p.p); const s = active, u = p.u, e = (n, f, ...v) => u[n] && gl["uniform" + f](u[n], ...v);
    e("uR", "2f", s.l, s.h); e("uD", "1f", dpr); e("uT", "1f", s.t); e("uH", "1f", E.horizon); e("uB", "1f", E.eau); e("uK", "1f", E.unite); e("uVague", "1f", E.vague ?? 1); e("uFonce", "1f", E.fonce ?? .3); e("uPortee", "1f", E.portee ?? .95); e("uSerre", "1f", E.serre ?? 1); u.uC && gl.uniform3fv(u.uC, E.ciel.flat()); e("uEau", "3f", ...E.mer); e("uF", "3f", F.x + F.l / 2, F.y, F.y + F.h);
    if (u.uG) { const g = new Float32Array(32); gouttes.slice(-8).forEach((d, i) => g.set(d, i * 4)); gl.uniform4fv(u.uG, g); } return u; }
  function instances(v, d, k) { const n = d.length / (4 * k); if (!n) return; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, tampon); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); for (let i = 0; i < k; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 16 * k, 16 * i); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }

  function peindre() { const s = active, E = s.etat, T = E.pc; gl.viewport(0, 0, toile.width, toile.height); mer(E, {x: 0, y: 0, l: s.l, h: s.h}); if (!T) return; const b = T.cadre;
    if (T.etat) { const bas = T.y + T.h / 2 - b; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round((T.x - T.l / 2 + b) * dpr), Math.round((s.h - bas) * dpr), Math.round((T.l - 2 * b) * dpr), Math.round((T.h - 2 * b) * dpr)); mer(T.etat, T.vue); gl.disable(gl.SCISSOR_TEST); } // une deuxième mer, coupée au rectangle de la vitre
    const u = ouvrir(prog.pc, E, {x: 0, y: 0, l: s.l, h: s.h}); gl.bindVertexArray(null); gl.uniform4f(u.uP, T.x, T.y, T.l / 2, T.h / 2); gl.uniform3f(u.uQ, T.rayon, b, T.eau); gl.uniform1f(u.uV, T.etat ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function mer(E, F) {
    gl.disable(gl.BLEND); gl.bindVertexArray(null);
    let u = ouvrir(prog.fond, E, F); gl.uniform2f(u.uN, E.nuages || 0, E.etoiles || 0); gl.uniform4f(u.uS, ...(E.soleil || [0, -9999, 1, 0])); gl.uniform3f(u.uSc, ...(E.astre || [0, 0, 0])); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (E.mot?.voir > .003 && E.mot.leve > .003) { const M = E.mot, m = graver(M.texte), x = M.x + m.g * M.h, l = m.l * M.h, h = m.h * M.h; u = ouvrir(prog.mot, E, F); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex); gl.uniform1i(u.tM, 0); gl.uniform4f(u.uM, x, M.pied, l, h); gl.uniform2f(u.uL, M.leve, M.voir); gl.uniform4f(u.uFl, ...(M.flamme || [0, 0, 1, 0])); gl.uniform4f(u.uZone, x - 24, M.pied - h - 8, x + l + 24, M.pied + h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const dessus = [], dessous = [], feux = [], reflets = [], fumees = [];
    for (const o of E.objets) { // une bougie : {v, x, y, l, h, noir, feu, penche, voir, taille, reflet (noirceur du reflet, 0 = blanc, null = aucun), court (longueur du reflet, sans sa flamme), sous}
      const voir = o.voir ?? 1; if (voir <= .003) continue; const A = [o.x, o.y || 0, o.l, o.h, o.v || 0], f = o.feu || 0;
      if (!o.sous) dessus.push(...A, o.noir || 0, f, voir, 0, o.penche || 0, 0, 0);
      if (o.reflet !== null) dessous.push(...A, o.reflet ?? (o.noir || 0), o.feuSous ?? f, voir * (o.pale ?? 1), 1, o.penche || 0, o.court || 0, 0);
      if (f > .003 || o.feuSous > .003 || o.fumee) { const mx = o.x + PENCHE[(o.v || 0) % 4] * o.l + (o.penche || 0) * o.h, my = (o.y || 0) + o.h + .15 * o.l, t = o.taille || 1.5 * o.l, g = o.graine ?? o.x * .37;
        if (!o.sous && f > .003) feux.push(mx, my, t, g, o.vent || 0, f * voir, 0, 0); if (o.reflet !== null && !o.court) reflets.push(mx, my, t, g, o.vent || 0, (o.feuSous ?? f) * voir * (o.pale ?? 1), 1, 0); if (o.fumee && !o.sous) fumees.push(mx, my, t * 1.9, g, o.fumee, 1, 0, 0); } }
    const peindreCire = d => { const u = ouvrir(prog.cire, E, F); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cire); gl.uniform1i(u.tB, 0); gl.uniform3f(u.uAmb, ...E.lumiere); gl.uniform3f(u.uDos, ...E.dos); gl.uniform3f(u.uFeu, 1, .58, .24); gl.uniform1f(u.uForce, (E.force ?? 1) * 2.6); gl.uniform1f(u.uAtt, E.trouble ?? 1); instances(vaos.cire, d, 3); };
    const feu = d => { const u = ouvrir(prog.feu, E, F); gl.uniform1f(u.uHalo, E.halo ?? 1); instances(vaos.feu, d, 2); };
    peindreCire(dessous); feu(reflets); peindreCire(dessus); if (fumees.length) { const u = ouvrir(prog.fumee, E, F); gl.uniform3f(u.uFum, ...(E.fumee || [.75, .78, .78])); instances(vaos.feu, fumees, 2); } feu(feux); }

  const heure = maintenant => calme ? 8 : (maintenant - debut) / 1000 + 3;
  function tourner(maintenant) {
    raf = requestAnimationFrame(tourner); if (!active) return; const s = active, dt = Math.min(.05, (maintenant - dernier) / 1000 || .016); dernier = maintenant; s.t = heure(maintenant); s.dt = dt;
    const but = s.avancer ? s.avancer() : 0; s.p = s.neuf || calme ? but : s.p + (but - s.p) * (1 - Math.exp(-dt * 9)); if (s.neuf) { s.dt = s.vue ? dt : 1; s.neuf = false; s.vue = true; }
    if (maintenant - debut > 2500) { lents += dt > .026 ? 1 : -lents * .02; if (lents > 45 && dpr > .8) { dpr = Math.max(.8, dpr * .8); lents = 0; tailler(); } } // avant de peindre : changer la taille efface la toile
    s.etat = s.dessiner(s.p, s.t, s); souffler(s, dt); peindre(); }

  /* La souris fait du vent : les flammes plient, et un geste vif les souffle. */
  const vents = new Map; function souffler(s, dt) { const E = s.etat, fort = Math.hypot(vx, vy);
    E.objets.forEach((o, i) => { const c = o.cle ?? i; let w = vents.get(c); if (!w) { if (!(o.feu > .003)) return; vents.set(c, w = {b: 0, d: 0, off: 0, k: 1}); }
      const mx = o.x, my = E.eau - (o.y || 0) - o.h, r = Math.max(46, (o.taille || 1.5 * o.l) * 1.25), d = Math.hypot(sourisX - mx, sourisY - my), pres = Math.exp(-(d * d) / (r * r));
      w.d += ((vx / 900) * pres * 26 - w.b * 46 - w.d * 7.5) * dt; w.b = Math.max(-1.1, Math.min(1.1, w.b + w.d * dt * 6)); if (pres > .45 && fort > 1500 && !w.off && s.souffle !== false && !calme) w.off = s.t;
      if (w.off) { const a = s.t - w.off; if (a > 2.6) { w.off = 0; w.k = 0; } else { w.k = Math.max(0, 1 - a * 9); o.fumee = o.fumee || a; } } else w.k += (1 - w.k) * (1 - Math.exp(-dt * 5)); // elle se rallume toute seule
      o.vent = (o.vent || 0) + w.b; o.feu *= w.k; if (o.feuSous != null) o.feuSous *= w.k; });
    vx *= Math.exp(-dt * 9); vy *= Math.exp(-dt * 9); }

  let sx = 0, sy = 0, st = 0, pas = 0;
  function pointer(e) { if (!active) return; const r = active.boite.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = performance.now(), dt = Math.max(8, t - st) / 1000; if (st && t - st < 120) { vx = vx * .5 + (x - sx) / dt * .5; vy = vy * .5 + (y - sy) / dt * .5; }
    pas += Math.hypot(x - sx, y - sy); sx = sourisX = x; sy = sourisY = y; st = t; const E = active.etat; if (E && y > E.horizon + 8 && pas > 46 && !calme) { pas = 0; const z = Math.max(E.eau - E.horizon, 6) / (y - E.horizon); gouttes.push([(x - active.l / 2) / E.unite * z, z, active.t, Math.min(1, .35 + Math.hypot(vx, vy) / 2400) * 2.2]); if (gouttes.length > 8) gouttes.shift(); } }
  addEventListener("pointermove", pointer, {passive: true}); addEventListener("pointerdown", pointer, {passive: true});

  function tailler() { if (!active) return; const s = active, r = s.boite.getBoundingClientRect(); s.l = r.width; s.h = r.height; toile.width = Math.round(s.l * dpr); toile.height = Math.round(s.h * dpr); }
  function garder(s) { // la dernière image de la scène, posée sous la toile
    if (!s.fixe) { s.fixe = document.createElement("canvas"); s.fixe.className = "mer"; s.fixe.setAttribute("aria-hidden", "true"); s.boite.prepend(s.fixe); }
    s.fixe.width = Math.round(s.l); s.fixe.height = Math.round(s.h); s.fixe.getContext("2d").drawImage(toile, 0, 0, s.fixe.width, s.fixe.height); }
  function photo(s) { const avant = active, d = dpr; active = s; dpr = 1; tailler(); s.t = heure(performance.now()); s.dt = 1; s.etat = s.dessiner(s.avancer ? s.avancer() : 0, s.t, s); peindre(); garder(s); active = avant; dpr = d; if (avant) { tailler(); peindre(); } }
  function activer(s) { if (active === s) return; if (active?.etat) { peindre(); garder(active); } active = s; if (!s) { cancelAnimationFrame(raf); raf = 0; return; } vents.clear(); gouttes = []; s.boite.prepend(toile); if (s.fixe) s.boite.prepend(s.fixe); s.neuf = true; dpr = Math.min(devicePixelRatio || 1, Math.min(innerWidth, innerHeight) < 600 ? 2 : 1.5); tailler(); s.boite.classList.add("vivante"); cancelAnimationFrame(raf); tourner(dernier = performance.now()); } // peinte tout de suite : une toile neuve est noire
  function choisir() { if (!pretes) return; let m = null, a = 0; for (const s of scenes) { const r = s.boite.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (!s.fixe && v > -innerHeight && s !== active) photo(s); if (v > a + (s === active ? -40 : 2)) { a = v; m = s; } } activer(m); }
  /* Une scène : {boite, dessiner(p, t, s) → état, avancer() → 0 à 1}. Une seule vit à la fois, la toile change de place. */
  function scene(s) { s.p = 0; s.t = 0; scenes.push(s); guet.observe(s.boite); return s; }
  const retailler = () => { const change = scenes.filter(s => { const r = s.boite.getBoundingClientRect(); return r.width !== s.l || r.height !== s.h; }); change.forEach(s => { s.fixe?.remove(); s.fixe = null; }); choisir(); if (change.includes(active)) { tailler(); if (active.etat) peindre(); } }, guet = new ResizeObserver(retailler); addEventListener("resize", retailler); // une phrase qui passe à la ligne change aussi la hauteur de sa scène ; la barre d'adresse d'un téléphone qui se replie ne change la taille de rien
  addEventListener("scroll", choisir, {passive: true}); document.addEventListener("visibilitychange", () => { dernier = performance.now(); });
  return {demarrer, scene, choisir, graver, CAPITALE, figer: v => calme = v, get active() { return active; }, get pretes() { return pretes; }};
})();
