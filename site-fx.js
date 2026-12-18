/* 全站背景特效层：粒子（光尘 + 小太阳 + 流星）、旋转极光漩涡、鼠标光斑、卡片流光边框、按钮扫光。
   只负责"加气氛"，不改任何页面结构与文字；prefers-reduced-motion 时整体不启用。 */
(function () {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('site-fx-canvas')) return;

    var css = document.createElement('style');
    css.id = 'site-fx-css';
    css.textContent = [
      '@property --fxang{syntax:"<angle>";initial-value:0deg;inherits:false}',
      '#site-fx-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}',
      '.fx-swirl{position:fixed;left:50%;top:38%;width:1500px;height:1500px;margin:-750px 0 0 -750px;border-radius:50%;filter:blur(90px);opacity:.3;pointer-events:none;z-index:0;',
      'background:conic-gradient(from 0deg, rgba(217,168,62,.5), rgba(124,92,255,.42) 25%, rgba(46,230,176,.3) 50%, rgba(217,168,62,.45) 75%, rgba(217,168,62,.5));',
      '-webkit-mask-image:radial-gradient(circle,#000 18%, rgba(0,0,0,.35) 46%, transparent 66%);mask-image:radial-gradient(circle,#000 18%, rgba(0,0,0,.35) 46%, transparent 66%);',
      'animation:fxSpin 52s linear infinite}',
      '@keyframes fxSpin{to{transform:rotate(360deg)}}',
      '#fx-spot{position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(520px circle at var(--fx-x,50%) var(--fx-y,40%), rgba(255,220,140,.06), rgba(255,220,140,0) 62%)}',
      'body > header, body > .wrap, body > main{position:relative;z-index:1}',
      '.app::after,.item::after,.card::after{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;pointer-events:none;',
      'background:conic-gradient(from var(--fxang), rgba(255,233,164,0) 0deg, rgba(255,233,164,0) 240deg, rgba(255,236,175,.9) 300deg, rgba(255,210,110,.85) 322deg, rgba(255,233,164,0) 360deg);',
      '-webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);-webkit-mask-composite:xor;',
      'mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);mask-composite:exclude;animation:fxAng 8s linear infinite}',
      '@keyframes fxAng{to{--fxang:360deg}}',
      '.item{transition:transform .18s, border-color .18s}',
      '.item:hover{transform:translateY(-3px)}',
      '.dl,.buy,.btn-main{position:relative;overflow:hidden}',
      '.dl::after,.buy::after,.btn-main::after{content:"";position:absolute;top:0;left:-70%;width:40%;height:100%;',
      'background:linear-gradient(105deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-18deg);animation:fxSweep 4.2s ease-in-out infinite;pointer-events:none}',
      '@keyframes fxSweep{0%{left:-70%}45%{left:140%}100%{left:140%}}',
      '@media (prefers-reduced-motion: reduce){.fx-swirl,#site-fx-canvas,#fx-spot{display:none}}'
    ].join('\n');
    document.head.appendChild(css);

    var swirl = document.createElement('div');
    swirl.className = 'fx-swirl';
    swirl.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(swirl, document.body.firstChild);

    var spot = document.createElement('div');
    spot.id = 'fx-spot';
    spot.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(spot, document.body.firstChild);

    var c = document.createElement('canvas');
    c.id = 'site-fx-canvas';
    c.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(c, document.body.firstChild);

    var ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.max(1, Math.floor(W * dpr));
      c.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function rnd(a, b) { return a + Math.random() * (b - a); }

    var dust = [], suns = [], shots = [];
    for (var i = 0; i < 80; i++) {
      dust.push({
        x: Math.random(), y: Math.random(),
        r: rnd(0.6, 2.1), a: rnd(0.14, 0.55),
        vy: rnd(-0.00005, -0.0002), ph: rnd(0, 6.28), sw: rnd(0.00004, 0.00012),
        tw: rnd(0.6, 1.6)
      });
    }
    function spawnSun(init) {
      suns.push({
        x: rnd(0.06, 0.94), y: init ? rnd(0, 1) : 1.08,
        r: rnd(2, 5), vy: rnd(-0.00015, -0.0004),
        rot: rnd(0, 6.28), vrot: rnd(-0.0006, 0.0006), a: rnd(0.3, 0.75)
      });
    }
    for (var s = 0; s < 6; s++) spawnSun(true);
    function spawnShot() {
      var fromLeft = Math.random() < 0.5;
      shots.push({
        x: fromLeft ? rnd(-0.02, 0.25) : rnd(0.75, 1.02),
        y: rnd(-0.05, 0.3),
        vx: (fromLeft ? 1 : -1) * rnd(0.0009, 0.0016),
        vy: rnd(0.0005, 0.0009),
        life: 1, len: rnd(70, 150)
      });
    }

    function drawDust(p, t) {
      var x = p.x * W + Math.sin(t * 0.0003 * p.tw + p.ph) * 24;
      var y = p.y * H;
      var a = p.a * (0.55 + 0.45 * Math.sin(t * 0.001 * p.tw + p.ph));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,224,150,' + Math.max(0, a).toFixed(3) + ')';
      ctx.arc(x, y, p.r, 0, 6.2832);
      ctx.fill();
    }

    function drawSun(p) {
      var x = p.x * W, y = p.y * H, r = p.r, a = p.a;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 4);
      g.addColorStop(0, 'rgba(255,220,130,' + (0.32 * a).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r * 4, 0, 6.2832); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(p.rot);
      ctx.strokeStyle = 'rgba(255,214,120,' + (0.8 * a).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.8, r * 0.2);
      ctx.lineCap = 'round';
      for (var i = 0; i < 8; i++) {
        var ang = i * Math.PI / 4;
        var r1 = r * 1.35, r2 = r * (i % 2 ? 1.7 : 1.95);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
        ctx.stroke();
      }
      var cg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
      cg.addColorStop(0, 'rgba(255,248,208,' + a.toFixed(3) + ')');
      cg.addColorStop(1, 'rgba(232,160,52,' + a.toFixed(3) + ')');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    var last = 0;
    function frame(t) {
      if (t - last < 34) { requestAnimationFrame(frame); return; }
      var dt = Math.min(64, t - last); last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dust.length; i++) {
        var p = dust[i];
        p.y += p.vy * dt;
        if (p.y < -0.03) { p.y = 1.03; p.x = Math.random(); }
        drawDust(p, t);
      }
      for (var j = suns.length - 1; j >= 0; j--) {
        var u = suns[j];
        u.y += u.vy * dt; u.rot += u.vrot * dt;
        if (u.y < -0.08) { suns.splice(j, 1); spawnSun(false); continue; }
        drawSun(u);
      }
      if (Math.random() < 0.0022 && suns.length < 10) spawnSun(false);
      if (Math.random() < 0.006 && shots.length < 2) spawnShot();
      for (var k = shots.length - 1; k >= 0; k--) {
        var sh = shots[k];
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt * 0.0011;
        if (sh.life <= 0 || sh.x < -0.3 || sh.x > 1.3 || sh.y > 1.2) { shots.splice(k, 1); continue; }
        var hx = sh.x * W, hy = sh.y * H;
        var sp = Math.sqrt(sh.vx * sh.vx + sh.vy * sh.vy);
        var ex = hx - sh.vx / sp * sh.len, ey = hy - sh.vy / sp * sh.len;
        var lg = ctx.createLinearGradient(hx, hy, ex, ey);
        lg.addColorStop(0, 'rgba(255,246,214,' + (0.85 * sh.life).toFixed(3) + ')');
        lg.addColorStop(1, 'rgba(255,220,150,0)');
        ctx.strokeStyle = lg; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    window.addEventListener('mousemove', function (e) {
      document.documentElement.style.setProperty('--fx-x', e.clientX + 'px');
      document.documentElement.style.setProperty('--fx-y', e.clientY + 'px');
    }, { passive: true });
  } catch (err) {}
})();
