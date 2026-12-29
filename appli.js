/* L'appli : l'écran de PC où un trade se rejoue, puis les captures, dont on s'approche ligne par ligne. */
"use strict";

/* Le trade se rejoue une fois quand on arrive, puis quand on le demande. Le bouton dit la même chose que dans l'appli. */
const trade = $("#trade"), revoir = $("#revoir"); revoir.hidden = false;
revoir.onclick = () => { if (trade.paused) return void trade.play().catch(() => {}); trade.pause(); trade.currentTime = 0; };
trade.onplay = () => revoir.textContent = "Arrêter"; trade.onpause = () => revoir.textContent = "Revoir le trade";
if (!REDUIT) premiere(trade, () => trade.play().catch(() => {}), .4); // un téléphone qui économise sa batterie refuse : l'image reste, le bouton aussi

/* Les captures : on choisit une ligne, la sienne arrive, s'approche, et le reste s'assombrit. data-zone : x, y, largeur, hauteur dans une capture de 1280 sur 720 ; data-pres : la même, plus serrée, pour un téléphone. */
{ const cadre = $("#cadre"), images = [...cadre.querySelectorAll("img")], lampe = cadre.lastElementChild, B = $$(".lecture button"); let choisi = B[0], retard = 0;
  const viserZone = b => { cadre.classList.add("pres"); const W = cadre.clientWidth, H = cadre.clientHeight, k = W / 1280, [x, y, l, h] = (W < 500 && b.dataset.pres || b.dataset.zone).split(" ").map(v => v * k), z = borne(Math.min(W * .94 / l, H * .9 / h), 1, 3.5);
    const tx = borne(W / 2 - (x + l / 2) * z, W - W * z, 0), ty = borne(H / 2 - (y + h / 2) * z, Math.min(0, H - 720 * k * z), 0); images.forEach(i => { const la = i.id === b.dataset.vue; i.classList.toggle("la", la); i.style.transform = la ? `translate(${tx}px,${ty}px) scale(${z})` : ""; }); Object.assign(lampe.style, {left: x * z + tx + "px", top: y * z + ty + "px", width: l * z + "px", height: h * z + "px"}); };
  const choisir = b => { choisi = b; B.forEach(x => x.setAttribute("aria-pressed", x === b)); viserZone(b); }, tard = b => { clearTimeout(retard); retard = setTimeout(viserZone, 110, b); };
  B.forEach(b => { b.onclick = () => { clearTimeout(retard); choisir(b); b.scrollIntoView({block: "nearest", behavior: REDUIT ? "auto" : "smooth"}); }; // la ligne ouverte au-dessus se referme et tout remonte : celle-ci reste en vue
      b.onpointerenter = e => e.pointerType === "mouse" && tard(b); b.onpointerleave = e => e.pointerType === "mouse" && tard(choisi); });
  addEventListener("resize", () => viserZone(choisi)); choisir(choisi); }

ouvrir(() => {
  scene("#moniteur", {nuages: .5, astre: ASTRES.brume, dessiner(p, t, S) { const T = S.bas - S.haut, l = Math.min(T / HAUT_PC, S.w, 1180), eau = S.haut + l * HAUT_PC + (T - l * HAUT_PC) * .5, pc = moniteur(S, l, eau, 0, REDUIT ? 1 : doux((t - 3.2) / 1.3)); afficher(trade, pc);
    return {eau, objets: [], unite: S.h * .25, vague: .6, trouble: .8, pc, lune: l < S.l * .8 ? {x: .5 + l / 2 / S.l, y: l * HAUT_PC * .62 / S.h - .045} : {x: .8, y: l * HAUT_PC / S.h - .045}}; }}); // il sort de l'eau en arrivant. Le soleil dépasse de l'écran, jamais du texte
  { const prix = enseigne($("#porte .nom")); porte(S => prix(S, {feu: 0})); } });
