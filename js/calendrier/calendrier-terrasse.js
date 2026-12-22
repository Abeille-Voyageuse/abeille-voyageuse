/* Case 23, scène 1 : « Le chocolat chaud » (dialogue à choix) */
(function(){
  var sec=document.getElementById("terrasse");if(!sec)return;
  var q=function(s){return sec.querySelector(s);},scene=q(".en-scene"),zone=q(".te-zone"),txt=q(".en-texte"),qui=q(".en-qui"),suite=q(".en-suite"),vh=q(".en-vh"),btnSon=q(".en-son"),dia=q(".en-dialogue"),bzzz=q(".en-bzzz"),final=q(".en-final"),
      CLE="enquete-23",S={i:-1,r:null},son=true,ac=null,amb=null,oiseaux=0,tim=null,tape=false,plein="",quiCourant="",pret=false,
      reduit=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  try{S=JSON.parse(localStorage.getItem(CLE))||S;son=localStorage.getItem("enquete-21-son")!=="0";}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}
  function ici(){return location.hash==="#terrasse";}

  /* [qui, texte, effets, [titre du choix, [bouton, réponse de Bzzz]…]] */
  var L=[
   ["Narrateur","Legami City. Une terrasse fleurie, face au jardin. Sur la table, deux chocolats chauds fument doucement."],
   ["Bzzz","Attention, c’est brûlant. Je le sais, j’ai trempé une patte dedans pour vérifier."],
   ["Bzzz","C’était purement scientifique. Et délicieux."],
   ["Bzzz","Alors, Inès, comment tu te sens ce matin ?","",[
     ["Prête à enquêter !","J’en étais sûre ! Avec toi, même les codes à sept chiffres ont peur."],
     ["Encore un peu endormie…","Alors bois une gorgée. Une détective endormie, ça confond une plume de corbeau avec un plumeau."],
     ["Un peu inquiète.","Moi aussi, un petit peu. Mais à deux, un petit peu, ça se partage très bien."]]],
   ["Bzzz","Attends, avant que ça refroidisse : une cuillère de sucre ? Ou douze ?","",[
     ["Sans sucre, merci.","Sans sucre ?! Je respecte. Je ne comprends pas, mais je respecte."],
     ["Une cuillère.","Une seule. Quelle sagesse. Moi, je prends les onze qui restent."],
     ["Plutôt du miel.","Inès… Je crois que je n’ai jamais entendu une phrase aussi belle."]]],
   ["Bzzz","Tu as vu ce jardin ? La fontaine, les lampadaires, les fleurs partout. On pourrait presque croire qu’on est en vacances."],
   ["Bzzz","Presque. Parce qu’hier, on a quand même été coincées dans un métro par un corbeau.","secoue",[
     ["La suite de nombres m’a donné chaud !","Trente-trois ! Je le répète encore en dormant. Enfin, quand je dors."],
     ["Les sabliers, quelle patience…","J’ai regardé chaque grain tomber. Il y en avait un très lent, je le soupçonne de l’avoir fait exprès."],
     ["La partie de Yams, c’était le mieux.","On lui a raflé sa propre partie ! J’espère qu’il boude encore."]]],
   ["Bzzz","En tout cas, on est arrivées. Et je n’aurais pas voulu faire ce trajet avec quelqu’un d’autre."],
   ["Bzzz","Moi, je n’ai presque pas dormi. J’ai compté les fleurs du papier peint. Trois cent douze."],
   ["Bzzz","Et à chaque fleur, j’entendais la même phrase."],
   ["Bzzz","« Demande donc à ton père. »","sombre"],
   ["Bzzz","Mon père ne m’a jamais parlé d’un corbeau. Jamais. Pas une plume, pas un croassement.","",[
     ["Côme ment peut-être.","J’aimerais bien. Mais tu as vu ses yeux ? Il n’avait pas l’air d’inventer. Il avait l’air de savoir quelque chose que nous ignorons."],
     ["Il y a sûrement une explication.","Sûrement. J’espère seulement que c’est une explication que j’aurai envie d’entendre."],
     ["Tu veux en parler ?","C’est ce qu’on fait, non ? Avec du chocolat. C’est la meilleure façon de parler."]]],
   ["Bzzz","Bon. Une bonne détective ne rumine pas, elle récapitule. Je sors mon carnet.","ding"],
   ["Bzzz","Un : la boutique de Trévor vidée pendant la nuit. Plus une framboise. Et les abeilles du quartier adoraient ses framboises."],
   ["Bzzz","Deux : Gérard a entendu Côme dire que les abeilles allaient payer pour ce que leur père avait fait… à une maman."],
   ["Bzzz","Trois : la note dans la caisse. « Les abeilles paieront. » Signée C."],
   ["Bzzz","Et quatre… la carte froissée de la gare. Tu te souviens de ce qui était écrit dessus ?","",[
     ["Là où l’on garde les pots, tout recommence.","Mot pour mot ! Si j’avais une médaille, elle serait pour toi. J’ai seulement un sucre."],
     ["Les abeilles paieront !","Ça, c’était le petit mot dans la caisse. Sur la carte, il y avait : « Là où l’on garde les pots, tout recommence. »"],
     ["Euh… quelque chose avec des pots ?","C’est ça ! « Là où l’on garde les pots, tout recommence. » Presque un sans-faute."]]],
   ["Bzzz","Des pots… On en garde beaucoup, à la ruche. Mais qu’est-ce qui devrait recommencer ?"],
   ["Bzzz","Et pourquoi Côme s’occupe-t-il de tout ça ? Une histoire entre mon père et une maman… qui n’est peut-être pas la sienne."],
   ["Bzzz","Alors c’est la maman de qui ?"],
   ["Bzzz","Il y a aussi Augustin. Il connaît l’air préféré de Côme. Il l’appelle « le petit Côme ».","air"],
   ["Bzzz","On ne dit pas « le petit » pour un grand méchant. On le dit pour quelqu’un qu’on a vu grandir.","",[
     ["Côme n’est peut-être pas méchant.","Il a quand même vidé toute une boutique. Mais oui… on peut faire une grosse bêtise quand on croit défendre quelqu’un."],
     ["Il a quand même volé Trévor !","C’est vrai, et il devra s’excuser. Mais je voudrais comprendre avant de le gronder."],
     ["Pauvre petit Côme.","Tu as le cœur tendre. Garde-le bien, on risque d’en avoir besoin tout à l’heure."]]],
   ["Bzzz","Stop. Trop de sérieux, mes antennes surchauffent. Il me faut une énigme.","secoue"],
   ["Bzzz","Écoute bien : « Plus on m’enlève de choses, plus je deviens grand. Qui suis-je ? »","",[
     ["Un trou !","Bravo ! Du premier coup. Tu es sûre que tu ne l’avais pas déjà entendue ?"],
     ["Un mystère ?","Joli ! Mais non, c’est un trou. Même si notre mystère, lui, grandit drôlement."],
     ["Ma tasse de chocolat ?","Elle se vide, mais elle ne grandit pas, hélas. La réponse, c’est un trou."]]],
   ["Bzzz","Un trou… C’est un peu ce qu’il y a dans mon histoire. Un morceau qu’on m’a enlevé, et plus j’y pense, plus il est grand."],
   ["Bzzz","Bon. On va le remplir."],
   ["Bzzz","Inès… J’ai une question, et ce n’est pas une énigme."],
   ["Bzzz","Si on découvre que mon père a vraiment fait quelque chose de mal… qu’est-ce que je fais ?","",[
     ["Tu n’es pas responsable de lui.","Non… mais je peux être responsable de ce que je fais maintenant."],
     ["Tu écouteras, puis tu décideras.","Écouter d’abord. D’accord. Même si ça pique."],
     ["Je serai là.","…Voilà. C’est exactement la réponse que j’espérais."]]],
   ["Bzzz","Merci. Ne le répète à personne, mais une abeille courageuse, c’est surtout une abeille bien accompagnée."],
   ["Narrateur","Au loin, une cloche sonne. Sur la nappe, une ombre passe. Une plume noire se pose entre les deux tasses.","cloche ombre plume"],
   ["Bzzz","Il sait qu’on est là.","secoue"],
   ["Bzzz","Finis ton chocolat, Inès. C’est l’heure d’aller écouter ce qu’il sait."]];

  /* ----- sons ----- */
  function ctx(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();return ac;}
  function note(fr,quand,duree,vol,type,fin){
    if(!son||!ici())return;
    try{var c=ctx(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+quand;
      o.type=type||"sine";o.frequency.setValueAtTime(fr,t);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+duree);
      g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duree);
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+duree+.02);}catch(e){}
  }
  /* ambiance : le murmure de la fontaine et quelques oiseaux */
  function ambiance(){
    clearInterval(oiseaux);
    try{
      if(son&&ici()&&!amb){var c=ctx(),n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),i,s=c.createBufferSource(),f=c.createBiquadFilter();
        for(i=0;i<n;i++)d[i]=Math.random()*2-1;s.buffer=b;s.loop=true;f.type="bandpass";f.frequency.value=1400;f.Q.value=.6;amb=c.createGain();s.connect(f);f.connect(amb);amb.connect(c.destination);s.start();}
      if(amb)amb.gain.value=son&&ici()?.008:0;
    }catch(e){}
    if(son&&ici())oiseaux=setInterval(function(){
      if(Math.random()<.5)return;var f=2200+Math.random()*900,k;
      for(k=0;k<3;k++)note(f,k*.13,.09,.018,"sine",f*1.35);
    },2200);
  }
  function effet(fx){
    scene.classList.toggle("sombre",fx.indexOf("sombre")>=0);
    if(fx.indexOf("ding")>=0){note(659,0,.6,.05);note(880,.2,.6,.05);}
    if(fx.indexOf("cloche")>=0)[0,1,2].forEach(function(k){note(392,k*1.1,1.8,.07);note(1175,k*1.1,.9,.02);});
    if(fx.indexOf("air")>=0)[392,466.16,587.33,783.99,783.99,698.46,587.33].forEach(function(f,k){note(f,k*.55,.6,.2,"triangle");});
    if(fx.indexOf("secoue")>=0&&!reduit){scene.classList.remove("secoue");void scene.offsetWidth;scene.classList.add("secoue");}
    if(fx.indexOf("ombre")>=0)scene.classList.add("ombre");
    if(fx.indexOf("plume")>=0)scene.classList.add("plume");
  }

  /* ----- texte lettre par lettre ----- */
  function parler(on){bzzz.classList.toggle("parle",on&&quiCourant==="Bzzz");}
  function fini(){clearTimeout(tim);tape=false;txt.textContent=plein;parler(false);}
  function ecrire(a,t){
    clearTimeout(tim);quiCourant=a;plein=t;tape=true;var pos=0;
    qui.textContent=a;dia.setAttribute("data-qui",a);vh.textContent=t;
    if(a==="Bzzz"&&!bzzz.classList.contains("vu")){bzzz.classList.add("vu");note(300,0,.25,.06,"triangle",900);}
    if(reduit){fini();return;}
    txt.textContent="";parler(true);
    (function pas(){
      if(pos>=plein.length){fini();return;}
      var c=plein.charAt(pos++);txt.textContent=plein.slice(0,pos);
      if(a==="Bzzz"&&c!==" "&&pos%2===0&&!(L[S.i]&&L[S.i][2]==="air"))note(560*(.94+Math.random()*.12),0,.07,.035,"square");
      tim=setTimeout(pas,/[.!?…]/.test(c)?200:/[,;:]/.test(c)?100:28);
    })();
  }

  /* ----- déroulé ----- */
  /* les réponses restent affichées : on peut toutes les essayer, puis « Suite » passe à la réplique suivante */
  function marquer(){
    Array.prototype.forEach.call(zone.children,function(b,k){
      var lu=(S.vus||[]).indexOf(k)>=0;b.classList.toggle("lu",lu);b.setAttribute("aria-pressed",S.r===k);
      b.textContent=(lu?"✓ ":"")+L[S.i][3][k][0];
    });
  }
  function repondre(k){
    S.r=k;S.vus=S.vus||[];if(S.vus.indexOf(k)<0)S.vus.push(k);sauver();
    marquer();suite.hidden=false;scene.classList.remove("sombre");ecrire("Bzzz",L[S.i][3][k][1]);
  }
  function montrer(){
    var l=L[S.i];zone.innerHTML="";final.classList.remove("on");final.hidden=true;
    scene.classList.toggle("plume",S.i>=L.length-2);
    if(l[3])l[3].forEach(function(o,k){
      var b=document.createElement("button");b.type="button";b.className="sd-btn";
      b.addEventListener("click",function(){repondre(k);});zone.appendChild(b);
    });
    if(l[3])marquer();
    if(S.r!==null&&l[3]){repondre(S.r);return;}
    suite.hidden=!!l[3];ecrire(l[0],l[1]);effet(l[2]||"");
  }
  function carton(titre,bouton,action){
    clearTimeout(tim);tape=false;zone.innerHTML="";suite.hidden=true;bzzz.classList.remove("vu","parle");scene.classList.remove("sombre","ombre","plume");
    qui.textContent="Narrateur";dia.setAttribute("data-qui","Narrateur");txt.textContent=vh.textContent="…";
    final.innerHTML='<p class="en-f2"></p><button type="button" class="sd-btn"></button>';
    final.firstChild.textContent=titre;final.lastChild.textContent=bouton;final.lastChild.addEventListener("click",action);
    final.hidden=false;final.classList.add("on");
  }
  function commencer(){S={i:0,r:null};sauver();ambiance();montrer();}
  function charger(){
    if(S.i<0)carton("Nous sommes le lendemain, un peu avant le rendez-vous que Côme a fixé.","Commencer",commencer);
    else if(S.i>=L.length){carton("C’est l’heure d’aller écouter Côme.","Monter à la rotonde",function(){location.hash="#rotonde";});var r=document.createElement("button");r.type="button";r.className="sd-btn";r.textContent="Revoir la scène";r.addEventListener("click",commencer);final.appendChild(r);}
    else montrer();
  }
  function avancer(){
    if(tape){fini();return;}
    if(suite.hidden)return;
    S.i++;S.r=null;S.vus=[];sauver();charger();
  }
  suite.addEventListener("click",avancer);
  dia.addEventListener("click",function(e){if(!e.target.closest("button")){if(tape)fini();else if(!zone.children.length)avancer();}});
  function majSon(){btnSon.textContent="Son : "+(son?"oui":"non");btnSon.setAttribute("aria-pressed",son);}
  btnSon.addEventListener("click",function(){son=!son;majSon();ambiance();try{localStorage.setItem("enquete-21-son",son?"1":"0");}catch(e){}});
  function verifier(){
    if(!ici()){clearTimeout(tim);if(tape)fini();ambiance();return;}
    if(!window.caseOuverte)return;
    window.caseOuverte(23).then(function(o){
      if(!o){location.hash="#a-venir";return;}
      if(!pret){pret=true;charger();if(window.abeilleSucces)abeilleSucces("avent",{n:23});}
      ambiance();
    });
  }
  majSon();window.addEventListener("hashchange",verifier);verifier();
})();
