/* Pots de Miel : 29 succès à collectionner (+ 24 pour le calendrier de l’Avent, dont « Miel… à la folie » pour la case 2), sans aucune pression.
   Les jeux et e-Miel préviennent cette section avec  abeilleSucces("type",{…}).
   Les pots sont gardés sur l’appareil et synchronisés avec Supabase (table « succes_miel », par pseudo) :
   hors connexion, ils attendent dans une petite file et partent dès que le réseau revient. */
(function(){
  var $=function(i){return document.getElementById(i);};
  var CLE="abeille-pots",CLE_PSEUDO="abeille-pseudo",CLE_VUS="abeille-nouveautes-vues",
      SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/succes_miel",SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",
      PAR_DEFAUT="Abeille";
  var JEUX=["snake","sudoku","miel-fleche","juste-miel","memory","bzzz","2048"];

  var SUCCES=[
    {id:"premiere-butinee",cat:"jeux",ic:"🌼",nom:"Première butinée",desc:"Butine ta première fleur dans La Ruche."},
    {id:"pollen-garros",cat:"jeux",ic:"🎾",nom:"Pollen Garros",desc:"Butine 10 fleurs dans une partie de La Ruche."},
    {id:"su-doux-ku",cat:"jeux",ic:"🔢",nom:"Su-doux-ku",desc:"Termine une grille de Sudoku."},
    {id:"sans-piqure",cat:"jeux",ic:"💉",nom:"Sans piqûre de rappel",desc:"Termine un Sudoku sans aucun indice."},
    {id:"reine-des-alveoles",cat:"jeux",ic:"🧩",nom:"Reine des alvéoles",desc:"Termine un Sudoku de niveau Expert."},
    {id:"mots-doux",cat:"jeux",ic:"💌",nom:"Mots doux",desc:"Termine une grille de Miel Fléché."},
    {id:"cire-tain",cat:"jeux",ic:"🕯️",nom:"Cire-tain !",desc:"Termine une grille de Miel Fléché sans aucun indice."},
    {id:"juste-miel",cat:"jeux",ic:"🍯",nom:"Juste Miel !",desc:"Trouve le prix exact d’un objet à Juste Miel."},
    {id:"coup-de-pot",cat:"jeux",ic:"🍀",nom:"Coup de pot !",desc:"Trouve un prix du premier coup à Juste Miel."},
    {id:"pot-de-colle",cat:"jeux",ic:"🧲",nom:"Pot de colle",desc:"Trouve 3 prix d’affilée à Juste Miel."},
    {id:"memoire-d-abeille",cat:"jeux",ic:"🧠",nom:"Mémoire d’abeille",desc:"Termine une partie de MielMory."},
    {id:"zero-faux-bourdon",cat:"jeux",ic:"🎯",nom:"Zéro faux-bourdon",desc:"Termine MielMory sans aucune erreur."},
    {id:"memoire-d-elephante",cat:"jeux",ic:"🐘",nom:"Mémoire d’éléphante ailée",desc:"Termine MielMory en niveau Difficile."},
    {id:"premier-battement",cat:"jeux",ic:"🐝",nom:"Premier battement d’ailes",desc:"Butine une fleur dans Bzzz en vol."},
    {id:"to-bee-or-not-to-bee",cat:"jeux",ic:"🎭",nom:"To bee or not to bee",desc:"Butine 15 fleurs dans une partie de Bzzz en vol."},
    {id:"premiere-alveole",cat:"jeux",ic:"🛡️",nom:"Première alvéole",desc:"Atteins la tuile Gardienne (64) dans 2048 Abeille."},
    {id:"cire-ieuse",cat:"jeux",ic:"👸",nom:"Une affaire cire-ieuse",desc:"Atteins la tuile Princesse (512) dans 2048 Abeille."},
    {id:"reine-d-un-jour",cat:"jeux",ic:"👑",nom:"Reine d’un jour, reine toujours",desc:"Atteins la tuile Reine des abeilles (2048)."},
    {id:"youve-got-miel",cat:"mail",ic:"📬",nom:"You’ve got miel",desc:"Ouvre ton premier mail dans e-Miel."},
    {id:"mail-lot-jaune",cat:"mail",ic:"🚴",nom:"Mail-lot jaune",desc:"Lis 5 mails dans e-Miel."},
    {id:"tout-sucre-tout-miel",cat:"mail",ic:"🍬",nom:"Tout sucre, tout miel",desc:"Lis tous les mails d’e-Miel."},
    {id:"le-miel-leur",cat:"mail",ic:"⭐",nom:"Le Miel-leur",desc:"Mets un mail en favori."},
    {id:"pot-pourri",cat:"mail",ic:"🌺",nom:"Pot-pourri",desc:"Mets 5 mails en favori."},
    {id:"ca-colle",cat:"mail",ic:"📎",nom:"Ça colle !",desc:"Ouvre une pièce jointe dans e-Miel."},
    {id:"bete-a-bon-dieu",cat:"ruche",ic:"🐞",nom:"Bête à bon Dieu",desc:"Active la Pollinisation et laisse la coccinelle butiner.",sec:true},
    {id:"noctambzzz",cat:"ruche",ic:"🌙",nom:"Noctambzzz",desc:"Passe à la ruche entre minuit et 5 h du matin.",sec:true},
    {id:"butineuse-du-dimanche",cat:"ruche",ic:"🧺",nom:"Butineuse du dimanche",desc:"Joue à un jeu un dimanche.",sec:true},
    {id:"touche-a-miel",cat:"ruche",ic:"🎪",nom:"Touche-à-miel",desc:"Termine une partie de chacun des 7 jeux : La Ruche, Sudoku, Miel Fléché, Juste Miel, MielMory, Bzzz en vol et 2048 Abeille."},
    {id:"reine-des-pots",cat:"ruche",ic:"🏆",nom:"Reine des pots",desc:"Remplis les 28 autres pots (hors calendrier de l’Avent)."},
    /* Calendrier de l’Avent : un pot par case ouverte (catégorie à part, visible une fois la devinette résolue, hors « Reine des pots ») */
    {id:"avent-1",cat:"avent",ic:"✨",nom:"Un premier rayon",desc:"Ouvre la case 1 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 1.",sec:true},
    {id:"miel-a-la-folie",cat:"avent",ic:"🌸",nom:"Miel… à la folie",desc:"Arrache tous les pétales de « Un peu, beaucoup… ».",sd:"Se cache derrière la case 2.",sec:true},
    {id:"avent-3",cat:"avent",ic:"🕯️",nom:"Allume-cire",desc:"Ouvre la case 3 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 3.",sec:true},
    {id:"avent-4",cat:"avent",ic:"🎄",nom:"Sapin de ruche",desc:"Ouvre la case 4 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 4.",sec:true},
    {id:"avent-5",cat:"avent",ic:"⛄",nom:"Bonhomme de cire",desc:"Ouvre la case 5 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 5.",sec:true},
    {id:"avent-6",cat:"avent",ic:"🍪",nom:"Sablé au miel",desc:"Ouvre la case 6 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 6.",sec:true},
    {id:"avent-7",cat:"avent",ic:"🧦",nom:"Chaussette à nectar",desc:"Ouvre la case 7 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 7.",sec:true},
    {id:"avent-8",cat:"avent",ic:"🔔",nom:"Bzzz bells",desc:"Ouvre la case 8 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 8.",sec:true},
    {id:"avent-9",cat:"avent",ic:"🦌",nom:"Renne-miel",desc:"Ouvre la case 9 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 9.",sec:true},
    {id:"avent-10",cat:"avent",ic:"❄️",nom:"Flocon de pollen",desc:"Ouvre la case 10 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 10.",sec:true},
    {id:"avent-11",cat:"avent",ic:"🍫",nom:"Cacao-bzzz",desc:"Ouvre la case 11 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 11.",sec:true},
    {id:"avent-12",cat:"avent",ic:"🧣",nom:"Cache-nez de ruche",desc:"Ouvre la case 12 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 12.",sec:true},
    {id:"avent-13",cat:"avent",ic:"🌟",nom:"Étoile de la ruche",desc:"Ouvre la case 13 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 13.",sec:true},
    {id:"avent-14",cat:"avent",ic:"🍞",nom:"Pain d’épices-miel",desc:"Ouvre la case 14 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 14.",sec:true},
    {id:"avent-15",cat:"avent",ic:"🎶",nom:"Bourdon-ne nuit",desc:"Ouvre la case 15 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 15.",sec:true},
    {id:"avent-16",cat:"avent",ic:"🎅",nom:"Père Nectar",desc:"Ouvre la case 16 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 16.",sec:true},
    {id:"avent-17",cat:"avent",ic:"🛷",nom:"Traîneau à miel",desc:"Ouvre la case 17 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 17.",sec:true},
    {id:"avent-18",cat:"avent",ic:"🍊",nom:"Clémentine butineuse",desc:"Ouvre la case 18 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 18.",sec:true},
    {id:"avent-19",cat:"avent",ic:"🥂",nom:"Miel-lésime",desc:"Ouvre la case 19 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 19.",sec:true},
    {id:"avent-20",cat:"avent",ic:"🎀",nom:"Ruban de cire",desc:"Ouvre la case 20 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 20.",sec:true},
    {id:"avent-21",cat:"avent",ic:"⏳",nom:"Compte à rebzzz",desc:"Ouvre la case 21 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 21.",sec:true},
{id:"avent-22",cat:"avent",ic:"🚇",nom:"Terminus Legami Bzzz",desc:"Ouvre la case 22 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 22.",sec:true},
    {id:"avent-22",cat:"avent",ic:"🪵",nom:"Bûche de cire",desc:"Ouvre la case 22 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 22.",sec:true},
    {id:"avent-23",cat:"avent",ic:"🌙",nom:"Veillée de ruche",desc:"Ouvre la case 23 du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 23.",sec:true},
    {id:"avent-24",cat:"avent",ic:"💛",nom:"Le miel à deux",desc:"Ouvre la dernière case du calendrier de l’Avent.",sd:"Se remplit en ouvrant la case 24.",sec:true}
  ];
  var GROUPES=[{c:"jeux",t:"Dans les jeux"},{c:"mail",t:"Dans e-Miel"},{c:"ruche",t:"Dans toute la ruche"},{c:"avent",t:"Calendrier de l’Avent"}];
  var PAR_ID={};SUCCES.forEach(function(s){PAR_ID[s.id]=s;});

  /* ---------- Données locales : u = pots remplis (date), j = jeux terminés, o = à envoyer à Supabase ---------- */
  var D={u:{},j:{},o:[]};
  try{var b=JSON.parse(localStorage.getItem(CLE)||"{}");if(b&&typeof b==="object"){D.u=b.u&&typeof b.u==="object"?b.u:{};D.j=b.j&&typeof b.j==="object"?b.j:{};D.o=Array.isArray(b.o)?b.o:[];}}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(D));}catch(e){}}
  /* Le calendrier est caché tant que la devinette n’est pas résolue : sa catégorie aussi (sinon elle la dévoilerait) */
  var AVENT_TOUJOURS_VISIBLE=true; /* true : la catégorie est visible tout de suite (aperçu). Mets false avant l’envoi pour la cacher jusqu’à la devinette. */
  function aventVisible(){
    if(AVENT_TOUJOURS_VISIBLE)return true;
    var ol=document.querySelector(".calendrier");if(ol&&!ol.hidden)return true;
    try{if(localStorage.getItem("calendrier-devine")==="1")return true;}catch(e){}
    return Object.keys(D.u).some(function(id){return PAR_ID[id]&&PAR_ID[id].cat==="avent";});
  }
  function visibles(){var v=aventVisible();return SUCCES.filter(function(s){return s.cat!=="avent"||v;});}
  function nb(){return visibles().filter(function(s){return D.u[s.id];}).length;}

  /* ---------- Heure de Paris ---------- */
  function heureParis(){
    try{return parseInt(new Date().toLocaleString("fr-FR",{timeZone:"Europe/Paris",hour:"numeric",hour12:false}),10)%24;}catch(e){return new Date().getHours();}
  }
  function jourParis(){
    try{return new Date().toLocaleDateString("fr-FR",{timeZone:"Europe/Paris",weekday:"long"});}catch(e){return ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"][new Date().getDay()];}
  }

  /* ---------- Dessin d’un pot ---------- */
  function potSvg(on,ic){
    var f=on?"#f7c531":"rgba(127,127,127,.22)",c=on?"#d16fd6":"rgba(127,127,127,.35)",e=on?"#fff6a8":"rgba(127,127,127,.12)",st='style="stroke:var(--ink)"';
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect x="17" y="22" width="30" height="34" rx="9" fill="'+f+'" '+st+' stroke-width="2.5"/>'
      +'<rect x="19" y="12" width="26" height="11" rx="3.5" fill="'+c+'" '+st+' stroke-width="2.5"/>'
      +'<rect x="21" y="30" width="22" height="19" rx="4" fill="'+e+'" '+st+' stroke-width="2"/>'
      +'<text x="32" y="44.5" text-anchor="middle" font-size="13" style="fill:var(--ink)">'+ic+'</text></svg>';
  }
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}

  /* ---------- Annonce d’un nouveau pot ---------- */
  var toast=$("pm-toast"),file=[],enCours=false;
  function annoncer(s){file.push(s);if(!enCours)suivant();}
  function suivant(){
    var s=file.shift();
    if(!s||!toast){enCours=false;return;}
    enCours=true;
    toast.textContent="";
    var a=el("a","pm-toast-in");a.href="#pots-de-miel";
    var ic=el("span");ic.innerHTML=potSvg(true,s.ic);
    var t=el("span");t.appendChild(el("small",null,"Nouveau pot de miel !"));t.appendChild(el("b",null,s.nom));
    a.appendChild(ic.firstChild);a.appendChild(t);toast.appendChild(a);
    toast.classList.add("on");
    setTimeout(function(){toast.classList.remove("on");setTimeout(suivant,380);},4600);
  }

  /* ---------- Déblocage ---------- */
  function gagner(id){
    var s=PAR_ID[id];if(!s||D.u[id])return false;
    D.u[id]=new Date().toISOString();
    if(D.o.indexOf(id)<0)D.o.push(id);
    sauver();annoncer(s);rendre();envoyerBientot();
    if(id!=="reine-des-pots"&&SUCCES.every(function(x){return x.cat==="avent"||x.id==="reine-des-pots"||D.u[x.id];}))gagner("reine-des-pots");
    return true;
  }
  function moment(){
    var h=heureParis();
    if(h>=0&&h<5)gagner("noctambzzz");
  }
  function traiter(t,d){
    if(JEUX.indexOf(t)>=0){
      D.j[t]=1;sauver();
      if(jourParis()==="dimanche")gagner("butineuse-du-dimanche");
      moment();
      if(JEUX.every(function(j){return D.j[j];}))gagner("touche-a-miel");
    }
    switch(t){
      case "snake":if(d.score>=1)gagner("premiere-butinee");if(d.score>=10)gagner("pollen-garros");break;
      case "sudoku":gagner("su-doux-ku");if(d.ind===0)gagner("sans-piqure");if(d.niveau==="expert")gagner("reine-des-alveoles");break;
      case "miel-fleche":gagner("mots-doux");if(!d.ind)gagner("cire-tain");break;
      case "juste-miel":if(d.ok){gagner("juste-miel");if(d.k===1)gagner("coup-de-pot");if(d.serie>=3)gagner("pot-de-colle");}break;
      case "memory":gagner("memoire-d-abeille");if(d.coups<=d.paires)gagner("zero-faux-bourdon");if(d.niveau==="difficile")gagner("memoire-d-elephante");break;
      case "bzzz":if(d.score>=1)gagner("premier-battement");if(d.score>=15)gagner("to-bee-or-not-to-bee");break;
      case "2048":case "2048-tuile":
        if(d.tuile>=64)gagner("premiere-alveole");if(d.tuile>=512)gagner("cire-ieuse");if(d.tuile>=2048)gagner("reine-d-un-jour");break;
      case "pollin":gagner("bete-a-bon-dieu");break;
      case "petales":gagner("miel-a-la-folie");break;
      case "mail-lu":gagner("youve-got-miel");if(d.lus>=5)gagner("mail-lot-jaune");if(d.tous)gagner("tout-sucre-tout-miel");moment();break;
      case "mail-fav":gagner("le-miel-leur");if(d.nb>=5)gagner("pot-pourri");break;
      case "pj":gagner("ca-colle");break;
      case "avent":if(d.n>=1&&d.n<=24)gagner("avent-"+d.n);break;
    }
  }
  window.abeilleSucces=function(type,data){try{traiter(type,data||{});}catch(e){}};

  /* ---------- La page « Pots de Miel » ---------- */
  function rendre(){
    var liste=$("pm-liste");if(!liste)return;
    var n=nb(),vis=visibles(),tot=vis.length;
    $("pm-nb").textContent=n;$("pm-total").textContent=tot;$("pm-barre").style.width=(n/tot*100)+"%";
    if($("pm-intro-total"))$("pm-intro-total").textContent=tot;
    liste.textContent="";
    GROUPES.forEach(function(g){
      var items=vis.filter(function(s){return s.cat===g.c;});if(!items.length)return;
      var ok=items.filter(function(s){return D.u[s.id];}).length;
      liste.appendChild(el("h3","pm-titre",g.t+" · "+ok+"/"+items.length));
      var ul=el("ul","pm-grille");
      items.forEach(function(s){
        var on=!!D.u[s.id],secret=s.sec&&!on,li=el("li","pm-pot "+(on?"on":"off")),tx=el("div");
        var sv=el("span");sv.innerHTML=potSvg(on,on?s.ic:"?");li.appendChild(sv.firstChild);
        tx.appendChild(el("b",null,secret?"Pot secret":s.nom));
        tx.appendChild(el("span",null,secret?(s.sd||"Celui-ci se découvre en butinant…"):s.desc));
        if(on){var d=new Date(D.u[s.id]);tx.appendChild(el("small",null,"Rempli le "+(isNaN(d)?"":d.toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}))));}
        li.appendChild(tx);ul.appendChild(li);
      });
      liste.appendChild(ul);
    });
  }

  /* ---------- Synchronisation Supabase ---------- */
  function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function pseudoBrut(){var p="";try{p=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}return p||PAR_DEFAUT;}
  function pseudo(){return pseudoBrut().toLowerCase();}
  var note=$("pm-note");
  function statut(ok){
    if(!note)return;
    note.textContent=ok?"Tes pots sont rangés dans la ruche avec le pseudo « "+pseudoBrut()+" ». Les pseudos sont publics."
      :"Pas de connexion à la ruche pour l’instant : tes pots sont gardés sur cet appareil et partiront dès que possible.";
  }
  var tEnvoi=0,derniereSync=0;
  function envoyerBientot(){clearTimeout(tEnvoi);tEnvoi=setTimeout(envoyer,1200);}
  function envoyer(){
    if(!D.o.length)return Promise.resolve();
    var ids=D.o.slice(),p=pseudo();
    var corps=JSON.stringify(ids.map(function(id){return {pseudo:p,succes_id:id};}));
    return fetch(SB+"?on_conflict=pseudo,succes_id",{method:"POST",headers:{apikey:SB_CLE,"Content-Type":"application/json",Prefer:"resolution=ignore-duplicates,return=minimal"},body:corps})
      .then(function(r){
        if(!r.ok)throw new Error("HTTP "+r.status);
        D.o=D.o.filter(function(x){return ids.indexOf(x)<0;});sauver();statut(true);
      },function(){statut(false);});
  }
  function recuperer(force){
    if(!force&&Date.now()-derniereSync<20000)return Promise.resolve();
    derniereSync=Date.now();
    var p=pseudo();
    return fetch(SB+"?select=succes_id,created_at&pseudo=eq."+encodeURIComponent(p)+"&limit=200",{headers:{apikey:SB_CLE}})
      .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})
      .then(function(a){
        var vus={};
        (Array.isArray(a)?a:[]).forEach(function(x){
          vus[x.succes_id]=1;
          if(PAR_ID[x.succes_id]&&!D.u[x.succes_id])D.u[x.succes_id]=x.created_at||new Date().toISOString();
        });
        Object.keys(D.u).forEach(function(id){if(PAR_ID[id]&&!vus[id]&&D.o.indexOf(id)<0)D.o.push(id);});
        sauver();rendre();statut(true);
        return envoyer();
      },function(){statut(false);});
  }
  var inPseudo=$("pm-pseudo");
  if(inPseudo){
    try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}
    inPseudo.addEventListener("input",function(){try{localStorage.setItem(CLE_PSEUDO,nettoyer(inPseudo.value));}catch(e){}});
    inPseudo.addEventListener("change",function(){inPseudo.value=nettoyer(inPseudo.value);try{localStorage.setItem(CLE_PSEUDO,inPseudo.value);}catch(e){}recuperer(true);});
    inPseudo.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inPseudo.blur();}});
  }
  window.addEventListener("online",function(){recuperer(true);});

  /* ---------- Pastilles « Nouveau » sur les nouveautés (disparaissent une fois la page visitée) ---------- */
  var vus={};try{vus=JSON.parse(localStorage.getItem(CLE_VUS)||"{}")||{};}catch(e){}
  function majNouveau(){
    [].forEach.call(document.querySelectorAll("[data-nouveau]"),function(p){p.hidden=!!vus[p.getAttribute("data-nouveau")];});
    [].forEach.call(document.querySelectorAll("[data-nouveau-any]"),function(p){
      p.hidden=p.getAttribute("data-nouveau-any").split(",").every(function(k){return vus[k];});
    });
  }
  function marquerVu(){
    var h=(location.hash||"").replace("#","");
    if((h==="abeille-2048"||h==="pots-de-miel")&&!vus[h]){vus[h]=1;try{localStorage.setItem(CLE_VUS,JSON.stringify(vus));}catch(e){}}
    majNouveau();
  }
  window.addEventListener("hashchange",function(){marquerVu();if(location.hash==="#pots-de-miel"){rendre();if(inPseudo){try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}}recuperer(false);}});

  /* ---------- Démarrage ---------- */
  try{(JSON.parse(localStorage.getItem("calendrier-ouvertes"))||[]).forEach(function(n){if(n>=1&&n<=24)gagner("avent-"+n);});}catch(e){}
  rendre();majNouveau();marquerVu();
  setTimeout(function(){moment();recuperer(true);},2500);
})();
