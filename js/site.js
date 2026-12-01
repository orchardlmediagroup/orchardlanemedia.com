/* Orchard Lane Media. Plain script, no libraries.
   Without this file every page still reads top to bottom. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var params = new URLSearchParams(location.search);
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || params.get('calm') !== null;
  if (params.get('calm') !== null) doc.classList.add('calm');
  var fr = doc.lang === 'fr';
  function all(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }

  /* ---- home: pick a project, the picture and the words change ---- */
  var hero = document.querySelector('.hero');
  var stage = document.getElementById('stage');
  if (hero) {
    var slides = all('.slide');
    var buttons = all('#index button');
    var say = document.getElementById('say');
    var tag = document.getElementById('sayTag');
    var title = document.getElementById('sayTitle');
    var line = document.getElementById('sayLine');
    var btn = document.getElementById('sayBtn');
    var current = -1, shown = 0;

    var show = function (i) {
      if (i === shown) return;
      var next = slides[i], prev = slides[shown];
      slides.forEach(function (s) { if (s !== next && s !== prev) s.classList.remove('on', 'in'); });
      next.classList.remove('on');
      next.classList.add('in');
      void next.offsetWidth;
      next.classList.add('on');
      var done = function () { prev.classList.remove('on', 'in'); next.classList.remove('in'); };
      if (calm) done(); else setTimeout(done, 950);
      shown = i;
    };
    var pick = function (i) {
      if (i === current) return;
      current = i;
      var b = buttons[i];
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      tag.textContent = b.getAttribute('data-tag');
      title.textContent = b.querySelector('b').textContent;
      line.textContent = b.getAttribute('data-line');
      btn.textContent = 'Open project';
      btn.setAttribute('href', b.getAttribute('data-href'));
      say.classList.remove('swap'); void say.offsetWidth; say.classList.add('swap');
      show(i);
    };
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    buttons.forEach(function (b, i) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { pick(i); });
      if (fine) b.addEventListener('mouseenter', function () { pick(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var n = (i + (e.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length;
          buttons[n].focus(); pick(n);
        }
      });
    });
    var q = params.get('p');
    if (q !== null && buttons[+q]) pick(+q);
  }

  /* ---- the bar: solid after the first screen on home, always solid elsewhere ---- */
  var bar = document.getElementById('bar');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (!hero) return;
    var h = hero.offsetHeight, y = window.scrollY;
    bar.classList.toggle('solid', y > h - 70);
    if (!calm && y < h) stage.style.transform = 'translateY(' + (y * 0.28).toFixed(1) + 'px) scale(' + (1 + (y / h) * 0.06).toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---- Studio opens a small menu, by mouse or keyboard ---- */
  var sub = document.getElementById('studioBtn');
  var subMenu = document.getElementById('studioMenu');
  if (sub && subMenu) {
    var setSub = function (open) { subMenu.hidden = !open; sub.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    sub.addEventListener('click', function (e) { e.stopPropagation(); setSub(subMenu.hidden); });
    document.addEventListener('click', function (e) { if (!subMenu.hidden && !subMenu.contains(e.target)) setSub(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !subMenu.hidden) { setSub(false); sub.focus(); } });
  }

  /* ---- sections rise in once ---- */
  var items = all('.reveal');
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('seen'); });
  }
  if (params.get('all') !== null) items.forEach(function (el) { el.classList.add('seen'); });

  /* ---- phone menu ---- */
  var menuBtn = document.getElementById('menuBtn');
  var menu = document.getElementById('menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? (fr ? 'Fermer' : 'Close') : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
      bar.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    if (params.get('menu') !== null) setMenu(true);
  }

  /* ---- Work: filters live in the address, so Back keeps them ---- */
  var grid = document.getElementById('grid');
  if (grid) {
    var tiles = all('.tile', grid);
    var count = document.getElementById('count');
    var clear = document.getElementById('clear');
    var chips = all('.chip');
    var state = { format: params.get('format') || '', year: params.get('year') || '' };
    var apply = function (push) {
      var n = 0;
      tiles.forEach(function (t) {
        var ok = (!state.format || t.getAttribute('data-format') === state.format) && (!state.year || t.getAttribute('data-year') === state.year);
        t.hidden = !ok; if (ok) n++;
      });
      chips.forEach(function (c) { c.setAttribute('aria-pressed', state[c.getAttribute('data-k')] === c.getAttribute('data-v') ? 'true' : 'false'); });
      count.textContent = n === 0 ? 'No projects match these filters.' : (n === 1 ? '1 project' : n + ' projects');
      clear.hidden = !(state.format || state.year);
      if (push) {
        var p = new URLSearchParams();
        if (state.format) p.set('format', state.format);
        if (state.year) p.set('year', state.year);
        if (params.get('calm') !== null) p.set('calm', '');
        var s = p.toString();
        history.pushState(null, '', location.pathname + (s ? '?' + s : ''));
      }
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var k = c.getAttribute('data-k'), v = c.getAttribute('data-v');
        state[k] = state[k] === v ? '' : v; apply(true);
      });
    });
    clear.addEventListener('click', function () { state.format = ''; state.year = ''; apply(true); });
    window.addEventListener('popstate', function () {
      var p = new URLSearchParams(location.search);
      state.format = p.get('format') || ''; state.year = p.get('year') || ''; apply(false);
    });
    apply(false);
  }

  /* ---- Contact: checks the fields, then sends the inquiry through FormSubmit (formsubmit.co),
          which emails it to orchardlmediagroup@gmail.com. The site stores nothing. If the send fails,
          it falls back to opening the visitor's own email app with the message filled in. ---- */
  var form = document.getElementById('inquiry');
  if (form) {
    var pre = params.get('type') || params.get('service');
    if (pre) {
      var sel = form.querySelector('[name=type]');
      all('option', sel).forEach(function (o) { if (o.value === pre) sel.value = pre; });
    }
    var summary = document.getElementById('errors');
    var done = document.getElementById('sent');
    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      all('[required]', form).forEach(function (f) {
        var wrong = !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()));
        var msg = form.querySelector('[data-for="' + f.name + '"]');
        f.setAttribute('aria-invalid', wrong ? 'true' : 'false');
        if (msg) msg.hidden = !wrong;
        if (wrong) bad.push(f);
      });
      if (bad.length) {
        summary.hidden = false;
        summary.textContent = fr ? 'Veuillez corriger les champs indiqués.' : 'Please fix the marked fields.';
        summary.focus();
        return;
      }
      summary.hidden = true;
      var v = function (n) { var f = form.querySelector('[name=' + n + ']'); return f ? f.value.trim() : ''; };
      var subject = '[' + v('type') + '] [' + v('language') + '] ' + v('name');
      var body = [
        (fr ? 'Nom : ' : 'Name: ') + v('name'),
        (fr ? 'Courriel : ' : 'Email: ') + v('email'),
        (fr ? 'Type de demande : ' : 'Inquiry type: ') + v('type'),
        (fr ? 'Langue de réponse : ' : 'Reply language: ') + v('language'),
        (fr ? 'Organisme : ' : 'Organization: ') + v('organization'),
        (fr ? 'Date du projet : ' : 'Project date: ') + v('date'),
        (fr ? 'Lieu : ' : 'Location: ') + v('location'),
        '', v('message')
      ].join('\n');
      var btn = form.querySelector('[type=submit]');
      var label = btn.textContent;
      var mailApp = function () {
        location.href = 'mailto:orchardlmediagroup@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        done.textContent = fr ? 'L’envoi n’a pas fonctionné, alors votre application de courriel s’est ouverte avec votre demande prête à envoyer.' : 'The send did not go through, so your email app has opened with your inquiry ready to send.';
        done.hidden = false; done.scrollIntoView({ block: 'center' }); done.focus({ preventScroll: true });
      };
      if (sending) return;
      sending = true; btn.disabled = true; btn.textContent = fr ? 'Envoi…' : 'Sending…';
      fetch('https://formsubmit.co/ajax/orchardlmediagroup@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: 'Website inquiry: ' + subject,
          _replyto: v('email'),
          _template: 'table',
          _captcha: 'false',
          _honey: v('_honey'),
          Name: v('name'), Email: v('email'), 'Inquiry type': v('type'), 'Reply language': v('language'),
          Organization: v('organization'), 'Project date': v('date'), Location: v('location'),
          Message: v('message'), Page: fr ? 'French contact page' : 'English contact page'
        })
      }).then(function (r) { return r.json().then(function (j) { return r.ok && String(j.success) === 'true'; }); })
        .catch(function () { return false; })
        .then(function (ok) {
          sending = false; btn.disabled = false; btn.textContent = label;
          if (!ok) { mailApp(); return; }
          form.reset();
          all('.field', form).forEach(function (el) { el.hidden = true; });
          form.querySelector('.fine').hidden = true; btn.hidden = true;
          done.textContent = fr ? 'Merci, votre demande a été envoyée à Orchard Lane Media. Nous vous répondrons par courriel.' : 'Thank you, your inquiry was sent to Orchard Lane Media. We will reply by email.';
          done.hidden = false; done.scrollIntoView({ block: 'center' }); done.focus({ preventScroll: true });
        });
    });
  }

  /* test hook: ?at=id jumps straight to that section */
  var at = params.get('at');
  if (at && document.getElementById(at)) { doc.style.scrollBehavior = 'auto'; document.getElementById(at).scrollIntoView(); onScroll(); }
  doc.dataset.h = doc.scrollHeight;
})();
