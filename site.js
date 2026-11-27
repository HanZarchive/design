(function () {
  var VIOLET = '#a97eff', BLUE = '#73a4fa', TEAL = '#8fd6cf', WHITE = 'rgba(255,255,255,.9)', DIM = 'rgba(255,255,255,.45)';
  var MONO = '"JetBrains Mono", ui-monospace, monospace';

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function branch(x, px, py, len, ang, depth, spread, r, t) {
    if (depth === 0 || len < 1.5) return;
    var a = ang + Math.sin(t * 0.9 + depth * 1.7 + px * 0.01) * 0.012 * (7 - depth);
    var nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len;
    x.lineWidth = Math.max(0.6, depth * 0.45);
    x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
    var kids = r() < 0.25 ? 3 : 2;
    for (var i = 0; i < kids; i++) {
      var dir = i === 0 ? -1 : i === 1 ? 1 : (r() - 0.5);
      branch(x, nx, ny, len * (0.6 + r() * 0.16), a + dir * spread * (0.7 + r() * 0.6), depth - 1, spread, r, t);
    }
  }

  var figs = {
    trees: function (x, w, h, t) {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
      var labels = ['EN', '中文', 'ES', 'RU'], spreads = [0.38, 0.72, 0.5, 0.92], cols = [WHITE, VIOLET, TEAL, BLUE];
      x.font = '10px ' + MONO; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
      for (var i = 0; i < 4; i++) {
        var cx = (i % 2) * w / 2 + w / 4, cy = (i > 1 ? 1 : 0) * h / 2 + h / 2 * 0.86;
        x.strokeStyle = DIM; x.lineWidth = 1;
        x.beginPath(); x.ellipse(cx, cy, w * 0.07, h * 0.012, 0, 0, Math.PI * 2); x.stroke();
        x.strokeStyle = WHITE;
        branch(x, cx, cy, h * 0.13, -Math.PI / 2, 6, spreads[i], rng(40 + i), t);
        x.fillStyle = cols[i]; x.fillText(labels[i], (i % 2 + 1) * w / 2 - 10, (i > 1 ? h : h / 2) - 10);
      }
    },
    csed: function (x, w, h, t) {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      var data = [['MELANCHOLY', 'RUSSIAN', 108, BLUE], ['SHAME', 'CHINESE', 73, VIOLET], ['OBEDIENCE', 'SPANISH', 17, TEAL]];
      var stack = w < 560, pw = stack ? w : w / 3, ph = stack ? h / 3 : h;
      data.forEach(function (d, i) {
        var ox = stack ? 0 : i * pw, oy = stack ? i * ph : 0;
        if (i) { x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1; x.beginPath(); if (stack) { x.moveTo(0, oy); x.lineTo(w, oy); } else { x.moveTo(ox, 0); x.lineTo(ox, h); } x.stroke(); }
        var bx = ox + pw * 0.42, by = oy + ph * 0.86, top = oy + ph * 0.2, jy = by - (by - top) * 0.45;
        x.strokeStyle = DIM; x.lineWidth = 1; x.beginPath(); x.ellipse(bx, by, pw * 0.12, ph * 0.014, 0, 0, Math.PI * 2); x.stroke();
        // English trunk with its own small crown
        x.strokeStyle = WHITE; x.lineWidth = 2.5; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, jy); x.stroke();
        branch(x, bx, jy, (jy - top) * 0.62, -Math.PI / 2, 5, 0.36, rng(70 + i), t);
        // Diverging branch at the measured angle from the trunk
        var th = d[2] * Math.PI / 180, a = -Math.PI / 2 + th;
        x.strokeStyle = d[3];
        branch(x, bx, jy, ph * 0.2, a, 6, 0.3 + d[2] / 260, rng(80 + i), t);
        // Angle arc and value
        var ar = Math.min(pw, ph) * 0.13;
        x.lineWidth = 1; x.setLineDash([3, 3]); x.beginPath(); x.arc(bx, jy, ar, -Math.PI / 2, a); x.stroke(); x.setLineDash([]);
        var mid = -Math.PI / 2 + th / 2;
        x.fillStyle = d[3]; x.font = '500 13px ' + MONO; x.textAlign = 'left'; x.textBaseline = 'middle';
        x.fillText('≈' + d[2] + '°', bx + Math.cos(mid) * (ar + 8), jy + Math.sin(mid) * (ar + 8));
        x.font = '10px ' + MONO; x.textBaseline = 'top';
        x.fillStyle = WHITE; x.fillText(d[0], ox + 14, oy + 14);
        x.fillStyle = d[3]; x.fillText(d[1], ox + 14, oy + 30);
        x.fillStyle = DIM; x.textAlign = 'right'; x.fillText('EN', bx - 8, top - 2);
      });
    }
  };

  // ---------- Content comes from projects.js ----------
  var D = window.PORTFOLIO || { categories: [], projects: [], experiments: [] };
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rich(v) {
    return esc(v)
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, '<b style="color:var(--ink);font-weight:500">$1</b>');
  }
  var canEmbed = /^https?:$/.test(location.protocol) && /(^|\.)hanzhang\.info$|\.github\.io$|^localhost$|^127\./.test(location.hostname);
  // Live site and local servers use real addresses (hanzhang.info/lost-in-translation);
  // file:// and artifact previews have no server behind them, so they keep #addresses.
  var PATHS = /^https?:$/.test(location.protocol) && /(^|\.)hanzhang\.info$|^localhost$|^127\./.test(location.hostname);
  var SITE = 'Han Z\u2019s archive';
  function L(k) {
    k = k || 'top';
    if (!PATHS) return '#' + k;
    return k === 'top' ? '/' : (k === 'works' || k === 'contact') ? '/#' + k : '/' + k;
  }
  function video(v) {
    var id = esc(v.youtube);
    if (canEmbed) return '<figure class="plate embed"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + esc(v.title) + '" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></figure>';
    return '<a class="plate vlink" href="https://youtu.be/' + id + '" target="_blank" rel="noopener">' + (v.poster ? '<img src="' + esc(v.poster) + '" alt="' + esc(v.title) + '" loading="lazy">' : '') + '<span>▶ Watch the video on YouTube ↗</span></a>';
  }
  function game(g) {
    var poster = g.poster ? '<img src="' + esc(g.poster) + '" alt="' + esc(g.title) + '" loading="lazy">' : '';
    if (canEmbed) return '<button type="button" class="plate vlink" data-game="' + esc(g.embed) + '" aria-label="Load the playable game">' + poster + '<span>▶ ' + esc(g.note || 'Click to play') + '</span></button>';
    return '<a class="plate vlink" href="' + esc(g.url) + '" target="_blank" rel="noopener">' + poster + '<span>▶ Play it on itch.io ↗</span></a>';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function cat(id) { for (var i = 0; i < D.categories.length; i++) if (D.categories[i].id === id) return D.categories[i]; return { id: id, label: id, short: id }; }
  function media(c) {
    if (!c) return '';
    if (c.fig) return '<canvas data-fig="' + esc(c.fig) + '" aria-label="' + esc(c.alt) + '"></canvas>';
    return '<img src="' + esc(c.src) + '" alt="' + esc(c.alt) + '" loading="lazy">';
  }
  function href(p) { return p.page ? 'href="' + L(esc(p.id)) + '"' : 'href="' + esc(p.url || L('works')) + '" target="_blank" rel="noopener"'; }
  function go(p) { return 'Read more…'; }
  function badge(p) { return p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : ''; }
  var MARKS = ['', 'teal', 'blue'];
  function accent(p) { return p && p.accent ? ' style="--mark:' + esc(p.accent) + '"' : ''; }

  function isExp(p) { return (p.categories || []).indexOf('experiment') > -1; }
  function mainProjects() { return D.projects.filter(function (p) { return !isExp(p); }); }
  function byId(id) { for (var i = 0; i < D.projects.length; i++) if (D.projects[i].id === id) return D.projects[i]; return null; }

  function renderHome() {
    var list = mainProjects();
    var f = '<button class="chip" type="button" data-filter="all" aria-pressed="true">All<i>' + list.length + '</i></button>';
    D.categories.forEach(function (c) {
      var n = list.filter(function (p) { return (p.categories || []).indexOf(c.id) > -1; }).length;
      if (!n) return;
      f += '<button class="chip" type="button" data-filter="' + esc(c.id) + '" aria-pressed="false">' + esc(c.label) + '<i>' + n + '</i></button>';
    });
    f += '<a class="chip chip-link" href="' + L('experiments') + '">Other experiments →</a>';
    document.getElementById('filters').innerHTML = f;

    var feat = '', grid = '';
    list.forEach(function (p, i) {
      var cats = (p.categories || []), first = cat(cats[0]);
      if (p.featured && !feat) {
        var facts = (p.facts || []).map(function (x) { return '<li><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</li>'; }).join('');
        feat = '<a class="feature"' + accent(p) + ' ' + href(p) + ' data-cats="' + esc(cats.join(' ')) + '"><div class="feature-fig">' + media(p.cover) + '</div><div class="feature-body">' +
          (p.tags && p.tags.length ? '<ul class="tags mono">' + p.tags.map(function (t) { return '<li>#' + esc(t) + '</li>'; }).join('') + '</ul>' : '<div class="card-top"><span class="mono">' + esc(first.short) + '</span></div>') +
          '<h2><span class="u">' + esc(p.title) + '</span></h2><p>' + rich(p.summary) + '</p>' + (facts ? '<ul class="facts mono">' + facts + '</ul>' : '') +
          badge(p) + '<div class="foot"><span class="mono">' + esc(p.date) + '</span><span class="mono cta">' + go(p) + '</span></div></div></a>';
      } else {
        var tag = p.soon ? 'div' : 'a';
        grid += '<' + tag + ' class="card' + (p.soon ? ' is-soon' : '') + '" data-mark="' + MARKS[i % 3] + '"' + accent(p) + ' data-cats="' + esc(cats.join(' ')) + '"' + (p.soon ? '' : ' ' + href(p)) + '><div class="card-fig">' + media(p.cover) + '</div><div class="card-body">' +
          '<div class="card-top"><span class="mono">' + esc(first.short) + '</span></div>' +
          '<h3><span class="u">' + esc(p.title) + '</span></h3><p>' + rich(p.summary) + '</p>' +
          badge(p) + '<div class="foot"><span class="mono">' + esc(p.date) + '</span>' + (p.soon ? '<span class="mono soon">Coming soon</span>' : '<span class="mono cta">' + go(p) + '</span>') + '</div></div></' + tag + '>';
      }
    });
    document.getElementById('feature').innerHTML = '';
    document.getElementById('grid').innerHTML = feat + grid;

    var chips = [].slice.call(document.querySelectorAll('.chip[data-filter]'));
    var tiles = [].slice.call(document.querySelectorAll('[data-view="home"] [data-cats]'));
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var k = chip.getAttribute('data-filter'), shown = 0;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        tiles.forEach(function (el) {
          var ok = k === 'all' || el.getAttribute('data-cats').split(' ').indexOf(k) > -1;
          el.hidden = !ok; if (ok) shown++;
        });
        document.getElementById('empty').hidden = shown > 0;
        all(0);
      });
    });
  }

  function renderExperiments() {
    var out = '';
    (D.experiments || []).forEach(function (g) {
      out += '<h2 class="mono eyebrow group-head">' + esc(g.title) + '</h2><div class="grid">';
      (g.items || []).forEach(function (x, i) {
        var pr = x.project ? byId(x.project) : null;
        if (pr) x = { title: pr.title, note: x.note || pr.summary, cover: pr.cover, ref: pr };
        var tag = (x.url || x.ref) ? 'a' : 'div';
        var link = x.ref ? ' ' + href(x.ref) : x.url ? ' href="' + esc(x.url) + '" target="_blank" rel="noopener"' : '';
        out += '<' + tag + ' class="card" data-mark="' + MARKS[i % 3] + '"' + accent(x.ref) + link + '><div class="card-fig">' + media(x.cover) + '</div><div class="card-body">' +
          '<span class="mono">' + esc(x.note) + '</span><h3><span class="u">' + esc(x.title) + '</span></h3>' + (x.soon ? '<span class="mono soon">Coming soon</span>' : '') + '</div></' + tag + '>';
      });
      out += '</div>';
    });
    document.getElementById('experiments-list').innerHTML = out;
  }

  function renderAbout() {
    var a = D.about; if (!a) return;
    var out = '<h1 class="page-title">' + esc(a.title || 'About Me') + '</h1>' +
      '<div class="about"><div class="about-main">' + (a.paragraphs || []).map(function (t) { return '<p class="page-desc">' + rich(t) + '</p>'; }).join('') +
      (a.resume ? '<p class="page-links" style="margin:8px 0 0"><a class="cta mono" href="' + esc(a.resume) + '" target="_blank" rel="noopener">See my resume ↗</a></p>' : '') +
      '<dl class="about-links">' + (a.links || []).map(function (l) { return '<div><dt class="mono">' + esc(l[0]) + '</dt><dd><a href="' + esc(l[2]) + '" target="_blank" rel="noopener">' + esc(l[1]) + '</a></dd></div>'; }).join('') + '</dl></div>' +
      (a.photo ? '<figure class="about-photo"><img src="' + esc(a.photo.src) + '" alt="' + esc(a.photo.alt) + '"></figure>' : '') + '</div>';
    document.getElementById('about-page').innerHTML = out;
    [].forEach.call(document.querySelectorAll('a[href$="Resume-Han-Zhang.pdf"]'), function (el) { if (a.resume) el.setAttribute('href', a.resume); });
  }

  function block(b) {
    var body = '', paras = (b.paragraphs || []).map(function (t) { return '<p>' + rich(t) + '</p>'; }).join('');
    var cap = b.caption ? '<p class="mono caption"' + (b.label ? ' style="margin:12px 0 0"' : '') + '>' + rich(b.caption) + '</p>' : '';
    if (b.type === 'text') body = '<div>' + (b.big ? '<p class="big">' + rich(b.big) + '</p>' : '') + paras + '</div>';
    else if (b.type === 'steps') body = '<ol class="steps">' + (b.items || []).map(function (x) { return '<li><div><b>' + esc(x[0]) + '</b>' + rich(x[1]) + '</div></li>'; }).join('') + '</ol>';
    else if (b.type === 'stats') body = '<div><ul class="finds">' + (b.items || []).map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span class="t">' + esc(x[1]) + '</span><span class="mono">' + esc(x[2]) + '</span></li>'; }).join('') + '</ul>' + (paras ? '<div style="margin-top:24px">' + paras + '</div>' : '') + '</div>';
    else if (b.type === 'mixed') body = '<div class="mixed">' + (b.content || []).map(function (c) {
      function fig(m) { return '<figure class="shot"><div class="plate"><img src="' + esc(m.src) + '" alt="' + esc(m.alt) + '" loading="lazy"></div>' + (m.caption ? '<figcaption class="mono">' + rich(m.caption) + '</figcaption>' : '') + '</figure>'; }
      if (c.h) return '<h3 class="sub">' + rich(c.h) + '</h3>';
      if (c.big) return '<p class="big">' + rich(c.big) + '</p>';
      if (c.video) return video(c.video);
      if (c.slot) return '<div class="slot mono">' + esc(c.slot) + '</div>';
      if (c.table) return '<div class="tablewrap"><table class="dtable"><thead><tr>' + c.table.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + c.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      if (c.code) return '<pre class="code">' + esc(c.code) + '</pre>';
      if (c.game) return game(c.game);
      if (c.p) return '<p>' + rich(c.p) + '</p>';
      if (c.ul) return '<ul class="plain">' + c.ul.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>';
      if (c.img) return fig(c.img);
      if (c.imgs) return '<div class="shots">' + c.imgs.map(fig).join('') + '</div>';
      return '';
    }).join('') + '</div>';
    else if (b.type === 'list') body = '<ul class="plain">' + (b.items || []).map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>';
    else if (b.type === 'refs') body = '<ul class="refs mono">' + (b.items || []).map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>';
    else if (b.type === 'slot') body = '<div class="slot mono">' + esc(b.text) + '</div>';
    else if (b.type === 'figure') body = '<div><figure class="plate"><div class="frame">' + media({ fig: b.fig, alt: b.alt }) + '</div></figure>' + cap + '</div>';
    else if (b.type === 'image') body = '<div class="hero-media"><figure class="plate"><img src="' + esc(b.src) + '" alt="' + esc(b.alt) + '" loading="lazy"></figure>' + cap + '</div>';
    else if (b.type === 'video' && b.youtube) body = '<div class="hero-media">' + video(b) + cap + '</div>';
    else if (b.type === 'video') body = '<div><figure class="plate"><video src="' + esc(b.src) + '" controls muted loop playsinline></video></figure>' + cap + '</div>';
    if (!b.label) return body;
    return '<section class="sec"' + (b.id ? ' id="' + esc(b.id) + '"' : '') + '><h2 class="mono eyebrow"><button type="button" class="fold" aria-expanded="true"><span class="fold-mark" aria-hidden="true"></span>' + esc(b.label) + '</button></h2><div class="sec-body"><div class="sec-inner">' + body + '</div></div></section>';
  }

  // A highlighted notice between the description and the first block (page.update in projects.js), e.g. a conference acceptance.
  function updateBox(u) {
    var links = (u.links || []).map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join('');
    return '<aside class="update"><p class="update-label">' + esc(u.label || 'Update') + '</p><p>' + rich(u.text) + '</p>' + (links ? '<p class="update-links">' + links + '</p>' : '') + '</aside>';
  }

  function renderProject(p) {
    var sec = (isExp(p) ? D.projects.filter(isExp) : mainProjects()).filter(function (q) { return !q.soon; }), i = sec.indexOf(p), pg = p.page, next = sec[(i + 1) % sec.length];
    var back = isExp(p) ? [L('experiments'), '← All experiments'] : [L('works'), '← All work'];
    var out = '<h1 class="page-title">' + esc(p.title) + '</h1>' + (pg.lede ? '<p class="page-lede">' + rich(pg.lede) + '</p>' : '');
    var tagCell = p.tags && p.tags.length ? '<div><dt class="mono">Tags</dt><dd><ul class="tags">' + p.tags.map(function (t) { return '<li>#' + esc(t) + '</li>'; }).join('') + '</ul></dd></div>' : '';
    if ((pg.meta && pg.meta.length) || tagCell) out += '<dl class="meta">' + (pg.meta || []).map(function (m) { return '<div><dt class="mono">' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + tagCell + '</dl>';
    if (pg.description) out += String(pg.description).split(/\n\n+/).map(function (t) { return '<p class="page-desc">' + rich(t) + '</p>'; }).join('');
    if (pg.links && pg.links.length) out += '<p class="page-links">' + pg.links.map(function (l) { return String(l[1]).charAt(0) === '@' ? '<a class="cta mono" href="' + L(esc(p.id)) + '" data-scroll="' + esc(l[1].slice(1)) + '">' + esc(l[0]) + ' ↓</a>' : '<a class="cta mono" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join('') + '</p>';
    if (pg.update) out += updateBox(pg.update);
    out += (pg.blocks || []).map(block).join('');
    out += '<div class="next mono"><a href="' + back[0] + '">' + back[1] + '</a>' + (next && next !== p ? '<a ' + href(next) + '>Next: ' + esc(next.title) + (next.page ? ' →' : ' ↗') + '</a>' : '') + '</div>';
    document.getElementById('project').innerHTML = out;
  }

  // ---------- Canvases ----------
  var items = [];
  function collect() {
    items = [].slice.call(document.querySelectorAll('canvas[data-fig]')).map(function (c) {
      return { c: c, x: c.getContext('2d'), f: figs[c.getAttribute('data-fig')], w: 0, h: 0 };
    });
  }
  function size(it) {
    var b = it.c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (!b.width || !b.height) { it.w = 0; return; }
    it.w = b.width; it.h = b.height;
    it.c.width = Math.round(b.width * d); it.c.height = Math.round(b.height * d);
    it.x.setTransform(d, 0, 0, d, 0, 0);
  }
  function draw(it, t) { if (it.w && it.f) { try { it.f(it.x, it.w, it.h, t); } catch (e) {} } }
  function all(t) { items.forEach(function (it) { size(it); draw(it, t); }); }

  // ---------- Views, routed on the path (hanzhang.info/<id>), or on the hash in previews ----------
  var views = [].slice.call(document.querySelectorAll('[data-view]')), current = null;
  function route(clicked) {
    var h = (location.hash || '').replace('#', ''), proj = null;
    if (PATHS) {
      var seg = decodeURIComponent(location.pathname).replace(/^\/+|\/+$/g, '').replace(/\.html$/, '');
      if (seg && seg !== 'index') h = seg;
    }
    D.projects.forEach(function (p) { if (p.page && p.id === h) proj = p; });
    var name = proj ? 'project' : (h === 'experiments' || h === 'about') ? h : 'home';
    if (PATHS) {
      // One address per view: old #links, /id.html and /id/ all settle on /id (home keeps #works / #contact).
      var path = name === 'home' ? '/' : '/' + h, frag = name === 'home' && (h === 'works' || h === 'contact') ? '#' + h : '';
      if (location.pathname !== path || location.hash !== frag) history.replaceState(history.state, '', path + location.search + frag);
    }
    document.title = proj ? proj.title + ' \u2014 ' + SITE : name === 'experiments' ? 'Experiments \u2014 ' + SITE : name === 'about' ? 'About \u2014 ' + SITE : SITE;
    var key = proj ? 'project:' + h : name, changed = key !== current; current = key;
    if (proj && changed) renderProject(proj);
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    var tabs = [['home', 'Works', L('works')], ['experiments', 'Experiments', L('experiments')], ['about', 'About', L('about')]];
    var c = '';
    if (proj) c = (isExp(proj) ? '<a href="' + L('experiments') + '">Experiments</a>' : '<a href="' + L('works') + '">Works</a>') + '<i>/</i><span class="on" aria-current="page">' + esc(proj.title) + '</span>';
    else c = tabs.map(function (t) { return '<a href="' + t[2] + '"' + (t[0] === name ? ' class="on" aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('<i>·</i>');
    document.getElementById('crumbs').innerHTML = c;
    collect(); all(0);
    var target = name === 'home' && h && h !== 'top' ? document.getElementById(h) : null;
    if (h === 'contact') target = document.getElementById('contact');
    if (target) target.scrollIntoView();
    else if (changed || h === 'top' || clicked === true) window.scrollTo(0, 0);
  }
  renderHome(); renderExperiments(); renderAbout();
  // The fixed links in index.html (logo, name, footer) are written as #top / #about; point them at the right address.
  [].forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) { a.setAttribute('href', L(a.getAttribute('href').slice(1))); });

  // Click the top: it spins, then the archive reloads from the beginning; after reload it spins down and settles.
  (function () {
    var home = document.querySelector('.nav-home');
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function reload() {
      try { sessionStorage.setItem('top-spin', '1'); } catch (e) {}
      try { history.replaceState(null, '', (PATHS ? '/' : location.pathname) + location.search); } catch (e) {}
      try { location.reload(); } catch (e) { location.hash = '#top'; }
    }
    home.addEventListener('click', function (e) {
      e.preventDefault();
      if (home.classList.contains('spinning')) return;
      if (still) { reload(); return; }
      home.classList.remove('settling'); void home.offsetWidth;
      home.classList.add('spinning');
      setTimeout(reload, 820);
    });
    try {
      if (sessionStorage.getItem('top-spin')) {
        sessionStorage.removeItem('top-spin');
        if (!still) { home.classList.add('settling'); setTimeout(function () { home.classList.remove('settling'); }, 1200); }
      }
    } catch (e) {}
  })();

  var navEl = document.querySelector('.nav');
  function glass() { navEl.classList.toggle('is-glass', (window.pageYOffset || document.documentElement.scrollTop) > 8); }
  window.addEventListener('scroll', glass, { passive: true }); glass();
  // Strip tracking parameters (Instagram / Facebook / Google add utm_*, fbclid etc.) from the address bar.
  // Only the visible URL changes; the page does not reload and the #project part is kept.
  (function cleanUrl() {
    if (!window.URLSearchParams || !history.replaceState || !location.search) return;
    var q = new URLSearchParams(location.search), keys = [], changed = false;
    q.forEach(function (v, k) { keys.push(k); });
    keys.forEach(function (k) {
      if (/^(utm_.+|fbclid|gclid|dclid|msclkid|igshid|igsh|mc_cid|mc_eid|_ga)$/i.test(k)) { q.delete(k); changed = true; }
    });
    if (!changed) return;
    var rest = q.toString();
    history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  })();
  // The intro paragraph on the home page matches the width of the featured card below it.
  (function heroWidth() {
    var d = document.getElementById('hero-desc'), grid = document.getElementById('grid');
    if (!d || !grid) return;
    function sync() { var f = grid.querySelector('.feature'); if (f && f.offsetWidth) d.style.maxWidth = f.offsetWidth + 'px'; }
    if (window.ResizeObserver) new ResizeObserver(sync).observe(grid); else window.addEventListener('resize', sync);
    sync();
  })();
  function setFold(sec, folded) {
    if (!sec) return;
    sec.classList.toggle('is-folded', folded);
    var b = sec.querySelector('.fold'), body = sec.querySelector('.sec-body');
    if (b) b.setAttribute('aria-expanded', String(!folded));
    if (body) { if (folded) body.setAttribute('inert', ''); else body.removeAttribute('inert'); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var g = t.closest('[data-game]');
    if (g) {
      var f = document.createElement('figure'), fr = document.createElement('iframe');
      f.className = 'plate embed'; fr.src = g.getAttribute('data-game'); fr.title = 'Playable game';
      fr.setAttribute('allow', 'autoplay; fullscreen *; gamepad'); fr.setAttribute('allowfullscreen', '');
      f.appendChild(fr); g.parentNode.replaceChild(f, g); return;
    }
    var fb = t.closest('.fold');
    if (fb) { setFold(fb.closest('.sec'), !fb.closest('.sec').classList.contains('is-folded')); return; }
    var sc = t.closest('[data-scroll]');
    if (sc) {
      e.preventDefault();
      var el = document.getElementById(sc.getAttribute('data-scroll')); if (!el) return;
      if (el.classList.contains('is-folded')) setFold(el, false);
      // lazy images above the target would load mid-scroll and push it down, so load them first
      var imgs = [].slice.call(document.querySelectorAll('img[loading="lazy"]')).filter(function (im) { return im.compareDocumentPosition(el) & 4; });
      imgs.forEach(function (im) { im.loading = 'eager'; });
      var ready = Promise.all(imgs.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; }));
      Promise.race([ready, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
        var done = false, fix = function () { if (done) return; done = true; window.removeEventListener('scrollend', fix); if (Math.abs(el.getBoundingClientRect().top - 72) > 6) el.scrollIntoView({ block: 'start' }); };
        window.addEventListener('scrollend', fix); setTimeout(fix, 1600);
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  });
  // On the live site, links between views change the address without reloading the page.
  if (PATHS) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.target || a.hasAttribute('download')) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || /\.(?!html$)\w+$/.test(u.pathname)) return; // other sites, mailto and files (the résumé PDF) open normally
      e.preventDefault();
      var to = u.pathname + u.search + u.hash;
      if (to !== location.pathname + location.search + location.hash) history.pushState(null, '', to);
      route(true);
    });
    window.addEventListener('popstate', route);
  }
  window.addEventListener('hashchange', route);
  route();

  window.addEventListener('resize', function () { all(0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { all(0); });

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Water ripples on the background, as on the original site.
  if (!still && window.jQuery && jQuery.fn.ripples) {
    try {
      var $bg = jQuery('.bg');
      // Large, soft, clearly visible: low resolution spreads each wave wide; wide drops with a firmer push.
      $bg.ripples({ resolution: 160, dropRadius: 34, perturbance: 0.016, interactive: false });
      document.addEventListener('mousemove', function (e) {
        var r = Math.random();
        try {
          if (r > 0.86 && r <= 0.93) $bg.ripples('drop', e.clientX, e.clientY, 34, 0.014);
          else if (r > 0.93 && r <= 0.96) $bg.ripples('drop', e.clientX, e.clientY, 20, 0.008);
        } catch (err) {}
      });
    } catch (err) {}
  }
  if (!still) {
    var start = performance.now();
    (function loop(now) {
      var t = (now - start) / 1000;
      items.forEach(function (it) { draw(it, t); });
      requestAnimationFrame(loop);
    })(start);
  }
})();
