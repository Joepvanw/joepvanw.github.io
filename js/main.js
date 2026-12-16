/* =============================================
   HEADER SCROLL EFFECT
   ============================================= */
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}, { passive: true });

/* =============================================
   MOBILE MENU
   ============================================= */
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  nav.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

// Close nav when a link is clicked
nav.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    nav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close nav when clicking outside
document.addEventListener('click', (e) => {
  if (!header.contains(e.target)) {
    hamburger.classList.remove('open');
    nav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
});

/* =============================================
   ACTIVE NAV LINK (scroll spy)
   ============================================= */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach(s => observer.observe(s));

/* =============================================
   FAQ ACCORDION
   ============================================= */
document.querySelectorAll('.faq__question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq__item');
    const answer = item.querySelector('.faq__answer');
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';

    // Close all others
    document.querySelectorAll('.faq__item').forEach(other => {
      if (other !== item) {
        other.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq__answer').classList.remove('open');
      }
    });

    // Toggle current
    btn.setAttribute('aria-expanded', String(!isExpanded));
    answer.classList.toggle('open', !isExpanded);
  });
});

/* =============================================
   CONTACT FORM VALIDATION & SUBMISSION
   ============================================= */
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');

const WEB3FORMS_KEY = '1c236178-42d7-41d5-b031-a6fc5db562ff';

function showError(fieldId, message) {
  const errorEl = document.getElementById(`${fieldId}Error`);
  const input = document.getElementById(fieldId);
  if (errorEl) {
    errorEl.innerHTML = `<span class="letop-label">Let op:</span> ${message}`;
    errorEl.classList.add('letop');
  }
  if (input) input.classList.add('error');
}

function clearError(fieldId) {
  const errorEl = document.getElementById(`${fieldId}Error`);
  const input = document.getElementById(fieldId);
  if (errorEl) {
    errorEl.innerHTML = '';
    errorEl.classList.remove('letop');
  }
  if (input) input.classList.remove('error');
}

// Live validation
['voornaam', 'achternaam', 'email', 'adres'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('input', () => {
      if (el.value.trim()) clearError(id);
    });
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let valid = true;

  const voornaam = document.getElementById('voornaam').value.trim();
  if (!voornaam) { showError('voornaam', 'vul uw voornaam in.'); valid = false; }
  else clearError('voornaam');

  const achternaam = document.getElementById('achternaam').value.trim();
  if (!achternaam) { showError('achternaam', 'vul uw achternaam in.'); valid = false; }
  else clearError('achternaam');

  const email = document.getElementById('email').value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) { showError('email', 'vul uw e-mailadres in.'); valid = false; }
  else if (!emailRegex.test(email)) { showError('email', 'vul een geldig e-mailadres in.'); valid = false; }
  else clearError('email');

  const adres = document.getElementById('adres').value.trim();
  if (!adres) { showError('adres', 'vul het adres van het pand in.'); valid = false; }
  else clearError('adres');

  const akkoord = document.getElementById('akkoord').checked;
  if (!akkoord) {
    const el = document.getElementById('akkoordError');
    el.innerHTML = '<span class="letop-label">Let op:</span> u dient akkoord te gaan met de privacyverklaring.';
    el.classList.add('letop');
    valid = false;
  } else {
    const el = document.getElementById('akkoordError');
    el.innerHTML = '';
    el.classList.remove('letop');
  }

  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Verzenden...';

  const situatie = document.getElementById('situatie').value.trim();
  const telefoon = document.getElementById('telefoon').value.trim();
  const gebeld = document.getElementById('gebeld').checked ? 'Ja' : 'Nee';
  const gevonden = document.getElementById('gevonden').value;

  const data = {
    access_key: WEB3FORMS_KEY,
    subject: `Nieuwe schadeaanvraag van ${voornaam} ${achternaam}`,
    from_name: `${voornaam} ${achternaam}`,
    email: email,
    Naam: `${voornaam} ${achternaam}`,
    'E-mailadres': email,
    'Telefoonnummer': telefoon || '—',
    'Adres pand': adres,
    'Situatie': situatie || '—',
    'Wil gebeld worden': gebeld,
    'Hoe gevonden': gevonden || '—',
  };

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (json.success) {
      window.location.href = 'bedankt.html';
    } else {
      console.error('Web3Forms error:', json);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Gratis intake aanvragen';
      alert(`Er ging iets mis (${json.message || 'onbekende fout'}). Probeer het opnieuw of stuur een e-mail naar joepdeschademan@gmail.com`);
    }
  } catch (err) {
    console.error('Web3Forms request failed:', err);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Gratis intake aanvragen';
    alert('Er ging iets mis. Controleer uw internetverbinding en probeer het opnieuw.');
  }
});

/* =============================================
   SMOOTH SCROLL OFFSET (for sticky header)
   ============================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* =============================================
   ANIMATE ON SCROLL
   ============================================= */
const animateEls = document.querySelectorAll(
  '.service-card, .step, .review-card, .faq__item, .trustbar__item'
);

const animObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${(i % 4) * 60}ms`;
        entry.target.classList.add('animated');
        animObserver.unobserve(entry.target);
      }
    });
  },
  { rootMargin: '0px 0px -60px 0px', threshold: 0.1 }
);

animateEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  animObserver.observe(el);
});

document.head.insertAdjacentHTML('beforeend', `
<style>
  .animated {
    opacity: 1 !important;
    transform: none !important;
  }
</style>
`);

/* =============================================
   REVIEWS – kaarten bewegen van rechts naar links
   ============================================= */
(function () {
  const marquee = document.getElementById('reviewsMarquee');
  if (!marquee) return;
  const track = marquee.querySelector('.marquee__track');
  const originals = Array.from(track.children);
  const PIXELS_PER_SECOND = 40;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let clones = [];

  function start() {
    if (clones.length) return;
    // Tweede set kaarten erachter, zodat de lus naadloos doorloopt
    clones = originals.map((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      return clone;
    });
    const setWidth = track.scrollWidth / 2;
    track.style.setProperty('--marquee-duration', `${setWidth / PIXELS_PER_SECOND}s`);
    marquee.classList.add('is-running');
  }

  function stop() {
    marquee.classList.remove('is-running');
    clones.forEach((c) => c.remove());
    clones = [];
  }

  function update() {
    if (reduceMotion.matches) stop(); else start();
  }

  reduceMotion.addEventListener('change', update);
  update();
})();
