/* La Ruche : l’abeille (celle du site) récolte les fleurs (celle de l’animation) et laisse une traînée de miel */
(function(){
  var sec=document.getElementById("snake");if(!sec)return;
  var cv=document.getElementById("snake-cv"),cx=cv.getContext("2d"),plateau=sec.querySelector(".sn-plateau"),
      voile=document.getElementById("sn-voile"),vTitre=document.getElementById("sn-titre"),vTexte=document.getElementById("sn-texte"),bouton=document.getElementById("sn-btn"),
      elScore=document.getElementById("sn-score"),elBest=document.getElementById("sn-best");
  var N=15,CLE="abeille-snake-record",PAS0=170,PASMIN=95,
      reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W=0,cell=0,d=1,raf=0,etat="pret",body,prev,dir,q,fleur,score,best=0,pas,tPas=0,aFige=1,nouveau=false,
      ang=0,angCible=0,flip=false,tAng=0,ink="20,43,5",tCoul=-1e9;

  /* Sprites : on réutilise l’abeille et la fleur déjà présentes dans le site */
  var imgAbeille=new Image(),imgFleur=new Image();
  var srcAb=document.querySelector("#transition .bee"),svgFl=document.querySelector("#transition .fleur svg");
  imgAbeille.onload=imgFleur.onload=function(){if(actif())dessiner(performance.now());};
  if(srcAb)imgAbeille.src=srcAb.src;
  var trace={o:"rgba(150,95,10,.55)",f:"#f7c531"};
  document.addEventListener("abeille:change",function(e){imgAbeille.src=e.detail.src;if(e.detail.trace)trace=e.detail.trace;if(actif())dessiner(performance.now());});
  if(svgFl){
    var c=svgFl.cloneNode(true);
    c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("width","228");c.setAttribute("height","228");c.removeAttribute("focusable");
    imgFleur.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c));
  }
  function pret(im){return im.complete&&im.naturalWidth>0;}

  try{best=parseInt(localStorage.getItem(CLE),10)||0;}catch(e){}
  elBest.textContent=best;

  /* Pseudo et classement : partagé entre tous les visiteurs (Supabase), avec copie locale en secours */
  var SB="https://tsdilkupupyrmihbaqgm.supabase.co/rest/v1/scores",
      SB_CLE="sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",
      CLE_PSEUDO="abeille-pseudo",CLE_SCORES="abeille-scores",MAX=10,PAR_DEFAUT="Abeille",
      inPseudo=document.getElementById("sn-pseudo"),elListe=document.getElementById("sn-liste"),
      elVide=document.getElementById("sn-vide"),elNote=document.getElementById("sn-note"),
      scores=[],liste=[],dernier=null,enLigne=true,partie=0;
  function nettoyer(v){return String(v||"").replace(/\s+/g," ").trim().slice(0,16);}
  function pseudo(){return nettoyer(inPseudo.value)||PAR_DEFAUT;}
  try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}
  function sauverPseudo(){try{localStorage.setItem(CLE_PSEUDO,nettoyer(inPseudo.value));}catch(e){}}
  try{
    var brut=JSON.parse(localStorage.getItem(CLE_SCORES)||"[]");
    if(Array.isArray(brut))scores=brut.filter(function(x){return x&&typeof x.p==="string"&&x.s>0&&x.t>0;}).map(function(x){x.k=x.t;return x;}).slice(0,MAX);
  }catch(e){}

  function requete(suite,corps){
    var h={apikey:SB_CLE};
    if(corps){h["Content-Type"]="application/json";h.Prefer="return=representation";}
    return fetch(SB+suite,{method:corps?"POST":"GET",headers:h,body:corps}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.json();
    });
  }
  function afficher(){
    elListe.textContent="";
    liste.forEach(function(x,i){
      var li=document.createElement("li"),r=document.createElement("span"),n=document.createElement("span"),pt=document.createElement("span");
      r.className="sn-rang";r.textContent=(i+1)+".";
      n.className="sn-nom";n.appendChild(document.createTextNode(x.p));
      if(x.t>0){var sm=document.createElement("small");sm.textContent=new Date(x.t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});n.appendChild(sm);}
      pt.className="sn-pts";pt.textContent=x.s+(x.s>1?" fleurs":" fleur");
      if(dernier!==null&&x.k===dernier)li.className="moi";
      li.appendChild(r);li.appendChild(n);li.appendChild(pt);elListe.appendChild(li);
    });
    elVide.hidden=liste.length>0;
    elNote.textContent=enLigne?"Classement partagé entre tous les visiteurs. Les pseudos et les scores sont publics."
      :"Classement en ligne indisponible pour le moment : ces scores sont gardés sur cet appareil.";
  }
  function charger(){
    return requete("?select=id,pseudo,score,created_at&order=score.desc,created_at.asc&limit="+MAX).then(function(a){
      liste=a.map(function(x){return {p:String(x.pseudo),s:x.score,t:Date.parse(x.created_at)||0,k:x.id};});
      enLigne=true;afficher();
    },function(){enLigne=false;liste=scores;afficher();});
  }
  function annoncer(rang,numero){
    if(rang&&numero===partie&&etat==="fin")vTexte.textContent+=" Tu es n°"+rang+" au classement.";
  }
  function enregistrer(pts,nom,numero){
    if(pts<=0)return;
    var e={p:nom,s:pts,t:Date.now(),k:Date.now()};
    scores.push(e);
    scores.sort(function(a,b){return (b.s-a.s)||(a.t-b.t);});
    scores=scores.slice(0,MAX);
    try{localStorage.setItem(CLE_SCORES,JSON.stringify(scores));}catch(err){}
    requete("?select=id",JSON.stringify({pseudo:nom,score:pts})).then(function(a){
      var id=a&&a[0]?a[0].id:null;dernier=id;
      return charger().then(function(){
        for(var i=0;i<liste.length;i++)if(liste[i].k===id){annoncer(i+1,numero);break;}
      });
    },function(){
      enLigne=false;dernier=e.k;liste=scores;afficher();annoncer(scores.indexOf(e)+1,numero);
    });
  }
  inPseudo.addEventListener("input",sauverPseudo);
  inPseudo.addEventListener("change",function(){inPseudo.value=nettoyer(inPseudo.value);sauverPseudo();});
  inPseudo.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inPseudo.blur();}});
  inPseudo.addEventListener("focus",function(){pauser();});
  liste=scores;afficher();charger();

  function actif(){return location.hash==="#snake";}
  function copie(a){return a.map(function(c){return [c[0],c[1]];});}

  function placerFleur(){
    var libres=[],x,y,i,occ={};
    for(i=0;i<body.length;i++)occ[body[i][0]+","+body[i][1]]=1;
    for(y=0;y<N;y++)for(x=0;x<N;x++)if(!occ[x+","+y])libres.push([x,y]);
    if(!libres.length){fleur=null;return false;}
    fleur=libres[Math.floor(Math.random()*libres.length)];return true;
  }

  function montrerVoile(titre,texte,label){
    vTitre.textContent=titre;vTexte.textContent=texte;bouton.textContent=label;voile.hidden=false;
  }

  function reset(){
    var m=Math.floor(N/2);
    body=[[4,m],[3,m],[2,m]];prev=copie(body);dir=[1,0];q=[];score=0;pas=PAS0;nouveau=false;aFige=1;
    ang=0;angCible=0;flip=true;elScore.textContent="0";
    placerFleur();etat="pret";
    montrerVoile("Prête à butiner ?","Guide l’abeille vers les fleurs, mais attention à sa traînée de miel.","Jouer");
  }

  function commencer(){
    if(etat==="fin")reset();
    etat="jeu";voile.hidden=true;tPas=performance.now();planifier();
  }

  function finir(gagne){
    etat="fin";prev=copie(body);aFige=1;
    if(score>best){best=score;nouveau=score>0;try{localStorage.setItem(CLE,String(best));}catch(e){}elBest.textContent=best;}
    var numero=++partie,nom=pseudo();
    var texte=score>0?pseudo()+", tu as butiné "+score+(score>1?" fleurs.":" fleur."):"Aucune fleur butinée cette fois.";
    if(nouveau)texte+=" Nouveau record !";
    enregistrer(score,nom,numero);
    montrerVoile(gagne?"Bravo, le jardin est butiné !":"Bzzz… c’est fini !",texte,"Rejouer");
    if(gagne||nouveau){if(window.abeilleReussite)abeilleReussite();}
    if(window.abeilleSucces)abeilleSucces("snake",{score:score,gagne:!!gagne});
    bouton.focus({preventScroll:true});
  }

  function pauser(){
    if(etat!=="jeu")return;
    aFige=Math.max(0,Math.min(1,(performance.now()-tPas)/pas));etat="pause";
    montrerVoile("Pause","L’abeille t’attend.","Reprendre");
  }
  function reprendre(){
    if(etat!=="pause")return;
    etat="jeu";voile.hidden=true;tPas=performance.now()-aFige*pas;planifier();
  }
  function basculer(){
    if(etat==="pret"||etat==="fin")commencer();
    else if(etat==="jeu")pauser();
    else if(etat==="pause")reprendre();
  }

  function pasDeJeu(){
    if(q.length)dir=q.shift();
    var h=body[0],nx=h[0]+dir[0],ny=h[1]+dir[1];
    if(nx<0||ny<0||nx>=N||ny>=N)return finir(false);
    var mange=!!fleur&&nx===fleur[0]&&ny===fleur[1],lim=mange?body.length:body.length-1,i;
    for(i=0;i<lim;i++)if(body[i][0]===nx&&body[i][1]===ny)return finir(false);
    prev=copie(body);body.unshift([nx,ny]);if(!mange)body.pop();
    if(mange){
      score++;elScore.textContent=score;pas=Math.max(PASMIN,pas-4);
      if(!placerFleur())finir(true);
    }
  }

  function direction(v){
    if(etat==="pret"){
      if(v[0]===-dir[0]&&v[1]===-dir[1])return;   /* demi-tour impossible dès le départ */
      dir=v;commencer();return;
    }
    if(etat!=="jeu")return;
    var ref=q.length?q[q.length-1]:dir;
    if((v[0]===ref[0]&&v[1]===ref[1])||(v[0]===-ref[0]&&v[1]===-ref[1]))return;
    if(q.length<2)q.push(v);
  }

  /* Dessin */
  function couleurs(t){
    if(t-tCoul<500)return;tCoul=t;
    var v=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim().replace("#","");
    if(v.length===6)ink=parseInt(v.slice(0,2),16)+","+parseInt(v.slice(2,4),16)+","+parseInt(v.slice(4,6),16);
  }
  function lerp(a,b,t){return a+(b-a)*t;}
  function dessiner(t){
    if(!W)return;
    couleurs(t);
    var a=etat==="jeu"?Math.max(0,Math.min(1,(t-tPas)/pas)):aFige;if(reduit)a=1;
    var x,y,i,L=body.length;
    cx.clearRect(0,0,W,W);
    cx.fillStyle="rgba("+ink+",.025)";cx.fillRect(0,0,W,W);
    cx.fillStyle="rgba("+ink+",.035)";
    for(y=0;y<N;y++)for(x=0;x<N;x++)if((x+y)%2===0)cx.fillRect(x*cell,y*cell,cell,cell);

    /* fleur */
    if(fleur){
      var s=cell*1.15*(reduit?1:1+.07*Math.sin(t/280)),fx=(fleur[0]+.5)*cell,fy=(fleur[1]+.5)*cell;
      cx.save();cx.shadowColor="rgba(20,43,5,.35)";cx.shadowBlur=cell*.2;cx.shadowOffsetY=cell*.06;
      if(pret(imgFleur))cx.drawImage(imgFleur,fx-s/2,fy-s/2,s,s);
      else{cx.fillStyle="#f4a6b8";cx.beginPath();cx.arc(fx,fy,s*.4,0,6.2832);cx.fill();}
      cx.restore();
    }

    /* traînée de miel : du bout de la queue jusqu’à la tête, de plus en plus large */
    var pts=[];
    for(i=0;i<L;i++){
      var p0=prev[i]||body[i],p1=body[i];
      pts.push([(lerp(p0[0],p1[0],a)+.5)*cell,(lerp(p0[1],p1[1],a)+.5)*cell]);
    }
    function rayon(k){return cell*(.24+.2*(1-k/Math.max(L,3)));}
    cx.lineCap="round";cx.lineJoin="round";
    function passe(couleur,extra){
      cx.strokeStyle=couleur;cx.fillStyle=couleur;
      for(var k=L-1;k>=1;k--){
        var r=rayon(k)+extra;
        cx.lineWidth=2*r;cx.beginPath();cx.moveTo(pts[k][0],pts[k][1]);cx.lineTo(pts[k-1][0],pts[k-1][1]);cx.stroke();
        cx.beginPath();cx.arc(pts[k][0],pts[k][1],r,0,6.2832);cx.fill();
      }
    }
    passe(trace.o,cell*.05);
    passe(trace.f,0);
    cx.fillStyle="rgba(255,255,255,.4)";
    for(i=L-1;i>=1;i--){
      var rr=rayon(i);cx.beginPath();cx.ellipse(pts[i][0]-rr*.25,pts[i][1]-rr*.3,rr*.38,rr*.24,-.5,0,6.2832);cx.fill();
    }

    /* l’abeille (tête) : image tournée dans le sens de la marche */
    var hd=dir,cibleFlip=hd[0]>0,cibleAng=hd[1]<0?Math.PI/2:(hd[1]>0?-Math.PI/2:0);
    if(cibleFlip!==flip){flip=cibleFlip;ang=cibleAng;}
    else{
      var df=cibleAng-ang;df=Math.atan2(Math.sin(df),Math.cos(df));
      var dt=Math.min(100,Math.max(0,t-tAng));ang=reduit?cibleAng:ang+df*(1-Math.exp(-dt/55));
    }
    tAng=t;
    var bw=cell*1.9,bh=bw*274/360,hx=pts[0][0],hy=pts[0][1];
    cx.save();cx.translate(hx,hy);cx.rotate(ang);if(flip)cx.scale(-1,1);
    cx.shadowColor="rgba(20,43,5,.3)";cx.shadowBlur=cell*.18;cx.shadowOffsetY=cell*.08;
    if(pret(imgAbeille))cx.drawImage(imgAbeille,-bw/2,-bh/2,bw,bh);
    else{cx.fillStyle="#f7dc5b";cx.beginPath();cx.arc(0,0,cell*.4,0,6.2832);cx.fill();}
    cx.restore();
  }

  function taille(){
    d=Math.min(window.devicePixelRatio||1,2);
    var w=cv.clientWidth;if(!w){W=0;return;}
    W=w;cv.width=Math.round(w*d);cv.height=Math.round(w*d);cx.setTransform(d,0,0,d,0,0);cell=W/N;
    dessiner(performance.now());
  }

  function planifier(){if(!raf)raf=requestAnimationFrame(boucle);}
  function boucle(t){
    raf=0;
    if(!actif())return;
    if(etat==="jeu"&&t-tPas>=pas){pasDeJeu();tPas=t;}
    dessiner(t);
    if(etat==="jeu"||(!reduit&&etat!=="fin"))planifier();
  }

  /* Entrées : clavier */
  var TOUCHES={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],z:[0,-1],w:[0,-1],s:[0,1],q:[-1,0],a:[-1,0],d:[1,0]};
  document.addEventListener("keydown",function(e){
    if(!actif()||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target.closest&&e.target.closest("input"))return;   /* saisie du pseudo : ne pas piloter l’abeille */
    var k=e.key.length===1?e.key.toLowerCase():e.key,v=TOUCHES[k],surBouton=e.target.closest&&e.target.closest("button,a");
    if(v){e.preventDefault();direction(v);return;}
    if(surBouton)return;   /* Espace / Entrée sur un bouton : le bouton s’en charge */
    if(k===" "||k==="Spacebar"||k==="p"){e.preventDefault();if(!e.repeat)basculer();}
    else if(k==="Enter"&&(etat==="pret"||etat==="fin"||etat==="pause")){e.preventDefault();basculer();}
  });
  bouton.addEventListener("click",function(){if(etat==="pause")reprendre();else commencer();});

  /* Entrées : glissement du doigt */
  var po=null;
  plateau.addEventListener("pointerdown",function(e){
    if(e.target.closest("button"))return;
    po={id:e.pointerId,x:e.clientX,y:e.clientY};
    try{plateau.setPointerCapture(e.pointerId);}catch(_){}
  });
  plateau.addEventListener("pointermove",function(e){
    if(!po||e.pointerId!==po.id)return;
    var dx=e.clientX-po.x,dy=e.clientY-po.y,S=Math.max(16,cv.clientWidth/N*.8);
    if(Math.max(Math.abs(dx),Math.abs(dy))<S)return;
    direction(Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1]);
    po.x=e.clientX;po.y=e.clientY;
  });
  function lacher(e){if(po&&e.pointerId===po.id)po=null;}
  plateau.addEventListener("pointerup",lacher);plateau.addEventListener("pointercancel",lacher);

  /* Cycle de vie : le jeu repart à zéro à chaque arrivée, se met en pause si l’onglet est masqué */
  document.addEventListener("visibilitychange",function(){if(document.hidden)pauser();});
  window.addEventListener("hashchange",function(){if(actif()){try{inPseudo.value=nettoyer(localStorage.getItem(CLE_PSEUDO));}catch(e){}reset();taille();planifier();charger();}});
  if(window.ResizeObserver)new ResizeObserver(taille).observe(cv);else window.addEventListener("resize",taille);
  reset();taille();if(actif())planifier();
})();
