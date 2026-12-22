
/* Invitation d’installation PWA — Android/Chromium et aide manuelle iOS.
   Vérifie aussi les mises à jour du Service Worker à chaque lancement,
   y compris lorsque le site est déjà installé en mode application. */
(function () {
  'use strict';

  if (!('serviceWorker' in navigator)) return;

  var deferredPrompt = null;
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  // Une nouvelle prise de contrôle du Service Worker recharge la page
  // pour que les nouveaux fichiers soient utilisés immédiatement.
  var isRefreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (isRefreshing) return;
    isRefreshing = true;
    window.location.reload();
  });

  async function registerAndCheckForUpdates() {
    try {
      var registration = await navigator.serviceWorker.register('./service-worker.js', {
        scope: './',
        updateViaCache: 'none'
      });

      // Demande au navigateur de vérifier le fichier service-worker.js maintenant,
      // au lieu d'attendre uniquement sa vérification périodique automatique.
      await registration.update();
    } catch (error) {
      console.warn('Mise à jour PWA : vérification impossible.', error);
    }
  }

  // Exécuté aussi dans la PWA installée : ne pas placer cette partie
  // derrière le test isStandalone.
  if (document.readyState === 'complete') {
    registerAndCheckForUpdates();
  } else {
    window.addEventListener('load', registerAndCheckForUpdates, { once: true });
  }

  // L'application est déjà installée : aucune bannière d'installation à afficher.
  if (isStandalone) return;

  function createBanner() {
    if (document.getElementById('pwa-install-banner')) return;

    var banner = document.createElement('aside');
    banner.id = 'pwa-install-banner';
    banner.className = 'pwa-install-banner';
    banner.setAttribute('aria-label', 'Installer L’Abeille Voyageuse');
    banner.innerHTML = '<div class="pwa-install-copy"><strong>Emportez L’Abeille Voyageuse</strong><span>Ajoutez le site à votre écran d’accueil.</span></div><button type="button" class="pwa-install-action">Installer</button><button type="button" class="pwa-install-close" aria-label="Fermer">×</button>';

    document.body.appendChild(banner);

    banner.querySelector('.pwa-install-close').addEventListener('click', function () {
      banner.remove();
    });

    banner.querySelector('.pwa-install-action').addEventListener('click', async function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        banner.remove();
      } else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
        showIOSHelp();
      }
    });
  }

  function showIOSHelp() {
    var old = document.getElementById('pwa-ios-help');
    if (old) {
      old.remove();
      return;
    }

    var help = document.createElement('div');
    help.id = 'pwa-ios-help';
    help.className = 'pwa-ios-help';
    help.innerHTML = '<div class="pwa-ios-card" role="dialog" aria-modal="true" aria-labelledby="pwa-ios-title"><button type="button" class="pwa-ios-close" aria-label="Fermer">×</button><strong id="pwa-ios-title">Installer sur iPhone ou iPad</strong><p>Dans Safari, appuyez sur <b>Partager</b>, puis sur <b>Sur l’écran d’accueil</b> et enfin sur <b>Ajouter</b>.</p><button type="button" class="pwa-ios-ok">J’ai compris</button></div>';

    document.body.appendChild(help);

    function close() {
      help.remove();
    }

    help.querySelector('.pwa-ios-close').addEventListener('click', close);
    help.querySelector('.pwa-ios-ok').addEventListener('click', close);
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    createBanner();
  });

  window.addEventListener('appinstalled', function () {
    var banner = document.getElementById('pwa-install-banner');
    if (banner) banner.remove();
    deferredPrompt = null;
  });

  // iOS ne déclenche pas beforeinstallprompt : proposer l’aide seulement sur Safari.
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(navigator.userAgent);

  if (isIOS && isSafari) {
    window.addEventListener('load', function () {
      window.setTimeout(createBanner, 1800);
    }, { once: true });
  }
})();
