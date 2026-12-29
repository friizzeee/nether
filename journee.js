/* « Une journée entière, heure par heure » : trois journées du test final (docs/02), profil Standard, prix de Binance, 10 000 $ à minuit UTC.
   Choisies par le calcul sur 699 : la meilleure, la pire, et la plus banale, celle dont le résultat, les ouvertures, les fermetures et le
   nombre de positions sont ensemble les plus proches de la médiane. Les phrases sont écrites à la main, les chiffres sortent du test rejoué.
   Un troisième texte remplace la liste des ordres quand elle est trop longue.
   achats, paris : résultat cumulé de chaque côté, heure par heure, frais et funding compris. Leur somme est la variation du compte.
   plaques : [nom, sens, classement, dollars, heure d'ouverture (null : déjà ouverte à minuit), heure de fermeture, gain]. Heures UTC.
   À 21 h, les stops et les objectifs partent entre deux classements. */
{
const JOURNEES = [
 {"date": "10 octobre 2025",
  "achats": [0,10.4,13.6,0.8,35.8,27.1,45.8,15,-6.3,21.7,9.8,33.2,43.5,56.9,63.2,1.3,-126.6,-138,-156.3,-177,-209.2,-382.1,-922.7,-925.3,-929.1],
  "paris": [0,-9.8,-17.9,-4.7,-45.5,-41.6,-64,-37.6,-13.4,-48.5,-33.7,-57.2,-67,-85.1,-87.9,-35.3,87.4,95.3,118.2,127.8,159.7,382.1,1253.9,1229.2,1191.1],
  "etapes": [
   [0,"TON n’est plus assez faible. Je ferme mon pari après 32 jours."],
   [4,"ENA tombe à la 55e place. Je l’avais achetée, je me retourne contre elle."],
   [8,"TON retombe à la 54e. Je reparie sur sa chute."],
   [12,"Je change de camp sur OP et EIGEN. Ça me coûte 15 $."],
   [16,"TIA et WLD reviennent au milieu du classement."],
   [20,"Ça glisse. Je coupe trois de mes achats."],
   [21,"Krach. En une heure, mes achats perdent 541 $ et 19 touchent leur stop. Mes paris à la baisse gagnent 872 $ et 7 touchent leur objectif.","Je décroche 19 achats, −840 $ en tout, et 7 paris, +707 $."],
   [24,"Ma meilleure journée sur 699. Cette nuit-là, des plateformes ont fermé de force des paris gagnants. Je n’aurais peut-être pas tout gardé."]],
  "plaques": [["ENA",1,0,82,null,4,-13],["ETH",1,1,232,null,4,8],["W",1,0,81,null,4,-4],["EIGEN",1,0,72,null,12,-8],["TIA",1,1,138,null,16,-4],["AVAX",1,1,101,null,20,-17],
   ["LINK",1,1,162,null,20,-11],["PYTH",1,0,121,null,20,-16],["BONK",1,1,113,null,21,-45],["APT",1,0,225,null,21,-41],["ATOM",1,1,189,null,21,-44],["BCH",1,0,233,null,21,-44],
   ["BNB",1,0,180,null,21,-44],["CRV",1,0,128,null,21,-44],["DOGE",1,0,156,null,21,-45],["DOT",1,0,167,12,21,-44],["GALA",1,0,142,8,21,-44],["IP",1,1,51,null,21,-44],
   ["LTC",1,0,198,null,21,-45],["NEAR",1,0,129,null,21,-44],["OP",1,0,151,12,21,-44],["PENDLE",1,0,130,null,21,-44],["PENGU",1,0,98,null,21,-44],["SEI",1,1,136,null,21,-44],
   ["SOL",1,1,189,null,21,-45],["TRX",1,1,422,null,21,-45],["UNI",1,0,145,4,21,-44],["ETH",1,1,185,20,null,null],["BTC",1,0,464,null,null,null],["NMR",1,1,37,null,null,null],
   ["M",1,0,32,null,null,null],["BIO",1,0,18,null,null,null],["TON",-1,0,219,null,0,29],["VIRTUAL",-1,1,118,null,0,9],["UNI",-1,1,79,null,4,10],["OP",-1,1,149,null,12,-7],
   ["WLD",-1,0,106,null,16,5],["TON",-1,0,244,8,20,1],["ETC",-1,0,193,null,21,109],["FARTCOIN",-1,1,26,null,21,46],["FET",-1,1,140,null,21,110],["ONDO",-1,0,159,null,21,110],
   ["SUI",-1,1,151,null,21,110],["TRUMP",-1,0,222,0,21,110],["XRP",-1,1,196,null,21,111],["INJ",-1,0,140,20,null,null],["VIRTUAL",-1,0,112,20,null,null],["WIF",-1,0,128,null,null,null],
   ["SHIB",-1,0,196,null,null,null],["EIGEN",-1,1,83,12,null,null],["MYX",-1,0,26,null,null,null],["PYTH",-1,1,118,20,null,null],["TAO",-1,1,174,null,null,null],["XLM",-1,1,173,null,null,null],
   ["LDO",-1,1,120,null,null,null],["ARB",-1,0,137,null,null,null],["PNUT",-1,1,110,null,null,null],["HBAR",-1,0,158,null,null,null],["ENA",-1,0,122,4,null,null],["HYPE",-1,1,112,null,null,null],
   ["ETHFI",-1,1,93,null,null,null],["FIL",-1,1,176,null,null,null],["PUMP",-1,1,55,null,null,null],["PEPE",-1,0,145,null,null,null],["FORM",-1,1,42,null,null,null]]},
 {"date": "23 septembre 2026",
  "achats": [0,-7.3,-13.1,16.7,24.8,14.6,5.2,36.7,-6.1,-17.9,-9,-0.5,-39.1,-47.7,-56.6,-165.8,-248.8,-222.5,-215.3,-225,-223.4,-246.7,-237.9,-234.3,-235.9],
  "paris": [0,1.6,11.8,-1.1,-23.5,-24.2,-12.3,-29.1,-9.6,-1,-4.7,-4.4,11.7,15.7,15.9,78,112.9,90.7,89.4,98.8,97.3,110.1,99.8,97.8,96.9],
  "etapes": [
   [0,"CYS a perdu 66 % en 35 jours et sort des 60 plus échangées. J’encaisse."],
   [4,"ADA et BONK entrent dans les 15 premières."],
   [8,"Rien à changer. Je ne touche à rien."],
   [12,"J’avais parié sur la chute d’ICP et de VIRTUAL. Elles montent, je coupe."],
   [16,"BTW a presque triplé pendant que je pariais sur sa chute. Mon stop me sort."],
   [20,"Je coupe trois achats de plus, 20 $ de perte."],
   [24,"Ma pire journée sur 699. Mes achats perdent 236 $, mes paris à la baisse n’en rendent que 97."]],
  "plaques": [["HYPE",1,0,156,null,4,2],["WLD",1,1,101,null,12,4],["DOGE",1,0,169,null,16,-12],["PEPE",1,0,48,null,20,-7],["AAVE",1,1,138,null,20,-7],["DASH",1,1,84,null,20,-6],
   ["ADA",1,0,131,4,null,null],["ZEC",1,0,176,null,null,null],["FET",1,0,95,null,null,null],["AKE",1,0,20,null,null,null],["APT",1,0,87,0,null,null],["TAO",1,0,67,null,null,null],
   ["FIL",1,1,93,null,null,null],["ICP",1,1,123,12,null,null],["HEMI",1,1,21,null,null,null],["HBAR",1,0,164,null,null,null],["BONK",1,0,109,4,null,null],["UNI",1,0,116,null,null,null],
   ["DOT",1,1,114,null,null,null],["NEAR",1,0,166,null,null,null],["TRUMP",1,0,40,null,null,null],["BCH",1,1,208,null,null,null],["OP",1,0,113,null,null,null],["LIT",1,1,78,null,null,null],
   ["BNB",1,0,278,null,null,null],["BTC",1,0,292,null,null,null],["AVAX",1,0,237,null,null,null],["SUI",1,0,126,null,null,null],["SOL",1,1,223,null,null,null],["ETH",1,1,223,null,null,null],
   ["TRX",1,1,498,null,null,null],["ARB",1,0,88,null,null,null],["CYS",-1,1,7,null,0,13],["ICP",-1,0,125,null,12,-10],["VIRTUAL",-1,0,121,null,12,-12],["BTW",-1,1,55,null,16,-38],
   ["TUT",-1,0,82,null,null,null],["LTC",-1,1,170,null,null,null],["FLOCK",-1,0,55,null,null,null],["LINK",-1,0,165,12,null,null],["XPL",-1,0,103,null,null,null],["PEPE",-1,1,84,20,null,null],
   ["PROM",-1,0,82,null,null,null],["WLD",-1,0,98,12,null,null],["PUMP",-1,0,75,null,null,null],["ETHFI",-1,0,73,null,null,null],["ZEN",-1,0,81,16,null,null],["VIRTUAL",-1,1,120,16,null,null],
   ["ONDO",-1,1,113,12,null,null],["CRV",-1,0,118,null,null,null],["RAYSOL",-1,1,51,null,null,null],["ASTER",-1,0,148,null,null,null],["XLM",-1,1,137,null,null,null],["ENA",-1,1,73,null,null,null],
   ["PENGU",-1,0,111,null,null,null],["UAI",-1,1,19,null,null,null],["龙虾",-1,1,17,null,null,null],["VVV",-1,1,79,null,null,null],["FARTCOIN",-1,1,72,null,null,null],["USELESS",-1,1,48,null,null,null],
   ["XMR",-1,1,101,null,null,null]]},
 {"date": "4 novembre 2025",
  "achats": [0,19.4,17.9,10.3,60.5,67.2,-56.8,-16.1,-40.1,-3.5,8.9,13.2,-17.7,-38.9,-50.3,12.6,-36.9,-65.5,-73.1,-83.4,-118.6,-120,-124.5,-60.7,-78.4],
  "paris": [0,-10.3,-18.4,-11.2,-25.8,-10.4,71.5,43.9,64.6,38.7,32.1,31.9,24.8,47.9,53.2,4.3,39.9,78.1,90.2,95.3,127.5,126.9,124.4,77.6,81.7],
  "etapes": [
   [0,"FORM a perdu les deux tiers de son prix en 27 jours. J’encaisse."],
   [4,"Je m’étais trompé sur TRX. Je coupe au bout de 4 heures."],
   [8,"Pareil sur ZORA."],
   [12,"OP a perdu 18 % en 11 jours. J’encaisse."],
   [16,"INJ a perdu 19 % en 11 jours. J’encaisse."],
   [20,"Cette nuit, je pariais contre TRX. Ce soir je l’achète, les vendeurs me versent une prime."],
   [24,"Ma journée la plus banale sur 699. Le bitcoin a perdu 4,8 %. Moi, je finis à +3 $."]],
  "plaques": [["ONDO",1,1,124,null,null,null],["XLM",1,1,142,null,null,null],["XRP",1,0,163,null,null,null],["BCH",1,1,122,null,null,null],["HBAR",1,0,123,null,null,null],["TAO",1,0,76,null,null,null],
   ["TIA",1,1,36,null,null,null],["FIL",1,0,111,null,null,null],["PUMP",1,0,55,null,null,null],["BONK",1,1,100,null,null,null],["ETHFI",1,1,79,null,null,null],["WLD",1,1,107,null,null,null],
   ["ZEN",1,0,97,null,null,null],["TRUMP",1,1,87,null,null,null],["BIO",1,0,59,null,null,null],["WLFI",1,1,69,null,null,null],["ETC",1,0,163,null,null,null],["VIRTUAL",1,0,52,null,null,null],
   ["TRX",1,1,284,20,null,null],["DASH",1,0,95,null,null,null],["ZEC",1,0,60,null,null,null],["DOT",1,1,126,0,null,null],["SEI",1,1,50,null,null,null],["LTC",1,0,68,null,null,null],
   ["ENA",1,1,48,null,null,null],["APT",1,1,51,null,null,null],["FORM",-1,1,14,null,0,30],["WIF",-1,1,93,null,0,12],["TRX",-1,0,297,0,4,-4],["ZORA",-1,0,78,4,8,-2],
   ["OP",-1,0,41,null,12,9],["INJ",-1,0,43,null,16,10],["LDO",-1,0,104,12,16,-1],["AVAX",-1,0,63,null,null,null],["DOGE",-1,0,153,null,null,null],["FET",-1,0,34,null,null,null],
   ["UNI",-1,1,52,null,null,null],["CRV",-1,0,96,null,null,null],["WIF",-1,0,90,12,null,null],["XPL",-1,0,31,null,null,null],["SPX",-1,0,68,8,null,null],["BTC",-1,1,236,null,null,null],
   ["LINK",-1,1,104,null,null,null],["LINEA",-1,1,75,null,null,null],["AAVE",-1,1,107,null,null,null],["USELESS",-1,1,16,null,null,null],["SNX",-1,1,75,4,null,null],["SOL",-1,0,132,8,null,null],
   ["EIGEN",-1,0,34,null,null,null],["FARTCOIN",-1,1,49,null,null,null],["PEPE",-1,0,115,null,null,null],["SUI",-1,1,93,null,null,null],["PENGU",-1,0,92,null,null,null],["ETH",-1,1,158,null,null,null],
   ["ADA",-1,0,130,null,null,null],["HYPE",-1,1,84,null,null,null]]}
];
const choix = $$("[name=journee]"), curseur = $("#heure"), bouton = $("#lancer"), dite = h => h % 24 ? h + "\u00a0h" : "minuit", SUITE = ["Voir sa pire journée", "Voir la plus banale", "Revoir cette journée"];
let jour, etape = 0, attente = 0, compteur = 0, affiches = [0, 0], tour = 0, bougies = [];

/* Chaque position garde sa bougie, à une place tirée au hasard une fois pour toutes : les fermetures se répartissent sur la largeur. */
function ranger() { tour++; bougies = jour.plaques.map((p, i) => ({p, i})); for (const s of [1, -1]) bougies.filter(b => b.p[1] === s).sort((a, b) => hasard(a.i * 7 + 3) - hasard(b.i * 7 + 3)).forEach((b, k, l) => { b.k = k; b.n = l.length; }); }

function gestes(h) {
  const nom = p => `<span>${p[0]}</span>`, a = jour.plaques.filter(p => p[5] === h).sort((p, q) => p[6] - q[6]), neuves = s => jour.plaques.filter(p => p[4] === h && p[1] === s).map(nom).join(", ");
  return [a.length && "Je ferme " + a.map(p => `<span>${p[0]}\u00a0${signe(p[6])}</span>`).join(", "), neuves(1) && "J’achète " + neuves(1), neuves(-1) && ("Je mise sur la chute de " + neuves(-1)).replace(/de (<span>[AEIOU])/, "d’$1")].filter(Boolean).map(t => t + ".").join(" "); }

/* Les trois montants glissent de l'heure d'avant à celle-ci. */
function compter(vers, sec) {
  cancelAnimationFrame(compteur); const de = affiches, t0 = performance.now();
  const ecrire = k => { affiches = de.map((v, i) => v + (vers[i] - v) * k); $("#achats").textContent = signe(affiches[0]); $("#paris").textContent = signe(affiches[1]); $("#compte").textContent = dollars(1e4 + affiches[0] + affiches[1]); };
  if (sec || REDUIT) return ecrire(1);
  const avancer = t => { const k = borne((t - t0) / 900, 0, 1); ecrire(1 - (1 - k) ** 3); if (k < 1) compteur = requestAnimationFrame(avancer); }; compteur = requestAnimationFrame(avancer); }

const ordres = ([h, , resume]) => resume || gestes(h) || (h < 24 ? "Aucun ordre." : `Le ${jour.date}, il finit à ${signe(jour.achats[24] + jour.paris[24])}, frais compris.`);

/* La place du plus long texte de la journée est gardée d'avance : rien ne saute sous les yeux pendant la lecture. */
function reserver() { const place = $(".place"), zone = $(".dit-il"), copie = zone.cloneNode(true), [dit, suite] = copie.children; copie.removeAttribute("aria-live"); copie.style.cssText = `position:absolute;visibility:hidden;width:${zone.offsetWidth}px`; place.append(copie);
  place.style.minHeight = Math.max(...jour.etapes.map(e => { dit.textContent = e[1]; suite.innerHTML = ordres(e); return Math.ceil(copie.getBoundingClientRect().height); })) + "px"; copie.remove(); }

function aller(k, sec = false) { etape = k; const [h, phrase] = jour.etapes[k]; compter([jour.achats[h], jour.paris[h]], sec); curseur.value = k; curseur.suivi(); curseur.setAttribute("aria-valuetext", dite(h)); $("#heure-lue").textContent = dite(h); $("#phrase").textContent = phrase; $("#gestes").innerHTML = ordres(jour.etapes[k]); $("#journee").dataset.encre = h > 7 && h < 18 ? "noire" : "blanche"; dispatchEvent(new Event("scroll")); }
function arreter(fini = false) { clearTimeout(attente); attente = 0; ecrire(fini ? SUITE[choix.findIndex(c => c.checked)] : "Lancer la journée"); bouton.dataset.fini = fini ? "1" : ""; }
function ecrire(t) { bouton.firstChild.textContent = t; }
function choisir() { arreter(); jour = JOURNEES[choix.findIndex(c => c.checked)]; affiches = [0, 0]; ranger(); curseur.max = jour.etapes.length - 1; reserver(); aller(0, true); }

/* Chaque heure reste à l'écran le temps de la lire. */
function avancer() { const k = etape + 1; if (k >= jour.etapes.length) return arreter(true); aller(k); attente = setTimeout(avancer, k === jour.etapes.length - 1 ? 2500 : Math.min(7000, 1800 + 32 * jour.etapes[k][1].length)); }
bouton.onclick = () => {
  if (attente) { arreter(); ecrire("Reprendre"); return; }
  if (bouton.dataset.fini) { const n = choix.findIndex(c => c.checked); if (n < 2) choix[n + 1].checked = true; choisir(); } else if (etape === jour.etapes.length - 1) choisir();
  ecrire("Mettre en pause"); if (!etape) aller(0); attente = setTimeout(avancer, etape ? 200 : 2400); };
curseur.addEventListener("input", () => { arreter(); aller(+curseur.value); }); choix.forEach(c => c.onchange = choisir);
choisir(); document.fonts.ready.then(reserver); addEventListener("resize", reserver);

/* Le ciel tourne avec l'heure. Au-dessus de l'eau ses achats, en dessous ses paris sur la chute. La hauteur, c'est l'argent posé. */
if (MER) { const c = (r, b, h, z, m, l) => ({ciel: [r, b, h, z].map(L), mer: L(m), lumiere: L(l).map(v => v * 1.35), dos: L(r).map(v => v * .9)}), boite = $("#journee"), feu = feux(), leve = glisse(5), file = glisse(2.4);
  const nuit = c("#5d6aa6", "#343f78", "#161d42", "#0a0e24", "#070b1c", "#a9b3d6"), aube = c("#f8dd8c", "#d9a98a", "#5a6f86", "#2c4058", "#152a36", "#d3d2c8"), jourP = c("#fff0d8", "#f3dccb", "#b9d0cf", "#7fa9ac", "#17434a", "#dcdad4"), soir = c("#f08a5b", "#e2a378", "#2f6468", "#0a222a", "#08222a", "#cfcdc4"), CIEL = [[0, nuit], [3.5, nuit], [7, aube], [10, jourP], [15, jourP], [19, soir], [21, nuit], [24, nuit]];
  const teinte = h => { let i = CIEL.findIndex(([a]) => a > h); if (i < 0) i = CIEL.length - 1; const [a, A] = CIEL[i - 1], [b, B] = CIEL[i], k = doux((h - a) / (b - a)), m = (x, y) => x.map((v, j) => mixer(v, y[j], k)); return {ciel: A.ciel.map((x, j) => m(x, B.ciel[j])), mer: m(A.mer, B.mer), lumiere: m(A.lumiere, B.lumiere), dos: m(A.dos, B.dos)}; };
  const gains = Array.from({length: 9}, () => nouveau(boite, "gain")); let places = [];
  viser(boite, (x, y) => { let m = null, d = 26; for (const q of places) { const a = Math.abs(q.x - x); if (a < d && q.bas === y > q.eau) { d = a; m = q; } } if (!m) return; const [n, s, , m$, , f, g] = m.p, h = jour.etapes[etape][0]; return {cle: m.i + "|" + etape + tour, x: m.x, y: m.y, dessous: m.bas, html: `<b>${n}</b>${s > 0 ? "Acheté" : "Pari sur la chute"}, ${dollars(m$)}${f !== null && f <= h ? `<small>Fermé avec ${signe(g)}</small>` : ""}`}; });
  scene("#journee", {dessiner(p, t, S) { const H = S.bas - S.haut, eau = S.haut + H * .56, h = jour.etapes[etape][0], objets = [], w = S.l - 2 * S.bord, plus = 470; let g = 0; places = []; const mises = []; const max = S.tel ? 4 : 9, nommes = new Set(jour.plaques.filter(z => z[5] === h).sort((a, b) => Math.abs(b[6]) - Math.abs(a[6])).slice(0, max)); // au-delà, les étiquettes se marcheraient dessus : le texte les donne toutes
      for (const {p: q, i, k, n} of bougies) { const [, s, , m, entree, sortie, gain] = q, bas = s < 0, la = entree === null || entree <= h, part = sortie !== null && sortie <= h, tombe = part && sortie === h, cle = tour + "-" + i, pas = w / n, l = Math.min(pas * .52, 22), x = S.bord + (k + .5) * pas + (hasard(i) - .5) * pas * .2, a = leve(cle, la ? 1 : 0, S), v = file(cle, la && (!part || tombe) ? 1 : 0, S), F = feu(cle, la && !part && entree === h, S), fumee = bas ? 0 : feu("f" + cle, !tombe, S, gain < 0).fumee, L0 = Math.max(9, m / plus * (bas ? H * .44 - 34 : H * .56 - 40)), haut = L0 * a;
        if (v < .01 || a < .01) continue; if (v > .5) places.push({x, i, p: q, bas, eau, y: bas ? eau + haut + 34 : eau - haut - 34});
        objets.push({cle, v: i % 4, x, l, h: haut, voir: v, feu: bas ? 0 : F.feu, feuSous: bas ? F.feu : 0, fumee, sous: bas, reflet: bas ? 1 : 0, pale: bas ? 1 : .2, taille: Math.max(1.5 * l, 13)});
        if (tombe && etape && nommes.has(q)) { const e = gains[g++]; marquer(e, signe(gain)); e.classList.add("la"); const large = mesure(e).l; poser(e, x - large / 2, ecarter(mises, x, bas ? eau + haut + 14 : eau - haut - 44, large, bas ? 1 : -1)); } }
      for (; g < gains.length; g++) gains[g].classList.remove("la");
      return {...teinte(file("h", h, S)), serre: 1, eau, objets, unite: S.h * .25, vague: .8, portee: .5, fonce: .1}; }}); if (Mer.pretes) Mer.choisir(); }
}
