/* Yahtzee à deux, à distance (table Supabase « parties_yahtzee »).
   Ne touche ni à la partie contre Bzzz, ni à la surprise, ni au bilan. */
(function(){
  var sec=document.getElementById("yahtzee"),R=window.YZ_REGLES;if(!sec||!R)return;
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/parties_yahtzee",CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",LOCAL="yahtzee-duo";
  var P=null,moi=0,code="",version=0,tenus=[0,0,0,0,0],occupe=false,jeton=0,msg="";
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function bouton(txt,fn,cls){var b=el("button",cls||"sn-btn",txt);b.type="button";b.onclick=fn;return b;}
  function lire(){try{return JSON.parse(localStorage.getItem(LOCAL));}catch(e){return null;}}
  function memoriser(v){try{v?localStorage.setItem(LOCAL,JSON.stringify(v)):localStorage.removeItem(LOCAL);}catch(e){}}

  var style=el("style");
  style.textContent="#yahtzee.mode-duo :is(#yz-accueil,#yz-jeu,#yz-fin,#yz-bilan,#yz-surprise-haut,.yz-intro){display:none!important}#yz-duo{text-align:center}#yz-duo input{font:inherit;padding:.5em;margin:.3em;max-width:90%}";
  document.head.appendChild(style);
  var zone=el("div");zone.id="yz-duo";zone.hidden=true;
  var bascule=bouton("Jouer à deux à distance",function(){
    var on=zone.hidden;zone.hidden=!on;sec.classList.toggle("mode-duo",on);
    bascule.textContent=on?"← Revenir à la partie contre Bzzz":"Jouer à deux à distance";
    if(on){var s=lire();if(s&&!P){code=s.code;moi=s.moi;charger();}else rendre();}
  },"sd-btn");
  var regles=sec.querySelector(".yz-regles");
  regles.before(bascule);regles.after(zone);

  function appel(suite,methode,corps){
    var h={apikey:CLE,"Content-Type":"application/json",Prefer:"return=representation"};
    return fetch(SB+suite,{method:methode||"GET",headers:h,body:corps?JSON.stringify(corps):undefined,cache:"no-store"})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
  }
  function recevoir(l){
    if(l.version!==version||!P){P=l.etat;version=l.version;tenus=(P.g||[0,0,0,0,0]).slice();}
  }
  function erreur(){msg="Connexion impossible. Vérifie internet, puis réessaie.";occupe=false;rendre();}
  function charger(){
    var tk=jeton;
    return appel("?code=eq."+code+"&select=etat,version").then(function(l){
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
    appel("?code=eq."+code+"&version=eq."+version,"PATCH",{etat:etat,version:version+1}).then(function(l){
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
    appel("","POST",{code:c,etat:etat}).then(function(l){occupe=false;entrerPartie(c,0,l[0]);}).catch(erreur);
  }
  function rejoindre(nom,c){
    c=c.trim().toUpperCase();
    if(occupe)return;
    if(!/^[A-Z0-9]{6}$/.test(c)){msg="Le code contient 6 caractères.";rendre();return;}
    occupe=true;
    function refus(t){occupe=false;msg=t;rendre();}
    appel("?code=eq."+c+"&select=etat,version").then(function(l){
      if(!l.length)return refus("Aucune partie avec ce code.");
      var e=l[0].etat,v=l[0].version;
      if(e.j[1])return refus("Cette partie a déjà deux joueurs.");
      e.j[1]=nom;
      return appel("?code=eq."+c+"&version=eq."+v,"PATCH",{etat:e,version:v+1}).then(function(r){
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
  function rendre(){
    zone.textContent="";
    if(!code){
      var nom=el("input"),c=el("input");
      nom.placeholder="Ton prénom";nom.maxLength=20;c.placeholder="Code reçu";c.maxLength=6;
      function prenom(){return nom.value.trim()||"Joueur";}
      zone.append(nom,el("br"),bouton("Créer une partie",function(){creer(prenom());}),el("p",null,"ou"),c,
        bouton("Rejoindre",function(){rejoindre(prenom(),c.value);}),el("p",null,msg));
      return;
    }
    if(!P){zone.append(el("p",null,msg||"Chargement…"),bouton("Réessayer",charger),bouton("Quitter",function(){quitter();},"sd-btn"));return;}
    var fini=P.f.every(function(f){return f.s.every(function(x){return x!==null;});});
    var aMoi=!fini&&P.t===moi&&!!P.j[1],noms=[P.j[0],P.j[1]||"En attente"];
    var T=P.f.map(R.totaux),texte;
    if(!P.j[1])texte="Envoie ce code à l’autre joueur : "+code;
    else if(fini)texte=T[0].total===T[1].total?"Égalité !":noms[T[0].total>T[1].total?0:1]+" gagne la partie !";
    else texte=aMoi?"À toi de jouer · lancers restants : "+P.l:"Au tour de "+noms[P.t]+"…";
    zone.appendChild(el("p","yz-tour",texte));
    if(msg)zone.appendChild(el("p",null,msg));

    var des=el("div","yz-des");
    [0,1,2,3,4].forEach(function(k){
      var v=P.d?P.d[k]:0,garde=v&&tenus[k];
      var b=bouton("",function(){tenus[k]=tenus[k]?0:1;rendre();},"yz-de"+(v?"":" vide")+(garde?" garde":""));
      for(var i=0;i<9;i++)b.appendChild(el("i",MOTIFS[v].indexOf(i)>=0?"on":""));
      b.disabled=!aMoi||occupe||!v||P.l<1;
      b.setAttribute("aria-label","Dé "+(k+1)+" : "+(v||"pas lancé")+(garde?", gardé":""));
      des.appendChild(b);
    });
    zone.appendChild(des);
    if(aMoi&&P.l>0){
      var bl=bouton(P.l===3?"Lancer les dés":"Relancer les dés non gardés",lancer);bl.disabled=occupe;
      var act=el("div","yz-actions-jeu");act.appendChild(bl);zone.appendChild(act);
    }

    var choix=aMoi&&!occupe&&P.d?R.options(P.d,P.f[moi]):[];
    var table=el("table","yz-table"),corps=el("tbody");
    function ligne(titre,cellules,cls){
      var tr=el("tr",cls),th=el("th",null,titre);tr.appendChild(th);
      cellules.forEach(function(x){var td=el("td","moi");if(x instanceof Node)td.appendChild(x);else td.textContent=x==null?"":x;tr.appendChild(td);});
      corps.appendChild(tr);
    }
    ligne("Case",noms,"sous");
    R.CATS.forEach(function(cat,i){
      if(i===6){
        ligne("Sous-total",T.map(function(t){return t.haut+" / 63";}),"sous");
        ligne("Bonus du haut",T.map(function(t){return t.bonus?"+35":"";}),"sous");
      }
      ligne(cat.nom,[0,1].map(function(n){
        var o=n===moi&&choix.filter(function(x){return x.cat===i;})[0];
        return o?bouton(String(o.pts),function(){inscrire(o);},"yz-opt"+(o.pts?"":" zero")):P.f[n].s[i];
      }));
    });
    ligne("Yahtzee bonus",T.map(function(t){return t.yb?"+"+t.yb:"";}),"sous");
    ligne("Total",T.map(function(t){return t.total;}),"total");
    table.appendChild(corps);
    var feuille=el("div","yz-feuille");feuille.appendChild(table);
    zone.append(feuille,el("p",null,"Code de la partie : "+code),bouton("Quitter la partie",function(){
      if(fini||confirm("Quitter ? Note le code si tu veux revenir."))quitter();
    },"sd-btn"));
  }

  /* Relecture régulière, seulement quand on attend l’autre et que la page est visible */
  setInterval(function(){
    if(zone.hidden||document.hidden||location.hash!=="#yahtzee"||!P||occupe)return;
    if(P.t!==moi||!P.j[1]||msg)charger();
  },3000);
})();
