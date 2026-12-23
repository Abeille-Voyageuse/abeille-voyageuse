/* Yahtzee à deux, à distance (Supabase), avec un chat texte.
   Les tables sont fermées : tout passe par des fonctions qui exigent le code de la partie.
   Ne touche ni à la partie contre Bzzz, ni à la surprise, ni au bilan. */
(function(){
  var sec=document.getElementById("yahtzee"),R=window.YZ_REGLES;if(!sec||!R)return;
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/rpc/",CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",LOCAL="yahtzee-duo";
  var P=null,moi=0,code="",version=0,tenus=[0,0,0,0,0],occupe=false,jeton=0,msg="";
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function bouton(txt,fn,cls){var b=el("button",cls||"sn-btn",txt);b.type="button";b.onclick=fn;return b;}
  function lire(){try{return JSON.parse(localStorage.getItem(LOCAL));}catch(e){return null;}}
  function memoriser(v){try{v?localStorage.setItem(LOCAL,JSON.stringify(v)):localStorage.removeItem(LOCAL);}catch(e){}}

  var style=el("style");
  style.textContent="#yahtzee.mode-duo :is(#yz-accueil,#yz-jeu,#yz-fin,#yz-bilan,#yz-surprise-haut,.yz-intro){display:none!important}#yz-duo .sn-pseudo{width:min(100%,22rem);margin:1rem auto}";
  document.head.appendChild(style);
  var zone=el("div");zone.id="yz-duo";zone.hidden=true;
  var bascule=bouton("Jouer à deux à distance",function(){
    var on=zone.hidden;zone.hidden=!on;sec.classList.toggle("mode-duo",on);
    bascule.textContent=on?"← Revenir à la partie contre Bzzz":"Jouer à deux à distance";
    if(on){var s=lire();if(s&&!P){code=s.code;moi=s.moi;charger();}else rendre();}else{titre.textContent=titreSolo;majChat();}
  },"sd-btn");
  var regles=sec.querySelector(".yz-regles");
  regles.before(bascule);regles.after(zone);

  function appel(fonction,args){
    var h={apikey:CLE,"Content-Type":"application/json"};
    return fetch(SB+fonction,{method:"POST",headers:h,body:JSON.stringify(args),cache:"no-store"})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
  }
  function lirePartie(c){return appel("yahtzee_lire",{p_code:c});}
  function ecrirePartie(c,v,etat){return appel("yahtzee_maj",{p_code:c,p_version:v,p_etat:etat});}
  function recevoir(l){
    if(l.version!==version||!P){P=l.etat;version=l.version;tenus=(P.g||[0,0,0,0,0]).slice();}
  }
  function erreur(){msg="Connexion impossible. Vérifie internet, puis réessaie.";occupe=false;rendre();}
  function charger(){
    var tk=jeton;
    return lirePartie(code).then(function(l){
      if(tk!==jeton)return;
      if(!l.length){quitter("Cette partie n’existe plus.");return;}
      var avant=version,avait=msg;msg="";recevoir(l[0]);
      if(avant!==version||avait||!zone.firstChild)rendre();
    }).catch(function(){if(tk===jeton&&!P)erreur();});
  }
  /* L’écriture n’a lieu que si personne n’a modifié la partie entre-temps */
  function envoyer(etat){
    if(occupe)return;occupe=true;rendre();
    var tk=jeton;
    ecrirePartie(code,version,etat).then(function(l){
      if(tk!==jeton)return;
      occupe=false;msg="";
      if(l.length){recevoir(l[0]);rendre();}else{P=null;charger();}
    }).catch(function(){if(tk===jeton)erreur();});
  }
  function quitter(texte){jeton++;P=null;code="";version=0;occupe=false;msg=texte||"";memoriser(null);rendre();}
  function entrerPartie(c,m,l){code=c;moi=m;P=null;recevoir(l);msg="";memoriser({code:c,moi:m});rendre();}

  function creer(nom){
    if(occupe)return;occupe=true;
    var a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",c="",i;
    for(i=0;i<6;i++)c+=a[Math.floor(Math.random()*a.length)];
    var etat={j:[nom,null],f:[R.nouvelleFeuille(),R.nouvelleFeuille()],t:0,d:null,l:3,g:[0,0,0,0,0]};
    appel("yahtzee_creer",{p_code:c,p_etat:etat}).then(function(l){occupe=false;entrerPartie(c,0,l[0]);}).catch(erreur);
  }
  function rejoindre(nom,c){
    c=c.trim().toUpperCase();
    if(occupe)return;
    if(!/^[A-Z0-9]{6}$/.test(c)){msg="Le code contient 6 caractères.";rendre();return;}
    occupe=true;
    function refus(t){occupe=false;msg=t;rendre();}
    lirePartie(c).then(function(l){
      if(!l.length)return refus("Aucune partie avec ce code.");
      var e=l[0].etat,v=l[0].version;
      if(e.j[1])return refus("Cette partie a déjà deux joueurs.");
      e.j[1]=nom;
      return ecrirePartie(c,v,e).then(function(r){
        if(!r.length)return refus("Réessaie.");
        occupe=false;entrerPartie(c,1,r[0]);
      });
    }).catch(erreur);
  }

  function copie(){return JSON.parse(JSON.stringify(P));}
  function lancer(){
    var e=copie();
    e.d=[0,1,2,3,4].map(function(k){return e.d&&tenus[k]?e.d[k]:1+Math.floor(Math.random()*6);});
    e.l--;e.g=tenus.slice();envoyer(e);
  }
  function inscrire(o){
    var e=copie();R.inscrire(e.f[moi],o);
    e.t=1-moi;e.d=null;e.l=3;e.g=[0,0,0,0,0];envoyer(e);
  }

  var MOTIFS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  var U=null,saisie={code:""},vu=null,anim=null,feuillesVues=null,finVue=false;
  var titre=sec.querySelector("h2"),titreSolo=titre.textContent;
  function son(n,a){var s=window.YZ_SONS;if(s&&s[n])s[n](a);}
  function hasard(){return 1+Math.floor(Math.random()*6);}
  function poser(b,v){for(var i=0;i<9;i++)b.children[i].className=MOTIFS[v].indexOf(i)>=0?"on":"";b.classList.toggle("vide",!v);}

  function accueil(){
    U=null;vu=feuillesVues=null;finVue=false;clearInterval(anim);anim=null;zone.textContent="";
    var a=el("div","yz-accueil");
    /* même bulle et même pseudo enregistré que dans les autres jeux */
    function bulle(id,libelle,max,exemple){
      var d=el("div","sn-pseudo"),l=el("label",null,libelle),x=el("input");
      x.type="text";x.id=id;l.htmlFor=id;x.maxLength=max;x.placeholder=exemple;x.spellcheck=false;d.append(l,x);
      return{bloc:d,champ:x};
    }
    function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
    var bn=bulle("yzd-pseudo","Pseudo",16,"Abeille"),bc=bulle("yzd-code","Code",6,"Code reçu"),nom=bn.champ,c=bc.champ;
    try{nom.value=nettoyer(localStorage.getItem("abeille-pseudo"));}catch(e){}
    nom.setAttribute("autocomplete","nickname");nom.autocapitalize="words";
    nom.oninput=function(){try{localStorage.setItem("abeille-pseudo",nettoyer(nom.value));}catch(e){}};
    c.autocapitalize="characters";c.autocomplete="off";c.value=saisie.code;c.oninput=function(){saisie.code=c.value;};
    function prenom(){return nettoyer(nom.value)||"Abeille";}
    a.append(el("p","sn-titre","Prêts à jouer à deux ?"),el("p","sn-texte","Créez une partie et envoyez le code, ou saisissez celui que vous avez reçu."),
      bn.bloc,bouton("Créer une partie",function(){creer(prenom());}),el("p","sn-texte","ou"),bc.bloc,
      bouton("Rejoindre",function(){rejoindre(prenom(),c.value);}),el("p","sn-texte",msg));
    zone.appendChild(a);
  }

  /* Même structure et mêmes classes que la partie contre Bzzz ; construite une seule fois */
  function construire(){
    zone.textContent="";
    var u=U={des:[],lignes:[]};
    u.fin=el("div","yz-fin");u.finTitre=el("h3");u.finScores=el("p","yz-fin-scores");
    u.fin.append(u.finTitre,u.finScores,bouton("Nouvelle partie",function(){quitter();}));
    u.cols=el("div","yz-cols");
    var jeu=el("div","yz-table-jeu"),bz=el("div","yz-bzzz"),img=el("img","yz-abeille"),parole=el("p","msg yz-parole");
    var src=(document.querySelector("#transition .bee")||document.getElementById("yz-abeille"));
    src=(src&&src.getAttribute("src"))||(window.POLLEN&&POLLEN.orig)||"";
    if(src)img.src=src;img.alt="";img.width=360;img.height=274;
    u.texte=el("span");u.texte.setAttribute("role","status");
    parole.append(el("span","n bzz","BZZZ")," : ",u.texte);bz.append(img,parole);
    u.tour=el("p","yz-tour");
    var des=el("div","yz-des");
    [0,1,2,3,4].forEach(function(k){
      var b=bouton("",function(){basculer(k);},"yz-de vide");
      for(var i=0;i<9;i++)b.appendChild(el("i"));
      des.appendChild(b);u.des.push(b);
    });
    var act=el("div","yz-actions-jeu");u.lancer=bouton("Lancer les dés",lancer);act.appendChild(u.lancer);
    var sec2=el("div","sd-actions yz-secondaires"),origine=document.getElementById("yz-son");
    u.son=bouton(origine.textContent,function(){origine.click();u.son.textContent=origine.textContent;},"sd-btn");
    u.quitter=bouton("Quitter",function(){
      if(u.confirmer){clearTimeout(u.confirmer);quitter();return;}
      u.quitter.textContent="Sûr ? Touche encore";
      u.confirmer=setTimeout(function(){u.confirmer=0;u.quitter.textContent="Quitter";},3500);
    },"sd-btn");
    sec2.append(u.son,u.quitter);
    jeu.append(bz,u.tour,des,act,sec2);

    var feuille=el("div","yz-feuille"),table=el("table","yz-table"),head=el("thead"),tr=el("tr"),corps=el("tbody");
    u.noms=[el("th"),el("th")];tr.append(el("th",null,"Case"),u.noms[0],u.noms[1]);head.appendChild(tr);
    function ligne(cls,nom,aide){
      var r=el("tr",cls),th=el("th",null,nom);th.scope="row";if(aide)th.appendChild(el("small",null,aide));
      var a=el("td","moi"),b=el("td","bzzz");r.append(th,a,b);corps.appendChild(r);return[a,b];
    }
    R.CATS.forEach(function(cat,i){
      if(i===6){u.sous=ligne("sous","Sous-total","63 ou plus : bonus de 35");u.bonus=ligne("sous","Bonus du haut","+35");}
      u.lignes[i]=ligne("",cat.nom,cat.aide);
    });
    u.yb=ligne("sous","Yahtzee bonus","+100 par Yahtzee en plus");u.total=ligne("total","Total");
    table.append(head,corps);feuille.appendChild(table);u.cols.append(jeu,feuille);
    u.code=el("p","jeu-score yz-bilan");
    zone.append(u.fin,u.cols,u.code);
  }

  /* ---------- Chat de la partie ---------- */
  var VU="yahtzee-chat-vu",msgs=[],chatCode="",ouvert=false,lecture=false,dernierVu=0,affiche="";
  /* Bulle flottante, puis page de chat (plein écran sur téléphone, fenêtre sur ordinateur).
     Placée dans <body> pour rester fixe à l’écran. */
  var chat=el("div","yz-chat"),bulle=bouton("",basculerChat,"yz-chat-bulle"),pastille=el("span","yz-chat-pastille"),
    panneau=el("div","yz-chat-page"),tete=el("div","yz-chat-tete"),fermer=bouton("×",basculerChat,"yz-chat-fermer"),
    liste=el("div","yz-chat-liste"),ligneSaisie=el("div","yz-chat-saisie"),champ=el("input"),
    envoi=bouton("Envoyer",ecrireMessage,"yz-chat-envoi"),etatChat=el("p","yz-chat-etat");
  function abeille(){
    var i=el("img"),src=document.querySelector("#transition .bee");
    if(src)i.src=src.getAttribute("src");i.alt="";return i;
  }
  champ.type="text";champ.maxLength=300;champ.placeholder="Ton message";champ.autocomplete="off";champ.enterKeyHint="send";
  champ.setAttribute("aria-label","Ton message");
  champ.onkeydown=function(e){if(e.key==="Enter"&&!e.isComposing){e.preventDefault();ecrireMessage();}};
  liste.setAttribute("role","log");etatChat.setAttribute("role","status");
  panneau.setAttribute("role","dialog");panneau.setAttribute("aria-label","Messages");fermer.setAttribute("aria-label","Fermer le chat");
  panneau.onkeydown=function(e){if(e.key==="Escape"){basculerChat();bulle.focus();}};
  bulle.append(abeille(),pastille);tete.append(abeille(),el("h3",null,"Messages"),fermer);
  ligneSaisie.append(champ,envoi);panneau.append(tete,liste,etatChat,ligneSaisie);chat.append(bulle,panneau);
  chat.hidden=true;panneau.hidden=true;document.body.appendChild(chat);
  style.textContent+=".yz-chat[hidden],.yz-chat [hidden]{display:none!important}"+
    "#yahtzee.mode-duo{padding-bottom:7rem}"+
    ".yz-chat-bulle{position:fixed;z-index:900;right:calc(1rem + env(safe-area-inset-right,0px));bottom:calc(1.5rem + env(safe-area-inset-bottom,0px));width:4.5rem;height:4.5rem;padding:0;display:flex;align-items:center;justify-content:center;border:2px solid rgba(20,43,5,.42);border-radius:50%;background:#f7dc5b;box-shadow:0 .3rem 0 rgba(20,43,5,.28);cursor:pointer}"+
    ".yz-chat-bulle img{width:3.5rem;height:auto;transform:scaleX(-1)}"+
    ".yz-chat-bulle:focus-visible,.yz-chat-page button:focus-visible{outline:3px solid var(--barbie);outline-offset:3px}"+
    ".yz-chat-pastille{position:absolute;top:-.3rem;right:-.3rem;min-width:1.75rem;height:1.75rem;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:2px solid #f3f4e7;border-radius:999px;background:#d16fd6;box-shadow:0 0 0 .4rem rgba(209,111,214,.35);font:700 .8rem Poppins,sans-serif;color:#142b05}"+
    ".yz-chat-page{position:fixed;z-index:901;inset:0;box-sizing:border-box;display:flex;flex-direction:column;background:var(--bg);color:var(--ink)}"+
    ".yz-chat-tete{display:flex;align-items:center;gap:.75rem;padding:calc(.9rem + env(safe-area-inset-top,0px)) 1rem .9rem;border-bottom:2px solid var(--sapin)}"+
    ".yz-chat-tete img{width:3.5rem;height:auto;transform:scaleX(-1)}.yz-chat-tete h3{flex:1;margin:0;font-family:Poppins,sans-serif;color:var(--sapin)}"+
    ".yz-chat-fermer{width:2.75rem;height:2.75rem;border:2px solid var(--line);border-radius:50%;background:transparent;color:var(--ink);font-size:1.4rem;cursor:pointer}"+
    ".yz-chat-liste{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:.6rem;padding:1rem}"+
    ".yz-chat-liste p{margin:0;max-width:80%;padding:.5rem .9rem;border:2px solid var(--line);border-radius:1.1rem;align-self:flex-start;overflow-wrap:anywhere;text-align:left}"+
    ".yz-chat-liste p:first-child{margin-top:auto}"+
    ".yz-chat-liste p.moi{align-self:flex-end;background:var(--rose);border-color:var(--rose);color:#142b05}"+
    ".yz-chat-liste small{display:block;font:700 .72rem Poppins,sans-serif}"+
    ".yz-chat-saisie{display:flex;gap:.5rem;padding:.75rem 1rem calc(1rem + env(safe-area-inset-bottom,0px));border-top:2px solid var(--line)}"+
    ".yz-chat-saisie input{flex:1;min-width:0;height:3rem;box-sizing:border-box;padding:0 1rem;font:inherit;font-size:max(16px,1rem);color:var(--ink);background:transparent;border:2px solid var(--line);border-radius:999px}"+
    ".yz-chat-envoi{height:3rem;padding:0 1.2rem;border:0;border-radius:999px;background:var(--rose);color:#142b05;font:700 1rem Poppins,sans-serif;cursor:pointer}"+
    ".yz-chat-etat{margin:0;font-size:.85rem;text-align:center}"+
    "@media (min-width:700px){.yz-chat-page{inset:auto 1rem 1rem auto;width:23rem;height:min(34rem,calc(100vh - 2rem));border:2px solid var(--sapin);border-radius:1.25rem;overflow:hidden;box-shadow:0 .5rem 2rem rgba(20,43,5,.25)}}";
  /* clavier du téléphone : la page de chat suit la zone réellement visible */
  function ajuster(){
    var v=window.visualViewport;if(!v)return;
    var tel=window.innerWidth<700&&ouvert;
    panneau.style.height=tel?v.height+"px":"";panneau.style.top=tel?v.offsetTop+"px":"";panneau.style.bottom=tel?"auto":"";
    if(tel)liste.scrollTop=liste.scrollHeight;
  }
  if(window.visualViewport){visualViewport.addEventListener("resize",ajuster);visualViewport.addEventListener("scroll",ajuster);}
  window.addEventListener("hashchange",function(){majChat();});

  function lireVu(){try{var v=JSON.parse(localStorage.getItem(VU));return v&&v.code===code?v.id:0;}catch(e){return 0;}}
  function marquerVu(){
    if(!msgs.length)return;dernierVu=msgs[msgs.length-1].id;
    try{localStorage.setItem(VU,JSON.stringify({code:code,id:dernierVu}));}catch(e){}
  }
  function basculerChat(){
    ouvert=!ouvert;
    if(ouvert){marquerVu();affiche="";}
    majChat();ajuster();
    if(ouvert){liste.scrollTop=liste.scrollHeight;chargerMessages();}
  }
  function majChat(){
    var visible=!zone.hidden&&!!P&&location.hash==="#yahtzee";chat.hidden=!visible;
    if(chatCode!==code){chatCode=code;msgs=[];affiche="";ouvert=false;champ.value="";etatChat.textContent="";dernierVu=code?lireVu():0;if(visible)chargerMessages();}
    if(!visible)ouvert=false;
    panneau.hidden=!ouvert;bulle.hidden=ouvert;
    var neufs=msgs.filter(function(m){return m.joueur!==moi&&m.id>dernierVu;}).length;
    pastille.textContent=neufs;pastille.hidden=!neufs;
    bulle.setAttribute("aria-label","Ouvrir le chat"+(neufs?", "+neufs+" message"+(neufs>1?"s":"")+" non lu"+(neufs>1?"s":""):""));
    var cle=code+":"+msgs.length+":"+(msgs.length?msgs[msgs.length-1].id:0);
    if(!ouvert||!P||cle===affiche)return;
    var enBas=!affiche||liste.scrollHeight-liste.scrollTop-liste.clientHeight<40;
    affiche=cle;liste.textContent="";
    if(!msgs.length)liste.appendChild(el("p",null,"Aucun message pour l’instant."));
    msgs.forEach(function(m){
      var p=el("p",m.joueur===moi?"moi":"");
      p.append(el("small",null,P.j[m.joueur]||"Invité"),m.texte);liste.appendChild(p);
    });
    if(enBas)liste.scrollTop=liste.scrollHeight;
  }
  function chargerMessages(){
    if(!code||lecture)return;lecture=true;
    var c=code;
    appel("yahtzee_messages",{p_code:c}).then(function(l){
      lecture=false;if(c!==code)return;
      msgs=l;if(ouvert)marquerVu();majChat();
    }).catch(function(){lecture=false;});
  }
  function ecrireMessage(){
    var t=champ.value.trim(),c=code;
    if(!t||!c||envoi.disabled)return;
    envoi.disabled=true;etatChat.textContent="";
    appel("yahtzee_ecrire",{p_code:c,p_joueur:moi,p_texte:t}).then(function(ok){
      envoi.disabled=false;if(c!==code)return;
      if(!ok){etatChat.textContent="Message non envoyé.";return;}
      champ.value="";lecture=false;chargerMessages();liste.scrollTop=liste.scrollHeight;
    }).catch(function(){envoi.disabled=false;etatChat.textContent="Message non envoyé. Vérifie internet.";});
  }

  function aMonTour(){return !!P&&!!P.j[1]&&P.t===moi&&!finie();}
  function finie(){return P.f.every(function(f){return f.s.every(function(x){return x!==null;});});}
  function basculer(k){
    if(!aMonTour()||occupe||anim||!P.d||P.l<1)return;
    tenus[k]=tenus[k]?0:1;son("tenir",!!tenus[k]);rendre();
  }
  function animer(){
    var idx=[0,1,2,3,4].filter(function(k){return P.l===2||!P.g[k];}),n=0;
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    son("roule");
    idx.forEach(function(k){U.des[k].classList.add("roule");});
    clearInterval(anim);
    anim=setInterval(function(){
      if(++n<9){idx.forEach(function(k){poser(U.des[k],hasard());});return;}
      clearInterval(anim);anim=null;
      idx.forEach(function(k){U.des[k].classList.remove("roule");});
      son("pose");
      if(P&&P.d&&P.d.every(function(v){return v===P.d[0];}))son("yahtzee");
      if(P)rendre();
    },75);
  }

  function rendre(){rendreJeu();majChat();}
  function rendreJeu(){
    var h=code?"Yahtzee à deux":titreSolo;titre.textContent=zone.hidden?titreSolo:h;
    if(!code){accueil();return;}
    if(!P){U=null;zone.textContent="";zone.append(el("p","yz-tour",msg||"Chargement…"),bouton("Réessayer",charger),bouton("Quitter",function(){quitter();},"sd-btn"));return;}
    if(!U)construire();
    var fini=finie(),aMoi=aMonTour(),autre=1-moi,ordre=[moi,autre];
    var T=P.f.map(R.totaux),noms=[P.j[0],P.j[1]||"En attente"];

    /* nouveau lancer (le mien ou celui de l’autre) : les dés roulent */
    var etatDes=P.d?P.t+":"+P.l+":"+P.d:"",rouler=vu!==null&&etatDes&&etatDes!==vu;
    vu=etatDes;if(rouler)animer();
    var gardes=aMoi?tenus:P.g;
    U.des.forEach(function(b,k){
      var v=P.d?P.d[k]:0,g=!!(v&&gardes[k]);
      if(!b.classList.contains("roule"))poser(b,v);
      b.classList.toggle("garde",g);
      b.disabled=!aMoi||occupe||!!anim||!v||P.l<1;
      b.setAttribute("aria-pressed",g?"true":"false");
      b.setAttribute("aria-label","Dé "+(k+1)+" : "+(v||"pas encore lancé")+(g?", gardé":""));
    });
    U.cols.classList.toggle("tour-bot",!aMoi&&!fini);
    U.lancer.hidden=!aMoi;
    U.lancer.disabled=occupe||!!anim||P.l<1;
    U.lancer.textContent=P.l===3?"Lancer les dés":P.l>0?"Relancer les dés non gardés":"Choisis une case dans ta colonne";

    var tour=Math.min(13,P.f[1].s.filter(function(x){return x!==null;}).length+1);
    U.tour.textContent=fini?"Partie terminée":"Tour "+tour+" sur 13 · "+(aMoi?"À toi de jouer"+(P.l<3?" · lancers restants : "+P.l:""):"Tour de "+noms[P.t]);
    U.texte.textContent=msg?msg:!P.j[1]?"Envoie ce code à l’autre joueur : "+code+". Bzzz…":fini?"Belle partie, tous les deux !":
      aMoi?(P.l===3?"À toi, "+noms[moi]+". Lance les dés !":P.l?"Touche les dés à garder, puis relance, ou choisis une case.":"Dernier lancer. Choisis une case dans ta colonne."):
      "Au tour de "+noms[P.t]+". Je surveille les dés…";

    ordre.forEach(function(n,col){U.noms[col].textContent=noms[n];U.noms[col].scope="col";});
    var choix=aMoi&&!occupe&&!anim&&P.d?R.options(P.d,P.f[moi]):[];
    function ecrire(c,f){ordre.forEach(function(n,col){c[col].textContent=f(n);});}
    U.lignes.forEach(function(c,i){
      ordre.forEach(function(n,col){
        var td=c[col],x=P.f[n].s[i];
        var o=col===0&&x===null&&choix.filter(function(y){return y.cat===i;})[0];
        td.textContent=x===null?"":x;
        if(o){
          var bt=bouton(String(o.pts),function(){son(o.cat===11&&o.pts?"yahtzee":"case",o.pts);inscrire(o);},"yz-opt"+(o.pts?"":" zero"));
          td.appendChild(bt);
        }
        var neuf=feuillesVues&&feuillesVues[n][i]===null&&x!==null;
        if(neuf){td.classList.add("nouveau");if(n===autre)son("case",x);}
        else if(x===null)td.classList.remove("nouveau");
      });
    });
    feuillesVues=P.f.map(function(f){return f.s.slice();});
    ecrire(U.sous,function(n){return T[n].haut+" / 63";});
    ecrire(U.bonus,function(n){return T[n].bonus?"+35":"";});
    ecrire(U.yb,function(n){return T[n].yb?"+"+T[n].yb:"";});
    ecrire(U.total,function(n){return T[n].total;});

    U.fin.hidden=!fini;
    if(fini){
      var a=T[moi].total,b=T[autre].total;
      U.finTitre.textContent=a===b?"Égalité !":noms[a>b?moi:autre]+" gagne la partie !";
      U.finScores.textContent=noms[moi]+" : "+a+" points · "+noms[autre]+" : "+b+" points";
      if(!finVue){finVue=true;son("victoire");}
    }
    U.code.textContent="Code de la partie : "+code;
  }
  document.addEventListener("keydown",function(e){
    if(zone.hidden||!U||location.hash!=="#yahtzee"||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    if(e.key>="1"&&e.key<="5")basculer(+e.key-1);
    else if((e.key==="r"||e.key==="R")&&aMonTour()&&!occupe&&!anim&&P.l>0)lancer();
  });

  /* Relecture régulière, seulement quand on attend l’autre et que la page est visible */
  setInterval(function(){
    if(zone.hidden||document.hidden||location.hash!=="#yahtzee"||!P)return;
    chargerMessages();
    if(occupe)return;
    if(P.t!==moi||!P.j[1]||msg)charger();
  },3000);
})();
