/* アクセス計測（Googleアナリティクス）と、スクロールに合わせた表示 */
(function () {
  function send(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  // ボタンのクリック数：相談（種類ごと）・LINE・制作実績
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var type = a.getAttribute('data-type');
    var work = a.closest('[data-work]');
    if (type === 'line') send('line_click');
    else if (href.indexOf('mailto:') === 0) send('contact_click', { contact_type: type || 'other' });
    else if (work) send('work_click', { work_id: work.getAttribute('data-work') });
    else if (href.indexOf('partner.html') === 0) send('partner_page_click');
  });

  if (!('IntersectionObserver' in window)) return;

  // どこまで見られたか：実績・料金・月額・診断・パートナー・相談
  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (x) {
      if (!x.isIntersecting) return;
      send('section_view', { section_id: x.target.id });
      seen.unobserve(x.target);
    });
  }, { rootMargin: '0px 0px -45% 0px' });
  ['works', 'price', 'care', 'diagnosis', 'partner', 'contact'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) seen.observe(el);
  });

  // ふわっと表示（動きを減らす設定の人には使わない）
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var show = new IntersectionObserver(function (list) {
    list.forEach(function (x) {
      if (!x.isIntersecting) return;
      x.target.classList.add('is-in');
      show.unobserve(x.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.board > .slide:not(.opening)').forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('reveal');
    show.observe(el);
  });
})();
