/* Case 18 du calendrier de l’Avent : rami français contre Chuchuque, Jack et Pascal.
   Règles : 2 paquets de 52 cartes (+ 4 jokers en option), 13 cartes chacun, on pioche puis on défausse.
   Ouverture : 51 points minimum en une fois, avec au moins une tierce franche (suite d’au moins 3 cartes SANS joker).
   Compléter un jeu posé n’est possible qu’une fois qu’on a soi-même ouvert. Premier qui n’a plus de cartes : manche gagnée.
   Si Inès gagne, la surprise est débloquée. Après DEFAITES_POUR_ATTENDRIR défaites, elle est offerte quand même.
   Sauvegarde sur l’appareil : partie en cours, nombre de défaites, surprise débloquée.
   L’ouverture de la case (date, clic) est gérée par js/jeux/miel-fleche.js, comme pour les autres cases. */
(function(){
  var sec=document.getElementById("rami");
  if(!sec)return;
  var NUMERO_CASE=18,SEUIL=51,DEFAITES_POUR_ATTENDRIR=3;
  /* La surprise : à REMPLACER par la vraie. « lien » est facultatif (ex. "pj/surprise.pdf" ou une adresse web). */
  var SURPRISE={titre:"Ta surprise",texte:"À remplacer par le texte de la surprise.",lien:"",lienTexte:"Ouvrir ma surprise"};
  var JOUEURS=[
    {nom:"Inès"},
    {nom:"Chuchuque",img:"img/rami/chuchuque.webp"},
    {nom:"Jack",img:"img/rami/jack.webp"},
    {nom:"Pascal",img:"img/rami/pascal.webp"}
  ];
  var CLE_PARTIE="rami-partie",CLE_DEF="rami-defaites",CLE_SURP="rami-surprise",CLE_JOK="rami-jokers";
  var SUITS=["♠","♥","♦","♣"],NOMS=["","A","2","3","4","5","6","7","8","9","10","V","D","R"];

  function $(i){return document.getElementById(i);}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function lire(c,d){try{var v=JSON.parse(localStorage.getItem(c));return v==null?d:v;}catch(e){return d;}}
  function ecrire(c,v){try{localStorage.setItem(c,JSON.stringify(v));}catch(e){}}
  function actif(){return location.hash==="#rami";}
  function au(t){return t[Math.floor(Math.random()*t.length)];}
  var zAccueil=$("rm-accueil"),zJeu=$("rm-jeu"),zAdv=$("rm-adv"),zStock=$("rm-stock"),zDef=$("rm-def"),zMsg=$("rm-msg"),
      zTable=$("rm-table"),zTour=$("rm-tour"),zStage=$("rm-stage"),zMain=$("rm-main"),zAct=$("rm-actions"),zFin=$("rm-fin"),
      zSurHaut=$("rm-surprise-haut"),chkJok=$("rm-jokers"),btnStart=$("rm-commencer");
  if(!zJeu||!zMain||!btnStart)return;

  /* ---------- Cartes et jeux ---------- */
  function paquet(jok){
    var d=[],id=0,k,s,r;
    for(k=0;k<2;k++)for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({id:id++,r:r,s:s,j:false});
    if(jok)for(k=0;k<4;k++)d.push({id:id++,r:0,s:-1,j:true});
    return d;
  }
  function melanger(a){for(var i=a.length-1,j,t;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function valRang(r){return r===1?11:r>10?10:r;}
  function valPos(p){return p===1?1:p===14?11:p>10?10:p;}
  function pen(c){return c.j?25:valRang(c.r);}

  /* Suite : même couleur, valeurs consécutives, 1 joker maximum, l’as vaut 1 ou 14 (pas de passage R-A-2). */
  function suite(cs){
    var J=cs.filter(function(c){return c.j}),R=cs.filter(function(c){return !c.j});
    if(J.length>1||R.length<2||cs.length<3||cs.length>14)return null;
    var s=R[0].s,m,i,p;
    for(i=0;i<R.length;i++)if(R[i].s!==s)return null;
    for(m=0;m<2;m++){
      var mode=m?14:1,lo=mode===1?1:2,hi=mode===1?13:14;
      var pos=R.map(function(c){return {c:c,p:c.r===1?mode:c.r};}).sort(function(a,b){return a.p-b.p;});
      var dup=false;for(i=1;i<pos.length;i++)if(pos[i].p===pos[i-1].p)dup=true;
      if(dup)continue;
      var mn=pos[0].p,mx=pos[pos.length-1].p,gaps=mx-mn+1-pos.length;
      if(gaps>J.length)continue;
      var out=[],k=0;
      for(p=mn;p<=mx;p++){
        if(pos[k]&&pos[k].p===p){out.push({c:pos[k].c,v:p});k++;}else out.push({c:J[0],v:p});
      }
      if(J.length&&gaps===0){
        if(mx<hi)out.push({c:J[0],v:mx+1});else if(mn>lo)out.unshift({c:J[0],v:mn-1});else continue;
      }
      if(out.length!==cs.length)continue;
      var pts=0;out.forEach(function(x){pts+=valPos(x.v);});
      return {type:"suite",items:out,pts:pts,franche:J.length===0};
    }
    return null;
  }
  /* Brelan ou carré : même valeur, couleurs toutes différentes, 1 joker maximum. */
  function brelan(cs){
    var J=cs.filter(function(c){return c.j}),R=cs.filter(function(c){return !c.j});
    if(cs.length<3||cs.length>4||J.length>1||R.length<2)return null;
    var r=R[0].r,vus={},i;
    for(i=0;i<R.length;i++){if(R[i].r!==r||vus[R[i].s])return null;vus[R[i].s]=1;}
    return {type:"brelan",items:R.concat(J).map(function(c){return {c:c,v:r};}),pts:cs.length*valRang(r),franche:false};
  }
  function valider(cs){return suite(cs)||brelan(cs);}
  function cartesDe(m){return m.items.map(function(x){return x.c;});}

  /* ---------- Intelligence des adversaires ---------- */
  /* Tous les jeux possibles avec une main (masque de bits sur les positions de la main). */
  function candidats(h){
    var res=[],jok=[],i,s,r;
    h.forEach(function(c,ix){if(c.j)jok.push(ix);});
    function groupe(idxs){
      if(idxs.length>9)idxs=idxs.slice(0,9);
      var n=idxs.length,mask,b,opts=[null].concat(jok);
      for(mask=1;mask<(1<<n);mask++){
        var sub=[],m=0;
        for(b=0;b<n;b++)if(mask&(1<<b)){sub.push(idxs[b]);m|=1<<idxs[b];}
        if(sub.length<2)continue;
        opts.forEach(function(jx){
          if(jx==null&&sub.length<3)return;
          var cs=sub.map(function(x){return h[x];}),mm=m;
          if(jx!=null){cs.push(h[jx]);mm|=1<<jx;}
          var v=valider(cs);
          if(v)res.push({mask:mm,m:v});
        });
      }
    }
    for(s=0;s<4;s++){var a=[];h.forEach(function(c,ix){if(!c.j&&c.s===s)a.push(ix);});if(a.length>=2)groupe(a);}
    for(r=1;r<=13;r++){var b2=[];h.forEach(function(c,ix){if(!c.j&&c.r===r)b2.push(ix);});if(b2.length>=2)groupe(b2);}
    return res;
  }
  /* Meilleure combinaison de jeux disjoints (franche = au moins une tierce franche exigée). */
  function partition(h,franche){
    var C=candidats(h).sort(function(a,b){return b.m.pts-a.m.pts;}),best={pts:-1,list:[],mask:0},nodes=0;
    function rec(i,used,pts,list,f){
      if(++nodes>40000)return;
      if(pts>best.pts&&(!franche||f))best={pts:pts,list:list.slice(),mask:used};
      for(var k=i;k<C.length;k++){
        if(C[k].mask&used)continue;
        list.push(C[k]);rec(k+1,used|C[k].mask,pts+C[k].m.pts,list,f||C[k].m.franche);list.pop();
      }
    }
    rec(0,0,0,[],false);
    return best;
  }
  /* Intérêt de garder une carte : cartes voisines (paire, voisines de même couleur). */
  function garde(c,h){
    if(c.j)return 99;
    var p=0;
    h.forEach(function(o){
      if(o===c||o.j)return;
      if(o.r===c.r&&o.s!==c.s)p+=3;
      else if(o.s===c.s){
        var d=Math.abs(o.r-c.r);
        if(c.r===1||o.r===1){var x=c.r===1?o.r:c.r;d=Math.min(d,14-x);}
        if(d===1)p+=3;else if(d===2)p+=2;
      }
    });
    return p*2-pen(c)*0.22+(Math.random()-0.5)*1.2;
  }
  function peutPoser(c,table){return table.some(function(m){return valider(cartesDe(m).concat([c]));});}

  /* ---------- Répliques ---------- */
  var DIT={
    debut:{Chuchuque:["Je bats les cartes avec soin. Très soin.","Prête ? Moi, je suis née prête."],Jack:["Je suis Jack. Justice sera faite… aux cartes.","Une partie de rami ? Je mets mon masque."],Pascal:["Je me fonds dans le décor, mais je joue pour gagner.","Bonne chance. Elle te sera utile."]},
    prend:{Chuchuque:["Merci pour la défausse, ça tombe bien.","Je prends celle-là, elle me regardait."],Jack:["Cette carte, c’est mon enquête du jour.","Je la prends, elle n’avait pas de témoin."],Pascal:["Je me sers dans la défausse.","Celle-là m’arrange."]},
    ouvre:{Chuchuque:["J’ouvre. Regardez, apprenez.","Et voilà mes 51 points, bien rangés."],Jack:["J’ouvre. Gotham dort, pas moi.","Voilà mes 51 points. Justice est rendue."],Pascal:["J’ouvre.","Les choses sérieuses commencent."]},
    pose:{Chuchuque:["Un petit jeu de plus.","Je range, je range."],Jack:["Un jeu de plus. Le crime ne paie pas.","Je pose, je pose, sans quitter ma cape."],Pascal:["Un de plus sur la table.","C’est propre."]},
    complete:{Chuchuque:["Je complète, merci du jeu.","Ça s’ajoute parfaitement."],Jack:["Je complète. Un vrai travail d’équipe.","Une carte de plus, tout simplement."],Pascal:["Je complète ce jeu.","Ça rentre, je le pose."]},
    joker:{Chuchuque:["Mon joker. Ne le regarde pas trop.","Le joker fait le travail."],Jack:["Un joker : l’effet de surprise, mon spécialiste.","Joker posé. Même moi, je ne l’avais pas vu venir."],Pascal:["Le joker sert à ça.","Un joker bien placé."]},
    defausse:{Chuchuque:["Celle-là, je n’en ai pas besoin.","Je défausse."],Jack:["Cette carte n’a plus sa place ici.","Je défausse. Elle s’en remettra."],Pascal:["Défausse.","Rien d’intéressant."]},
    reagit:{Chuchuque:["Ah, Inès ouvre. Je surveille.","Pas mal du tout."],Jack:["Bravo Inès ! Mais Gotham n’abandonne jamais.","Tu ouvres… Je te garde à l’œil."],Pascal:["Tu ouvres. Bien joué.","Je prends note."]},
    gagne:{Chuchuque:["Rami ! J’avais prévenu.","Plus de cartes. Je gagne."],Jack:["Plus de cartes ! Je ne m’y attendais pas moi-même.","Rami ! Cape déployée."],Pascal:["C’est fini pour moi. J’ai gagné.","Plus de cartes. Merci pour la partie."]},
    perd:{Chuchuque:["Bravo Inès. Je suis impressionnée.","Tu m’as eue. Respect."],Jack:["Bravo Inès ! Même sans cape, tu es la meilleure.","Inès gagne, et c’est mérité."],Pascal:["Beau jeu, Inès. Je m’incline.","Tu gagnes proprement."]}
  };
  function dire(i,ev){return au(DIT[ev][JOUEURS[i].nom]);}

  /* ---------- Partie ---------- */
  var G=null,SEL={},occupe=false,jeton=0,parole=null,dits={},vitesse=1,modeTri="couleur";
  function sauver(){ecrire(CLE_PARTIE,G);}
  function nouvelle(){
    var jok=!!chkJok.checked;ecrire(CLE_JOK,jok);
    var d=melanger(paquet(jok));
    G={v:1,jok:jok,j:[0,1,2,3].map(function(){return {main:[],ouvert:false};}),stock:d,def:[],table:[],tour:0,nt:1,phase:"pioche",prise:null,stage:[],fin:null};
    for(var k=0;k<13;k++)for(var i=0;i<4;i++)G.j[i].main.push(G.stock.pop());
    G.def.push(G.stock.pop());
    trier("couleur");
    SEL={};parole=null;dits={};sauver();
    zFin.hidden=true;afficherVue();render();
    msg("C’est à toi : pioche une carte ou prends la défausse.");
    var qui=1+Math.floor(Math.random()*3);dits[qui]=dire(qui,"debut");render();
  }
  function msg(t){zMsg.textContent=t;}
  function piocher(){
    if(!G.stock.length){
      var top=G.def.pop();G.stock=melanger(G.def);G.def=top?[top]:[];
    }
    return G.stock.pop()||null;
  }
  function trier(mode){
    G.j[0].main.sort(function(a,b){
      if(a.j!==b.j)return a.j?1:-1;
      return mode==="valeur"?(a.r-b.r||a.s-b.s):(a.s-b.s||a.r-b.r);
    });
  }
  function ids(){return Object.keys(SEL).filter(function(k){return SEL[k];}).map(Number);}
  function selCartes(){var s=ids();return G.j[0].main.filter(function(c){return s.indexOf(c.id)>=0;});}
  function retirer(cs){
    var s=cs.map(function(c){return c.id;});
    G.j[0].main=G.j[0].main.filter(function(c){return s.indexOf(c.id)<0;});
    SEL={};
  }
  function totalStage(){var t=0;G.stage.forEach(function(m){t+=m.pts;});return t;}

  /* ---------- Actions d’Inès ---------- */
  function prendreStock(){
    if(!G||G.phase!=="pioche"||occupe)return;
    var c=piocher();
    if(!c){finir(null);return;}
    G.j[0].main.push(c);G.prise=c.id;G.phase="jeu";SEL={};SEL[c.id]=false;
    trier("couleur");sauver();render();
    msg("Tu as pioché : "+libelle(c)+". Pose des jeux ou défausse une carte.");
  }
  function prendreDef(){
    if(!G||G.phase!=="pioche"||occupe||!G.def.length)return;
    var c=G.def.pop();
    G.j[0].main.push(c);G.prise=c.id;G.phase="jeu";SEL={};
    trier("couleur");sauver();render();
    msg("Tu as pris : "+libelle(c)+". Tu ne peux pas la rejeter ce tour-ci.");
  }
  function libelle(c){return c.j?"un joker":NOMS[c.r]+" "+SUITS[c.s];}
  function poser(){
    var cs=selCartes();
    if(G.phase!=="jeu")return;
    if(cs.length<3){msg("Sélectionne au moins 3 cartes pour faire un jeu.");return;}
    var v=valider(cs);
    if(!v){msg("Ce n’est pas un jeu valide : une suite (même couleur, valeurs qui se suivent) ou un brelan/carré (même valeur, couleurs différentes).");return;}
    v.o=0;retirer(cs);
    if(G.j[0].ouvert){G.table.push(v);msg("Jeu posé : "+v.pts+" points.");}
    else{G.stage.push(v);msg("Jeu mis de côté pour ton ouverture : "+totalStage()+" / "+SEUIL+" points.");}
    sauver();render();
    if(G.j[0].ouvert&&!G.j[0].main.length)finir(0);
  }
  function ouvrir(){
    if(G.phase!=="jeu"||!G.stage.length)return;
    var f=G.stage.some(function(m){return m.franche;});
    if(totalStage()<SEUIL){msg("Il te faut "+SEUIL+" points pour ouvrir : tu en as "+totalStage()+".");return;}
    if(!f){msg("Il manque une tierce franche : une suite d’au moins 3 cartes sans joker.");return;}
    G.stage.forEach(function(m){G.table.push(m);});
    G.stage=[];G.j[0].ouvert=true;sauver();render();
    msg("Tu as ouvert ! Tu peux maintenant poser et compléter des jeux.");
    if(!G.j[0].main.length)finir(0);
  }
  function reprendre(){
    G.stage.forEach(function(m){cartesDe(m).forEach(function(c){G.j[0].main.push(c);});});
    G.stage=[];SEL={};trier("couleur");sauver();render();msg("Tes cartes sont revenues dans ta main.");
  }
  function completer(mi){
    if(G.phase!=="jeu")return;
    var cs=selCartes();
    if(!cs.length){msg("Sélectionne d’abord les cartes à ajouter, puis touche le jeu.");return;}
    if(!G.j[0].ouvert){msg("Tu ne peux compléter un jeu qu’après avoir ouvert avec "+SEUIL+" points.");return;}
    var m=G.table[mi],v=valider(cartesDe(m).concat(cs));
    if(!v){msg("Ces cartes ne vont pas avec ce jeu.");return;}
    v.o=m.o;G.table[mi]=v;retirer(cs);sauver();render();msg("Jeu complété.");
    if(!G.j[0].main.length)finir(0);
  }
  function defausser(){
    if(G.phase!=="jeu")return;
    var cs=selCartes();
    if(cs.length!==1){msg("Sélectionne une seule carte à défausser.");return;}
    if(G.stage.length){msg("Valide ton ouverture ou reprends tes cartes avant de défausser.");return;}
    if(cs[0].id===G.prise){msg("Tu ne peux pas rejeter la carte que tu viens de prendre.");return;}
    G.def.push(cs[0]);retirer(cs);G.prise=null;
    if(!G.j[0].main.length){sauver();finir(0);return;}
    G.tour=1;G.phase="bots";sauver();render();tourBots();
  }

  /* ---------- Tour des adversaires ---------- */
  function tourBots(){
    if(!G||G.phase!=="bots")return;
    var mon=++jeton;occupe=true;
    var i=G.tour;msg(JOUEURS[i].nom+" réfléchit…");
    var r=jouerBot(i);
    sauver();
    var etapes=r.dits.slice(),k=0;
    (function suivant(){
      if(mon!==jeton)return;
      if(k<etapes.length){
        var tt=etapes[k++]||"";if(tt){dits[i]=tt;parler(i,tt);}parole={i:i};render();
        setTimeout(suivant,1100*vitesse);
        return;
      }
      occupe=false;
      if(G.fin){afficherFin();return;}
      if(G.tour===0){G.nt=(G.nt||1)+1;G.phase="pioche";sauver();parole=null;render();msg("À toi : pioche une carte ou prends la défausse.");}
      else tourBots();
    })();
    render();
  }
  function jouerBot(i){
    var p=G.j[i],h=p.main,dits=[],top=G.def[G.def.length-1];
    var prendre=false;
    if(top){
      var base=partition(h,false).pts,avec=partition(h.concat([top]),false).pts;
      if(avec-base>=3)prendre=true;
      else if(p.ouvert&&peutPoser(top,G.table))prendre=true;
      else if(!p.ouvert&&partition(h,true).pts<SEUIL&&partition(h.concat([top]),true).pts>=SEUIL)prendre=true;
      else if(!p.ouvert&&garde(top,h)>4&&Math.random()<0.25)prendre=true;
    }
    var c;
    if(prendre){c=G.def.pop();dits.push(dire(i,"prend"));}else{c=piocher();}
    if(!c){G.tour=0;finir(null);return {dits:dits};}
    h.push(c);
    var nbPoses=0,jokerPose=false,complete=false;
    function poserListe(list){
      list.forEach(function(x){
        var m=x.m;m.o=i;G.table.push(m);nbPoses++;
        if(cartesDe(m).some(function(z){return z.j;}))jokerPose=true;
      });
      var ids2=[];list.forEach(function(x){cartesDe(x.m).forEach(function(z){ids2.push(z.id);});});
      p.main=h=h.filter(function(z){return ids2.indexOf(z.id)<0;});
    }
    var ouvreMaintenant=false;
    if(!p.ouvert){
      var o=partition(h,true);
      if(o.pts>=SEUIL){poserListe(o.list);p.ouvert=true;ouvreMaintenant=true;}
    }
    if(p.ouvert){
      if(!ouvreMaintenant){var o2=partition(h,false);if(o2.list.length)poserListe(o2.list);}
      else{var o3=partition(h,false);if(o3.list.length)poserListe(o3.list);}
      var bouge=true;
      while(bouge&&h.length){
        bouge=false;
        for(var a=0;a<h.length&&!bouge;a++){
          var cc=h[a];
          if(cc.j&&h.length>2)continue;
          for(var t=0;t<G.table.length;t++){
            var v=valider(cartesDe(G.table[t]).concat([cc]));
            if(v){v.o=G.table[t].o;G.table[t]=v;h.splice(a,1);complete=true;bouge=true;break;}
          }
        }
      }
    }
    if(ouvreMaintenant)dits.push(dire(i,"ouvre"));
    else if(nbPoses)dits.push(dire(i,jokerPose?"joker":"pose"));
    if(complete&&!nbPoses)dits.push(dire(i,"complete"));
    if(!h.length){G.tour=i;finir(i);dits.push(dire(i,"gagne"));return {dits:dits};}
    /* défausse : la carte la moins utile (jamais un joker, jamais celle qui sert à un jeu) */
    var pp=partition(h,false),utiles=pp.mask,choix=-1,meilleur=1e9,idx;
    for(idx=0;idx<h.length;idx++){
      if(prendre&&h[idx].id===c.id&&h.length>1)continue;
      var sc=garde(h[idx],h)+((utiles>>idx)&1?30:0);
      if(sc<meilleur){meilleur=sc;choix=idx;}
    }
    var d=h.splice(choix,1)[0];G.def.push(d);
    if(Math.random()<0.3&&!dits.length)dits.push(dire(i,"defausse"));
    if(!h.length){G.tour=i;finir(i);dits.push(dire(i,"gagne"));return {dits:dits};}
    if(!dits.length)dits.push("");
    G.tour=(i+1)%4;
    return {dits:dits};
  }

  /* ---------- Fin de manche ---------- */
  function finir(g){
    var sc=[0,0,0,0];
    G.stage.forEach(function(m){cartesDe(m).forEach(function(c){G.j[0].main.push(c);});});
    G.stage=[];
    for(var i=0;i<4;i++){
      if(g===i)sc[i]=0;
      else if(!G.j[i].ouvert)sc[i]=100;
      else sc[i]=G.j[i].main.reduce(function(t,c){return t+pen(c);},0);
    }
    G.phase="fin";G.fin={g:g,sc:sc};
    if(g===0){ecrire(CLE_SURP,true);}
    else if(g!=null){ecrire(CLE_DEF,lire(CLE_DEF,0)+1);}
    sauver();
    if(!occupe)afficherFin();
  }
  function afficherFin(){
    var F=G.fin;parole=null;render();
    zFin.hidden=false;zFin.textContent="";
    var g=F.g,def=lire(CLE_DEF,0);
    zFin.appendChild(el("h3",null,g===0?"Tu as gagné, Inès !":g==null?"Plus de cartes : match nul.":JOUEURS[g].nom+" a gagné cette manche."));
    var ul=el("p","rm-scores");
    ul.textContent=JOUEURS.map(function(j,i){return j.nom+" : "+F.sc[i]+" pt"+(F.sc[i]>1?"s":"");}).join("  ·  ");
    zFin.appendChild(ul);
    zFin.appendChild(el("p",null,"Les points sont des points de pénalité : moins on en a, mieux c’est. Qui n’a pas ouvert en prend 100."));
    var debloque=lire(CLE_SURP,false);
    if(g===0)zFin.appendChild(el("p",null,au(DIT.perd[JOUEURS[1].nom])+" "+au(DIT.perd[JOUEURS[2].nom])));
    else if(g>0)zFin.appendChild(el("p",null,au(DIT.gagne[JOUEURS[g].nom])));
    if(!debloque&&def>=DEFAITES_POUR_ATTENDRIR){
      ecrire(CLE_SURP,true);debloque=true;
      zFin.appendChild(el("p",null,"Vous vous êtes concertés, tous les trois, et vous avez décidé que cette surprise était à toi de toute façon."));
    }
    if(debloque)zFin.appendChild(carteSurprise());
    var b=el("button","sn-btn","Rejouer une manche");b.type="button";b.addEventListener("click",function(){nouvelle();});
    zFin.appendChild(b);
    rendreSurpriseHaut();
    
  }
  function carteSurprise(){
    var c=el("div","yz-surprise");
    c.appendChild(el("h3",null,"🎁 "+SURPRISE.titre));
    c.appendChild(el("p",null,SURPRISE.texte));
    if(SURPRISE.lien){var a=el("a","sn-btn yz-lien",SURPRISE.lienTexte||"Ouvrir ma surprise");a.href=SURPRISE.lien;c.appendChild(a);}
    return c;
  }
  function rendreSurpriseHaut(){
    zSurHaut.textContent="";
    if(!lire(CLE_SURP,false))return;
    var d=el("details","yz-surprise-d"),s=el("summary",null,"🎁 Ta surprise");
    d.appendChild(s);d.appendChild(carteSurprise());zSurHaut.appendChild(d);
  }

  /* ---------- Affichage ---------- */
  function carteEl(c,mode){
    var mini=mode==="mini",plein=mode==="plein";
    var b=el(mini||plein?"span":"button","rm-carte"+(c.j?" joker":(c.s===1||c.s===2?" rouge":""))+(mini?" mini":""));
    if(!mini&&!plein)b.type="button";
    if(c.j){var im=document.createElement("img");im.src="ABEILLE_TRANSPARENTE.png";im.alt="";im.width=44;im.height=34;b.appendChild(im);}
    else{b.appendChild(el("b",null,NOMS[c.r]));b.appendChild(el("i",null,SUITS[c.s]));}
    b.setAttribute("aria-label",libelle(c));
    return b;
  }
  function carteJeu(x){
    var e=carteEl(x.c,"mini");
    if(x.c.j){e.appendChild(el("u",null,"="+NOMS[x.v]));e.setAttribute("aria-label","joker valant "+NOMS[x.v]);}
    return e;
  }
  function plein(){document.documentElement.classList.toggle("rm-plein",!!G&&actif()&&!zJeu.hidden);}
  function afficherVue(){zAccueil.hidden=!!G;zJeu.hidden=!G;if(!G)zFin.hidden=true;plein();}
  function parler(i,t){
    zMsg.textContent="";
    zMsg.appendChild(el("span","n bzz",JOUEURS[i].nom.toUpperCase()));
    zMsg.appendChild(document.createTextNode(" "+t));
  }
  function pile(btn,carte,txt,nb){
    btn.textContent="";
    btn.appendChild(carte);btn.appendChild(el("small",null,txt+" · "+nb));
    btn.setAttribute("aria-label",txt+", "+nb+" carte"+(nb>1?"s":""));
  }
  function render(){
    if(!G)return;
    var i,BAGUE=["barbie","rose","miel","aile"];
    zAdv.textContent="";
    for(i=1;i<4;i++){
      var j=JOUEURS[i],p=G.j[i];
      var a=el("div","rm-adv-c rm-"+BAGUE[i]+(G.phase==="bots"&&G.tour===i?" actif":"")+(G.fin&&G.fin.g===i?" gagne":""));
      var w=el("div","rm-photo-w"),im=el("div","rm-photo");
      var img=document.createElement("img");img.alt="";img.src=j.img;img.width=64;img.height=64;
      img.addEventListener("error",function(ev){var d=ev.target.parentNode;d.textContent=d.getAttribute("data-i");});
      im.setAttribute("data-i",j.nom.charAt(0));im.appendChild(img);w.appendChild(im);
      var cnt=el("span","rm-cnt",String(p.main.length));cnt.setAttribute("aria-label",p.main.length+" carte"+(p.main.length>1?"s":""));w.appendChild(cnt);
      var tx=el("div","rm-adv-t"),tete=el("p","rm-adv-nom");
      tete.appendChild(el("span","n bzz",j.nom.toUpperCase()));
      tete.appendChild(el("small",null,p.ouvert?"a ouvert":"pas ouvert"));
      tx.appendChild(tete);
      var pr=el("p","msg rm-parole");if(dits[i])pr.textContent=dits[i];
      tx.appendChild(pr);
      a.appendChild(w);a.appendChild(tx);zAdv.appendChild(a);
    }
    var txt="Tour "+(G.nt||1)+" · ";
    if(G.phase==="bots")txt+=JOUEURS[G.tour].nom+" joue…";
    else if(G.phase==="fin")txt="Manche terminée";
    else txt+="À toi";
    zTour.textContent=txt;
    var sw=el("span","rm-pile-dos");sw.appendChild(el("span","rm-carte rm-dos"));
    pile(zStock,sw,"Pioche",G.stock.length);
    zStock.disabled=G.phase!=="pioche"||occupe;
    var top=G.def[G.def.length-1];
    pile(zDef,top?carteEl(top,"plein"):el("span","rm-carte rm-vide-c"),"Défausse",G.def.length);
    zDef.disabled=G.phase!=="pioche"||occupe||!top;
    zStock.classList.toggle("actif",!zStock.disabled);zDef.classList.toggle("actif",!zDef.disabled);
    zTable.textContent="";
    if(!G.table.length)zTable.appendChild(el("p","rm-vide","Aucun jeu posé pour l’instant. Les jeux des quatre joueurs apparaîtront ici."));
    for(i=0;i<4;i++){
      G.table.forEach(function(m,ix){
        if(m.o!==i)return;
        var bt=el("button","rm-pose");bt.type="button";
        bt.appendChild(el("span","rm-ob rm-"+BAGUE[m.o],JOUEURS[m.o].nom.charAt(0)));
        m.items.forEach(function(x){bt.appendChild(carteJeu(x));});
        bt.setAttribute("aria-label","Jeu de "+JOUEURS[m.o].nom+" ("+m.pts+" points) : compléter avec la sélection");
        bt.disabled=G.phase!=="jeu";
        bt.addEventListener("click",function(){completer(ix);});
        zTable.appendChild(bt);
      });
    }
    zStage.hidden=!G.stage.length;zStage.textContent="";
    if(G.stage.length){
      zStage.appendChild(el("span","n moi","OUVERTURE "+totalStage()+"/"+SEUIL));
      G.stage.forEach(function(m){var d=el("div","rm-pose");m.items.forEach(function(x){d.appendChild(carteJeu(x));});zStage.appendChild(d);});
    }
    zMain.textContent="";
    var nb=G.j[0].main.length;
    zMain.style.setProperty("--n",String(Math.max(1,nb)));
    zMain.style.setProperty("--per2",String(Math.max(1,nb<=8?nb:Math.ceil(nb/2))));
    G.j[0].main.forEach(function(c){
      var b=carteEl(c);
      if(SEL[c.id])b.classList.add("sel");
      b.setAttribute("aria-pressed",SEL[c.id]?"true":"false");
      b.disabled=G.phase!=="jeu";
      b.addEventListener("click",function(){SEL[c.id]=!SEL[c.id];render();});
      zMain.appendChild(b);
    });
    zAct.textContent="";
    var n=ids().length,jeu=G.phase==="jeu";
    function bouton(txt,cls,fn,off){var b=el("button",cls,txt);b.type="button";b.disabled=!!off;b.addEventListener("click",fn);zAct.appendChild(b);return b;}
    bouton("Poser","sn-btn",poser,!jeu||n<3);
    if(G.stage.length){
      bouton("Ouvrir "+totalStage()+" pts","sn-btn rm-ouvrir",ouvrir,!jeu);
      bouton("Reprendre","sd-btn",reprendre,!jeu);
    }else bouton("Défausser","sn-btn",defausser,!jeu||n!==1);
    bouton("Trier","sd-btn",function(){modeTri=modeTri==="couleur"?"valeur":"couleur";trier(modeTri);sauver();render();});
  }

  /* ---------- Entrée / sortie de la page ---------- */
  function charger(){
    var g=lire(CLE_PARTIE,null);
    if(!g||g.v!==1||!g.j||g.j.length!==4)return null;
    return g;
  }
  function demarrer(){
    jeton++;occupe=false;SEL={};parole=null;dits={};
    chkJok.checked=lire(CLE_JOK,true);
    G=charger();
    afficherVue();rendreSurpriseHaut();
    if(!G)return;
    render();
    if(G.phase==="fin"){afficherFin();return;}
    zFin.hidden=true;
    if(G.phase==="bots"){tourBots();return;}
    msg(G.phase==="pioche"?"On reprend : pioche une carte ou prends la défausse.":"On reprend là où tu t’étais arrêtée.");
  }
  function entrer(){
    plein();
    if(!actif()){jeton++;occupe=false;return;}
    if(!window.caseOuverte){demarrer();return;}
    window.caseOuverte(NUMERO_CASE).then(function(o){
      if(!actif())return;
      if(!o){location.hash="#a-venir";return;}
      demarrer();
    });
  }
  btnStart.addEventListener("click",nouvelle);
  zStock.addEventListener("click",prendreStock);
  zDef.addEventListener("click",prendreDef);
  var rp=$("rm-regles-p"),rl=$("rm-regles-l"),src=sec.querySelector(".yz-regles ul");
  if(rl&&src)rl.innerHTML=src.innerHTML;
  var rb=$("rm-regles"),rx=$("rm-regles-x");
  if(rb&&rp)rb.addEventListener("click",function(){rp.hidden=!rp.hidden;});
  if(rx&&rp)rx.addEventListener("click",function(){rp.hidden=true;});
  var nv=$("rm-nouveau"),conf=0;
  if(nv)nv.addEventListener("click",function(){
    if(conf){clearTimeout(conf);conf=0;nv.textContent="↻";nv.classList.remove("conf");jeton++;occupe=false;nouvelle();return;}
    nv.textContent="Sûre ?";nv.classList.add("conf");
    conf=setTimeout(function(){conf=0;nv.textContent="↻";nv.classList.remove("conf");},3500);
  });
  var vt=$("rm-vite");
  if(vt)vt.addEventListener("click",function(){
    vitesse=vitesse===1?0.35:1;vt.setAttribute("aria-pressed",vitesse===1?"false":"true");
    vt.title=vitesse===1?"Accélérer les adversaires":"Vitesse normale";
  });
  window.addEventListener("hashchange",entrer);
  window.addEventListener("pagehide",function(){document.documentElement.classList.remove("rm-plein");});
  document.addEventListener("visibilitychange",function(){
    if(!actif()||!G)return;
    if(document.hidden){jeton++;occupe=false;}
    else if(G.phase==="bots"&&!occupe)tourBots();
  });
  entrer();
})();
