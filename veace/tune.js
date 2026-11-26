// Tuning panel for goodboys.life — loaded only with ?tune in the address.
// Drag the sliders, then press "Kopioi arvot" and paste the result to Claude.
// Values are "design pixels": the page scales them to the screen.
(function () {
  var root = document.documentElement;
  function layout() {
    if (matchMedia('(orientation: landscape) and (max-height: 500px)').matches) return 'puhelin vaaka';
    if (matchMedia('(min-width: 760px) and (min-height: 501px)').matches) return 'desktop';
    return 'puhelin';
  }

  var VARS = [
    ['--pad-top',    'Yläreuna',              0, 200],
    ['--text-w',     'Tekstin leveys',      200, 1400],
    ['--text-size',  'Tekstin koko',          8, 28],
    ['--gap-1',      'Väli: teksti → kansi',  0, 300],
    ['--cover',      'Kannen koko',          60, 700],
    ['--veace-size', 'VEACE-koko',           10, 140],
    ['--veace-gap',  'Väli: VEACE → kansi',   0, 120],
    ['--gap-2',      'Väli: kansi → napit',   0, 400],
    ['--btn-w',      'Napin leveys',         60, 300],
    ['--btn-h',      'Napin korkeus',        20, 100],
    ['--btn-gap',    'Napien väli',           0, 120],
    ['--btn-text',   'Napin tekstin koko',    8, 32]
  ];

  var KEY = function () { return 'gb-tune2-' + layout(); };
  function load() { try { return JSON.parse(localStorage.getItem(KEY()) || '{}'); } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY(), JSON.stringify(v)); } catch (e) {} }

  var values = {};
  function apply(name, val) {
    values[name] = val;
    root.style.setProperty(name, String(val));
    save(values);
  }

  var css = document.createElement('style');
  css.textContent =
    '#tune-btn{position:fixed;right:10px;bottom:10px;z-index:99999;font:14px system-ui,sans-serif;' +
    'background:#000;color:#fff;border:0;padding:10px 14px;border-radius:20px;box-shadow:0 2px 8px rgba(0,0,0,.3)}' +
    '#tune{position:fixed;left:0;right:0;bottom:0;z-index:99998;max-height:48vh;overflow:auto;' +
    'background:rgba(255,255,255,.96);border-top:1px solid #000;font:13px system-ui,sans-serif;color:#000;' +
    'padding:10px 12px 64px;display:none}' +
    '#tune.open{display:block}' +
    '#tune h2{font:600 13px system-ui,sans-serif;margin:0 0 8px}' +
    '#tune .row{display:grid;grid-template-columns:9.5em 1fr 3.2em;align-items:center;gap:8px;margin:4px 0}' +
    '#tune input[type=range]{width:100%}' +
    '#tune .val{text-align:right;font-variant-numeric:tabular-nums}' +
    '#tune .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '#tune button{font:13px system-ui,sans-serif;padding:8px 12px;border:1px solid #000;background:#fff;border-radius:4px}' +
    '#tune textarea{width:100%;height:9em;margin-top:8px;font:12px ui-monospace,monospace;display:none}' +
    '@media(min-width:760px){#tune{left:auto;width:380px;max-height:none;top:0;border-top:0;border-left:1px solid #000}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'tune-btn';
  btn.type = 'button';
  btn.textContent = 'Säädöt';
  document.body.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'tune';
  document.body.appendChild(panel);
  btn.onclick = function () {
    panel.classList.toggle('open');
    btn.textContent = panel.classList.contains('open') ? 'Sulje' : 'Säädöt';
  };

  function build() {
    var stored = load();
    values = {};
    root.removeAttribute('style');
    panel.innerHTML = '';

    var h = document.createElement('h2');
    h.textContent = 'Säädöt v5 — ' + layout() + ' ' + innerWidth + '×' + innerHeight;
    panel.appendChild(h);

    VARS.forEach(function (v) {
      var name = v[0];
      var def = parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
      var start = stored[name] != null ? stored[name] : def;
      var row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<label></label><input type="range"><span class="val"></span>';
      row.querySelector('label').textContent = v[1];
      var r = row.querySelector('input');
      var out = row.querySelector('.val');
      r.min = v[2]; r.max = v[3]; r.step = 1; r.value = start;
      out.textContent = start;
      r.oninput = function () { out.textContent = r.value; apply(name, +r.value); };
      panel.appendChild(row);
      if (stored[name] != null) apply(name, start); else values[name] = def;
    });

    var actions = document.createElement('div');
    actions.className = 'actions';
    var copy = document.createElement('button'); copy.type = 'button'; copy.textContent = 'Kopioi arvot';
    var reset = document.createElement('button'); reset.type = 'button'; reset.textContent = 'Palauta oletukset';
    actions.appendChild(copy); actions.appendChild(reset);
    panel.appendChild(actions);
    var ta = document.createElement('textarea');
    ta.readOnly = true;
    panel.appendChild(ta);

    copy.onclick = function () {
      var lines = ['/* ' + layout() + ', näyttö ' + innerWidth + '×' + innerHeight + ' */'];
      VARS.forEach(function (v) { lines.push(v[0] + ': ' + values[v[0]] + ';'); });
      var text = lines.join('\n');
      ta.value = text;
      ta.style.display = 'block';
      ta.select();
      var done = function () { copy.textContent = 'Kopioitu ✓'; setTimeout(function () { copy.textContent = 'Kopioi arvot'; }, 1500); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { try { document.execCommand('copy'); done(); } catch (e) {} });
      } else {
        try { document.execCommand('copy'); done(); } catch (e) {}
      }
    };
    reset.onclick = function () {
      try { localStorage.removeItem(KEY()); } catch (e) {}
      build();
    };
  }

  build();
  var last = layout();
  addEventListener('resize', function () { if (layout() !== last) { last = layout(); build(); } });
})();
