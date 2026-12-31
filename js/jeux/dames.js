/* Dames internationales (10×10) : contre Bzzz ou Bop, ou à deux à distance (Supabase, fonctions dames_*).
   Camp 1 = jaunes (Bzzz), camp -1 = rouges (Bop). Valeur 1 = pion, 2 = dame. Les jaunes commencent. */
(function(){
  var sec=document.getElementById("dames");if(!sec)return;
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/rpc/",CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",LOCAL="dames-duo";
  var D=[[-1,-1],[-1,1],[1,-1],[1,1]];

  /* ---------- Règles ---------- */
  function depart(){var b=[],i,r,c;for(i=0;i<100;i++){r=(i/10)|0;c=i%10;b[i]=(r+c)%2?(r<4?-1:r>5?1:0):0;}return b;}
  function dans(r,c){return r>=0&&r<10&&c>=0&&c<10;}
  function prises(b,i,v,camp,chemin,pris,out){
    var r=(i/10)|0,c=i%10,dame=Math.abs(v)===2,suite=false;
    D.forEach(function(d){
      var y=r+d[0],x=c+d[1],k;
      if(dame)while(dans(y,x)&&!b[y*10+x]){y+=d[0];x+=d[1];}
      if(!dans(y,x))return;k=y*10+x;
      if(!b[k]||b[k]*camp>0||pris.indexOf(k)>=0)return;
      y+=d[0];x+=d[1];
      while(dans(y,x)&&!b[y*10+x]){
        var a=y*10+x;suite=true;
        prises(b,a,v,camp,chemin.concat(a),pris.concat(k),out);
        if(!dame)break;y+=d[0];x+=d[1];
      }
    });
    if(!suite&&pris.length)out.push({p:chemin,x:pris});
  }
  /* Coups légaux : la prise est obligatoire, et il faut prendre le plus de pièces possible */
  function coups(b,camp){
    var p=[],s=[],max=0;
    b.forEach(function(v,i){
      if(v*camp<=0)return;
      b[i]=0;prises(b,i,v,camp,[i],[],p);b[i]=v;
      D.forEach(function(d){
        var dame=Math.abs(v)===2;if(!dame&&d[0]!==-camp)return;
        var y=((i/10)|0)+d[0],x=i%10+d[1];
        while(dans(y,x)&&!b[y*10+x]){s.push({p:[i,y*10+x],x:[]});if(!dame)break;y+=d[0];x+=d[1];}
      });
    });
    p.forEach(function(m){max=Math.max(max,m.x.length);});
    return max?p.filter(function(m){return m.x.length===max;}):s;
  }
  function jouerSur(b,m){
    var n=b.slice(),de=m.p[0],a=m.p[m.p.length-1],v=n[de];
    n[de]=0;m.x.forEach(function(k){n[k]=0;});
    if(Math.abs(v)===1&&((a/10)|0)===(v>0?0:9))v*=2;   /* dame seulement si le coup s’arrête sur la dernière rangée */
    n[a]=v;return n;
  }
  function suivant(e,m){
    var calme=!m.x.length&&Math.abs(e.b[m.p[0]])===2;
    var f={j:e.j,b:jouerSur(e.b,m),t:-e.t,n:calme?e.n+1:0,w:null,d:m.p};
    if(!coups(f.b,f.t).length)f.w=e.t;else if(f.n>=50)f.w=0;
    return f;
  }

  /* ---------- Ordinateur (alpha-bêta) ---------- */
  function note(b,camp){
    var s=0,i,v,r;
    for(i=0;i<100;i++){v=b[i];if(!v)continue;r=(i/10)|0;
      s+=(v>0?1:-1)*(Math.abs(v)===2?320:100+(v>0?9-r:r)*3+(i%10>1&&i%10<8?3:0));}
    return s*camp;
  }
  function chercher(b,camp,prof,al,be){
    var l=coups(b,camp),i,v;
    if(!l.length)return -10000-prof;
    if(prof<=0&&(!l[0].x.length||prof<-6))return note(b,camp);
    for(i=0;i<l.length;i++){
      v=-chercher(jouerSur(b,l[i]),-camp,prof-1,-be,-al);
      if(v>al)al=v;if(al>=be)break;
    }
    return al;
  }
  function choisir(b,camp,prof){
    var best=-1e9,m=null;
    coups(b,camp).forEach(function(c){
      var v=-chercher(jouerSur(b,c),-camp,prof-1,-1e9,1e9)+Math.random()*(prof<3?60:4);
      if(v>best){best=v;m=c;}
    });
    return m;
  }

  /* ---------- Interface ---------- */
  var $=function(id){return document.getElementById(id);};
  var plateau=$("dm-plateau"),statut=$("dm-statut"),duo=$("dm-duo"),cases=[];
  var E=null,moi=1,solo=true,prof=4,prefixe=[],jeton=0,code="",version=0,occupe=false,msg="";
  function img(camp){var P=window.POLLEN||{};return camp>0?(P.orig||"ABEILLE_TRANSPARENTE.png"):P.coccinelle;}
  function nom(camp){return solo?(camp===moi?"Toi":camp>0?"Bzzz":"Bop"):(E.j[camp>0?0:1]||"…");}
  function monTour(){return E&&E.w===null&&E.t===moi&&!occupe&&(solo||!!E.j[1]);}
  function candidats(){
    return coups(E.b,E.t).filter(function(m){return prefixe.every(function(k,i){return m.p[i]===k;});});
  }
  var avant=null;   /* damier déjà affiché, pour savoir quoi animer */
  function caseDe(i){return cases[moi>0?i:99-i];}
  /* Le pion glisse case par case le long de son trajet ; les pièces prises s’effacent */
  function animer(){
    var ancien=avant;avant=E.b.join();
    if(!ancien||ancien===avant||!E.d||!plateau.animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    var a=ancien.split(",").map(Number),fin=E.d[E.d.length-1],pion=caseDe(fin).firstChild;
    if(!pion||(E.d[0]!==fin&&!a[E.d[0]]))return;
    var z=caseDe(fin),duree=260*(E.d.length-1);
    z.style.zIndex=3;
    pion.animate(E.d.map(function(i){var c=caseDe(i);return {transform:"translate("+(c.offsetLeft-z.offsetLeft)+"px,"+(c.offsetTop-z.offsetTop)+"px)"};}),{duration:duree,easing:"ease-in-out"})
      .onfinish=function(){z.style.zIndex="";};
    a.forEach(function(v,k){
      if(!v||E.b[k]||k===E.d[0])return;
      var f=document.createElement("span");f.className="dm-pion fantome "+(v>0?"jaune":"rouge");
      var im=document.createElement("img");im.src=img(v);im.alt="";f.appendChild(im);caseDe(k).appendChild(f);
      f.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(.3)"}],{duration:300,delay:duree/2,fill:"both"}).onfinish=function(){f.remove();};
    });
  }
  function rendre(){
    if(!E){plateau.hidden=true;return;}
    plateau.hidden=false;
    var tous=monTour()?coups(E.b,E.t):[],l=prefixe.length?candidats():tous;
    cases.forEach(function(c,n){
      var i=moi>0?n:99-n,v=E.b[i];
      if(c.dataset.v!==String(v)){
        c.dataset.v=v;c.textContent="";
        if(v){var p=document.createElement("span");p.className="dm-pion "+(v>0?"jaune":"rouge")+(Math.abs(v)===2?" dame":"");
          var im=document.createElement("img");im.src=img(v);im.alt="";p.appendChild(im);c.appendChild(p);}
      }
      c.classList.toggle("dernier",!!E.d&&E.d.indexOf(i)>=0);
      c.classList.toggle("sel",prefixe.indexOf(i)>=0);
      c.classList.toggle("pret",!prefixe.length&&tous.some(function(m){return m.p[0]===i;}));
      c.classList.toggle("but",prefixe.length>0&&l.some(function(m){return m.p[prefixe.length]===i||m.p[m.p.length-1]===i;}));
      c.setAttribute("aria-label","Ligne "+(((i/10)|0)+1)+", colonne "+(i%10+1)+(v?", "+(v>0?"jaune":"rouge")+(Math.abs(v)===2?", dame":""):", vide"));
    });
    animer();
    var a=E.b.filter(function(v){return v>0;}).length,b=E.b.filter(function(v){return v<0;}).length;
    $("dm-score").textContent=nom(1)+" (jaunes) : "+a+" · "+nom(-1)+" (rouges) : "+b;
    statut.textContent=msg||(E.w!==null?(E.w===0?"Partie nulle.":E.w===moi?"Gagné !":nom(E.w)+" a gagné."):
      !solo&&!E.j[1]?"Envoie le code "+code+" à ton adversaire.":
      monTour()?(tous[0]&&tous[0].x.length?"À toi : la prise est obligatoire.":"À toi de jouer."):"Au tour de "+nom(E.t)+"…");
    $("dm-rejouer").hidden=E.w===null&&!solo;
    $("dm-code").textContent=solo?"":"Partie "+code;
  }
  function clic(n){
    if(!monTour())return;
    var i=moi>0?n:99-n;
    if(E.b[i]*moi>0){prefixe=[i];rendre();return;}
    if(!prefixe.length)return;
    var l=candidats(),fin=l.filter(function(m){return m.p[m.p.length-1]===i;});
    if(fin.length&&fin.every(function(m){return m.x.slice().sort().join()===fin[0].x.slice().sort().join();}))return jouer(fin[0]);
    if(l.some(function(m){return m.p[prefixe.length]===i;})){prefixe.push(i);rendre();}
  }
  function jouer(m){
    var f=suivant(E,m);prefixe=[];
    if(solo){E=f;rendre();ordi();}else envoyer(f);
  }
  function ordi(){
    if(E.w!==null||E.t===moi)return;
    var tk=jeton;
    setTimeout(function(){if(tk!==jeton)return;E=suivant(E,choisir(E.b,E.t,prof));rendre();},350+260*(E.d?E.d.length:1));
  }
  function lancer(camp){
    jeton++;solo=true;moi=camp;code="";msg="";prefixe=[];occupe=false;
    E={j:[],b:depart(),t:1,n:0,w:null,d:null};
    duo.hidden=true;rendre();ordi();
  }

  /* ---------- À deux à distance ---------- */
  function appel(f,a){
    return fetch(SB+f,{method:"POST",headers:{apikey:CLE,"Content-Type":"application/json"},body:JSON.stringify(a),cache:"no-store"})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
  }
  function memoriser(v){try{localStorage.setItem(LOCAL,JSON.stringify(v));}catch(e){}}
  function erreur(){occupe=false;msg="Connexion impossible. Vérifie internet, puis réessaie.";dire();rendre();}
  function dire(){$("dm-info").textContent=msg;}
  function entrer(c,m,l){jeton++;solo=false;code=c;moi=m;E=l.etat;version=l.version;msg="";prefixe=[];occupe=false;dire();memoriser({code:c,moi:m});duo.hidden=true;rendre();}
  function recevoir(l){if(l.version!==version){E=l.etat;version=l.version;prefixe=[];}msg="";}
  function charger(){
    var tk=jeton;
    appel("dames_lire",{p_code:code}).then(function(l){if(tk!==jeton||occupe||!l.length)return;recevoir(l[0]);rendre();})
      .catch(function(){});
  }
  function envoyer(f){
    occupe=true;var tk=jeton;E=f;rendre();
    appel("dames_maj",{p_code:code,p_version:version,p_etat:f}).then(function(l){
      if(tk!==jeton)return;occupe=false;
      if(l.length){recevoir(l[0]);rendre();}else{version=0;charger();}
    }).catch(function(){if(tk===jeton){version=0;erreur();}});
  }
  function pseudo(){var p=$("dm-pseudo").value.trim().slice(0,20);if(!p){msg="Écris ton prénom.";dire();}return p;}
  $("dm-creer").onclick=function(){
    var p=pseudo(),a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",c="",i;if(!p||occupe)return;
    for(i=0;i<6;i++)c+=a[Math.floor(Math.random()*a.length)];
    var camp=+$("dm-camp").value;occupe=true;
    var etat={j:camp>0?[p,null]:[null,p],b:depart(),t:1,n:0,w:null,d:null};
    appel("dames_creer",{p_code:c,p_etat:etat}).then(function(l){entrer(c,camp,l[0]);}).catch(erreur);
  };
  $("dm-rejoindre").onclick=function(){
    var p=pseudo(),c=$("dm-saisie").value.trim().toUpperCase();if(!p||occupe)return;
    function refus(t){occupe=false;msg=t;dire();}
    if(!/^[A-Z0-9]{6}$/.test(c))return refus("Le code contient 6 caractères.");
    occupe=true;
    appel("dames_lire",{p_code:c}).then(function(l){
      if(!l.length)return refus("Aucune partie avec ce code.");
      var e=l[0].etat,k=e.j[0]?1:0;
      if(e.j[k])return refus("Cette partie a déjà deux joueurs.");
      e.j[k]=p;
      return appel("dames_maj",{p_code:c,p_version:l[0].version,p_etat:e}).then(function(r){
        if(!r.length)return refus("La partie vient de changer. Réessaie.");
        entrer(c,k?-1:1,r[0]);
      });
    }).catch(erreur);
  };
  $("dm-bzzz").onclick=function(){lancer(-1);};   /* contre Bzzz : on joue les rouges */
  $("dm-bop").onclick=function(){lancer(1);};     /* contre Bop : on joue les jaunes */
  $("dm-a-deux").onclick=function(){duo.hidden=!duo.hidden;};
  $("dm-rejouer").onclick=function(){
    if(solo)return lancer(moi);
    if(E.w!==null)envoyer({j:E.j,b:depart(),t:1,n:0,w:null,d:null});
  };
  [].forEach.call(document.querySelectorAll("#dm-niveau button"),function(b){
    b.onclick=function(){
      prof=+b.getAttribute("data-n");
      [].forEach.call(b.parentNode.children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    };
  });
  for(var n=0;n<100;n++){
    var c=document.createElement("button");c.type="button";c.className="dm-c"+((((n/10)|0)+n%10)%2?" noire":"");
    if(c.className==="dm-c")c.tabIndex=-1;
    c.onclick=clic.bind(null,n);plateau.appendChild(c);cases.push(c);
  }
  setInterval(function(){if(!solo&&code&&!occupe&&!document.hidden&&sec.offsetParent)charger();},2500);
  /* Reprendre une partie à deux après fermeture de la page */
  try{var s=JSON.parse(localStorage.getItem(LOCAL));if(s){solo=false;code=s.code;moi=s.moi;appel("dames_lire",{p_code:code}).then(function(l){if(l.length&&!E)entrer(s.code,s.moi,l[0]);else if(!l.length){solo=true;code="";}}).catch(function(){});}}catch(e){}
})();
