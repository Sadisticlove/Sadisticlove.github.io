// 우주 배경: 떠다니는 별먼지
(() => {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.id = 'space'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const colors = ['255,255,255', '255,255,255', '190,210,255', '255,225,180', '215,190,255'];
  let w, h, stars = [];
  function make(){
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
    const star = (px, py, r, a) => ({x:px, y:py, r, a, c:colors[Math.random()*colors.length|0], vx:rnd(.02,.12), vy:rnd(-.06,.02), p:rnd(0,6.3)});
    const n = Math.min(w * h / 3500, 450);
    stars = Array.from({length:n}, () => star(rnd(0,w), rnd(0,h), rnd(.3,1.4), rnd(.25,.9)));
    // 별무리: 대각선 띠를 따라 모인 미세한 먼지
    for (let i = 0; i < n * 6; i++) {
      const t = Math.random(), off = (Math.random() + Math.random() + Math.random() - 1.5) * h * .17;
      stars.push(star(t * w, h * (.85 - .7 * t) + off, rnd(.3,.9), rnd(.2,.7)));
    }
  }
  function draw(time){
    x.clearRect(0, 0, w, h);
    for (const s of stars) {
      if (!still) { s.x = (s.x + s.vx * s.r + w) % w; s.y = (s.y + s.vy * s.r + h) % h; }
      const a = still ? s.a : s.a * (.7 + .3 * Math.sin(time / 900 + s.p));
      x.fillStyle = `rgba(${s.c},${a})`; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.3); x.fill();
      if (s.r > 1.2) { x.fillStyle = `rgba(${s.c},${a * .12})`; x.beginPath(); x.arc(s.x, s.y, s.r * 4, 0, 6.3); x.fill(); }
    }
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener('resize', () => { make(); if (still) draw(0); });
  make(); draw(0);
})();
