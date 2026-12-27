// ball-show.js 는 로또 앱(family-lotto src/components/ball-show.ts)의 코드를 JS 로 옮긴 것이다. 먼저 불러야 playBallShow 와 SHOW_MS 를 쓸 수 있다.
(() => {
const $ = (id) => document.getElementById(id);
const face = document.querySelector('.face');
const canvas = face.querySelector('canvas');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const COLORS = ['#fbc400', '#69c8f2', '#ff8a80', '#c3c7cc', '#b0d840'];
const CHEERS = { 0: '와 주셔서 고마워요', 3: '좋은 사람 곁엔 좋은 일이 와요', 6: '누군가 늘 응원하고 있어요' };

// 1256회 추첨이 2026-12-26(토) 20:35 KST 다
const WEEK = 7 * 864e5;
const ahead = Math.max(0, Math.ceil((Date.now() - Date.parse('2026-12-26T20:35:00+09:00')) / WEEK));
const day = new Date(Date.parse('2026-12-26T12:00:00+09:00') + ahead * WEEK);
$('lotto-round').textContent = `${1256 + ahead}회, ${day.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })} 추첨`;

const hasPattern = (g) => {
  const gaps = g.slice(1).map((n, i) => n - g[i]);
  return gaps.some((_, i) => i + 2 < gaps.length && gaps[i] === 1 && gaps[i + 1] === 1 && gaps[i + 2] === 1) || gaps.every((x) => x === gaps[0]);
};
const makeGames = () => {
  for (;;) {
    const pool = Array.from({ length: 45 }, (_, i) => i + 1);
    for (let i = 44; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const games = Array.from({ length: 5 }, (_, i) => pool.slice(i * 6, i * 6 + 6).sort((a, b) => a - b));
    if (!games.some(hasPattern)) return games;
  }
};

const list = (games) => {
  $('lotto-games').replaceChildren(...games.map((g, r) => {
    const li = document.createElement('li');
    li.append('ABCDE'[r], ...g.map((n, i) => {
      const b = document.createElement('i');
      b.textContent = n;
      b.style.cssText = `--c:${COLORS[Math.floor((n - 1) / 10)]};--d:${r * 110 + i * 35}ms`;
      return b;
    }));
    return li;
  }));
};

let stop = () => {}, timer = 0;
const finish = (games) => {
  stop();
  clearTimeout(timer);
  $('lotto-title').textContent = '새 번호가 나왔어요!';
  $('lotto-draw').textContent = '다시 뽑기';
  $('lotto-cheer').textContent = '';
  list(games);
  face.dataset.view = 'done';
};
const draw = () => {
  const games = makeGames();
  if (calm.matches) return finish(games);
  stop();
  clearTimeout(timer);
  $('lotto-title').textContent = '번호를 뽑고 있어요';
  face.dataset.view = 'show';
  stop = playBallShow(canvas, games[0], (step) => {
    if (!(step in CHEERS)) return;
    const c = $('lotto-cheer');
    c.textContent = CHEERS[step];
    c.classList.remove('bang');
    void c.offsetWidth;
    c.classList.add('bang');
  });
  timer = setTimeout(finish, SHOW_MS, games);
};

$('lotto-draw').addEventListener('click', draw);
list(makeGames());
// 화면에 들어오면 한 번만 저절로 돈다. 그 뒤로는 누를 때만 돈다
const once = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  once.disconnect();
  if (!calm.matches && face.dataset.view === 'idle') draw();
}, { threshold: 0.55 });
once.observe(face);
})();
