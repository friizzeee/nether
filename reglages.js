/* À REMPLIR AVANT LA MISE EN LIGNE. Toutes les pages lisent ce fichier : liens, prix, dates et comptes à rebours. */
const REGLAGES = {
  prix: 90,          // en dollars. Écrit aussi dans les pages, pour qui les lit sans JavaScript : atelier_site/liens.py vérifie que c'est le même
  remise: 20,        // en %, pendant le live : le bouton de vente/remise_du_live s'en sert
  achat: "",         // vente fermée : "" ; pour l’ouvrir, le lien Apa à 90 $ : "https://apa.app/pay/cmy7ru0y000d0ml01so7ugkru"
  livraison: "https://script.google.com/macros/s/AKfycbz-zRfFe3iujbjArYKCLY3mAH36seEhYrp4m2o3huPP8XUNH8MXcuwqOhA_aSvbj0qe/exec",  // script « Livraison Nether » du Drive nether.1support : il vérifie le paiement et ouvre le dossier
  live: "https://www.twitch.tv/frizzecycle",          // adresse de ta chaîne, par exemple "https://www.twitch.tv/..."
  retractation: "",  // adresse qui reçoit le formulaire de remboursement, obligatoire : annexe_du_plan.md, chapitre 3
  prochainLive: "",  // ton prochain direct, par exemple "2027-01-15T20:45+01:00" ; vide, le site dit de regarder la chaîne
  promoDebut: "",    // début et fin de la remise. Ne les écris pas à la main : le bouton de vente/remise_du_live le fait, en même temps qu'il ouvre le code chez Apa
  promoFin: "",
  barrer: true,      // le prix normal barré à côté du prix du live. Le même bouton le met à false quand une autre remise a servi dans les 30 derniers jours : la loi l'interdit
};
