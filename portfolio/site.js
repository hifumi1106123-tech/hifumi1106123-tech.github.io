/* アドレスのコピー、アクセス計測（Googleアナリティクス）、スクロールに合わせた表示 */
(function () {
  function send(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  // メールアドレスのコピー（できない環境では、文字を選択した状態にする）
  function selectAddress(btn) {
    var el = btn.parentNode.querySelector('.mail-addr');
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  document.querySelectorAll('.copy-mail').forEach(function (btn) {
    var note = btn.parentNode.querySelector('.to-note');
    var fail = function () {
      selectAddress(btn);
      note.textContent = 'アドレスを選びました。長押しなどでコピーしてください。';
    };
    btn.addEventListener('click', function () {
      send('contact_click', { contact_type: 'mail_copy' });
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(btn.getAttribute('data-copy')).then(function () {
        btn.textContent = 'コピーしました';
        note.textContent = 'お使いのメールの宛先に貼り付けてください。';
      }, fail);
    });
  });

  // ボタンのクリック数：相談したい内容・Instagram・LINE・制作実績
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var type = a.getAttribute('data-type');
    var intent = a.getAttribute('data-intent');
    var work = a.closest('[data-work]');
    if (type === 'line') send('line_click');
    else if (type === 'instagram') send('contact_click', { contact_type: 'instagram' });
    else if (intent) send('consult_intent', { intent: intent });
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
