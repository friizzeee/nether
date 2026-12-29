/* Le remboursement : la lettre qui s'écrit pendant qu'on remplit, et le délai, une horloge à bougies. Le formulaire marche aussi sans tout ça. */
"use strict";
const dans = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; }, enLettres = (d, o = {weekday: "long", day: "numeric", month: "long"}) => enDate(d, o).replace(/(^| )1 /, "$11er ");
console.assert(enLettres(new Date(2027, 0, 1)) === "vendredi 1er janvier" && dans(14) - dans(0) > 13.9 * 864e5, "dates");

/* La lettre : ce que je recevrai, mot pour mot. La date s'écrit quand tout est rempli. */
{ const f = $("#formulaire"), date = $("#date"), etat = $("#etat"), copier = $("#copier"), cases = $$("#lettre [data-de]");
  const ecrire = () => { cases.forEach(c => c.textContent = f.elements[c.dataset.de].value.trim()); const prete = f.checkValidity(); date.textContent = prete ? enLettres(dans(0), {weekday: "long", day: "numeric", month: "long", year: "numeric"}) : ""; };
  f.addEventListener("input", ecrire); addEventListener("pageshow", ecrire); ecrire(); // le navigateur peut avoir gardé les cases remplies
  copier.onclick = async () => { if (!f.reportValidity()) return; const texte = [$("#demande").textContent, ...$$("#lettre dl > div").map(d => `${d.firstChild.textContent} : ${d.lastChild.textContent}`)].join("\n");
    try { await navigator.clipboard.writeText(texte); copier.textContent = "Copiée"; } catch { getSelection().selectAllChildren($("#lettre dl")); copier.textContent = "Fais Ctrl+C"; } setTimeout(() => copier.textContent = "Copier la lettre", 2500); };
  if (REGLAGES.retractation) f.action = REGLAGES.retractation;
  f.addEventListener("submit", e => {
    f.elements.envoyee_le.value = new Date().toLocaleString("fr-FR", {dateStyle: "full", timeStyle: "medium", timeZone: "Europe/Paris"}) + ", heure de Paris";
    if (REGLAGES.retractation) return;
    e.preventDefault();   // sans adresse, la demande se perdrait : mieux vaut le dire
    etat.textContent = "Ta demande n’est pas partie. Copie ta lettre et envoie-la à nether.1support@gmail.com, ça compte autant."; }); }

/* Le jour choisi : la date, et la fin de mon délai à moi. */
const jour = $("#jour"), leJour = () => +jour.value;
{ const dit = $("#echeance"), dire = () => { const n = leJour(), ecrit = enLettres(dans(n)); dit.textContent = `${n ? `Tu m’écris le ${ecrit}` : "Tu m’écris aujourd’hui"} : ton argent revient au plus tard le ${enLettres(dans(n + 14))}.`.replace(/(\d(?:er)?) (?=\p{L})| (?=:)/gu, "$1\u00a0"); jour.setAttribute("aria-valuetext", n ? `${n === 1 ? "1er" : n + "e"} jour, ${ecrit}` : "le jour de l’achat"); jour.suivi(); };
  jour.addEventListener("input", dire); dire();
  let pas = 0; const arreter = () => clearInterval(pas); ["pointerdown", "keydown"].forEach(g => jour.addEventListener(g, arreter)); // il avance seul de cinq jours, jusqu'à ce qu'on le prenne
  if (!REDUIT) premiere($("#delai"), () => pas = setInterval(() => { jour.value = leJour() + 1; dire(); if (leJour() >= 5) arreter(); }, 420), .4); else { jour.value = 5; dire(); } }

ouvrir(() => {
  /* Au-dessus, ses quatorze jours : ceux qui sont passés ont fondu, celui où il écrit brûle. En dessous, les miens, qui partent de ce jour-là. */
  const boite = $("#delai"), moi = nouveau(boite, "suit la", `<div class="pancarte"><b>Tu m’écris</b><span></span></div>`), rendu = nouveau(boite, "suit la dessous", `<div class="pancarte"><b>Ton argent est revenu</b><span></span></div>`), dernier = nouveau(boite, "suit", `<div class="pancarte">Dernier jour</div>`), court = {day: "numeric", month: "long"}, fond = glisse(7), file = glisse(8), feu = feux();
  scene("#delai", {dessiner(p, t, S) { const H = S.bas - S.haut, eau = S.haut + H * (S.tel ? .56 : .6), pas = S.w / 29, l = Math.min(pas * .56, 26), taille = Math.max(l * 1.7, 24), n = leJour(), d = file("d", n, S), Hb = eau - S.haut - taille - 92, Db = S.bas - eau - 104, X = j => S.x0 + (j + .5) * pas, objets = [];
      for (let j = 0; j <= 14; j++) { const F = feu(j, j === n, S), h = Hb * fond(j, j < n ? .1 : j === n ? .74 : 1, S); objets.push({cle: j, v: j % 4, x: X(j), l, h: Math.max(h, 4), feu: F.feu, reflet: null, taille, voir: j ? 1 : .55}); }
      for (let j = 1; j <= 14; j++) objets.push({cle: 20 + j, v: j % 4, x: X(d + j), l, h: Db, sous: true, noir: 1, reflet: 1, feu: 0, pale: .8});
      marquer(moi.querySelector("span"), enLettres(dans(n), court)); marquer(rendu.querySelector("span"), "au plus tard le " + enLettres(dans(n + 14), court));
      pendre(moi, X(d), eau - Hb * .74 - taille - 26, S); pendre(rendu, X(d + 14), eau + Db + 26, S); const loin = X(14) - Math.max(X(d), mesure(moi.firstChild).l / 2 + 8) > (mesure(moi.firstChild).l + mesure(dernier.firstChild).l) / 2 + 12; dernier.classList.toggle("la", loin); pendre(dernier, X(14), eau - Hb - 26, S);
      return {eau, objets, unite: S.h * .28, vague: .7, halo: .6}; }});
});
