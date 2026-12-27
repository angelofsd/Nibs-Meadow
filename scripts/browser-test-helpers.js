// Test helpers, pasted into the browser during development only.
game.loop.stop(); window.S = game.scene.getScene('pond'); window.tt = performance.now(); window.errs = [];
addEventListener('error', e => errs.push(e.message)); { const oe = console.error; console.error = (...a) => { errs.push(a.map(String).join(' ')); oe(...a); }; }
window.sim = s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { tt += 1000 / 60; game.scene.update(tt, 1000 / 60); } };
window.draw = () => game.step(performance.now(), 1000 / 60);
window.get = id => S.actors.find(a => a.def.id === id);
window.scr = (x, y) => [(x - S.view.left) * S.view.zoom, (y - S.view.top) * S.view.zoom];
// real touch events, several fingers at once
{ const live = new Map(), cv = game.canvas;
  const send = (type, ch) => { const mk = i => new Touch({ identifier: i, target: cv, clientX: live.get(i)[0], clientY: live.get(i)[1], pageX: live.get(i)[0], pageY: live.get(i)[1] }); const gone = type === 'touchend' || type === 'touchcancel'; const all = [...live.keys()].filter(i => !(gone && ch.includes(i))).map(mk); cv.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: all, targetTouches: all, changedTouches: ch.map(mk) })); if (gone) ch.forEach(i => live.delete(i)); };
  window.finger = { down: (i, x, y) => { live.set(i, [x, y]); send('touchstart', [i]); }, move: (i, x, y) => { live.set(i, [x, y]); send('touchmove', [i]); }, up: i => send('touchend', [i]), cancel: i => send('touchcancel', [i]) };
}
window.tapAt = (x, y, i = 1) => { finger.down(i, x, y); sim(.05); finger.up(i); sim(.03); };
window.drag = (x0, y0, x1, y1, i = 1, t = .5) => { finger.down(i, x0, y0); sim(.03); for (let k = 1; k <= 20; k++) { finger.move(i, x0 + (x1 - x0) * k / 20, y0 + (y1 - y0) * k / 20); sim(t / 20); } finger.up(i); sim(.02); };
window.sheet = (list, cols = 6, cw = 213, ch = 200, span = 300) => { document.getElementById('sh')?.remove(); const c = document.createElement('canvas'); c.id = 'sh'; c.width = 1280; c.height = 800; c.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff'; document.body.append(c); const g = c.getContext('2d');
  list.forEach(([id, r, t, dy = 0, sp = span], i) => { const a = get(id); if (!a) return; a.stop(); if (a.def.shy) a.setMood({ form: 'whole' }); S.view.centre(a.root.x); S.view.speed = 0; sim(.05); a.play(r); sim(t * S.host.reactions[r].time); draw(); const z = S.view.zoom, cx = (a.root.x - S.view.left) * z, cy = (a.y - S.view.top) * z - sp * .42 + dy, h = sp * ch / cw; g.drawImage(game.canvas, cx - sp / 2, cy - h / 2, sp, h, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); g.fillText(id + ' ' + r, (i % cols) * cw + 4, Math.floor(i / cols) * ch + 14); }); };
