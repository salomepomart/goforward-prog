/* Go Forward — scripts communs */
{
  // Statistiques : Google Analytics, chargé seulement après accord (bandeau cookies)
  const GA = document.documentElement.dataset.ga || '';
  const gaReady = /^G-[A-Z0-9]+$/.test(GA) && !/^G-X+$/.test(GA);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  let gaOn = false;
  const loadGA = () => {
    if (gaOn || !gaReady) return;
    gaOn = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA, { anonymize_ip: true });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  };
  const track = (name, params) => { if (gaOn && window.gtag) gtag('event', name, params || {}); };
  window.gfTrack = track;
  const banner = document.getElementById('cookies');
  const choice = store.get('gf-cookies');
  if (choice === 'yes') loadGA();
  else if (!choice && banner) banner.hidden = false;
  document.querySelectorAll('[data-consent]').forEach(b => b.addEventListener('click', () => {
    const yes = b.dataset.consent === 'yes';
    store.set('gf-cookies', yes ? 'yes' : 'no');
    banner.hidden = true;
    if (yes) loadGA();
  }));
  document.querySelectorAll('[data-cookies]').forEach(b => b.addEventListener('click', () => { banner.hidden = false; }));

  // Clics suivis : Strivee (abonnements), mail, téléphone
  document.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    const page = location.pathname;
    if (h.includes('strivee.app')) track('clic_strivee', { lien: h.split('/').pop(), texte: a.textContent.trim().slice(0, 60), page });
    else if (h.startsWith('mailto:')) track('clic_mail', { page });
    else if (h.startsWith('tel:')) track('clic_telephone', { page });
  });

  // Bouton retour : revient à la page précédente (et à l'endroit où on était)
  document.querySelectorAll('[data-back]').forEach(a => a.addEventListener('click', ev => {
    let same = false;
    try { same = document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) {}
    if (same && history.length > 1) { ev.preventDefault(); history.back(); }
  }));

  // Onglet actif visible dans la barre (mobile)
  const cur = document.querySelector('.nav-links a[aria-current]');
  if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });

  // Formulaire essai gratuit (Formspree)
  document.querySelectorAll('form[data-essai]').forEach(f => {
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const btn = f.querySelector('button');
      const ok = f.querySelector('.form-ok');
      btn.disabled = true; btn.textContent = 'Envoi…';
      try {
        const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error();
        track('generate_lead', { formulaire: 'essai_gratuit_gf_athletes', objectif: (f.querySelector('select') || {}).value || '' });
        f.querySelectorAll('label, button, .form-legal').forEach(el => el.style.display = 'none');
        ok.hidden = false;
      } catch (err) {
        btn.disabled = false; btn.textContent = 'Je reçois mes 2 semaines';
        ok.hidden = false;
        ok.textContent = 'L’envoi n’a pas fonctionné. Réessaie, ou écris à goforwardprog@gmail.com.';
      }
    });
  });

  // Quiz « Quelle prog pour moi ? »
  const quiz = document.getElementById('quiz-form');
  if (quiz) {
    const pick = () => {
      const v = n => (quiz.querySelector(`input[name="${n}"]:checked`) || {}).value;
      const obj = v('obj'), lieu = v('lieu'), suivi = v('suivi');
      let r = 'none';
      if (suivi === 'perso') r = 'premium-perso';
      else if (obj === 'mouvement') r = 'programmes-specifiques';
      else if (obj === 'spp') r = 'prepa-concours-pompier';
      else if (obj === 'metier') r = 'forces-intervention';
      else if (obj === 'compet') r = lieu === 'maison' ? 'lessentielle' : 'gf-athletes';
      else if (obj === 'forme') r = 'lessentielle';
      else if (lieu === 'peu') r = 'forces-intervention';
      else if (lieu) r = lieu === 'salle' ? 'gf-athletes' : 'lessentielle';
      document.querySelectorAll('.res').forEach(el => { el.hidden = el.dataset.res !== r; });
    };
    quiz.addEventListener('change', pick);
    pick();
  }
}
