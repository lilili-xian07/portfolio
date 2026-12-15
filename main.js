(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 高频事件合并到每帧 */
  function rafThrottle(fn) {
    var pending = false;
    var lastArgs = null;
    return function () {
      lastArgs = arguments;
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(function () {
        pending = false;
        fn.apply(null, lastArgs);
      });
    };
  }

  /* 滚动出现 */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* 卡片跟随鼠标的光斑 */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project'));
  cards.forEach(function (card) {
    card.addEventListener('pointermove', rafThrottle(function (ev) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (ev.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (ev.clientY - rect.top) + 'px');
    }));
  });

  /* 作品分类筛选 */
  var filterWrap = document.getElementById('projectFilters');
  if (filterWrap) {
    var filterButtons = Array.prototype.slice.call(filterWrap.querySelectorAll('.filter-btn'));
    var projectCards = Array.prototype.slice.call(document.querySelectorAll('.projects-grid > article[data-category]'));
    var filterStatus = document.getElementById('filterStatus');
    var applyFilter = function (filter, animate) {
      var shown = 0;
      var label = '';
      projectCards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        if (match) {
          card.hidden = false;
          if (animate) card.classList.add('in');
          shown++;
        } else {
          card.hidden = true;
        }
      });
      filterButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) label = btn.textContent.replace(/\d+/g, '').trim();
      });
      if (filterStatus) {
        filterStatus.textContent = filter === 'all' ? '共 ' + shown + ' 件作品' : '已筛选：' + label + ' · ' + shown + ' 件';
      }
    };
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter'), true);
      });
    });
    applyFilter('all', false);
  }

  /* 导航高亮 */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[href^="#"]'));
  var sections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  });
  function scrollTopOf(el) {
    return el.getBoundingClientRect().top + window.scrollY;
  }
  function updateNav() {
    if (!navLinks.length) return;
    var y = window.scrollY + window.innerHeight * 0.35;
    var current = -1;
    sections.forEach(function (sec, i) {
      if (sec && scrollTopOf(sec) <= y) current = i;
    });
    navLinks.forEach(function (link, i) {
      link.classList.toggle('active', i === current);
    });
  }
  updateNav();

  /* 回到顶部 */
  var toTop = document.getElementById('toTop');
  function updateTop() {
    if (!toTop) return;
    toTop.classList.toggle('show', window.scrollY > 420);
  }
  window.addEventListener('scroll', rafThrottle(function () {
    updateNav();
    updateTop();
  }), { passive: true });
  updateTop();

  /* 复制邮箱 */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    var label = copyBtn.querySelector('.copy-label');
    var resetTimer = null;
    var showDone = function (text) {
      copyBtn.classList.add('done');
      if (label) label.textContent = text;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        copyBtn.classList.remove('done');
        if (label) label.textContent = '复制邮箱';
      }, 1600);
    };
    copyBtn.addEventListener('click', function () {
      var emailEl = document.getElementById('emailText');
      var text = emailEl ? emailEl.textContent.trim() : '';
      if (!text) return;

      /* 先同步复制：在点击手势内完成，file:// 下也能用 */
      var legacyOk = false;
      var ta = null;
      try {
        ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        legacyOk = document.execCommand('copy');
      } catch (err) {
        legacyOk = false;
      }
      if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      if (legacyOk) {
        showDone('已复制');
        return;
      }

      /* 同步复制不可用时，再走异步 Clipboard API */
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          showDone('已复制');
        }, function () {
          showDone('复制失败');
        });
      } else {
        showDone('复制失败');
      }
    });
  }
})();
