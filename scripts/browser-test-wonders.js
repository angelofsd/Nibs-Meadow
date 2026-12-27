// Plays through each several-step surprise with real touch events. Paste after browser-test-helpers.js.
window.look = x => { S.view.centre(x); S.view.speed = 0; sim(.3); draw(); };
window.all = id => S.actors.filter(a => a.def.id === id);
window.mid = a => { const [x, y] = a.centre; return scr(x, y); };
window.tapA = a => tapAt(...mid(a));
window.dragTo = (a, wx, wy, t = .5) => { const [x, y] = mid(a), [u, v] = scr(wx, wy); drag(x, y, u, v, 1, t); };
/** Put a thing to wear on somebody by dragging it there. */
window.dress = (item, who) => { const w = typeof who === 'string' ? get(who) : who, a = typeof item === 'string' ? S.actors.find(o => o.def.id === item && !o.wornBy) : item; look(w.x); a.x = w.x + 170; a.y = Math.min(770, w.y + 60); a.lift = 0; S.still(a); sim(.1); const [cx, cy] = w.centre; dragTo(a, cx, cy); sim(.3); return w.worn.map(o => o.def.id); };
