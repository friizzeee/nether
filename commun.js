/* Ce que toutes les pages partagent : liens et prix lus dans reglages.js, mots expliqués, boutons, curseurs, et l'heure qu'il est dans la page. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], borne = (v, a, b) => Math.min(b, Math.max(a, v));

/* Deux couleurs se fondent comme pour l'œil (OKLab), sans passer par un gris sale. L lit un code comme #0a222a. clarte : ce que la couleur renvoie de lumière, de 0 à 1. */
const L = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), enCss = c => "color(srgb-linear " + c.map(v => v.toFixed(4)).join(" ") + ")", clarte = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;
const fondre = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const cone = ([r, g, b]) => [.4122 * r + .5363 * g + .0514 * b, .2119 * r + .6807 * g + .1074 * b, .0883 * r + .2817 * g + .63 * b].map(Math.cbrt), A = cone(a), B = cone(b), [l, m, s] = A.map((v, i) => (v + (B[i] - v) * k) ** 3);
  return [4.0767 * l - 3.3077 * m + .231 * s, -1.2684 * l + 2.6098 * m - .3413 * s, -.0042 * l - .7034 * m + 1.7076 * s].map(v => Math.max(0, v)); };
console.assert([L("#ffc423"), L("#0c1128")].every(c => fondre(c, c, .5).every((v, i) => Math.abs(v - c[i]) < .004)), "fondre une couleur dans elle-même ne la change pas");

/* Un lien venu d'une autre page arrive droit au bon endroit : le défilement doux attend le premier geste. */
[["pointerdown", true], ["keydown", false]].forEach(([g, doux]) => addEventListener(g, () => document.documentElement.classList.toggle("geste", doux))); // au clavier, le saut est immédiat

/* D'une page à l'autre, le thème se fond : le navigateur passe d'une image à l'autre (@view-transition, style.css). S'il ne sait pas faire, on part en retenant la couleur du ciel et la page suivante commence dessous (voir la ligne de script en tête de chaque page). */
addEventListener("click", e => { const a = e.target.closest("a[href]"); if (!a || a.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || !/^[\w-]+\.html/.test(a.getAttribute("href")) || a.pathname === location.pathname) return; if (!("onpagereveal" in self)) document.documentElement.classList.add("part"); try { sessionStorage.ciel = getComputedStyle(a.matches(".porte, .pages > a") ? a : $(".tete")).getPropertyValue(a.matches(".porte, .pages > a") ? "--z" : "--ciel"); } catch {} });
addEventListener("pageswap", e => { if (!e.viewTransition) return; const h = $("h1"), r = h.getBoundingClientRect(), feuille = $("#pages:popover-open"); feuille?.classList.add("muette"); h.style.viewTransitionName = r.top > 60 && r.bottom < innerHeight && !feuille ? "sort" : "none"; }); // le titre qu'on quitte part seul s'il est à l'écran, avec le reste sinon
addEventListener("pageshow", e => { if (!e.persisted) return; document.documentElement.classList.remove("part", "arrive"); $("h1").style.viewTransitionName = ""; const f = $("#pages"); f?.classList.remove("muette"); f?.hidePopover?.(); }); // retour en arrière : la page revient comme neuve, menu fermé

/* Liens : tant qu'ils sont vides, les boutons mènent à la suite de la page. */
if (REGLAGES.achat) $$("[data-achat]").forEach(a => a.href = REGLAGES.achat);
if (REGLAGES.live) $$("[data-live]").forEach(a => a.href = REGLAGES.live);

/* Fabriquer un format de date ou de nombre coûte quarante fois plus que s'en servir : chacun n'est fabriqué qu'une fois. */
const DATES = {}, enDate = (t, o) => (DATES[JSON.stringify(o)] ??= new Intl.DateTimeFormat("fr-FR", o)).format(t);
const heure = t => enDate(t, {hour: "numeric", minute: "2-digit"}).replace(/^0(?=\d)/, "").replace(":", " h ").replace(" h 00", " h").replaceAll(" ", "\u00a0");
const duree = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min ${String(s % 60).padStart(2, "0")} s`).replaceAll(" ", "\u00a0"); };
const rendezVous = t => `${enDate(t, {weekday: "long", day: "numeric", month: "long"}).replace(" 1 ", " 1er ")} à ${heure(t)}.`;

/* Il décide à 0, 4, 8, 12, 16 et 20 h UTC, et n'ouvre rien quand c'est le week-end à UTC ou à Paris (config.toml). */
const H4 = 4 * 36e5, prochaine = t => Math.floor(t / H4) * H4 + H4, weekend = t => ["UTC", "Europe/Paris"].some(z => new Intl.DateTimeFormat("en", {weekday: "short", timeZone: z}).format(t)[0] === "S");

/* Le prix, et celui du live entre les deux heures de REGLAGES. */
const PRIX = REGLAGES.prix + "\u00a0$", PRIX_LIVE = Math.round(REGLAGES.prix * (100 - REGLAGES.remise) / 100) + "\u00a0$";
const etape = (debut, fin, t) => !(debut < fin) || t >= fin ? "hors" : t < debut ? "avant" : "pendant";
console.assert(etape(1, 3, 0) === "avant" && etape(1, 3, 1) === "pendant" && etape(1, 3, 3) === "hors" && etape(NaN, NaN, 0) === "hors", "prix du live");
const debutPromo = Date.parse(REGLAGES.promoDebut), finPromo = Date.parse(REGLAGES.promoFin);
function promo() {
  const t = Date.now(), e = etape(debutPromo, finPromo, t), live = e === "pendant", ancien = $("#ancien"), dit = $("#promo");
  $$("[data-prix]").forEach(p => p.textContent = live ? PRIX_LIVE : PRIX);
  $$("[data-code]").forEach(p => { p.hidden = !live; p.textContent = live ? `Prix du live, encore ${duree(finPromo - t)}. Sur la page de paiement, touche «\u00a0Have a promo code?\u00a0» et tape le code affiché dans le live.` : ""; });
  if (ancien) ancien.hidden = !(live && REGLAGES.barrer); $$("[data-plein]").forEach(p => p.textContent = PRIX);
  if (dit) dit.textContent = live ? `C’est maintenant. Le prix remonte à ${PRIX} dans ${duree(finPromo - t)}.` : e === "avant" ? "Prochain live à ce prix : " + rendezVous(debutPromo) : "La date du prochain est annoncée sur la chaîne.";
}
promo(); setInterval(promo, 1000);

/* Un mot expliqué : l'étiquette pend sous le mot, ou se dresse au-dessus s'il n'y a plus la place, et suit la page. Sans ce code, elle s'ouvre en bas de l'écran. */
$$(".mot").forEach(mot => mot.addEventListener("click", e => {
  const d = document.getElementById(mot.getAttribute("popovertarget")); if (!d.togglePopover) return d.scrollIntoView({block: "center"}); // vieux navigateur : les définitions sont écrites en bas de page
  e.preventDefault(); d.togglePopover(); if (!d.matches(":popover-open")) return; // ouverte d'abord, mesurée ensuite : fermée, elle fait zéro de large
  const r = mot.getClientRects()[0], l = d.offsetWidth, h = d.offsetHeight + 11, m = r.left + r.width / 2, x = borne(m - l / 2, 16, document.documentElement.clientWidth - l - 16), dessus = r.bottom + h > innerHeight - 16 && r.top - h > 76;
  Object.assign(d.style, {position: "absolute", inset: "auto", left: x + scrollX + "px", top: (dessus ? r.top - h : r.bottom + 11) + scrollY + "px"}); d.style.setProperty("--x", m - x + "px"); d.classList.toggle("dessus", dessus);
}));

/* Un curseur sait le chemin déjà fait. */
$$(".fil").forEach(f => { const suivi = () => f.style.setProperty("--p", 100 * (f.value - f.min) / (f.max - f.min) + "%"); f.addEventListener("input", suivi); f.suivi = suivi; suivi(); });

/* L'été, il décide une heure plus tard à Paris : 0 h UTC, c'est 1 h l'hiver et 2 h l'été. */
const ete = +new Intl.DateTimeFormat("fr", {hour: "numeric", hourCycle: "h23", timeZone: "Europe/Paris"}).format(new Date().setUTCHours(0, 0, 0, 0)).replace(/\D/g, "") - 1;
$$("[data-h]").forEach(e => e.textContent = `${(+e.dataset.h + ete) % 24}\u00a0h`);

/* Le menu prend la couleur de la page juste derrière lui, et l'encre qui se lit dessus. Une bande du site ([data-encre]) écrit la sienne de haut en bas dans --ruban : une couleur à six chiffres, la part de sa hauteur où elle tombe, la suivante… Sans ruban, c'est son zénith. Quand la scène finit par un texte posé sur la mer, la mer commence à ce texte. Sur l'accueil, le film donne sa couleur lui-même. */
let barre = 0; // la barre du navigateur, au téléphone, prend aussi la couleur du ciel
const tete = $(".tete"), bandes = $$("[data-encre], .acte"), hexa = c => "#" + c.map(v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - .055)).toString(16).padStart(2, "0")).join("");
const ruban = (R, k) => { let i = 0; while (i + 3 < R.length && +R[i + 3] <= k) i += 2; return i + 3 < R.length ? fondre(L(R[i]), L(R[i + 2]), (k - R[i + 1]) / (R[i + 3] - R[i + 1])) : L(R[i]); };
console.assert(hexa(ruban(["#ffc423", ".5", "#0a6b60", ".9"], .2)) === "#ffc423" && hexa(ruban(["#ffc423", ".5", "#0a6b60", ".9"], .95)) === "#0a6b60" && hexa(ruban(["#0a6b60"], .4)) === "#0a6b60", "ruban du menu");
let derriere = null, encre = ""; // la bande qui passe derrière le menu, et la dernière couleur donnée
function regarder() { const film = document.documentElement.classList.contains("mer-ok"), ici = derriere = tete && bandes.findLast(e => { const r = e.getBoundingClientRect(); return r.top < 34 && r.bottom > 34 && !(film && e.matches(".acte")); }); if (!ici) return; let c = ici.ciel;
  if (!c) { const r = ici.getBoundingClientRect(), S = getComputedStyle(ici), R = (S.getPropertyValue("--ruban") || S.getPropertyValue("--z")).trim().split(/\s+/), pied = ici.querySelector(":scope > .scene > .pied-scene"); if (pied) { R[3] = (pied.getBoundingClientRect().top - r.top) / r.height; R[1] = R[3] - .14; } c = ruban(R, (34 - r.top) / r.height); }
  requestAnimationFrame(() => teindre(ici.ciel || c)); } // on écrit quand tout le monde a fini de lire : sinon la page se remesure plusieurs fois par image
function teindre(c) { const h = hexa(c), noire = clarte(c) > .179; if (h === encre) return; encre = h;
  tete.classList.toggle("clair", noire); tete.querySelector(".bougie").classList.toggle("noire", noire); tete.style.setProperty("--ciel", h); clearTimeout(barre); barre = setTimeout(() => { const m = $("meta[name=theme-color]"); if (m) m.content = h; }, 120); }
addEventListener("scroll", regarder, {passive: true}); addEventListener("resize", regarder); regarder();

/* Sans fenêtre volante (vieux navigateur), le bouton du menu descend à la liste des pages, écrite en bas. */
$$(".ouvre").forEach(b => b.addEventListener("click", () => { const p = $("#pages"); if (!p.togglePopover) p.scrollIntoView(); }));

/* La carte graphique prépare chaque genre de dessin la première fois qu'elle le voit, et la page se fige pendant ce temps : jusqu'à une demi-seconde, en plein défilement. On les lui montre donc tous d'avance, invisibles, pendant que la page s'ouvre. Un nouveau genre de dessin dans une feuille de style a sa place ici.
   Premier rang : dégradés de deux et de six couleurs, droits, ronds, mêlés comme pour l'œil, pâlis ; bouton, poignées de curseur, fenêtres et leurs ombres ; filtre ; calques posés entre deux pixels. Deuxième : ce qui se coupe à un coin arrondi. Troisième : ce qui se coupe entre deux pixels, un trait, un mot. Quatrième, sur son propre calque : à côté d'une courbe la carte graphique lisse tout, et prépare une autre version de chaque dessin ; ceux-là, elle les voit aussi sans courbe. */
function roder() {
  const D = "background: linear-gradient(", deux = D + "#123, #345)", six = D + "#123, #234, #345, #123, #234, #345)", oeil = D + "in oklab, #123, #345)", rond = "background: radial-gradient(#345, #1230)", coin = "; border-radius: 9px", entre = "; transform: translate(.4px, .4px)", calque = entre + "; will-change: transform, opacity", voile = "; will-change: opacity; opacity: .5", haut = "; position: absolute; width: 8px; height: 130vh";
  const bouton = deux + coin + "; box-shadow: inset 0 1px 0 #345, inset 0 -3px 4.5px -2px #123", poignee = (l, r, o) => `${deux}; width: ${l}px; height: 40px; border-radius: ${r}px; box-shadow: 0 0 0 1px #1238, 0 6px ${o}px #1238`, fenetre = y => `background: #123${coin}; box-shadow: 0 0 0 1px #1238, 0 ${y}px 45px -22px #1238`;
  const photo = s => `<img alt="" src="data:image/webp;base64,UklGRiwAAABXRUJQVlA4ICAAAABwAQCdASoQABAABABoJYwCdAFAAAD+8IT9k7WyFvgAAA==" style="flex: none; height: 64px; will-change: transform; ${s}">`; // une image compressée se dessine autrement que le reste : l'appli dans son écran
  const rang = (s, L, fin = "") => `<p style="position: relative; display: flex; flex-wrap: wrap; gap: 8px; max-width: none; ${s}">${L.map(s => `<i style="flex: none; width: 64px; height: 64px; ${s}"></i>`).join("")}${fin}</p>`, trait = (l, h) => `<svg width="${l}" height="${h}" overflow="visible"><path d="M0 0 ${l / 2} ${h - 4} ${l} 3" fill="none" stroke="#345" stroke-width="3"/></svg>`;
  const e = document.createElement("div"); e.setAttribute("aria-hidden", "true"); e.style.cssText = "position: fixed; z-index: 30; inset: 0 0 auto; pointer-events: none; opacity: .001";
  e.innerHTML = rang("", [deux, deux + coin, six, six + coin, oeil, oeil + coin, D + "in oklab, #123, #3450)", deux + "; opacity: .5", rond, rond + coin, bouton, poignee(22, 6, 14), poignee(21.6, 6.4, 14.4), poignee(22, 6, 14) + entre, fenetre(26), fenetre(150), deux + "; filter: drop-shadow(0 2px 2px #123)", "background: #123" + calque, deux + calque + "; opacity: .5", deux + calque + "; opacity: .5; width: 50px", deux + voile, deux + voile + haut], trait(16, 16) + photo("width: 64px") + photo("width: 64px; opacity: .5; transform: scale(1.03); clip-path: inset(0 0 3.3px)"))
    + rang("border-radius: 9px; overflow: clip", [bouton, fenetre(26), deux + "; filter: invert(1)", deux + calque, deux + calque + "; width: 50px", deux + calque + haut]) + rang("clip-path: inset(4.4px .4px); color: #345", ["background: #1238"], "Nether" + trait(600, 120))
    + rang("will-change: transform", ["background: #123; box-shadow: 0 0 0 1px #1238, 0 26px 45px -22px #1238"], `<b style="align-self: start; padding: 3.3px 7.7px; background: #000; color: #fff; will-change: opacity${entre}">Nether</b>`);
  document.body.append(e); e.animate({opacity: [.001, .001]}, 900).onfinish = () => e.remove(); } // 900 ms d'images vraiment affichées, pas d'horloge
if (!document.documentElement.classList.contains("mer-ok")) requestAnimationFrame(() => requestAnimationFrame(roder)); // sur une page qui a la mer, elle passe devant (scenes.js)
