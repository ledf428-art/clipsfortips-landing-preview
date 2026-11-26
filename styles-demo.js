// Промо-анимации стилей подписей для плиток выбора стиля: в маленьком «кадре» слова появляются так же, как в готовом ролике
// (слово — ровно в свой момент, несказанных слов на экране нет). Облик стилей — в styles-demo.css.
// styleDemo(id) → { el, fit(), play(), still(), loop }: play() проигрывает фразу один раз, а при loop = true — по кругу; still() — стоп-кадр с готовой фразой.
const K = (t, o) => ({ t, key: true, ...o });
// chunks — группы слов, как их покажет ролик; '/' — перенос строки. step — секунд на слово, hold — пауза после фразы,
// out — за сколько уходит группа (0 — исчезает сразу), fit — какую долю ширины и высоты плитки занимает надпись.
const DEMOS = {
  punch: { chunks: [['НУ', 'ВСЁ'], ['ПОГНАЛИ']], step: 0.32 },
  'hf-broadcast': { chunks: [['ОН', 'ЗАБИРАЕТ', '/', K('РАУНД')]], out: 0.1, fit: [0.8, 0.56] },
  'hf-bubble': { chunks: [['ОЙ,', K('ПРИВЕТ')]], wrap: 'bubble', widths: true, out: 0.08, fit: [0.86, 0.5] },
  'hf-emoji': { chunks: [['МНЕ', '/', K('СТРАШНО', { emoji: '😱' })]], fit: [0.78, 0.76] },
  'hf-fill': { chunks: [['ИДЁМ', '/', 'ДАЛЬШЕ']], fill: true, step: 0.46 },
  'hf-marker': { chunks: [['Вот', K('так'), '/', 'надо']], decor: true },
  'hf-pill': { chunks: [['вот', 'это', 'да']], wrap: 'pill', widths: true, out: 0.08, fit: [0.84, 0.5] },
  'hf-pop': { chunks: [['ЛОВИ', '/', 'МОМЕНТ']], decor: true, out: 0.06 },
  'hf-poster': { chunks: [['ПОЛНЫЙ', '/', K('РАЗНОС')]], poster: true, shake: 0.13, fit: [0.82, 0.6] },
  'hf-rpg': { chunks: [['Смотри,', 'что', K('нашёл')]], rpg: [484, 212], step: 0.3, hold: 1.1, fit: [0.86, 0.62] },
  'hf-slam': { chunks: [['ЕЩЁ'], ['МИНУС'], [K('ПЯТЬ')]], slam: true, shake: 0.14, step: 0.5, hold: 0.05, gap: 0, fit: [0.7, 0.5] },
  'hf-sticker': { chunks: [['ДА', '/', K('ЛАДНО')]], rotate: [-5, 4, -2, 6, -4, 3], fit: [0.76, 0.6] },
  'hf-super': { chunks: [['и', 'тут', 'такой', '/', K('клатч')]], shake: 0.14, step: 0.26 },
  'hf-tri': { chunks: [['ЭТО', '/', K('ПРОВАЛ', { tag: 'bad' })], ['НЕТ,', '/', K('ПОБЕДА', { tag: 'good' })], [K('ТИХО,'), '/', 'ТИХО']] },
};
const FALLBACK = { chunks: [['НОВЫЙ', '/', K('СТИЛЬ')]] }; // стиль, которого здесь ещё нет: белые слова с обводкой
const ENGLISH_CHUNKS = {
  punch: [['ALL', 'RIGHT'], ['LET’S GO']],
  'hf-broadcast': [['HE', 'TAKES', 'THE', '/', K('ROUND')]],
  'hf-bubble': [['OH,', K('HELLO')]],
  'hf-emoji': [['I’M', '/', K('SCARED', { emoji: '😱' })]],
  'hf-fill': [['KEEP', '/', 'GOING']],
  'hf-marker': [['That’s', K('how'), '/', 'it’s done']],
  'hf-pill': [['well', 'look', 'at that']],
  'hf-pop': [['CATCH', '/', 'THIS']],
  'hf-poster': [['TOTAL', '/', K('WIPEOUT')]],
  'hf-rpg': [['Look', 'what I', K('found')]],
  'hf-slam': [['THAT’S'], ['ANOTHER'], [K('FIVE')]],
  'hf-sticker': [['NO', '/', K('WAY')]],
  'hf-super': [['and', 'then', 'a', '/', K('clutch')]],
  'hf-tri': [['TOTAL', '/', K('FAIL', { tag: 'bad' })], ['NO,', 'WE', '/', K('WON', { tag: 'good' })], [K('QUIET,'), '/', 'QUIET']],
};
export const captionStyleCatalog = {
  default: 'punch',
  styles: [
    {"id": "punch", "name": "punch", "label": "Громкий: игра или IRL на весь экран, вебка скруглённым окном, крупные слова по одному-два", "labelEn": "Full-screen gameplay or IRL, a rounded facecam, and large captions one or two words at a time."},
    {"id": "hf-broadcast", "name": "broadcast", "label": "спортивный эфир — каждое слово на своей наклонной плашке внизу кадра, звучащее слово оранжевое", "labelEn": "Sports broadcast styling. Each word sits on its own slanted banner at the bottom, with the current word in orange."},
    {"id": "hf-bubble", "name": "bubble", "label": "комикс — реплика в пузыре внизу кадра, пузырь растёт вместе с фразой, ключевое слово красное и крупнее", "labelEn": "A comic speech bubble grows with the line. The key word is larger and red."},
    {"id": "hf-emoji", "name": "emoji", "label": "белые слова, ключевое жёлтое; над словом из словаря выскакивает эмодзи", "labelEn": "White words with a yellow highlight. An emoji pops up above matching words."},
    {"id": "hf-fill", "name": "fill", "label": "слово появляется белым и заливается цветом слева направо, пока звучит", "labelEn": "Each word starts white and fills with color from left to right as it is spoken."},
    {"id": "hf-marker", "name": "marker", "label": "под звучащим словом проводится мазок маркера; под ключевым словом мазок остаётся", "labelEn": "A marker stroke follows the current word and stays under the key word."},
    {"id": "hf-pill", "name": "pill", "label": "светлая плашка растёт вместе с фразой — каждое слово раздвигает её пружиной, звучащее слово фиолетовое", "labelEn": "A light pill grows with each word and highlights the current word in purple."},
    {"id": "hf-pop", "name": "pop", "label": "слова по одному со spring-попом, цветная плашка активного слова", "labelEn": "Words spring in one at a time. A colored block highlights the current word."},
    {"id": "hf-poster", "name": "poster", "label": "афиша — фраза блоком из строк во всю ширину кадра жирным гротеском; ключевое слово чёрным на цветной плашке (жёлтая, розовая, голубая по очереди)", "labelEn": "Bold, full-width poster lettering. The key word appears in black on alternating yellow, pink, and blue blocks."},
    {"id": "hf-rpg", "name": "rpg", "label": "диалог из старой игры — пиксельное окно внизу, вебка стримера в нём как портрет персонажа, слова появляются как реплика", "labelEn": "A pixel-art dialogue box turns the facecam into a character portrait and reveals words as dialogue."},
    {"id": "hf-slam", "name": "slam", "label": "слово-удар — одно огромное слово на экране, каждое влетает со своей стороны, ключевое — кислотным цветом с ударом", "labelEn": "One oversized word at a time flies in from a different side. The key word lands in a bright color."},
    {"id": "hf-sticker", "name": "sticker", "label": "слова как наклейки — тёмные буквы с толстой белой обводкой, у каждого свой лёгкий наклон; ключевое красное", "labelEn": "Dark lettering with thick white outlines and slight tilts looks like stickers. The key word is red."},
    {"id": "hf-super", "name": "super", "label": "обычная строка мелко, ключевое слово вдвое крупнее отдельной строкой и с ударом", "labelEn": "A smaller line sets up a key word that lands at twice the size on its own line."},
    {"id": "hf-tri", "name": "tri", "label": "крупные слова, одно слово группы цветное по смыслу — красное (ругань, провал), зелёное (удача), жёлтое (просто главное)", "labelEn": "One word in each group carries the mood in color. Red signals a mishap, green a win, and yellow emphasis."},
  ],
};

const FONTS = ['Russo One', 'italic 900 16px "Sofia Sans Extra Condensed"', 'italic 16px "Balsamiq Sans"', 'Montserrat Black', 'Montserrat ExtraBold', 'Oswald', 'Dela Gothic One', 'Press Start 2P'];
const div = (cls, text) => { const e = document.createElement('div'); e.className = cls; if (text != null) e.textContent = text; return e; };
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
let fonts = null;

export function styleDemo(id, locale = 'en') {
  const d = DEMOS[id] ?? FALLBACK;
  const el = div(`sd sd-${id.replace(/^hf-/, '')} still`), stage = el.appendChild(div('sd-stage'));
  let host = stage, box = null, next = null, hits = [], n = 0, keys = 0, timers = [], fitted = false;
  if (d.rpg) { box = stage.appendChild(div('box')); box.append(div('bg')); host = box.appendChild(div('text')); next = box.appendChild(div('next')); }
  if (d.slam) hits = [-150, 130].map((dy) => { const hit = stage.appendChild(div('hit')); hit.style.setProperty('--dy', dy); return hit; });
  const copy = locale === 'ru' ? d.chunks : (ENGLISH_CHUNKS[id] ?? [['NEW', '/', K('STYLE')]]);
  const chunks = copy.map((words) => {
    const ch = host.appendChild(div('chunk')), inner = d.wrap ? ch.appendChild(div(d.wrap)) : ch;
    let ln = d.rpg ? inner : inner.appendChild(div('ln')), e = null, i = 0;
    const ws = [];
    for (let w of words) {
      if (w === '/') { ln = inner.appendChild(div('ln')); continue; }
      if (typeof w === 'string') w = { t: w };
      const s = ln.appendChild(div('w' + (w.key ? ' key' : '') + (w.tag ? ` ${w.tag}` : '') + (i++ % 2 ? ' odd' : '')));
      if (d.decor) s.append(div('d'));
      s.append(div('t', w.t));
      if (d.fill) { s.append(div('f', w.t)); s.style.setProperty('--say', `${d.step ?? 0.34}s`); }
      if (d.rotate) s.style.setProperty('--rot', `${d.rotate[n % d.rotate.length]}deg`);
      if (d.slam && !w.key) [['--fy', -130], ['--fx', -260], ['--fx', 260], ['--fz', 0.35]].slice(n % 4, n % 4 + 1).forEach(([k, v]) => s.style.setProperty(k, v));
      if (d.poster && w.key) { s.style.setProperty('--k', ['#ffe600', '#ff3d7f', '#2ee6ff'][keys % 3]); if (keys++ % 2) s.style.rotate = '1.5deg'; }
      if (w.emoji) e = ch.appendChild(div('e', w.emoji));
      ws.push({ el: s, ...w }); n++;
    }
    return { el: ch, ws, e, size: d.wrap ? inner : ch };
  });
  if (d.wrap === 'bubble') chunks.forEach((c, i) => { if (i % 2) c.size.style.rotate = '1.2deg'; });

  const at = (t, fn) => timers.push(setTimeout(fn, t * 1000));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const hide = (c) => { c.el.className = 'chunk'; c.e?.classList.remove('in'); c.ws.forEach((w) => w.el.classList.remove('in', 'now', 'said')); next?.classList.remove('blink'); };
  const calm = () => { stage.classList.remove('shake'); hits.forEach((hit) => hit.classList.remove('go')); }; // иначе удар и встряска проиграются заново, когда снимется стоп-кадр
  const say = (c, i) => { c.ws[i - 1]?.el.classList.replace('now', 'said'); c.ws[i].el.classList.add('in', 'now'); };

  const demo = {
    el, loop: false, playing: false,
    // стоп-кадр: последняя фраза целиком — так плитка выглядит без движения
    still() {
      stop(); calm(); demo.playing = false; el.classList.add('still'); chunks.forEach(hide);
      const c = chunks.at(-1); c.el.classList.add('show'); c.ws.forEach((w, i) => say(c, i)); c.e?.classList.add('in');
      box?.classList.add('up'); next?.classList.add('blink');
    },
    play() {
      stop(); if (!fitted || !el.isConnected) return;
      demo.playing = true; calm(); el.classList.remove('still'); chunks.forEach(hide); box?.classList.remove('up');
      const step = d.step ?? 0.34;
      let t = 0.3;
      if (box) at(0.05, () => box.classList.add('up'));
      chunks.forEach((c, ci) => {
        const last = ci === chunks.length - 1;
        at(t, () => c.el.classList.add('show'));
        c.ws.forEach((w, i) => {
          at(t, () => {
            say(c, i);
            if (w.emoji) c.e.classList.add('in');
            if (w.key && d.shake) at(d.shake, () => restart(stage, 'shake'));
            if (w.key) hits.forEach((hit) => restart(hit, 'go'));
          });
          if (next && i === c.ws.length - 1) at(t + 0.35, () => next.classList.add('blink'));
          t += step;
        });
        t += d.hold ?? 0.7;
        const end = t;
        if (last) at(end - (d.out ?? 0), () => { if (!demo.loop || !el.isConnected) demo.still(); }); // один проход кончается стоп-кадром
        if (d.out) at(end - d.out, () => c.el.classList.add('out'));
        at(end, () => { hide(c); if (last) box?.classList.remove('up'); });
        t += d.gap ?? 0.08;
      });
      at(t + 0.5, () => demo.play());
    },
    // подбор масштаба: надпись меряется в пикселях кадра и вписывается в плитку. Звать, когда плитка уже на странице.
    async fit() {
      await (fonts ??= Promise.race([Promise.all(FONTS.map((f) => document.fonts.load(f.includes('px') ? f : `16px "${f}"`, 'Яя'))), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {}));
      if (fitted || !el.isConnected) return fitted;
      stop(); el.classList.add('still'); el.style.setProperty('--u', '1px');
      chunks.forEach((c) => { c.el.classList.add('show'); c.ws.forEach((w) => w.el.classList.add('in')); });
      if (d.widths) chunks.forEach((c) => c.ws.forEach((w) => w.el.style.setProperty('--w', w.el.offsetWidth + 1)));
      if (d.poster) el.querySelectorAll('.ln').forEach((ln) => ln.style.setProperty('--fs', Math.min(132, (104 * 700) / ln.offsetWidth).toFixed(1)));
      let [W, H] = d.rpg ?? [0, 0];
      if (!d.rpg) for (const c of chunks) { W = Math.max(W, c.size.offsetWidth); H = Math.max(H, c.size.offsetHeight + (c.e ? 150 : 0)); }
      const [fw, fh] = d.fit ?? [0.82, 0.62];
      el.style.setProperty('--view', Math.round(Math.max(W / fw, H / (fh * 0.75))));
      el.style.removeProperty('--u'); fitted = true; el.classList.add('fit'); demo.still();
      return true;
    },
  };
  demo.still();
  return demo;
}

let stylesheet;
export function loadStyleDemoCss() {
  stylesheet ??= new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('./styles-demo.css', import.meta.url).href;
    link.onload = resolve;
    link.onerror = () => {
      link.remove();
      stylesheet = undefined;
      reject(new Error('Не удалось загрузить демонстрации стилей.'));
    };
    document.head.append(link);
  });
  return stylesheet;
}
