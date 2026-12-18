/* 鼠标拖尾小太阳 —— 全站共用。只在有鼠标的设备上启用，不挡任何点击。 */
(function () {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (document.getElementById('sun-trail')) return;

    var c = document.createElement('canvas');
    c.id = 'sun-trail';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
    document.body.appendChild(c);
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

    var parts = [];
    var raf = null;
    var mx = -999, my = -999, lastT = 0;

    function spawn(x, y, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 0.18 + Math.random() * 0.45;
        parts.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(a) * sp * 0.7,
          vy: Math.sin(a) * sp * 0.7 - 0.22,
          r: 3.6 + Math.random() * 4.2,
          life: 1,
          decay: 0.012 + Math.random() * 0.014,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.07
        });
      }
      if (parts.length > 140) parts.splice(0, parts.length - 140);
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function drawSun(p) {
      var a = Math.max(0, Math.min(1, p.life));
      var r = p.r * (0.55 + 0.45 * a);
      ctx.save();
      ctx.translate(p.x, p.y);

      /* 光晕 */
      ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.2);
      g.addColorStop(0, 'rgba(255,220,130,' + (0.5 * a) + ')');
      g.addColorStop(0.45, 'rgba(246,190,80,' + (0.18 * a) + ')');
      g.addColorStop(1, 'rgba(240,170,50,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.2, 0, 6.2832);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(p.rot);

      /* 光芒 */
      ctx.strokeStyle = 'rgba(255,214,120,' + (0.9 * a) + ')';
      ctx.lineWidth = Math.max(0.9, r * 0.2);
      ctx.lineCap = 'round';
      for (var i = 0; i < 8; i++) {
        var ang = i * Math.PI / 4;
        var r1 = r * 1.32, r2 = r * (i % 2 === 0 ? 1.95 : 1.68);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
        ctx.stroke();
      }

      /* 太阳本体 */
      var cg = ctx.createRadialGradient(-r * 0.32, -r * 0.32, 0, 0, 0, r);
      cg.addColorStop(0, 'rgba(255,248,208,' + a + ')');
      cg.addColorStop(0.55, 'rgba(250,206,110,' + a + ')');
      cg.addColorStop(1, 'rgba(226,150,44,' + a + ')');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      var alive = false;
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 - 0.004;
        p.rot += p.spin;
        p.life -= p.decay;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        alive = true;
        drawSun(p);
      }
      if (alive) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
        ctx.clearRect(0, 0, W, H);
      }
    }

    window.addEventListener('mousemove', function (e) {
      var now = performance.now();
      var dx = e.clientX - mx, dy = e.clientY - my;
      var d = Math.sqrt(dx * dx + dy * dy);
      mx = e.clientX; my = e.clientY;
      if (now - lastT < 16 && d < 8) return;
      lastT = now;
      spawn(e.clientX, e.clientY, d > 45 ? 3 : (d > 12 ? 2 : 1));
    }, { passive: true });

    window.addEventListener('mousedown', function (e) {
      spawn(e.clientX, e.clientY, 10);
    }, { passive: true });
  } catch (err) {}
})();
