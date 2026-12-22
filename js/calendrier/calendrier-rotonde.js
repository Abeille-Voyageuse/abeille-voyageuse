/* Case 23, scènes 2 et 3 : la rotonde (les treize princesses), puis la maison de Côme */
(function(){
  var sec=document.getElementById("rotonde");if(!sec)return;
  var q=function(s){return sec.querySelector(s);},scene=q(".en-scene"),decor=q(".en-decor"),zone=q(".ro-zone"),txt=q(".en-texte"),qui=q(".en-qui"),suite=q(".en-suite"),dia=q(".en-dialogue"),bzzz=q(".en-bzzz"),come=q(".ro-come"),btnSon=q(".en-son"),btnInd=q(".en-indice"),
    CLE="enquete-23-rotonde",S={e:0,n:[],h:[]},son=true,ac=null,tim=null,plein="",file=[],apres=null;
  try{S=JSON.parse(localStorage.getItem(CLE))||S;son=localStorage.getItem("enquete-21-son")!=="0";}catch(e){}
  function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}}
  function ici(){return location.hash==="#rotonde";}
  function note(f,d,v,type,dans,fin){
    if(!son||!ici())return;
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
      var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(dans||0);o.type=type;o.frequency.setValueAtTime(f,t);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+d);
      g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}
  }
  function carillon(){note(659,.5,.1,"sine");note(880,.7,.1,"sine",.18);}
  /* Bzzz et Côme apparaissent de la même façon : petit bond et son montant */
  function parait(el){if(!el.classList.contains("vu")){el.classList.add("vu");note(el===come?200:300,.25,.06,"triangle",0,el===come?600:900);}}
  function fini(){clearInterval(tim);tim=null;txt.textContent=plein;bzzz.classList.remove("parle");come.classList.remove("parle");}
  function montre(){
    var l=file.shift(),a=l[0],i=0;clearInterval(tim);qui.textContent=a;dia.setAttribute("data-qui",a);plein=l[1];txt.textContent="";
    if(a==="Bzzz")parait(bzzz);if(a==="Côme")parait(come);
    bzzz.classList.toggle("parle",a==="Bzzz");come.classList.toggle("parle",a==="Côme");
    var voix={"Bzzz":560,"Côme":330}[a];suite.hidden=!file.length&&!apres;
    tim=setInterval(function(){txt.textContent=plein.slice(0,++i);if(voix&&i%3===1)note(voix*(.94+Math.random()*.12),.07,.035,"square");if(i>=plein.length)fini();},28);
  }
  function dire(l,f){file=l.slice();apres=f||null;montre();}
  suite.addEventListener("click",function(){if(tim)return fini();if(file.length)montre();else if(apres){var f=apres;apres=null;suite.hidden=true;f();}});
  function aller(e){S.e=e;sauver();preparer();}

  var P=[["Ashlyn","« Cendre » en anglais, puis « lin » avec un y."],["Blair","La Waldorf de Gossip Girl."],["Courtney","La chanteuse Love."],["Delia","Elle se cache à la fin de « Cordelia »."],["Edeline","Adeline, mais pas tout à fait."],["Fallon","Jimmy, du Tonight Show."],["Geneviève","La sainte patronne de Paris."],["Hadley","La première femme d’Hemingway."],["Isla","« Île », en espagnol."],["Janessa","Jane et Vanessa n’en font qu’une."],["Kathleen","La libraire jouée par Meg Ryan dans « Vous avez un mess@ge »."],["Lacey","Presque « dentelle » en anglais."],["Nenes","Un petit nom que tu connais très bien."]];
  function net(s){return s.normalize("NFD").replace(/[^a-z]/gi,"").toLowerCase();}
  function enigme(){
    zone.innerHTML="";var liste=document.createElement("div");liste.className="ro-liste";zone.appendChild(liste);
    P.forEach(function(p,k){
      var l=document.createElement("label");l.innerHTML="<b>"+p[0][0]+"</b><span></span><input type=\"text\" autocomplete=\"off\" autocapitalize=\"words\" spellcheck=\"false\">";
      l.children[1].textContent=p[1];var c=l.lastChild;liste.appendChild(l);
      function ok(){c.value=p[0];c.readOnly=true;l.classList.add("ok");}
      if(S.n.indexOf(k)>=0)return ok();
      function essai(valider){
        if(c.readOnly||!c.value)return;var v=net(c.value);
        if(v===net(p[0])||(k===7&&v==="hardley")){
          ok();S.n.push(k);sauver();carillon();
          if(S.n.length===13)return dire([["Côme","La treizième… Celle qui ne sait pas encore quel est son titre."],["Bzzz","Tu as tes prénoms. Maintenant, parle !"],["Côme","Je t’ai promis des réponses, pas de te les donner toutes cuites. J’ai laissé des traces chez moi. Regarde bien."]],function(){aller(2);});
          dire(S.n.length===7?[["Bzzz","Plus de la moitié ! Il commence à remuer les plumes."]]:[["Côme",k===12?"La treizième… Celle qui arrive à la fin et qui change l’histoire.":"…Oui. Elle en faisait partie."]]);
        }else if(valider)dire([["Côme","Non. Celle-là n’était pas dans l’histoire."]]);
      }
      c.addEventListener("input",function(){essai(false);});c.addEventListener("change",function(){essai(true);});
    });
  }

  /* gauche, haut, largeur, hauteur en % du décor */
  var I=[["Le pot de miel",12,61,9,20,"Un pot de miel fêlé, recollé à la va-vite. Il fuit encore."],
    ["Le fauteuil au coussin abeille",83,56,16,34,"Un coussin abeille sur un fauteuil vide. Quelqu’un a attendu ici très longtemps."],
    ["Le parchemin",40,60,9,7,"Un mot déchiré : « Je rentre ce soir, promi… » C’est l’écriture de mon père."],
    ["La pendule",64.5,26,7.5,17,"La pendule est arrêtée. À l’heure où quelqu’un devait rentrer ?"],
    ["Le carnet sur le bureau",35,57,5.5,7,"Le carnet de Côme : « Ce qu’il devra réparer ». Des plumes cachent les lignes. La liste est longue…"]];
  function fouille(){
    I.forEach(function(o,k){
      var b=document.createElement("button");b.type="button";b.className="en-hs"+(S.h.indexOf(k)>=0?" trouve":"");b.setAttribute("aria-label",o[0]);
      b.style.cssText="left:"+o[1]+"%;top:"+o[2]+"%;width:"+o[3]+"%;height:"+o[4]+"%";scene.appendChild(b);
      b.addEventListener("click",function(){
        if(S.e!==2)return;
        if(k===4&&S.h.length<4&&S.h.indexOf(4)<0)return dire([["Bzzz","Un carnet fermé. Comprenons d’abord le reste de la pièce."]]);
        if(S.h.indexOf(k)<0){S.h.push(k);sauver();carillon();b.classList.add("trouve");}
        dire([["Bzzz",o[5]+" ("+S.h.length+"/5)"]],S.h.length===5?function(){aller(3);}:null);
      });
    });
  }

  function preparer(){
    clearInterval(tim);file=[];apres=null;suite.hidden=true;zone.innerHTML="";
    Array.prototype.forEach.call(scene.querySelectorAll(".en-hs,.en-final"),function(n){n.remove();});
    var maison=S.e>=2;sec.classList.toggle("chez-come",maison);bzzz.classList.remove("vu");come.classList.remove("vu");btnInd.hidden=S.e!==2;
    decor.src=maison?"img/maison/maison-come.webp":"img/parc/rotonde.jpg";decor.alt=maison?"La maison de Côme : un bureau-bibliothèque avec une cheminée":"Une rotonde fleurie sous une coupole de verre";
    if(S.e===0)dire([["Narrateur","La rotonde, sous la coupole de verre. Des framboises sont rangées en petits tas, avec beaucoup de soin."],["Bzzz","Ce sont les framboises de Trévor. Reste près de moi, Inès."],["Côme","Vous êtes venues. Je pensais que le chocolat chaud vous retiendrait."],["Bzzz","C’était donc ta plume, sur la table !"],["Côme","Je surveille. J’ai appris à surveiller très tôt."],["Bzzz","Alors explique-moi. Qu’est-ce que mon père a fait ?"],["Côme","Pas si vite. Une histoire comme celle-là, ça se mérite."],["Côme","Je veille sur les princesses de Legami City. Elles sont treize. Si tu veux des réponses, prouve que tu peux les nommer."],["Bzzz","Treize ?! Inès, c’est à toi."]],function(){aller(1);});
    else if(S.e===1){parait(bzzz);parait(come);enigme();dire([["Côme","Treize prénoms. Je t’écoute."]]);}
    else if(S.e===2){fouille();dire([["Narrateur","La maison de Côme. Un feu crépite, des livres jusqu’au plafond."],["Bzzz","Cinq traces, Inès. Touche ce qui te paraît étrange."]]);}
    else dire([["Côme","Demain, je lirai cette liste devant ton père. Ligne par ligne."],["Bzzz","Pour le punir ?"],["Côme","Pour qu’il regarde. On ne répare pas ce qu’on refuse de voir."],["Bzzz","Alors je viendrai. Inès… tu viens avec moi ?"]],function(){
      var n=document.createElement("div");n.className="en-final on";n.innerHTML='<p class="en-f2">La suite de l’enquête arrive demain.</p><a class="sd-btn" href="#a-venir">Retour au calendrier</a> <button type="button" class="sd-btn">Rejouer</button>';
      n.lastChild.addEventListener("click",function(){S={e:0,n:[],h:[]};sauver();preparer();});scene.appendChild(n);});
  }
  btnInd.addEventListener("click",function(){
    var k=0;while(k<5&&S.h.indexOf(k)>=0)k++;var b=scene.querySelectorAll(".en-hs")[k];if(!b)return;
    b.classList.remove("indice");void b.offsetWidth;b.classList.add("indice");
  });
  function majSon(){btnSon.textContent="Son : "+(son?"oui":"non");btnSon.setAttribute("aria-pressed",son);}
  btnSon.addEventListener("click",function(){son=!son;majSon();try{localStorage.setItem("enquete-21-son",son?"1":"0");}catch(e){}});
  function verifier(){
    if(!ici()){clearInterval(tim);return;}
    if(window.caseOuverte)window.caseOuverte(23).then(function(o){if(o)preparer();else location.hash="#a-venir";});
  }
  majSon();window.addEventListener("hashchange",verifier);verifier();
})();
