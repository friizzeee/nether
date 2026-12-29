/* Les outils des scènes de bougies, partagés par l'accueil et la page d'explications.
   Règle de tout le site : blanc, il achète. Noir, il mise sur la chute. Une flamme : c'est là que ça se joue, une position qui s'ouvre ou qui court. Les autres bougies ne brûlent pas. La ligne d'eau, c'est zéro. */
"use strict";
const mixer = (a, b, k) => a + (b - a) * k, doux = x => (x = borne(x, 0, 1)) * x * (3 - 2 * x), entre = (a, b, x) => borne((x - a) / (b - a), 0, 1), hasard = i => (Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1 * .5 + .5;
const REDUIT = matchMedia("(prefers-reduced-motion: reduce)").matches, MER = document.documentElement.classList.contains("mer-ok");
const NOMBRES = [], nb = (v, d = 0) => (NOMBRES[d] ??= new Intl.NumberFormat("fr-FR", {minimumFractionDigits: d, maximumFractionDigits: d})).format(Math.abs(v)).replace(/\s/g, "\u00a0"), dollars = v => nb(Math.round(v)) + "\u00a0$";
const signe = v => (Math.round(v) ? v < 0 ? "−" : "+" : "") + dollars(v), pour = (v, d = 1) => (v > 0 ? "+" : v < 0 ? "−" : "") + nb(v, d) + "\u00a0%";
const progres = el => { const r = el.getBoundingClientRect(); return borne(-r.top / Math.max(1, r.height - innerHeight), 0, 1); };
const nouveau = (parent, classe, html = "") => { const e = document.createElement("div"); e.className = classe; e.innerHTML = html; e.setAttribute("aria-hidden", "true"); parent.append(e); return e; };
const poser = (e, x, y) => e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
/* Lire une taille juste après avoir écrit oblige le navigateur à remesurer la page. Une étiquette n'est donc récrite que si son texte change, et sa taille relue à ce moment-là seulement, ou quand le navigateur prévient : une police qui arrive, une fenêtre qu'on tire. Qui écrit dans une étiquette mesurée passe par marquer. */
const TAILLES = new WeakMap, relever = e => { const t = {l: e.offsetWidth, h: e.offsetHeight}; TAILLES.set(e, t); return t; }, guetteur = new ResizeObserver(E => E.forEach(x => relever(x.target))), mesure = e => TAILLES.get(e) ?? (guetteur.observe(e), relever(e));
const marquer = (e, html) => { if (e.marque === html) return; e.innerHTML = e.marque = html; while (e && !TAILLES.delete(e)) e = e.parentElement; };
const pendre = (e, x, y, S, g = 0) => { const d = mesure(e.firstChild).l / 2, m = S.l < 760 ? 8 : S.bord - 8, a = borne(x, g + d + m, S.l - d - m); poser(e, a, y); e.firstChild.style.setProperty("--ecart", (x - a).toFixed(1) + "px"); };

/* Deux étiquettes voisines s'écartent au lieu de se couvrir. sens : 1 vers le fond, -1 vers le ciel. */
const ecarter = (mises, x, y, large, sens, haut = 31) => { for (const m of mises) if (m.sens === sens && Math.abs(m.x - x) < (m.large + large) / 2 + 3 && Math.abs(m.y - y) < haut) y = m.y + sens * haut; mises.push({x, y, large, sens}); return y; };

/* Un niveau à atteindre est un fil tendu en travers de la scène, son nom y pend. */
const tendre = (boite, texte) => nouveau(boite, "seuil", `<span class="pancarte">${texte}</span>`), niveler = (e, x, y, l) => { poser(e, x, y); e.style.width = l.toFixed(0) + "px"; };

/* Le ciel vient de la feuille de style, la scène ne fait que le lire. */
function ciel(el) { const c = getComputedStyle(el), v = n => L(c.getPropertyValue(n).trim()), C = ["--r", "--b", "--h", "--z"].map(v); return {ciel: C, mer: v("--m"), lumiere: v("--l").map(x => x * 1.35), dos: C[0].map(x => x * .9), force: 1, clair: !!el.closest(".clair, .soir, .nuit, .aube, .orage, .fond")?.matches(".clair")}; }
/* Ce qu'une scène rend, complété : son ciel, ses nuages, son astre posé par rapport à l'horizon (x et y : parts de la largeur et de la hauteur). V : la fenêtre où on la peint, quand c'est derrière la vitre d'un écran. */
function completer(r, S, C, {astre, nuages = 0, etoiles = 0}, V) { const E = {unite: 200, vague: 1, fonce: .3, portee: .95, trouble: 1, halo: 1, nuages, etoiles, horizon: r.eau - S.h * .045, ...C, ...r};
  E.serre ??= C.clair ? 1 : borne(.36 * Math.max(E.horizon, S.h * .5) / Math.max(E.horizon - S.haut, 70), 1, 5); // l'encre blanche reste sur du ciel sombre
  if (astre) { const a = {...astre, ...r.lune}; E.soleil = [S.l * a.x, E.horizon - S.h * a.y, a.r * Math.sqrt(S.l * S.h) / 1138, a.f]; E.astre = L(a.c); }
  if (V) { E.eau += V.y; E.horizon += V.y; if (astre) { E.soleil[0] += V.x; E.soleil[1] += V.y; } E.objets.forEach(o => o.x += V.x); } return E; }
const cadrer = S => { S.bord = borne(S.l * .05, 20, 80); S.w = Math.min(S.l - 2 * S.bord, 1344); S.x0 = (S.l - S.w) / 2; S.tel = S.l < 760; };
function scene(id, {dessiner, avancer, souffle, ...decor}) { const boite = $(id), P = boite.querySelector(".plateau"), C = ciel(boite); let haut, bas; const mesurer = () => { haut = P.offsetTop; bas = haut + P.offsetHeight; }, guet = new ResizeObserver(mesurer); guet.observe(boite); guet.observe(P); mesurer();
  return Mer.scene({boite, avancer, souffle, dessiner(p, t, S) { S.haut = haut; S.bas = bas; cadrer(S); const r = dessiner(p, t, S, C); boite.relire?.(); return completer(r, S, C, decor); }}); }

/* Une flamme met un instant à prendre et à s'éteindre. Une valeur qui change glisse au lieu de sauter. */
function feux() { const m = new Map; return (cle, on, S, fume) => { let f = m.get(cle); if (!f || S.dt === 1) m.set(cle, f = {k: +on, on, off: 0}); if (f.on !== on) { f.on = on; f.off = on ? 0 : S.t; } f.k += (on - f.k) * (1 - Math.exp(-S.dt * (on ? 7 : 15))); const a = f.off ? S.t - f.off : 9; return {feu: f.k, fumee: fume && a < 3 ? a + .01 : 0}; }; }
function glisse(v = 6) { const m = new Map; return (cle, but, S) => { let k = m.get(cle); k = k === undefined || S.dt === 1 ? but : k + (but - k) * (1 - Math.exp(-S.dt * v)); m.set(cle, k); return k; }; }

/* Un curseur : il avance seul la première fois qu'on le voit, puis on le prend en main. */
function meche(sel, duree, dire) {
  const f = $(sel); let raf = 0, v = 0;
  const mettre = x => { v = borne(x, 0, 1); f.value = +f.min + v * (f.max - f.min); f.suivi(); dire(v); }, arreter = () => { cancelAnimationFrame(raf); raf = 0; };
  const jouer = (de = 0) => { arreter(); if (REDUIT) return mettre(1); let t0 = performance.now() - de * duree * 1000; const pas = t => { mettre((t - t0) / duree / 1000); if (v < 1) raf = requestAnimationFrame(pas); }; raf = requestAnimationFrame(pas); };
  f.addEventListener("input", () => { arreter(); v = (f.value - f.min) / (f.max - f.min); dire(v); }); return {jouer, arreter, mettre, get v() { return v; }}; }
const premiere = (el, faire, part = .6) => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); faire(); } }, {threshold: part}); o.observe(el); };

/* La souris ou le doigt sur une zone. Faire défiler n'ouvre rien. Un toucher ouvre, un glissé de côté suit, et ça reste ouvert jusqu'à ce qu'on touche ailleurs ou qu'on défile. */
function suivre(zone, montrer, cacher) { let x0 = 0, ouvert = false; const sur = (cible, type, f) => cible.addEventListener(type, f, {passive: true}), voir = e => { ouvert = true; montrer(e); }, fermer = () => { if (ouvert) { ouvert = false; cacher(); } };
  sur(zone, "pointerdown", e => x0 = e.clientX); sur(zone, "pointermove", e => (e.pointerType !== "touch" || Math.abs(e.clientX - x0) > 8) && voir(e)); sur(zone, "pointerup", voir);
  sur(zone, "pointerleave", e => e.pointerType !== "touch" && fermer()); sur(window, "pointerdown", e => zone.contains(e.target) || fermer()); sur(window, "scroll", fermer); }

/* Ses décisions d'un soir. O : la mise de chacune en dollars, négative s'il mise sur la chute. La bougie mesure la mise, blanche au-dessus de l'eau s'il achète, noire dessous sinon. La flamme passe de l'une à l'autre. eteint : dans un lien, rien ne brûle. */
function ordres(O, eteint) { const feu = feux(), leve = glisse(3);
  return S => { const H = S.bas - S.haut, eau = S.haut + H * .5, pas = S.w / O.length, l = Math.min(pas * .36, 60, H * .19), taille = Math.max(l * 1.35, 12), ech = (H * .5 - taille - 14) / 170, vif = eteint ? -1 : REDUIT ? 0 : Math.floor(S.t / 2.4) % O.length;
    const objets = O.map((m, i) => { const F = feu(i, i === vif, S).feu, bas = m < 0, h = Math.max(Math.abs(m) * ech * leve(i, 1, S), 2), x = S.x0 + (i + .5) * pas; return {cle: i, v: i % 4, x, l, h, feu: bas ? 0 : F, feuSous: bas ? F : 0, sous: bas, reflet: bas ? 1 : 0, pale: bas ? 1 : .25, taille}; });
    return {eau, objets, unite: S.h * .25, vague: .8, portee: .4, fonce: .04}; }; }

/* L'astre de chaque ciel. */
const ASTRES = {soir: {x: .8, y: 0, r: 74, f: .8, c: "#ff7a3a"}, nuit: {x: .86, y: .2, r: 30, f: .6, c: "#cdd8ff"}, aube: {x: .72, y: .02, r: 64, f: .9, c: "#ffd27a"}, midi: {x: .8, y: .4, r: 46, f: .5, c: "#fffbe6"}, brume: {x: .74, y: .36, r: 56, f: .12, c: "#fff3e2"}};

/* Un écran de PC debout dans l'eau, sur son pied. l : sa largeur, .622 fois plus haut au-dessus de l'eau. g : 0 il est là, 1 on est passé à travers. leve : la part déjà sortie de l'eau. derriere(vue) : la mer qu'on découvre derrière la vitre, ou rien. */
const HAUT_PC = .622;
function moniteur(S, l, eau, g = 0, leve = 1, derriere) { const b = Math.max(3, Math.round(l * .011)), vl = Math.round(l) - 2 * b, vh = Math.round(vl * .5625), L = vl + 2 * b, h = vh + 2 * b, z = (Math.max(S.l / vl, S.h / vh) * 1.03) ** g;
  const x = Math.round((S.l - L) / 2) + L / 2, y = mixer(Math.round(eau - l * .05 - h) + h / 2, S.h / 2, doux(g)) + (1 - leve) * l * HAUT_PC * 1.04, vue = {l: vl ** (1 - g) * S.l ** g, h: vh ** (1 - g) * S.h ** g}; vue.x = S.l / 2 - vue.l / 2; vue.y = y - vue.h / 2; // au repos il tombe pile sur les pixels, l'appli reste nette
  return {x, y, l: L * z, h: h * z, rayon: L * .012 * z, cadre: b * z, base: vl, eau: mixer(eau, S.h * 1.2, doux(g * 1.4)), vue, etat: derriere && derriere(vue)}; }

/* Ce qu'il affiche : la vraie appli, une image de la page calée sur la vitre et coupée au ras de l'eau tant que l'écran n'en est pas sorti. voir : ce qu'il en reste quand on passe à travers. */
function afficher(e, T, voir = 1) { e.style.opacity = T ? voir : 0; if (!T) return; const z = (T.l - 2 * T.cadre) / T.base, y = T.y - T.h / 2 + T.cadre, noye = (T.y + T.h / 2 - T.cadre - T.eau) / z;
  e.style.width = T.base + "px"; e.style.transform = `translate(${(T.x - T.l / 2 + T.cadre).toFixed(2)}px,${y.toFixed(2)}px) scale(${z.toFixed(4)})`; e.style.clipPath = noye > 0 ? `inset(0 0 ${noye.toFixed(1)}px)` : "none"; }

/* Un mot en lettres pleines, debout sur l'eau, une bougie au bout : le nom, ou le prix. La page l'écrit (.nom), la mer le redessine pile au même endroit avec son reflet, et celui de la page s'efface. Sans carte graphique, il reste.
   leve : la part du mot sortie de l'eau. pousse : celle de la bougie. feu : sa flamme. haute : sa hauteur, en hauteurs de lettre. */
function enseigne(e) { const mot = e.firstElementChild, pied = e.appendChild(document.createElement("i")); let M, vu = ""; document.fonts.ready.then(() => vu = ""); // la police arrive : on remesure
  return (S, {leve = 1, pousse = 1, feu = 1, haute = 1} = {}) => { const ici = [S.l, S.h, S.haut, S.bas].join(); if (ici !== vu) { vu = ici; const R = e.closest(".plan, .scene").getBoundingClientRect(); M = {x: e.getBoundingClientRect().left - R.left, pied: pied.getBoundingClientRect().bottom - R.top, h: parseFloat(getComputedStyle(e).fontSize) * Mer.CAPITALE}; }
    const texte = mot.textContent, m = Mer.graver(texte), l = M.h * (S.tel ? .34 : .3), h = M.h * haute, x = M.x + (m.g + m.l + .1) * M.h + l / 2, taille = l * (haute > 1 ? 2.2 : 1.7);
    return {eau: M.pied, horizon: M.pied - (S.tel ? 12 : 26), unite: M.h, vague: .8, fonce: .08, portee: .3, trouble: 1.1, objets: [{cle: "n", v: 2, x, l, h, y: -h * 1.5 * (1 - pousse), feu, reflet: 0, pale: .8, court: M.h * .8, taille}],
      mot: {texte, ...M, leve, voir: 1, flamme: [x, M.pied - h - taille * .5, M.h * .55, feu * pousse * leve]}}; }; }

/* La porte, au bas d'une page : la page d'après, déjà sous son ciel, avec sa première image. C'est un lien, donc rien n'y brûle.
   rangee : une bougie par nombre de data-bougies, au-dessus de l'eau s'il est positif, dessous sinon. noires : celles du dessous misent sur la chute. */
function porte(peindre) { const e = $("#porte"), nom = Object.keys(ASTRES).find(n => e.matches("." + n)); scene("#porte", {nuages: .7, etoiles: +(nom === "nuit"), astre: ASTRES[nom], dessiner: (p, t, S) => peindre(S)}); }
function rangee(noires) { const V = $("#porte").dataset.bougies.split(" ").map(Number), haut = Math.max(...V), bas = -Math.min(...V), leve = glisse(3); let vu = REDUIT; premiere($("#porte .plateau"), () => vu = true, .3);
  return S => { const H = S.bas - S.haut, ech = Math.min(H * .56 / haut, H * .3 / bas), eau = S.haut + H * .62, pas = S.w / V.length, l = Math.min(pas * .42, 56); return {eau, unite: S.h * .25, vague: .8, objets: V.map((v, i) => { const sous = v < 0; return {cle: i, v: i % 4, x: S.x0 + (i + .5) * pas, l, h: Math.max(2, Math.abs(v) * ech * leve(i, +vu, S)), feu: 0, sous, reflet: sous && noires ? 1 : 0, pale: sous ? 1 : .25}; })}; }; }

/* La pancarte de la bougie qu'on montre. Sur un texte ou un bouton de la scène, rien. Relue à chaque image : quand la bougie fond, l'étiquette suit. */
function viser(boite, trouver, couche = boite) { const s = nouveau(couche, "suit montre", `<div class="pancarte"></div>`), d = s.firstChild; let vu = -1, ici = null;
  const lire = e => { ici = e; const r = boite.getBoundingClientRect(), c = e.target.closest("button, label, input, a, summary, p, h2, h3") ? null : trouver(e.clientX - r.left, e.clientY - r.top); if (!c) return cacher(); if (c.cle !== vu) { vu = c.cle; marquer(d, c.html); } const serre = c.eau && c.y + mesure(d).h + 8 > r.height; // pas la place dessous : la pancarte passe au-dessus de l'eau
    const sous = !!c.dessous && !serre; s.classList.toggle("dessous", sous); s.classList.add("la"); pendre(s, c.x, sous ? c.y : Math.max(serre ? c.eau - 14 : c.y, mesure(d).h + 72 - r.top) /* jamais sous le menu */, {l: r.width, bord: borne(r.width * .05, 20, 80)}); }, cacher = () => { s.classList.remove("la"); vu = -1; ici = null; };
  suivre(boite, lire, cacher); boite.relire = () => ici && lire(ici); return {get cle() { return vu; }}; }

/* On ouvre les scènes d'une page. Si la carte graphique ne suit pas, la page garde ses textes et ses tableaux. */
function ouvrir(faire) { const secours = () => $$('details.toute').forEach(d => d.open = true); if (!MER) return secours(); if (REDUIT) Mer.figer(true); faire(); 
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { const mer = Mer.demarrer(); roder(); mer.then(() => { Mer.choisir(); if (!REDUIT) $$(".scene > .mer, .toile > .mer").forEach(c => c.animate({opacity: [0, 1]}, {duration: 900, easing: "ease-out"})); }).catch(() => { document.documentElement.classList.remove("mer-ok"); secours(); }); }))); } // deux images plus tard : le texte est à l'écran, la carte graphique peut se réveiller
