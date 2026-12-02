/* Le chemin du nectar : relie toutes les fleurs à la ruche en faisant pivoter les tuyaux avant la fin du temps imparti */
(function(){
  var sec=document.getElementById("chemin-nectar");if(!sec)return;
  var $=function(i){return document.getElementById(i);};
  var CLE_BEST="abeille-nectar-record",CLE_NIV="abeille-nectar-niveau",
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Masques de directions : 1=Haut (N), 2=Droite (E), 4=Bas (S), 8=Gauche (O) */
  var N=1,E=2,S=4,O=8;
  var DR=[-1,0,1,0],DC=[0,1,0,-1],BIT=[N,E,S,O],OPP=[S,O,N,E];

  function rotMask(m,k){
    k=((k%4)+4)%4;
    for(var i=0;i<k;i++)m=((m&7)<<1)|((m&8)>>3);
    return m;
  }

  /* Types de tuyaux : I (droit), L (coude), T (embranchement), X (croisement), F (fleur), R (ruche) */
  var BASE_MASK={I:N|S,L:N|E,T:N|E|O,X:N|E|S|O,F:N,R:S};

  function configNiveau(niv){
    if(niv===1)return {rows:5,cols:5,fleurs:1,temps:45,leurres:0.25,titre:"Première goutte"};
    if(niv===2)return {rows:5,cols:5,fleurs:2,temps:50,leurres:0.35,titre:"Deux corolles"};
    if(niv===3)return {rows:6,cols:6,fleurs:2,temps:55,leurres:0.45,titre:"Jardin d’été"};
    if(niv===4)return {rows:6,cols:6,fleurs:3,temps:60,leurres:0.55,titre:"Prairie en fleurs"};
    if(niv===5)return {rows:7,cols:7,fleurs:3,temps:65,leurres:0.65,titre:"Grand verger"};
    if(niv===6)return {rows:7,cols:7,fleurs:4,temps:70,leurres:0.70,titre:"Butinage intense"};
    var extra=niv-6;
    var sz=Math.min(8,7+Math.floor(extra/3));
    var fl=Math.min(5,4+Math.floor(extra/2));
    var t=Math.max(45,72-extra*2);
    return {rows:sz,cols:sz,fleurs:fl,temps:t,leurres:0.75,titre:"Récolte royale"};
  }

  function maskToPipe(m){
    var types=["I","L","T","X"];
    for(var i=0;i<types.length;i++){
      var tp=types[i],bm=BASE_MASK[tp];
      for(var r=0;r<4;r++)if(rotMask(bm,r)===m)return {type:tp,solRot:r};
    }
    return {type:"X",solRot:0};
  }

  function cellMask(cell){
    if(cell.kind==="vide")return 0;
    if(cell.kind==="ruche"||cell.kind==="fleur")return cell.mask;
    return rotMask(BASE_MASK[cell.type],cell.rot);
  }

  /* Génération procédurale garantie résoluble par marche aléatoire auto-évitante depuis la ruche */
  function genererGrille(niv){
    var cfg=configNiveau(niv),R=cfg.rows,C=cfg.cols;
    for(var essai=0;essai<50;essai++){
      var mask=[],used=[];
      for(var r=0;r<R;r++){
        mask.push(new Array(C).fill(0));
        used.push(new Array(C).fill(false));
      }
      var rr=R-1,rc=Math.max(0,Math.min(C-1,Math.floor(C/2)+(Math.floor(Math.random()*3)-1)));
      used[rr][rc]=true;

      var treeNodes=[[rr,rc]],fleursPos=[],ok=true;
      for(var f=0;f<cfg.fleurs;f++){
        var candidatsStart=treeNodes.filter(function(p){
          for(var i=0;i<fleursPos.length;i++)if(fleursPos[i][0]===p[0]&&fleursPos[i][1]===p[1])return false;
          if(p[0]===rr&&p[1]===rc){
            var degR=0;for(var b=0;b<4;b++)if(mask[rr][rc]&BIT[b])degR++;
            if(degR>=(niv>=4?2:1))return false;
          }
          return true;
        });
        if(!candidatsStart.length){ok=false;break;}
        var start=candidatsStart[Math.floor(Math.random()*candidatsStart.length)];
        var minLen=Math.max(3,Math.floor((R+C)/3));
        var maxLen=Math.max(minLen+2,Math.floor(R*C*0.35));
        var path=[start],pathSet={};
        pathSet[start[0]+","+start[1]]=true;

        for(var step=0;step<maxLen;step++){
          var cur=path[path.length-1],dirs=[];
          for(var d=0;d<4;d++){
            var nr=cur[0]+DR[d],nc=cur[1]+DC[d];
            if(nr<0||nr>=R||nc<0||nc>=C||used[nr][nc]||pathSet[nr+","+nc])continue;
            var dist=Math.abs(nr-rr)+Math.abs(nc-rc);
            dirs.push({d:d,r:nr,c:nc,w:1+dist*0.4});
          }
          if(!dirs.length)break;
          var totW=dirs.reduce(function(s,x){return s+x.w;},0);
          var pick=Math.random()*totW,chosen=dirs[0];
          for(var k=0;k<dirs.length;k++){pick-=dirs[k].w;if(pick<=0){chosen=dirs[k];break;}}
          path.push([chosen.r,chosen.c]);
          pathSet[chosen.r+","+chosen.c]=true;
          if(path.length>=minLen&&Math.random()<0.25)break;
        }
        if(path.length<3){ok=false;break;}

        for(var idx=0;idx<path.length-1;idx++){
          var a=path[idx],b=path[idx+1],dirIdx=-1;
          for(var d2=0;d2<4;d2++)if(a[0]+DR[d2]===b[0]&&a[1]+DC[d2]===b[1])dirIdx=d2;
          mask[a[0]][a[1]]|=BIT[dirIdx];
          mask[b[0]][b[1]]|=OPP[dirIdx];
          if(idx>0){used[a[0]][a[1]]=true;treeNodes.push(a);}
        }
        var end=path[path.length-1];
        used[end[0]][end[1]]=true;
        fleursPos.push(end);
      }
      if(!ok||fleursPos.length<cfg.fleurs)continue;

      var grille=[],nbRotations=0;
      for(var r2=0;r2<R;r2++){
        var row=[];
        for(var c2=0;c2<C;c2++){
          var m=mask[r2][c2];
          var isRuche=(r2===rr&&c2===rc);
          var isFleur=fleursPos.some(function(p){return p[0]===r2&&p[1]===c2;});
          if(isRuche){
            row.push({kind:"ruche",mask:m,rot:0,solRot:0,fixed:true,nectar:false,connecte:false});
          }else if(isFleur){
            row.push({kind:"fleur",mask:m,rot:0,solRot:0,fixed:true,nectar:true,connecte:false});
          }else if(m>0){
            var info=maskToPipe(m),initRot=Math.floor(Math.random()*4);
            if(info.type==="X")initRot=0;
            else if(info.type==="I"&&initRot%2===info.solRot%2)initRot=(initRot+1)%4;
            else if((info.type==="L"||info.type==="T")&&initRot===info.solRot&&Math.random()<0.85)initRot=(initRot+1+Math.floor(Math.random()*3))%4;
            if(rotMask(BASE_MASK[info.type],initRot)!==m)nbRotations++;
            row.push({kind:"pipe",type:info.type,rot:initRot,solRot:info.solRot,fixed:false,nectar:false,connecte:false});
          }else if(Math.random()<cfg.leurres){
            var types=["I","L","L","T"];if(niv>=4)types.push("X");
            var tp=types[Math.floor(Math.random()*types.length)],rt=Math.floor(Math.random()*4);
            row.push({kind:"pipe",type:tp,rot:rt,solRot:rt,fixed:false,nectar:false,connecte:false});
          }else{
            row.push({kind:"vide",mask:0,rot:0,solRot:0,fixed:true,nectar:false,connecte:false});
          }
        }
        grille.push(row);
      }
      if(nbRotations>=2)return {rows:R,cols:C,grille:grille,ruche:[rr,rc],fleurs:fleursPos,cfg:cfg};
    }
    return null;
  }

  /* Double BFS : 1) propagation du nectar depuis les fleurs ; 2) vérification de connexion jusqu'à la ruche */
  function evaluerFlux(etatJeu){
    var R=etatJeu.rows,C=etatJeu.cols,g=etatJeu.grille;
    for(var r=0;r<R;r++)for(var c=0;c<C;c++){g[r][c].nectar=false;g[r][c].connecte=false;}

    var q=[];
    etatJeu.fleurs.forEach(function(f){g[f[0]][f[1]].nectar=true;q.push(f);});
    while(q.length){
      var cur=q.shift(),cr=cur[0],cc=cur[1],cm=cellMask(g[cr][cc]);
      for(var d=0;d<4;d++){
        if(!(cm&BIT[d]))continue;
        var nr=cr+DR[d],nc=cc+DC[d];
        if(nr<0||nr>=R||nc<0||nc>=C)continue;
        if(!(cellMask(g[nr][nc])&OPP[d]))continue;
        if(!g[nr][nc].nectar){g[nr][nc].nectar=true;q.push([nr,nc]);}
      }
    }

    var rr=etatJeu.ruche[0],rc=etatJeu.ruche[1],qR=[[rr,rc]];
    g[rr][rc].connecte=true;
    while(qR.length){
      var cur2=qR.shift(),cr2=cur2[0],cc2=cur2[1],cm2=cellMask(g[cr2][cc2]);
      for(var d2=0;d2<4;d2++){
        if(!(cm2&BIT[d2]))continue;
        var nr2=cr2+DR[d2],nc2=cc2+DC[d2];
        if(nr2<0||nr2>=R||nc2<0||nc2>=C)continue;
        if(!(cellMask(g[nr2][nc2])&OPP[d2]))continue;
        if(!g[nr2][nc2].connecte){g[nr2][nc2].connecte=true;qR.push([nr2,nc2]);}
      }
    }

    var fleursConnectees=0;
    etatJeu.fleurs.forEach(function(f){if(g[f[0]][f[1]].connecte)fleursConnectees++;});
    return {fleursConnectees:fleursConnectees,totalFleurs:etatJeu.fleurs.length,victoire:fleursConnectees===etatJeu.fleurs.length};
  }

  if(typeof module!=="undefined"&&module.exports)module.exports={genererGrille:genererGrille,evaluerFlux:evaluerFlux,rotMask:rotMask};

  var grilleEl=$("cn-grille"),voile=$("cn-voile"),vTitre=$("cn-vtitre"),vTexte=$("cn-vtexte"),vBtn=$("cn-vbtn"),
      elNiv=$("cn-niv"),elFleurs=$("cn-fleurs"),elTemps=$("cn-temps"),elBest=$("cn-best"),elBarre=$("cn-barre"),
      elStatut=$("cn-statut"),btnNouv=$("cn-nouv"),btnRejouer=$("cn-rejouer");

  var niveau=1,bestNiv=1,partie=null,etat="pret",tempsRestant=45,timer=0,coups=0,selR=0,selC=0,cellEls=[];
  try{bestNiv=Math.max(1,parseInt(localStorage.getItem(CLE_BEST),10)||1);}catch(e){}
  try{niveau=Math.max(1,parseInt(localStorage.getItem(CLE_NIV),10)||1);}catch(e){}
  if(niveau>bestNiv)niveau=bestNiv;

  function actif(){return location.hash==="#chemin-nectar";}
  function fmtTemps(s){s=Math.max(0,Math.ceil(s));var m=Math.floor(s/60),r=s%60;return m+":"+(r<10?"0":"")+r;}
  function dire(txt){if(elStatut)elStatut.textContent=txt||"";}

  function svgTuile(cell){
    var m=cellMask(cell),p="";
    if(cell.kind==="vide"){
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="4" fill="var(--line)"/></svg>';
    }
    var segs="";
    if(m&N)segs+='<line x1="50" y1="50" x2="50" y2="0"/>';
    if(m&E)segs+='<line x1="50" y1="50" x2="100" y2="50"/>';
    if(m&S)segs+='<line x1="50" y1="50" x2="50" y2="100"/>';
    if(m&O)segs+='<line x1="50" y1="50" x2="0" y2="50"/>';

    p+='<g stroke="var(--ink)" stroke-width="28" stroke-linecap="round">'+segs+'<circle cx="50" cy="50" r="14" fill="var(--ink)" stroke="none"/></g>';
    var fillCol=cell.nectar?"var(--miel)":"var(--bg)";
    p+='<g stroke="'+fillCol+'" stroke-width="20" stroke-linecap="round">'+segs+'<circle cx="50" cy="50" r="10" fill="'+fillCol+'" stroke="none"/></g>';
    if(cell.nectar){
      p+='<g stroke="var(--eclat)" stroke-width="6" stroke-linecap="round" opacity="0.85">'+segs+'</g>';
    }

    if(cell.kind==="fleur"){
      var colPet=cell.connecte?"var(--barbie)":"var(--rose)";
      p+='<g transform="translate(50 50)">'
        +'<circle cx="0" cy="-16" r="11" fill="'+colPet+'" stroke="var(--ink)" stroke-width="2.5"/>'
        +'<circle cx="15" cy="-5" r="11" fill="'+colPet+'" stroke="var(--ink)" stroke-width="2.5"/>'
        +'<circle cx="9" cy="13" r="11" fill="'+colPet+'" stroke="var(--ink)" stroke-width="2.5"/>'
        +'<circle cx="-9" cy="13" r="11" fill="'+colPet+'" stroke="var(--ink)" stroke-width="2.5"/>'
        +'<circle cx="-15" cy="-5" r="11" fill="'+colPet+'" stroke="var(--ink)" stroke-width="2.5"/>'
        +'<circle cx="0" cy="0" r="10" fill="var(--abeille)" stroke="var(--ink)" stroke-width="2.5"/>'
        +'</g>';
    }else if(cell.kind==="ruche"){
      var glow=cell.connecte?' filter="drop-shadow(0 0 6px var(--miel))"':'';
      p+='<g transform="translate(50 50)"'+glow+'>'
        +'<ellipse cx="0" cy="2" rx="22" ry="25" fill="var(--miel)" stroke="var(--ink)" stroke-width="3"/>'
        +'<path d="M-20 -7 Q0 -11 20 -7 M-22 3 Q0 -1 22 3 M-19 13 Q0 9 19 13" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>'
        +'<path d="M-6 26 L-6 18 A6 6 0 0 1 6 18 L6 26 Z" fill="var(--ink)"/>'
        +'</g>';
    }else if(cell.type==="X"){
      p+='<circle cx="50" cy="50" r="6" fill="var(--sapin)" stroke="var(--ink)" stroke-width="2"/>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+p+'</svg>';
  }

  function etiquetteCase(cell,r,c){
    var pos="Ligne "+(r+1)+", colonne "+(c+1)+". ";
    if(cell.kind==="fleur")return pos+"Fleur source"+(cell.connecte?", reliée à la ruche.":", non reliée à la ruche.");
    if(cell.kind==="ruche")return pos+"Ruche destination.";
    if(cell.kind==="vide")return pos+"Case vide.";
    var noms={I:"Tuyau droit",L:"Tuyau coudé",T:"Tuyau en T",X:"Croisement"};
    return pos+(noms[cell.type]||"Tuyau")+(cell.nectar?", rempli de nectar.":".")+" Touche pour faire pivoter.";
  }

  function construirePlateau(){
    if(!partie)return;
    grilleEl.textContent="";
    grilleEl.style.setProperty("--cn-cols",partie.cols);
    grilleEl.style.setProperty("--cn-rows",partie.rows);
    cellEls=[];
    for(var r=0;r<partie.rows;r++){
      var rowEls=[];
      for(var c=0;c<partie.cols;c++){
        (function(rr,cc){
          var cell=partie.grille[rr][cc],btn=document.createElement("button");
          btn.type="button";btn.className="cn-c";
          if(cell.fixed)btn.classList.add("fixe");
          if(cell.kind==="fleur")btn.classList.add("fleur");
          if(cell.kind==="ruche")btn.classList.add("ruche");
          if(cell.kind==="vide")btn.classList.add("vide");
          btn.addEventListener("click",function(){selR=rr;selC=cc;pivoterCase(rr,cc);});
          grilleEl.appendChild(btn);rowEls.push(btn);
        })(r,c);
      }
      cellEls.push(rowEls);
    }
  }

  function rafraichirPlateau(){
    if(!partie)return;
    var res=evaluerFlux(partie);
    elNiv.textContent=niveau;elBest.textContent=bestNiv;
    elFleurs.textContent=res.fleursConnectees+"/"+res.totalFleurs;
    for(var r=0;r<partie.rows;r++){
      for(var c=0;c<partie.cols;c++){
        var cell=partie.grille[r][c],btn=cellEls[r][c];
        btn.classList.toggle("nectar",!!cell.nectar);
        btn.classList.toggle("connecte",!!cell.connecte);
        btn.classList.toggle("sel",r===selR&&c===selC&&!cell.fixed);
        btn.setAttribute("aria-label",etiquetteCase(cell,r,c));
        btn.innerHTML=svgTuile(cell);
      }
    }
    return res;
  }

  function arreterTimer(){if(timer){clearInterval(timer);timer=0;}}

  function lancerTimer(){
    arreterTimer();
    var dernierTick=performance.now();
    timer=setInterval(function(){
      if(etat!=="jeu"||!actif()){dernierTick=performance.now();return;}
      var maintenant=performance.now(),dt=(maintenant-dernierTick)/1000;
      dernierTick=maintenant;
      tempsRestant=Math.max(0,tempsRestant-dt);
      majTemps();
      if(tempsRestant<=0)defaite();
    },120);
  }

  function majTemps(){
    elTemps.textContent=fmtTemps(tempsRestant);
    var maxT=partie?partie.cfg.temps:45;
    var pct=Math.max(0,Math.min(100,(tempsRestant/maxT)*100));
    elBarre.style.width=pct+"%";
    elBarre.parentElement.classList.toggle("urgence",tempsRestant<=10&&etat==="jeu");
  }

  function montrerVoile(titre,texte,btnLabel){
    vTitre.textContent=titre;vTexte.textContent=texte;vBtn.textContent=btnLabel;voile.hidden=false;
    vBtn.focus({preventScroll:true});
  }

  function preparerNiveau(niv,autoStart){
    arreterTimer();
    niveau=Math.max(1,niv);
    try{localStorage.setItem(CLE_NIV,String(niveau));}catch(e){}
    partie=genererGrille(niveau);
    if(evaluerFlux(partie).victoire)partie=genererGrille(niveau);
    tempsRestant=partie.cfg.temps;coups=0;
    selR=Math.floor(partie.rows/2);selC=Math.floor(partie.cols/2);
    construirePlateau();rafraichirPlateau();majTemps();
    if(autoStart){
      etat="jeu";voile.hidden=true;
      dire("Niveau "+niveau+" : "+partie.cfg.titre+". Relie "+partie.fleurs.length+(partie.fleurs.length>1?" fleurs":" fleur")+" à la ruche.");
      lancerTimer();
    }else{
      etat="pret";
      montrerVoile("Prête à guider le nectar ?","Fais pivoter les tuyaux pour relier toutes les fleurs à la ruche avant la fin du chrono.","Jouer");
    }
  }

  function pivoterCase(r,c){
    if(etat!=="jeu"||!partie)return;
    var cell=partie.grille[r][c];
    if(cell.fixed||cell.kind!=="pipe"){
      dire(cell.kind==="fleur"?"La fleur est ancrée dans la prairie.":cell.kind==="ruche"?"La ruche ne bouge pas.":"Rien à pivoter ici.");
      return;
    }
    cell.rot=(cell.rot+1)%4;coups++;
    var btn=cellEls[r][c];
    if(!reduit){btn.classList.remove("tourne");void btn.offsetWidth;btn.classList.add("tourne");}
    var res=rafraichirPlateau();
    if(res.victoire)victoire();
  }

  function victoire(){
    etat="victoire";arreterTimer();
    var prochain=niveau+1,nouveauRecord=false;
    if(prochain>bestNiv){bestNiv=prochain;nouveauRecord=true;try{localStorage.setItem(CLE_BEST,String(bestNiv));}catch(e){}}
    elBest.textContent=bestNiv;
    var reste=Math.ceil(tempsRestant);
    var msg="Tout le nectar est arrivé à la ruche en "+coups+" rotation"+(coups>1?"s":"")+" ("+reste+" s restantes).";
    if(nouveauRecord)msg+=" Nouveau record atteint !";
    dire("Bravo ! Niveau "+niveau+" réussi.");
    if(window.abeilleReussite)abeilleReussite();
    montrerVoile("Nectar récolté !",msg,"Niveau "+prochain);
  }

  function defaite(){
    etat="defaite";arreterTimer();
    dire("Temps écoulé ! Le nectar n’a pas atteint toutes les alvéoles.");
    montrerVoile("Temps écoulé !","Les fleurs attendent encore que le chemin soit relié jusqu’à la ruche.","Réessayer le niveau "+niveau);
  }

  vBtn.addEventListener("click",function(){
    if(etat==="pret"){etat="jeu";voile.hidden=true;dire("Niveau "+niveau+" lancé !");lancerTimer();}
    else if(etat==="victoire"){preparerNiveau(niveau+1,true);}
    else{preparerNiveau(niveau,true);}
  });
  btnRejouer.addEventListener("click",function(){preparerNiveau(niveau,true);});
  btnNouv.addEventListener("click",function(){preparerNiveau(1,true);});

  document.addEventListener("keydown",function(e){
    if(!actif()||etat!=="jeu"||!partie)return;
    var t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable))return;
    var k=e.key;
    if(k==="ArrowUp"||k==="z"||k==="Z"){e.preventDefault();selR=(selR+partie.rows-1)%partie.rows;rafraichirPlateau();}
    else if(k==="ArrowDown"||k==="s"||k==="S"){e.preventDefault();selR=(selR+1)%partie.rows;rafraichirPlateau();}
    else if(k==="ArrowLeft"||k==="q"||k==="Q"){e.preventDefault();selC=(selC+partie.cols-1)%partie.cols;rafraichirPlateau();}
    else if(k==="ArrowRight"||k==="d"||k==="D"){e.preventDefault();selC=(selC+1)%partie.cols;rafraichirPlateau();}
    else if(k===" "||k==="Enter"){
      if(document.activeElement&&document.activeElement.classList.contains("cn-c"))return;
      e.preventDefault();pivoterCase(selR,selC);
    }
  });

  window.addEventListener("hashchange",function(){if(actif()&&!partie)preparerNiveau(niveau,false);});
  preparerNiveau(niveau,false);
})();