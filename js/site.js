/* ARx Media website — interactions (no dependencies) */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu: close on outside tap / Escape ---------- */
  var menus = document.querySelectorAll('.arx-menu');
  document.addEventListener('click', function (e) {
    menus.forEach(function (m) { if (m.open && !m.contains(e.target)) m.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') menus.forEach(function (m) { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
  });

  /* ---------- Parallax mousemove (hero sections) ---------- */
  document.querySelectorAll('[data-parallax]').forEach(function (el) {
    var raf = 0;
    function set(x, y) { el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3)); }
    el.addEventListener('mousemove', function (e) {
      if (reduce) return;
      var cx = e.clientX, cy = e.clientY;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = el.getBoundingClientRect();
        set((cx - r.left) / r.width - 0.5, (cy - r.top) / r.height - 0.5);
      });
    });
    el.addEventListener('mouseleave', function () { if (raf) cancelAnimationFrame(raf); set(0, 0); });
  });

  /* ---------- Image lightbox (Screens and moments) ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if (shots.length) {
    var items = shots.map(function (b) {
      var img = b.querySelector('img');
      var fig = b.closest('figure');
      var cap = fig && fig.querySelector('figcaption');
      return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '', cap: cap ? cap.textContent : (img.getAttribute('alt') || '') };
    });
    var cur = 0, lastFocus = null, box = null;
    var BTN = 'display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:999px;background:transparent;border:1px solid rgba(255,255,255,0.3);color:#FAFAFA;cursor:pointer';
    var many = items.length > 1;
    function build() {
      box = document.createElement('div');
      box.className = 'arx-lb';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.style.cssText = 'position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;box-sizing:border-box;padding:72px clamp(16px,6vw,96px) 40px;background:rgba(3,3,3,0.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)';
      box.innerHTML =
        '<button type="button" class="arx-lb-btn" data-act="close" aria-label="Close enlarged image" style="position:absolute;top:18px;right:18px;' + BTN + '"><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"></path></svg></button>' +
        '<img class="arx-lb-img" alt="" style="display:block;max-width:100%;max-height:calc(100vh - 190px);width:auto;height:auto;object-fit:contain;border-radius:10px;box-shadow:0 30px 80px rgba(0,0,0,0.6)">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 24px;color:#C4C4C4">' +
        (many ? '<button type="button" class="arx-lb-btn" data-act="prev" aria-label="Previous image" style="' + BTN + '"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 3L5 8l5 5"></path></svg></button>' : '') +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;min-width:180px;text-align:center"><span data-cap style="font-size:15px;color:#FAFAFA"></span><span data-lbcount style="font-size:12px;font-weight:500;letter-spacing:0.22em;text-transform:uppercase;color:#8A8A8A"></span></div>' +
        (many ? '<button type="button" class="arx-lb-btn" data-act="next" aria-label="Next image" style="' + BTN + '"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 3l5 5-5 5"></path></svg></button>' : '') +
        '</div>';
      box.addEventListener('click', function (e) {
        var a = e.target.closest('[data-act]');
        if (a) { var act = a.getAttribute('data-act'); if (act === 'close') close(); else go(cur + (act === 'next' ? 1 : -1)); return; }
        if (e.target === box) close();
      });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') go(cur + 1);
        else if (e.key === 'ArrowLeft') go(cur - 1);
        else if (e.key === 'Tab') { // keep focus inside the dialog
          var f = box.querySelectorAll('button'); var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
    }
    function render() {
      var it = items[cur];
      var img = box.querySelector('img');
      img.src = it.src; img.alt = it.alt;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      box.querySelector('[data-cap]').textContent = it.cap;
      box.querySelector("[data-lbcount]").textContent = (cur + 1) + ' / ' + items.length;
      box.setAttribute('aria-label', 'Enlarged image: ' + it.cap);
    }
    function go(k) { cur = ((k % items.length) + items.length) % items.length; render(); }
    function open(k) {
      if (!box) build();
      lastFocus = document.activeElement;
      cur = k; render();
      document.body.appendChild(box);
      document.documentElement.style.overflow = 'hidden';
      box.querySelector('[data-act="close"]').focus();
    }
    function close() {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      document.documentElement.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    shots.forEach(function (b, k) { b.addEventListener('click', function () { open(k); }); });
  }

  /* ---------- Portfolio filter ---------- */
  var filters = document.querySelectorAll('[data-filter]');
  if (filters.length) {
    var cards = document.querySelectorAll('[data-cat]');
    var count = document.querySelector('[data-count]');
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filters.forEach(function (b) {
          var on = b === btn;
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.style.background = on ? '#FAFAFA' : 'transparent';
          b.style.color = on ? '#050505' : '#FAFAFA';
          b.style.borderColor = on ? '#FAFAFA' : 'rgba(255,255,255,0.28)';
        });
        var n = 0;
        cards.forEach(function (c) {
          var show = cat === 'All' || c.getAttribute('data-cat') === cat;
          c.style.display = show ? '' : 'none';
          if (show) n++;
        });
        if (count) count.textContent = n + (n === 1 ? ' project' : ' projects');
      });
    });
  }

  /* ---------- Contact / enquiry forms ----------
     FORM_ENDPOINT: paste a form-service URL here (for example
     'https://formspree.io/f/abcdwxyz') and applications are sent
     straight to your inbox. Left empty, the form opens the visitor's
     email app with the message filled in, addressed to FORM_EMAIL. */
  var FORM_ENDPOINT = '';
  var FORM_EMAIL = 'admin@arxmedia.co';
  document.querySelectorAll('[data-arx-form]').forEach(function (form) {
    var status = form.querySelector('.arx-form-status');
    var btn = form.querySelector('button[type="submit"]');
    function say(msg, ok) { if (status) { status.textContent = msg; status.style.color = ok === false ? '#FF8A80' : (ok ? '#FAFAFA' : '#A3A3A3'); } }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) { say('Please fill in the highlighted fields.', false); return; }
      var d = new FormData(form);
      if (d.get('_gotcha')) return; // spam trap
      var name = d.get('name'), topic = d.get('topic');
      var subject = 'Website enquiry: ' + topic + ' - ' + name;
      if (FORM_ENDPOINT) {
        d.append('_subject', subject);
        d.append('page', location.pathname);
        btn.disabled = true; say('Sending...');
        fetch(FORM_ENDPOINT, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); say('Thank you, ' + name + '! Your message is on its way. We will be in touch soon.', true); })
          .catch(function () { say('Sorry, that did not go through. Please email ' + FORM_EMAIL + ' instead.', false); })
          .then(function () { btn.disabled = false; });
      } else {
        var body = ['Name: ' + name, 'Email: ' + d.get('email'), 'Phone: ' + (d.get('phone') || '-'), 'Company: ' + (d.get('company') || '-'), 'Topic: ' + topic, '', d.get('message')].join('\n');
        location.href = 'mailto:' + FORM_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        say('Your email app should open with your message ready. Just press send.', true);
      }
    });
  });

  /* ---------- YouTube player (ISEKAI ZERO page) ---------- */
  var player = document.querySelector('[data-yt-player]');
  if (player) {
    var list = Array.prototype.slice.call(document.querySelectorAll('[data-yt]'));
    var titleEl = document.querySelector('[data-yt-title]');
    var watchEl = document.querySelector('[data-yt-watch]');
    var current = list.length ? list[0].getAttribute('data-yt') : null;
    function play(id, name) {
      current = id;
      player.querySelectorAll('iframe, [data-yt-play]').forEach(function (n) { n.remove(); });
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1';
      f.title = name;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      player.appendChild(f);
      if (titleEl) titleEl.textContent = name;
      document.querySelectorAll('[data-yt-info]').forEach(function (n) { n.style.display = n.getAttribute('data-yt-info') === id ? 'flex' : 'none'; });
      if (watchEl) watchEl.href = 'https://www.youtube.com/watch?v=' + id;
      list.forEach(function (b) {
        var on = b.getAttribute('data-yt') === id;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (player.hasAttribute('data-on-bg')) { b.style.background = player.getAttribute(on ? 'data-on-bg' : 'data-off-bg'); }
        else { b.style.background = on ? 'rgba(255,193,7,0.12)' : 'rgba(26,13,107,0.35)';
        b.style.borderColor = on ? 'rgba(255,193,7,0.7)' : 'rgba(255,193,7,0.18)'; }
      });
    }
    var startBtn = player.querySelector('[data-yt-play]');
    if (startBtn) startBtn.addEventListener('click', function () {
      var b = list.filter(function (x) { return x.getAttribute('data-yt') === current; })[0];
      play(current, b ? b.getAttribute('data-yt-name') : '');
    });
    list.forEach(function (b) {
      b.addEventListener('click', function () { play(b.getAttribute('data-yt'), b.getAttribute('data-yt-name')); });
    });
  }

  /* ---------- AI chat (ARX & ISEKAI ZERO only) ----------
   Set CHAT_ENDPOINT to your deployed tools/chat-worker.js URL to answer with Claude.
   Left empty (or if the request fails) it answers from the built-in knowledge base below. */
  var CHAT_ENDPOINT = '';
  function arxAnswer(q) {
    var s = (' ' + String(q || '').toLowerCase().replace(/[^a-z0-9一-鿿 ]+/g, ' ') + ' ').replace(/\s+/g, ' ');
    function has(w) { for (var i = 0; i < w.length; i++) { if (s.indexOf(w[i]) !== -1) return true; } return false; }
    var KB = [
      { k: [' hi ', ' hello ', ' hey ', ' yo ', 'good morning', 'good evening'], a: 'Hi! I can answer questions about ARX and ISEKAI ZERO. Try asking what ARX does, what ISEKAI ZERO is, or whether we are hiring.' },
      { k: ['career', 'hiring', ' job', 'vacanc', 'position', ' role', 'intern', 'apply', ' cv', 'resume', 'work with you', 'work at'], a: 'We are hiring an Executive Assistant to the COO, an Account Manager, and an Account Assistant cum Admin. See the Careers page for details, and send your CV to admin@arxmedia.co with the role in the subject line.' },
      { k: ['contact', 'email', 'phone', 'reach', 'talk to', 'quote', 'enquir', 'inquir'], a: 'You can email us at admin@arxmedia.co, or use the enquiry form on the Contact page.' },
      { k: ['address', 'where are you', 'located', 'location', 'office', 'kuching', 'sarawak', 'headquarter', ' hq'], a: 'ARX is based in Kuching, Sarawak, Malaysia: 8th Floor, Chen Ling Tower, The Podium, Parent Lot 278, Block 208, KNLD, Q3A, 93200 Kuching, Sarawak.' },
      { k: ['price', 'cost', 'free', 'subscription', 'pay '], a: 'For ISEKAI ZERO plans and in-app pricing, see isekaizero.ai. For pricing on client projects, email admin@arxmedia.co with a short brief.' },
      { k: ['creator', 'earn', 'profit', 'revenue share', 'monet', 'write stor', 'make a story', 'build a world', 'build world'], a: 'On ISEKAI ZERO, creators build worlds, stories and characters that others play. Creators receive a 25% profit share from text generation in their stories.' },
      { k: ['download', 'app store', 'google play', 'android', 'ios', 'iphone', 'browser', 'where can i play', 'how to play', 'play it'], a: 'You can play ISEKAI ZERO on iOS, Android, or straight in your browser at isekaizero.ai.' },
      { k: ['language', 'chinese', 'malay', 'japanese', 'english'], a: 'ISEKAI ZERO is available in 17 languages.' },
      { k: ['michiru', 'jiku', 'mascot', 'cat '], a: 'Michiru is the witch heroine of ISEKAI ZERO, and Jiku is her winged black cat companion. You will meet them across the ISEKAI ZERO page and our community.' },
      { k: ['discord', 'community', 'social'], a: 'Join the ISEKAI ZERO community on Discord to meet other players and creators. The link is on the ISEKAI ZERO page and in the site footer.' },
      { w: 1, k: ['isekai', 'zero', 'game', 'story', 'stories', 'character', 'roleplay', 'role play', 'rpg'], a: 'ISEKAI ZERO is our AI gaming platform for immersive interactive stories. Characters remember you, every choice branches the story, and you can build your own worlds for others to explore. Play on iOS, Android or at isekaizero.ai.' },
      { k: [' vr', 'virtual reality', 'headset', 'metaverse'], a: 'We build virtual reality experiences for training, education, property, healthcare and entertainment, from 360 tours to fully immersive environments.' },
      { k: [' ar ', 'augmented', 'mural', 'filter', 'mixed reality', ' xr', ' mr '], a: 'We build augmented and mixed reality experiences for retail, marketing and public spaces, including the Indian Street AR Mural in Kuching, recognised as the largest AR mural in Malaysia.' },
      { w: 1, k: ['immers'], a: 'Immersion is our focus. Through VR, AR and AI storytelling we create experiences people step into, and ISEKAI ZERO brings that to interactive stories you live rather than watch.' },
      { k: [' ai ', 'artificial intelligence', 'machine learning', 'chatbot', 'kristy', 'assistant', ' llm'], a: 'Our AI work includes ISEKAI ZERO, KRISTY.AI (a framework for custom personal AI assistants) and MEDIVERSE (an AI symptom checker), plus custom AI systems for clients.' },
      { k: ['portfolio', 'project', 'client', 'case stud', 'past work', 'built'], a: 'Selected work includes ISEKAI ZERO, KRISTY.AI, MEDIVERSE, Quantum Vision, Dorm 360 and the Indian Street AR Mural. The Portfolio page lists them all.' },
      { w: 1, k: ['service', 'solution', 'offer', 'what do you do', 'what does arx do', 'help my business', 'consult'], a: 'ARX builds immersive technology: AI gaming, virtual reality, augmented and mixed reality, artificial intelligence, UI/UX design, tech consultation and business integration. Our own product is ISEKAI ZERO.' },
      { w: 1, k: ['arx', 'company', 'who are you', 'about you', 'founded', 'since', 'singapore'], a: 'ARX (ARx Media Sdn Bhd) is a full-stack immersive technology company founded in 2019 in Kuching, Sarawak, Malaysia, with ARx Media Group Pte. Ltd. in Singapore. We build VR, AR and AI experiences and created ISEKAI ZERO.' }
    ];
    var best = null, score = 0;
    for (var i = 0; i < KB.length; i++) {
      var c = 0; for (var j = 0; j < KB[i].k.length; j++) { if (s.indexOf(KB[i].k[j]) !== -1) c++; }
      c = c * (KB[i].w || 3);
      if (c > score) { score = c; best = KB[i]; }
    }
    if (best) return best.a;
    if (has(['arx', 'isekai'])) return 'Good question. I do not have that detail here, so please email admin@arxmedia.co and the team will help.';
    return 'I can only help with questions about ARX and ISEKAI ZERO. Try asking what ARX does, what ISEKAI ZERO is, or about our open roles.';
  }
  
  document.querySelectorAll('form[data-arx-chat]').forEach(function (form) {
    var wrap = form.closest('.arx-chat') || form.parentNode;
    var history = [], busy = false;
    var log = wrap.querySelector('.arx-chat-log');
    var pop = wrap.querySelector('.arx-chat-pop') || log;
    var closeBtn = wrap.querySelector('[data-chat-close]');
    if (closeBtn) closeBtn.addEventListener('click', function () { pop.style.display = 'none'; log.innerHTML = ''; history = []; input.focus(); });
    var input = form.querySelector('input');
    var btn = form.querySelector('button');
    function add(cls, text) {
      var d = document.createElement('div'); d.className = 'arx-msg ' + cls; d.textContent = text;
      log.appendChild(d); pop.style.display = 'flex'; log.scrollTop = log.scrollHeight; return d;
    }
    function ask(q) {
      q = String(q || '').trim(); if (!q || busy) return;
      add('arx-msg-me', q); history.push({ role: 'user', content: q });
      if (!CHAT_ENDPOINT) { var a = arxAnswer(q); add('arx-msg-ai', a); history.push({ role: 'assistant', content: a }); return; }
      busy = true; btn.disabled = true;
      var t = add('arx-msg-ai arx-msg-typing', 'Thinking…');
      fetch(CHAT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) { return (d && d.reply) || arxAnswer(q); })
        .catch(function () { return arxAnswer(q); })
        .then(function (a) { t.className = 'arx-msg arx-msg-ai'; t.textContent = a; history.push({ role: 'assistant', content: a }); log.scrollTop = log.scrollHeight; busy = false; btn.disabled = false; });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; input.value = ''; ask(q); });
    wrap.querySelectorAll('[data-chat-q]').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-chat-q')); input.focus(); }); });
  });
})();
