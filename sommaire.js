/* Le sommaire des pages à lire. À l'ordinateur, une bougie de graphique : son corps de cire glisse d'un chapitre à l'autre. Au téléphone, une barre en bas : le chapitre,
   le chemin déjà lu, la liste au toucher. Sans JavaScript, il reste une liste de liens. Rien d'autre n'est nécessaire : le guide du zip l'utilise seul. */
{
  const nav = document.getElementById("sommaire"), liens = [...nav.querySelectorAll("a")], chapitres = liens.map(a => document.getElementById(a.hash.slice(1))), fonds = [...document.querySelectorAll(".livre .fond")], bouton = document.createElement("button"), nom = document.createElement("span"), suite = document.createElement("small"), cierge = nav.querySelector(".cire i");
  const ouvrir = oui => { nav.classList.toggle("ouvert", oui); bouton.setAttribute("aria-expanded", oui); suite.textContent = oui ? "Fermer" : "Sommaire"; };
  bouton.type = "button"; bouton.setAttribute("aria-controls", "liste"); bouton.append(nom, suite); nav.prepend(bouton); ouvrir(false); nav.style.setProperty("--combien", liens.length);
  bouton.onclick = () => ouvrir(!nav.classList.contains("ouvert")); liens.forEach(a => a.addEventListener("click", () => ouvrir(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("ouvert")) { ouvrir(false); bouton.focus(); } }); addEventListener("pointerdown", e => { if (!nav.contains(e.target)) ouvrir(false); });
  const tete = document.querySelector(".tete"); let la = -1, avant = scrollY; // on descend, le menu s'efface ; on remonte, il revient
  if (tete) addEventListener("scroll", () => { if (Math.abs(scrollY - avant) < 8) return; tete.classList.toggle("rentre", scrollY > avant && scrollY > innerHeight * .5); avant = scrollY; }, {passive: true});
  const lire = () => {
    const R = chapitres.map(c => c.getBoundingClientRect()), F = fonds.map(c => c.getBoundingClientRect()), seuil = innerHeight * .4, k = Math.max(0, R.findLastIndex(r => r.top < seuil)), dedans = Math.min(1, Math.max(0, (seuil - R[k].top) / R[k].height)), sombre = y => F.some(r => r.top <= y + .5 && r.bottom > y), lignes = liens.map(a => a.getBoundingClientRect()); // tout est lu avant d'écrire : sinon la page se remesure à chaque ligne
    nav.classList.toggle("fini", R.at(-1).bottom < innerHeight); // au téléphone, la barre s'efface avec le dernier chapitre
    bouton.style.setProperty("--k", ((k + dedans) / liens.length).toFixed(4)); cierge.style.setProperty("--i", Math.min(k + dedans, liens.length - 1).toFixed(3));
    liens.forEach((a, i) => { const r = lignes[i], y = F.flatMap(c => [c.top, c.bottom]).find(y => y > r.top && y < r.bottom && sombre(y) !== sombre(y - 1)); a.classList.toggle("sur-fond", sombre(r.top + r.height / 2)); a.classList.toggle("a-cheval", !!y); if (y) { a.style.setProperty("--y", (y - r.top).toFixed(1) + "px"); a.style.setProperty("--dessus", sombre(y) ? "#000" : "#fff"); a.style.setProperty("--dessous", sombre(y) ? "#fff" : "#000"); }
      if (k !== la) i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    if (k !== la) { la = k; nom.textContent = liens[k].textContent; }
  };
  addEventListener("scroll", lire, {passive: true}); addEventListener("resize", lire); lire();
}
