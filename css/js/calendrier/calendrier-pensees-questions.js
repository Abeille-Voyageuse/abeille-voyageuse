/* Case 3 : « Pensées & Questions », relié au Google Sheets par un Google Apps Script.
   GET ?cle=… → {ok,options,lignes:[{date,pensee,besoin,reponse,statut,retour}]} ; POST {cle,pensee,besoin} → {ok} */
(function(){
  var sec=document.getElementById("tableau");if(!sec)return;
  var URL_SCRIPT="https://script.google.com/macros/s/AKfycbxJjjrPgMamMTf0Pj4KJroRcaOfi-KxrnfVA9N0TQ_VvgJC7SHO5IrV_g2R16T6_idq9A/exec",
      CLE_SCRIPT="Abeille31&64";
  var $=function(i){return document.getElementById(i);};
  var f=$("tb-form"),ta=$("tb-pensee"),sel=$("tb-besoin"),champ=$("tb-champ"),btn=$("tb-envoyer"),st=$("tb-statut"),liste=$("tb-liste"),rel=$("tb-reload");
  var envoi=false,lecture=false;
  function statut(t,cl){st.textContent=t;st.className="tb-statut"+(cl?" "+cl:"");}
  function jour(s){
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return s||"";
    return new Date(Date.UTC(+m[1],+m[2]-1,+m[3])).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  }
  function el(tag,cl,t){var e=document.createElement(tag);if(cl)e.className=cl;if(t!=null)e.textContent=t;return e;}
  function options(opts){
    var cur=sel.value;sel.textContent="";
    var o0=el("option",null,"Choisir un besoin (facultatif)");o0.value="";sel.appendChild(o0);
    opts.forEach(function(x){var o=el("option",null,x);o.value=x;sel.appendChild(o);});
    if(opts.indexOf(cur)>=0)sel.value=cur;
    champ.hidden=!opts.length;
  }
  function dessiner(l){
    liste.textContent="";
    if(!l.length){liste.appendChild(el("p","tb-vide","Rien dans le tableau pour l’instant."));return;}
    var ul=el("ul","tb-liste");
    l.slice().reverse().forEach(function(x){
      var li=el("li","tb-carte"),meta=el("div","tb-meta");
      if(x.date)meta.appendChild(el("span",null,jour(x.date)));
      if(x.besoin)meta.appendChild(el("span","tb-chip",x.besoin));
      if(x.statut)meta.appendChild(el("span","tb-chip"+(x.statut.trim().toLowerCase()==="à aborder"?" aborder":""),x.statut));
      li.appendChild(meta);
      li.appendChild(el("p","tb-pensee",x.pensee));
      if(x.reponse){var r=el("p","tb-rep");r.appendChild(el("b",null,"Réponse"));r.appendChild(document.createTextNode(x.reponse));li.appendChild(r);}
      if(x.retour){var q=el("p","tb-rep");q.appendChild(el("b",null,"Retour"));q.appendChild(document.createTextNode(x.retour));li.appendChild(q);}
      ul.appendChild(li);
    });
    liste.appendChild(ul);
  }
  function charger(){
    if(lecture)return;lecture=true;rel.disabled=true;
    if(!liste.firstChild)liste.appendChild(el("p","tb-vide","Chargement du tableau…"));
    return fetch(URL_SCRIPT+"?cle="+encodeURIComponent(CLE_SCRIPT)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json();})
      .then(function(d){
        if(!d||d.ok!==true)throw new Error("accès refusé par le script");
        options(Array.isArray(d.options)?d.options:[]);dessiner(Array.isArray(d.lignes)?d.lignes:[]);
        lecture=false;rel.disabled=false;
      })
      .catch(function(e){
        lecture=false;rel.disabled=false;
        liste.textContent="";var p=el("p","tb-vide","Impossible de lire le tableau ("+e.message+"). Réessaie avec « Actualiser ».");p.setAttribute("role","alert");liste.appendChild(p);
      });
  }
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var p=ta.value.trim();if(!p||envoi)return;
    envoi=true;btn.disabled=true;statut("Envoi…");
    fetch(URL_SCRIPT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({cle:CLE_SCRIPT,pensee:p,besoin:sel.value})})
      .then(function(r){if(!r.ok)throw new Error("http");return r.json();})
      .then(function(d){
        if(!d||d.ok!==true)throw new Error(d&&d.erreur==="besoin"?"Ce besoin n’existe pas dans la liste.":d&&d.erreur==="vide"?"Écris d’abord ta pensée.":"Le script a refusé l’envoi.");
        ta.value="";sel.value="";envoi=false;btn.disabled=false;
        statut("Pensée déposée ✓");charger();
      })
      .catch(function(err){
        envoi=false;btn.disabled=false;
        statut((err.message==="http"||err.name==="TypeError"?"Envoi impossible pour le moment.":err.message)+" Ta pensée est toujours là : réessaie.","erreur");
      });
  });
  rel.addEventListener("click",charger);
  function entrer(){if(location.hash==="#tableau")charger();}
  window.addEventListener("hashchange",entrer);entrer();
})();
