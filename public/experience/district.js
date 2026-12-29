// The small map of Wang Sam Mo: six tambons and their villages. A tap flies there, a dot shows where the camera is.
// It drives the engine through its own buttons and search box, so names, captions and the hour follow as usual.
{
  const { tambons, villages } = self.DISTRICT;
  const $ = (i) => document.getElementById(i);
  const svg = (tag, attrs = {}, text = '') => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    e.textContent = text;
    return e;
  };
  const points = tambons.flatMap((t) => t.rings.flat());
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const west = Math.min(...xs) - 600, east = Math.max(...xs) + 600, south = Math.min(...ys) - 600, north = Math.max(...ys) + 600;
  const unit = (east - west) / 200; // metres in one pixel of the drawing

  const box = document.createElement('section');
  box.id = 'district';
  box.setAttribute('aria-label', 'แผนที่ 6 ตำบล อำเภอวังสามหมอ');
  const title = document.createElement('h2'), here = document.createElement('p');
  title.textContent = 'อ.วังสามหมอ · 6 ตำบล';
  const map = svg('svg', { viewBox: `${west} ${-north} ${east - west} ${north - south}`, role: 'group' });

  const press = (el, label, act) => {
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', label);
    el.addEventListener('click', act);
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      e.stopPropagation();
      act();
    });
  };
  const done = () => {
    if (document.body.classList.contains('go')) $('goto').click(); // the sheet makes room for the picture
  };
  const shapes = tambons.map((t) => {
    const d = t.rings.map((r) => 'M' + r.map(([x, y]) => `${x} ${-y}`).join('L') + 'Z').join('');
    const path = svg('path', { d, class: 'tambon', 'data-id': t.id });
    press(path, 'บินไป ต.' + t.name, () => {
      document.querySelector(`#places button[data-id="${t.id}"]`)?.click();
      done();
    });
    map.append(path);
    return path;
  });
  for (const t of tambons)
    map.append(svg('text', { x: t.at[0], y: -t.at[1], 'font-size': 10 * unit, 'aria-hidden': 'true' }, t.name));
  for (const [name, x, y] of villages) {
    const dot = svg('g', { class: 'village' });
    dot.append(svg('title', {}, name), svg('circle', { cx: x, cy: -y, r: 5 * unit, class: 'reach' }), svg('circle', { cx: x, cy: -y, r: 1.8 * unit }));
    press(dot, 'บินไป ' + name, () => {
      const q = $('q');
      q.value = name;
      q.dispatchEvent(new Event('input'));
      q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      done();
    });
    map.append(dot);
  }
  const eye = svg('path', { class: 'eye', d: 'M0 -9L5.5 6L0 3L-5.5 6Z', 'aria-hidden': 'true' });
  map.append(eye);
  box.append(title, map, here);

  const inside = (ring, x, y) => ring.reduce((odd, [ax, ay], i) => {
    const [bx, by] = ring[(i || ring.length) - 1];
    return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd;
  }, false);
  const follow = () => {
    const m = B.E.camera.matrixWorld.elements; // position in 12..14, the way it looks is minus 8..10
    const x = m[12], y = -m[14], turn = (Math.atan2(-m[8], m[10]) * 180) / Math.PI;
    eye.setAttribute('transform', `translate(${x} ${-y}) rotate(${turn}) scale(${unit})`);
    const at = tambons.findIndex((t) => t.rings.some((r) => inside(r, x, y)));
    shapes.forEach((s, i) => s.classList.toggle('here', i === at));
    const words = at < 0 ? 'กล้องอยู่นอกเขตอำเภอ' : 'กล้องอยู่ที่ ต.' + tambons[at].name;
    if (here.textContent !== words) here.textContent = words;
  };

  // a card in the corner where there is room, otherwise on top of the sheet of places
  const wide = matchMedia('(min-width: 900px) and (min-height: 600px)');
  const place = () => {
    box.classList.toggle('card', wide.matches);
    if (wide.matches) document.body.append(box);
    else $('go').insertBefore(box, $('scenes'));
  };
  addEventListener('city-ready', () => {
    place();
    wide.addEventListener('change', place);
    follow();
    setInterval(follow, 250);
  }, { once: true });
}
