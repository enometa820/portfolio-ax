(() => {
  const $ = (id) => document.getElementById(id);
  /* 사진: 원본과 보정 비교 */
  const cmp = $('compare');
  cmp.querySelector('input').addEventListener('input', (e) => cmp.style.setProperty('--x', `${e.target.value}%`));

  /* 영상: 보일 때만 재생하고, 직접 멈추면 다시 켜지 않는다 */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('video[data-auto]').forEach((v) => {
    const b = v.parentElement.querySelector('.toggle');
    let held = calm;
    const label = () => { b.textContent = v.paused ? '재생' : '정지'; };
    v.addEventListener('play', label);
    v.addEventListener('pause', label);
    b.addEventListener('click', () => { held = !v.paused; if (held) v.pause(); else v.play().catch(label); });
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!held) v.play().catch(label);
    }, { threshold: 0.3 }).observe(v);
  });

  /* 숏폼: 하나를 틀면 나머지는 멈춘다 */
  const reel = [...document.querySelectorAll('.reel video')];
  reel.forEach((v) => v.addEventListener('play', () => reel.forEach((o) => { if (o !== v) o.pause(); })));

  /* 작품 영상: 누르면 그 자리에서 소리와 함께 전체를 재생한다. 새 탭 열기는 그대로 둔다 */
  $('film-watch').addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/wAdOT3WrhLY?autoplay=1&rel=0';
    f.title = 'The Winter I Kept 전체 영상';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    $('film-stage').replaceChildren(f);
    f.focus({ preventScroll: true });
  });

  /* 소개 영상: 누르면 큰 화면 자리에서 소리와 함께 재생한다. 새 탭 열기는 그대로 둔다 */
  $('amb-intro').addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const fig = document.querySelector('.amb .play');
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/OEmT4gtwqMc?autoplay=1&rel=0';
    f.title = 'Ambient 소개 영상';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    fig.replaceChildren(f);
    fig.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    f.focus({ preventScroll: true });
  });
})();
