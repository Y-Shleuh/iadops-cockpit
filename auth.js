(function () {
  if (sessionStorage.getItem('iadops-auth') === '1') return;

  /* Le calque reprend les jetons de theme.css : il suit donc le thème clair
     ou sombre posé par le script de tête, sans palette en dur. */
  var style = document.createElement('style');
  style.textContent = [
    '#auth-gate{position:fixed;inset:0;z-index:99999;background:var(--bg);color:var(--fg);',
      'display:flex;align-items:center;justify-content:center;font-family:var(--f-b);',
      'animation:authIn .5s var(--ease) both}',
    '@keyframes authIn{from{opacity:0}to{opacity:1}}',
    '#auth-grid{position:absolute;inset:0;pointer-events:none;',
      'background-image:linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(to bottom,var(--grid) 1px,transparent 1px);',
      'background-size:96px 134px;',
      '-webkit-mask-image:radial-gradient(120% 70% at 50% 50%,#000 10%,transparent 75%);',
      'mask-image:radial-gradient(120% 70% at 50% 50%,#000 10%,transparent 75%)}',
    '#auth-box{position:relative;width:100%;max-width:420px;padding:0 24px;text-align:center}',
    '#auth-logo{height:26px;margin-bottom:40px;filter:var(--logo);transition:filter .2s linear}',
    '#auth-kick{font-family:var(--f-t);font-size:12px;letter-spacing:.24em;text-transform:uppercase;',
      'color:var(--third);display:inline-flex;align-items:center;gap:12px;margin-bottom:16px}',
    '#auth-kick i{width:7px;height:7px;border-radius:50%;background:var(--accent);',
      'box-shadow:0 0 14px var(--accent);animation:authPing 2.4s ease-in-out infinite}',
    '@keyframes authPing{0%,100%{opacity:1}50%{opacity:.35}}',
    '#auth-title{font-family:var(--f-d);font-weight:900;font-size:clamp(38px,6vw,58px);',
      'line-height:.94;letter-spacing:-.03em;margin-bottom:12px}',
    '#auth-sub{color:var(--fg3);font-size:15px;margin-bottom:34px}',
    '#auth-input{width:100%;padding:16px 18px;border-radius:14px;border:1px solid var(--line);',
      'background:var(--surf);color:var(--fg);font-family:var(--f-t);font-size:16px;outline:none;',
      'letter-spacing:.3em;text-align:center;transition:border-color .25s,background .25s}',
    '#auth-input::placeholder{color:var(--fg3);letter-spacing:.12em}',
    '#auth-input:focus{border-color:var(--accent);background:var(--surf2)}',
    '#auth-btn{margin-top:14px;width:100%;height:54px;border-radius:999px;border:none;',
      'background:var(--accent);color:var(--accent-ink);font-family:var(--f-b);font-size:15px;',
      'font-weight:600;cursor:pointer;',
      'transition:transform .3s var(--ease),box-shadow .3s,filter .25s}',
    '#auth-btn:hover{transform:translateY(-3px);box-shadow:0 16px 38px -14px var(--accent)}',
    '#auth-err{color:var(--bad);font-family:var(--f-t);font-size:12px;letter-spacing:.1em;',
      'text-transform:uppercase;margin-top:14px;min-height:18px}',
    '#auth-gate.shake #auth-box{animation:authShake .4s}',
    '@keyframes authShake{10%,90%{transform:translateX(-2px)}30%,70%{transform:translateX(5px)}50%{transform:translateX(-5px)}}',
    '@media(prefers-reduced-motion:reduce){#auth-gate,#auth-kick i,#auth-gate.shake #auth-box{animation:none}#auth-btn:hover{transform:none}}'
  ].join('');
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.id = 'auth-gate';
  overlay.innerHTML =
    '<div id="auth-grid"></div>' +
    '<div id="auth-box">' +
      '<img id="auth-logo" src="assets/logo-mobsuccess-white.png" alt="Mobsuccess">' +
      '<div id="auth-kick"><i></i>Accès réservé à l\'équipe</div>' +
      '<div id="auth-title">Cockpit iAdOps</div>' +
      '<div id="auth-sub">Entrez le mot de passe pour accéder au cockpit.</div>' +
      '<input id="auth-input" type="password" placeholder="Mot de passe" autocomplete="current-password">' +
      '<button id="auth-btn">Accéder</button>' +
      '<div id="auth-err"></div>' +
    '</div>';
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  var input = document.getElementById('auth-input');
  var err   = document.getElementById('auth-err');

  function check() {
    if (input.value === atob('cmF0ZG9wcw==')) {
      sessionStorage.setItem('iadops-auth', '1');
      overlay.remove();
      document.body.style.overflow = '';
    } else {
      err.textContent = 'Mot de passe incorrect.';
      input.value = '';
      input.focus();
      overlay.classList.remove('shake');
      void overlay.offsetWidth;
      overlay.classList.add('shake');
    }
  }

  document.getElementById('auth-btn').addEventListener('click', check);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
  input.focus();
})();
