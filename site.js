/* Luno Baby — the website: a calm entrance for the sections, the button that stays in reach on a phone, and the list. */
(function () {
  'use strict';

  /* Where the list is kept: the same Supabase project as the app. The key is the public one the app itself uses;
     the table only lets a visitor add a row, nobody can read it from here (see the migration website_signups). */
  var SUPABASE_URL = 'https://npqfasjfkvcobjnytduj.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_R6j_3Faw0GfdUOXdfq8djg_L1HRHS0p';

  /* Sections come in quietly as they scroll into view. */
  var revealed = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('zichtbaar');
            seen.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealed.forEach(function (el) { seen.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add('zichtbaar'); });
  }

  /* On a phone the button comes up once the first one has scrolled away, and steps aside for the form and the last button. */
  var sticky = document.getElementById('plak');
  var hero = document.querySelector('.hero .cta-row');
  var quiet = [document.getElementById('op-de-hoogte'), document.querySelector('.close'), document.querySelector('.steps-cta')];
  if (sticky && hero && 'IntersectionObserver' in window) {
    sticky.hidden = false;
    var heroInView = true;
    var inView = new Set();
    var update = function () { sticky.classList.toggle('aan', !heroInView && inView.size === 0); };
    new IntersectionObserver(function (entries) {
      heroInView = entries[0].isIntersecting;
      update();
    }).observe(hero);
    var quietWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      });
      update();
    });
    quiet.forEach(function (el) { if (el) quietWatch.observe(el); });
  }

  /* The list. */
  var form = document.getElementById('lijst');
  if (!form) return;
  var email = form.elements.email;
  var device = form.elements.toestel;
  var trap = form.elements.website;
  var button = form.querySelector('button');
  var status = document.getElementById('lijst-status');

  function say(text, kind) {
    status.textContent = text;
    status.className = 'status' + (kind ? ' ' + kind : '');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 254) {
      email.setAttribute('aria-invalid', 'true');
      say('Vul een geldig e-mailadres in, bijvoorbeeld jij@voorbeeld.nl.', 'fout');
      email.focus();
      return;
    }
    email.removeAttribute('aria-invalid');
    // A robot filled in the field people never see: act as if it worked.
    if (trap.value !== '') {
      say('Gelukt. Je hoort van ons als er nieuws is.', 'ok');
      return;
    }
    button.disabled = true;
    say('Bezig met opslaan…');
    fetch(SUPABASE_URL + '/rest/v1/website_signups', {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ email: value.toLowerCase(), device: device.value === '' ? null : device.value }),
    })
      .then(function (reply) {
        // 409: this address is on the list already. For the visitor that is the same good news.
        if (reply.ok || reply.status === 409) {
          form.reset();
          say('Gelukt. Je hoort van ons als er nieuws is.', 'ok');
        } else {
          say('Dat is niet gelukt. Probeer het over een minuut opnieuw.', 'fout');
        }
      })
      .catch(function () {
        say('Geen verbinding. Controleer je internet en probeer het opnieuw.', 'fout');
      })
      .then(function () {
        button.disabled = false;
      });
  });
})();
