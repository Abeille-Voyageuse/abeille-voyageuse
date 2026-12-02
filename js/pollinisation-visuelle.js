/* Pollinisation : remplace l’abeille par la coccinelle partout (chargement, transitions, barre de lecture, jeu, e-Miel, logo, favicon) */
(function(){
  var P=window.POLLEN;if(!P||!P.coccinelle)return;
  var boutons=[].slice.call(document.querySelectorAll(".pollin")),
      logo=document.querySelector("header .logo"),svg=document.querySelector("#bee image"),fav=document.querySelector('link[rel="icon"]'),
      tb=document.querySelector("#transition .bee"),pg=document.querySelector("#progression .pg-bee"),
      orig={logo:logo&&logo.getAttribute("src"),svg:svg&&svg.getAttribute("href"),fav:fav&&fav.getAttribute("href")},on=false;
  boutons.forEach(function(b){var i=b.querySelector(".pollin-ic");if(i)i.src=P.icone;});

  /* Texte : « abeille » devient « coccinelle » partout, sauf dans la pièce de théâtre (pages .acte et mails des actes) */
  var ATTR=["aria-label","placeholder","title","alt"],T=new WeakMap(),A=new WeakMap(),obs=null,L="A-Za-zÀ-ÿ";
  function remplacer(s){
    return s.split(/(https?:\/\/\S+)/).map(function(p,i){
      if(i%2)return p;   /* les adresses web restent intactes */
      return p
        .replace(new RegExp("(^|[^"+L+"])L[’']ABEILLE","g"),"$1LA COCCINELLE")
        .replace(new RegExp("(^|[^"+L+"])D[’']ABEILLE","g"),"$1DE COCCINELLE")
        .replace(new RegExp("(^|[^"+L+"])L[’']abeille","g"),"$1La coccinelle")
        .replace(new RegExp("(^|[^"+L+"])l[’']abeille","g"),"$1la coccinelle")
        .replace(new RegExp("(^|[^"+L+"])D[’']abeille","g"),"$1De coccinelle")
        .replace(new RegExp("(^|[^"+L+"])d[’']abeille","g"),"$1de coccinelle")
        .replace(/ABEILLE/g,"COCCINELLE").replace(/Abeille/g,"Coccinelle").replace(/abeille/g,"coccinelle");
    }).join("");
  }
  function piece(n){
    var e=n.nodeType===1?n:n.parentElement;if(!e||!e.closest)return false;
    if(e.closest("section.acte"))return true;
    var it=e.closest(".bm-item");if(it){var o=it.querySelector(".bm-obj");if(o&&/\bActe\b/i.test(o.textContent))return true;}
    var m=e.closest("#bm-mail");if(m){var ti=m.querySelector("#bm-titre");if(ti&&/\bActe\b/i.test(ti.textContent))return true;}
    return false;
  }
  function noeudTexte(n){
    if(n.nodeType!==3||!/abeille/i.test(n.data))return;
    var p=n.parentNode;if(p&&/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.nodeName))return;
    if(piece(n))return;
    var r=remplacer(n.data);if(r===n.data)return;
    T.set(n,{o:n.data,r:r});n.data=r;
  }
  function attrs(e){
    if(e.nodeType!==1||piece(e))return;
    ATTR.forEach(function(a){
      var v=e.getAttribute(a);if(!v||!/abeille/i.test(v))return;
      var r=remplacer(v);if(r===v)return;
      var m=A.get(e)||{};m[a]={o:v,r:r};A.set(e,m);e.setAttribute(a,r);
    });
  }
  function parcourir(rac){
    if(rac.nodeType===3){noeudTexte(rac);return;}
    if(rac.nodeType!==1&&rac.nodeType!==9)return;
    if(rac.nodeType===1)attrs(rac);
    var w=document.createTreeWalker(rac,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,null),n;
    while((n=w.nextNode())){if(n.nodeType===3)noeudTexte(n);else attrs(n);}
  }
  function texte(v){
    if(v){
      if(obs)return;
      parcourir(document.documentElement);
      obs=new MutationObserver(function(recs){
        recs.forEach(function(r){
          if(r.type==="characterData")noeudTexte(r.target);
          else if(r.type==="attributes")attrs(r.target);
          else[].forEach.call(r.addedNodes,parcourir);
        });
      });
      obs.observe(document.documentElement,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:ATTR});
    }else{
      if(obs){obs.disconnect();obs=null;}
      var w=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,null),n,x;
      while((n=w.nextNode())){
        if(n.nodeType===3){x=T.get(n);if(x){if(n.data===x.r)n.data=x.o;T.delete(n);}}
        else{x=A.get(n);if(x){for(var a in x)if(n.getAttribute(a)===x[a].r)n.setAttribute(a,x[a].o);A.delete(n);}}
      }
    }
  }
  function appliquer(v){
    on=v;var src=v?P.coccinelle:P.orig,mode=v?"cocci":"normal";
    document.documentElement[v?"setAttribute":"removeAttribute"]("data-mode","cocci");
    if(tb)tb.src=src;
    if(pg)pg.src=src;
    if(logo)logo.src=v?P.coccinelle:orig.logo;
    if(svg){svg.setAttribute("href",v?P.coccinelle:orig.svg);if(v)svg.setAttribute("transform","scale(-1 1)");else svg.removeAttribute("transform");}   /* la coccinelle regarde vers la droite, dans le sens du vol */
    if(fav)fav.setAttribute("href",v?P.icone:orig.fav);
    texte(v);
    boutons.forEach(function(b){b.setAttribute("aria-pressed",v?"true":"false");});
    document.dispatchEvent(new CustomEvent("abeille:change",{detail:{src:src,mode:mode,pal:P.modes[mode].pol,trace:P.modes[mode].trace}}));
  }
  boutons.forEach(function(b){
    b.addEventListener("click",function(){
      appliquer(!on);
      try{localStorage.setItem(P.cle,on?"1":"0");}catch(e){}
      if(window.abeilleReussite)abeilleReussite();
      if(on&&window.abeilleSucces)abeilleSucces("pollin",{});
    });
  });
  if(P.actif)appliquer(true);
})();
