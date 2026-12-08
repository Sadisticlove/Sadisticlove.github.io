// 전용 커서: 모서리 괄호 + 점, 메뉴 위에서는 그 모양대로 확장, 별가루 잔상
(() => {
  if (!matchMedia('(pointer: fine)').matches || !HTMLElement.prototype.showPopover) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SIZE = 30, TARGETS = 'a,button,.check,select,input[type=file],input[type=checkbox]', TEXT = 'textarea,pre,input:not([type=file]):not([type=checkbox])';
  const layer = document.createElement('div');
  layer.id = 'fx'; layer.popover = 'manual'; layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<canvas></canvas><div class="frame"><i></i><i></i><i></i><i></i></div><div class="dot"></div>';
  document.body.append(layer);
  const [canvas, frame, dot] = layer.children, ctx = canvas.getContext('2d');
  let mx = -100, my = -100, lx = mx, ly = my, seen = false, dirty = false;
  let box = {x:mx, y:my, w:SIZE, h:SIZE}, dust = [];
  const raise = () => { if (layer.matches(':popover-open')) layer.hidePopover(); layer.showPopover(); };
  function resize(){
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const colors = ['255,255,255', '214,200,255', '255,208,232', '190,215,255'];
  function spawn(x, y){
    dust.push({x:x + rnd(-9,9), y:y + rnd(-9,9), vx:rnd(-.25,.25), vy:rnd(-.1,.45), r:rnd(.5,1.7), life:1, fade:rnd(.012,.028),
      star:Math.random() < .12, c:colors[Math.random()*colors.length|0]});
    if (dust.length > 260) dust.shift();
  }
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; lx = mx; ly = my; box.x = mx; box.y = my; document.documentElement.classList.add('fx'); raise(); }
    const dist = Math.hypot(mx - lx, my - ly);
    if (!still && dist > 4) {
      for (let i = 0, n = Math.min(dist / 5, 12); i < n; i++) spawn(lx + (mx - lx) * i / n, ly + (my - ly) * i / n);
      lx = mx; ly = my;
    }
  });
  document.documentElement.addEventListener('mouseleave', () => layer.classList.add('away'));
  document.documentElement.addEventListener('mouseenter', () => layer.classList.remove('away'));
  addEventListener('pointerdown', () => frame.classList.add('press'));
  addEventListener('pointerup', () => frame.classList.remove('press'));
  // 팝업이 열려도 커서가 맨 위에 보이도록 다시 올림
  new MutationObserver(list => { if (seen && list.some(m => m.target.tagName === 'DIALOG')) raise(); })
    .observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  addEventListener('resize', resize); resize();
  (function tick(){
    const el = seen && document.elementFromPoint(mx, my);
    const hit = el && el.closest(TARGETS);
    layer.classList.toggle('typing', !!(el && el.closest(TEXT)));
    frame.classList.toggle('lock', !!hit);
    let to = {x:mx, y:my, w:SIZE, h:SIZE};
    if (hit) { const r = hit.getBoundingClientRect(); to = {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width + 12, h:r.height + 10}; }
    for (const k in box) box[k] += (to[k] - box[k]) * (still ? 1 : .22);
    frame.style.width = box.w + 'px'; frame.style.height = box.h + 'px';
    frame.style.translate = `${box.x - box.w/2}px ${box.y - box.h/2}px`;
    dot.style.translate = `${mx - 3}px ${my - 3}px`;
    if (dust.length || dirty) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      dust = dust.filter(p => (p.life -= p.fade) > 0);
      for (const p of dust) {
        p.x += p.vx; p.y += p.vy;
        ctx.fillStyle = `rgba(${p.c},${p.life})`; ctx.beginPath();
        if (p.star) {
          const s = p.r * 4 * p.life;
          ctx.moveTo(p.x, p.y - s);
          for (const [dx, dy] of [[s,0],[0,s],[-s,0],[0,-s]]) ctx.quadraticCurveTo(p.x, p.y, p.x + dx, p.y + dy);
        } else ctx.arc(p.x, p.y, p.r, 0, 6.3);
        ctx.fill();
      }
      dirty = dust.length > 0;
    }
    requestAnimationFrame(tick);
  })();
})();
