/* Le live : le temps qui reste avant sa prochaine décision, et ses décisions d'un soir. La journée rejouée est dans journee.js. */
"use strict";
{ const compter = () => { const t = Date.now(), h = prochaine(t); $("#prochaine").textContent = `Prochaine décision à\u00a0${heure(h)}, dans\u00a0${duree(h - t)}`; $("#prochaine-dit").textContent = weekend(h) ? "C’est le week-end\u00a0: il peut fermer, il n’ouvre rien." : "Il décide toutes les 4\u00a0heures, jour et nuit."; }; compter(); setInterval(compter, 1000); }

ouvrir(() => { const O = $$("#ordres li").map(li => +li.dataset.mise), peindre = ordres(O), vitre = $("#porte .vitre");
  scene("#soiree", {nuages: .7, astre: ASTRES.soir, dessiner: (p, t, S) => peindre(S)});
  porte(S => { const T = S.h * .8 - S.haut, l = Math.min(T / HAUT_PC, S.w, 900), eau = S.haut + l * HAUT_PC + (T - l * HAUT_PC) * .5, pc = moniteur(S, l, eau); afficher(vitre, pc); return {eau, objets: [], unite: S.h * .25, vague: .6, trouble: .8, pc}; }); });
