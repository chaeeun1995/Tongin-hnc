/* 통인에이치앤씨 — 공통 동작 */
(function () {
  'use strict';

  /* ===== 상담 신청 전송 설정 =====
     전송 방식이 확정되면 아래 FORM_ENDPOINT에 주소를 넣습니다.
     비어 있으면 실제로 전송하지 않고 전화 상담 안내를 보여 줍니다. */
  var FORM_ENDPOINT = '';
  var TEL = '02-3461-0123';

  // 모바일 메뉴
  var btn = document.querySelector('.menu-btn');
  var mnav = document.getElementById('mnav');
  if (btn && mnav) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기');
      mnav.classList.toggle('open', !open);
      document.body.style.overflow = open ? '' : 'hidden';
    });
    mnav.querySelectorAll('button[aria-controls]').forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.parentElement, open = li.classList.toggle('open');
        b.setAttribute('aria-expanded', String(open));
      });
    });
  }

  // PC 하위 메뉴: 키보드·터치 대응
  document.querySelectorAll('.gnb button[aria-haspopup]').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.parentElement, open = !li.classList.contains('open');
      document.querySelectorAll('.gnb li.open').forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.gnb li.open').forEach(function (x) { x.classList.remove('open'); });
    closeModal();
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.gnb')) document.querySelectorAll('.gnb li.open').forEach(function (x) { x.classList.remove('open'); });
  });

  // 스크롤 등장 효과 (동작 줄이기 설정 시 생략)
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // 영상 팝업 (누를 때만 유튜브를 불러와 첫 화면을 가볍게)
  var modal = document.getElementById('video-modal');
  var lastFocus = null;
  function closeModal() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.querySelector('.slot').innerHTML = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('[data-video]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!modal) return;
      e.preventDefault();
      lastFocus = a;
      var id = a.getAttribute('data-video');
      modal.querySelector('.slot').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="통인에이치앤씨 홈버틀러 서비스 소개 영상" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      modal.classList.add('open');
      modal.querySelector('.close').focus();
    });
  });
  if (modal) {
    modal.querySelector('.close').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  }

  // 개인정보 동의 내용 펼치기
  document.querySelectorAll('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.getAttribute('data-toggle'));
      var open = t.classList.toggle('open');
      b.setAttribute('aria-expanded', String(open));
    });
  });

  // 상담 폼
  document.querySelectorAll('form.consult').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'form-msg';
      msg.textContent = '';
      if (form.querySelector('.hp input').value) return; // 스팸 방지
      var name = form.querySelector('[name=name]');
      var phone = form.querySelector('[name=phone]');
      var agree = form.querySelector('[name=agree]');
      var digits = phone.value.replace(/[^0-9]/g, '');
      var err = '';
      if (!name.value.trim()) err = '이름을 입력해 주세요.', name.focus();
      else if (digits.length < 9 || digits.length > 11) err = '연락 가능한 전화번호를 정확히 입력해 주세요.', phone.focus();
      else if (!agree.checked) err = '개인정보 수집·이용에 동의해 주세요.', agree.focus();
      if (err) { msg.textContent = err; msg.classList.add('err'); return; }

      if (!FORM_ENDPOINT) {
        msg.textContent = '온라인 접수는 준비 중입니다. 전화(' + TEL + ')로 상담해 주시면 바로 안내해 드리겠습니다.';
        msg.classList.add('err');
        return;
      }
      var btnS = form.querySelector('[type=submit]');
      btnS.disabled = true;
      fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw new Error(); form.reset(); msg.textContent = '상담 신청이 접수되었습니다. 담당자가 곧 연락드리겠습니다.'; msg.classList.add('ok'); })
        .catch(function () { msg.textContent = '전송 중 문제가 발생했습니다. 전화(' + TEL + ')로 문의해 주세요.'; msg.classList.add('err'); })
        .then(function () { btnS.disabled = false; });
    });
  });
})();
