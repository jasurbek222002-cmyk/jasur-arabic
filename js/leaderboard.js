/* Jasur Arabic — Umumiy talabalar reytingi (Leaderboard)
 * Mavjud bo'limlarga tegmasdan Natijalarim ichiga "Shaxsiy natijalarim | Reyting"
 * almashtirgichini qo'shadi va barcha bo'limlardagi ballarni jamlaydi.
 *
 * - Supabase (js/config.js da url + key) ulanganda: barcha qurilmalardagi
 *   talabalarning umumiy reytingi jonli ko'rsatiladi.
 * - Supabase ulanmaganda: faqat ushbu qurilmada saqlangan haqiqiy natijalar
 *   ko'rsatiladi (soxta demo ismlar qo'shilmaydi).
 */
(function () {
  'use strict';

  var LB_PENDING_KEY = 'ja_lb_pending';
  var LB_PERIOD = 'all'; // 'week' | 'month' | 'all'
  var LB_REQ_ID = 0;

  var PERIOD_LABELS = {
    week: 'Haftalik reyting',
    month: 'Oylik reyting',
    all: 'Umumiy reyting'
  };

  var PERIOD_NOTES = {
    week: 'Joriy hafta (dushanbadan boshlab) natijalari.',
    month: 'Joriy oy (1-sanadan boshlab) natijalari.',
    all: 'Barcha davrlardagi jami ballar.'
  };

  function hasSupabase() {
    return typeof db !== 'undefined' && db && typeof db.rpc === 'function';
  }

  function formatNum(num) {
    return Number(num || 0).toLocaleString('uz-UZ');
  }

  function getPeriodStartMs(period) {
    if (period === 'all') return 0;
    var now = new Date();
    if (period === 'week') {
      var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var offset = (start.getDay() + 6) % 7; // Dushanba = 0
      start.setDate(start.getDate() - offset);
      start.setHours(0, 0, 0, 0);
      return start.getTime();
    }
    if (period === 'month') {
      return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0).getTime();
    }
    return 0;
  }

  function getAllLocalAttempts() {
    var list = [];
    var seen = new Set();

    try {
      var hist = typeof getTestHistory === 'function' ? getTestHistory() : JSON.parse(LS.ja_tests_history || '[]');
      if (Array.isArray(hist)) {
        hist.forEach(function (t) {
          if (!t || String(t.id || '').indexOf('seed_') === 0) return;
          var key = t.id || (String(t.name || '') + '|' + String(t.section || '') + '|' + String(t.createdAt || ''));
          if (seen.has(key)) return;
          seen.add(key);
          var good = Math.max(0, Number(t.good) || 0);
          var total = Math.max(good, Number(t.total) || 0);
          var score = Number(t.score);
          if (!isFinite(score) || score < 0) score = good * 10;
          list.push({
            name: String(t.name || '').trim() || 'Talaba',
            section: String(t.section || 'Manhaj'),
            topic: String(t.topic || ''),
            good: good,
            total: total,
            score: Math.round(score),
            createdAt: t.createdAt || new Date().toISOString()
          });
        });
      }
    } catch (e) {}

    try {
      var nahvHist = JSON.parse(LS.ja_nahv_history || '[]');
      if (Array.isArray(nahvHist)) {
        nahvHist.forEach(function (nh) {
          if (!nh || String(nh.id || '').indexOf('seed_') === 0) return;
          var createdAt = nh.createdAt || nh.created_at || new Date().toISOString();
          var name = String(nh.name || '').trim() || 'Talaba';
          var topic = nh.topic === 'all' ? 'Aralash test' : String(nh.topic || 'Nahv tatbiqiy');
          var good = Math.max(0, Number(nh.correct) || 0);
          var total = Math.max(good, Number(nh.total) || 0);
          var nhTs = new Date(createdAt).getTime();
          var dup = list.some(function (h) {
            var hTs = new Date(h.createdAt).getTime();
            var timeMatch = h.createdAt === createdAt || (isFinite(nhTs) && isFinite(hTs) && Math.abs(hTs - nhTs) <= 2000);
            return h.section === 'Nahv' &&
              h.name.toLowerCase() === name.toLowerCase() &&
              h.topic === topic &&
              h.good === good &&
              h.total === total &&
              timeMatch;
          });
          if (dup) return;
          list.push({
            name: name,
            section: 'Nahv',
            topic: topic,
            good: good,
            total: total,
            score: good * 10,
            createdAt: createdAt
          });
        });
      }
    } catch (e) {}

    return list;
  }

  function getLocalLeaderboardRows(period) {
    var startMs = getPeriodStartMs(period);
    var rawName = '';
    try { rawName = String(LS.ja_name || '').trim().toLowerCase(); } catch (e) {}
    var attempts = getAllLocalAttempts();
    var map = {};

    attempts.forEach(function (t) {
      var ts = new Date(t.createdAt).getTime();
      if (startMs > 0 && (!isFinite(ts) || ts < startMs)) return;
      var normName = t.name.trim().toLowerCase();
      if (!normName) return;

      if (!map[normName]) {
        map[normName] = {
          student_name: t.name.trim(),
          total_score: 0,
          total_good: 0,
          total_questions: 0,
          tests_count: 0,
          last_active: isFinite(ts) ? ts : 0,
          is_me: Boolean(rawName && normName === rawName)
        };
      }
      var row = map[normName];
      if (isFinite(ts) && ts >= row.last_active) {
        row.student_name = t.name.trim();
        row.last_active = ts;
      }
      row.total_score += Number(t.score) || 0;
      row.total_good += Number(t.good) || 0;
      row.total_questions += Number(t.total) || 0;
      row.tests_count += 1;
    });

    var rows = Object.keys(map).map(function (k) { return map[k]; });
    rows.sort(function (a, b) {
      if (b.total_score !== a.total_score) return b.total_score - a.total_score;
      if (b.total_good !== a.total_good) return b.total_good - a.total_good;
      return a.last_active - b.last_active;
    });

    return rows.map(function (r, idx) {
      return {
        rank: idx + 1,
        student_name: r.student_name,
        total_score: r.total_score,
        total_good: r.total_good,
        total_questions: r.total_questions,
        tests_count: r.tests_count,
        is_me: r.is_me
      };
    });
  }

  function getPendingScores() {
    try {
      var arr = JSON.parse(LS[LB_PENDING_KEY] || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function savePendingScores(list) {
    try {
      LS[LB_PENDING_KEY] = JSON.stringify(list.slice(-50));
    } catch (e) {}
  }

  function queuePendingScore(payload) {
    var pending = getPendingScores();
    pending.push(payload);
    savePendingScores(pending);
  }

  async function flushPendingScores() {
    if (!hasSupabase()) return;
    var pending = getPendingScores();
    if (!pending.length) return;
    var remaining = [];
    for (var i = 0; i < pending.length; i++) {
      try {
        var res = await db.rpc('submit_leaderboard_score', pending[i]);
        if (res && res.error) remaining.push(pending[i]);
      } catch (e) {
        remaining.push(pending[i]);
      }
    }
    savePendingScores(remaining);
  }

  async function syncScoreToLeaderboard(data) {
    if (!data) return;
    var total = Math.max(0, Number(data.total) || 0);
    if (total <= 0) return;
    var good = Math.max(0, Math.min(total, Number(data.good) || 0));
    var score = Number(data.score);
    if (!isFinite(score) || score < 0) score = good * 10;
    score = Math.min(Math.round(score), good * 20);

    var payload = {
      p_token: typeof token === 'string' && token ? token : 'anon_local',
      p_name: typeof getStudentName === 'function' ? getStudentName() : (LS.ja_name || 'Talaba'),
      p_section: String(data.section || 'Manhaj'),
      p_topic: String(data.topic || 'Sinov'),
      p_good: good,
      p_total: total,
      p_score: score,
      p_seconds: Math.max(0, Math.round(Number(data.seconds) || 0))
    };

    if (!hasSupabase()) return;
    try {
      var res = await db.rpc('submit_leaderboard_score', payload);
      if (res && res.error) {
        queuePendingScore(payload);
      } else if (getPendingScores().length) {
        flushPendingScores();
      }
    } catch (e) {
      queuePendingScore(payload);
    }
  }

  async function fetchLeaderboard(period) {
    if (hasSupabase()) {
      try {
        await flushPendingScores();
        var res = await db.rpc('get_leaderboard', {
          p_period: period,
          p_limit: 100,
          p_token: typeof token === 'string' ? token : null
        });
        if (!res.error && Array.isArray(res.data)) {
          return {
            source: 'online',
            rows: res.data.map(function (r, idx) {
              return {
                rank: Number(r.rank) || (idx + 1),
                student_name: String(r.student_name || 'Talaba'),
                total_score: Number(r.total_score) || 0,
                total_good: Number(r.total_good) || 0,
                total_questions: Number(r.total_questions) || 0,
                tests_count: Number(r.tests_count) || 0,
                is_me: Boolean(r.is_me)
              };
            })
          };
        }
        return { source: 'fallback', rows: getLocalLeaderboardRows(period) };
      } catch (e) {
        return { source: 'fallback', rows: getLocalLeaderboardRows(period) };
      }
    }
    return { source: 'local', rows: getLocalLeaderboardRows(period) };
  }

  function renderSwitcher(activeTab) {
    return (
      '<div class="ja-res-switcher" role="tablist" aria-label="Natijalar bo‘limlari">' +
        '<button type="button" role="tab" aria-selected="' + (activeTab === 'personal') + '" ' +
          'class="ja-res-switch-btn' + (activeTab === 'personal' ? ' active' : '') + '" ' +
          'onclick="openMyResults()">📊 Shaxsiy natijalarim</button>' +
        '<button type="button" role="tab" aria-selected="' + (activeTab === 'leaderboard') + '" ' +
          'class="ja-res-switch-btn' + (activeTab === 'leaderboard' ? ' active' : '') + '" ' +
          'onclick="openLeaderboard()">🏆 Reyting</button>' +
      '</div>'
    );
  }

  function medalForRank(rank) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  }

  function buildPodiumHtml(rows) {
    if (!rows || !rows.length) return '';
    var top = rows.slice(0, 3);
    // Klassik podium tartibi: 2 - 1 - 3
    var ordered = [];
    if (top.length === 1) ordered = [top[0]];
    else if (top.length === 2) ordered = [top[1], top[0]];
    else ordered = [top[1], top[0], top[2]];

    return (
      '<div class="ja-lb-podium" aria-label="Eng yaxshi uch talaba">' +
        ordered.map(function (r) {
          return (
            '<div class="ja-lb-pod place-' + r.rank + (r.is_me ? ' is-me' : '') + '">' +
              '<div class="ja-lb-pod-medal" aria-hidden="true">' + medalForRank(r.rank) + '</div>' +
              '<div class="ja-lb-pod-place">' + r.rank + '-o‘rin</div>' +
              '<div class="ja-lb-pod-name" title="' + esc(r.student_name) + '">' + esc(r.student_name) + '</div>' +
              '<div class="ja-lb-pod-score">' + formatNum(r.total_score) + ' ball</div>' +
              '<div class="ja-lb-pod-meta">' + formatNum(r.total_good) + ' to‘g‘ri · ' + formatNum(r.tests_count) + ' test</div>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  function buildMeCardHtml(rows, period) {
    var me = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].is_me) {
        me = rows[i];
        break;
      }
    }
    var studentName = typeof getStudentName === 'function' ? getStudentName() : 'Talaba';
    if (!me) {
      return (
        '<div class="ja-lb-me-card">' +
          '<div class="ja-lb-me-left">' +
            '<div class="ja-lb-me-rank">—</div>' +
            '<div class="ja-lb-me-info">' +
              '<div class="ja-lb-me-kicker">MENING O‘RNIM</div>' +
              '<b>' + esc(studentName) + '</b>' +
              '<small>' + esc(PERIOD_LABELS[period]) + 'da hali test ishlanmagan.</small>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="ja-lb-me-empty-btn" onclick="openManhaj()">Testni boshlash ↗</button>' +
        '</div>'
      );
    }

    var gapText = '🥇 Siz yetakchisiz!';
    if (me.rank > 1) {
      var above = rows[me.rank - 2];
      var diff = Math.max(0, (above ? above.total_score : me.total_score) - me.total_score);
      gapText = diff > 0
        ? (me.rank - 1) + '-o‘ringacha ' + formatNum(diff) + ' ball'
        : (me.rank - 1) + '-o‘rin bilan teng ball';
    }

    var rankLabel = medalForRank(me.rank) || ('#' + me.rank);
    return (
      '<div class="ja-lb-me-card">' +
        '<div class="ja-lb-me-left">' +
          '<div class="ja-lb-me-rank">' + rankLabel + '</div>' +
          '<div class="ja-lb-me-info">' +
            '<div class="ja-lb-me-kicker">MENING O‘RNIM · ' + me.rank + '-O‘RIN</div>' +
            '<b>' + esc(me.student_name) + '</b>' +
            '<small>' + formatNum(me.tests_count) + ' ta test · ' + formatNum(me.total_good) + ' to‘g‘ri javob</small>' +
          '</div>' +
        '</div>' +
        '<div class="ja-lb-me-right">' +
          '<div class="ja-lb-me-score">' + formatNum(me.total_score) + ' ball</div>' +
          '<div class="ja-lb-me-gap">' + gapText + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function buildBodyHtml(result, period) {
    var rows = result.rows || [];
    var noticeHtml = '';
    if (result.source === 'local') {
      noticeHtml = (
        '<div class="ja-lb-notice">' +
          '<span class="ja-lb-notice-dot" aria-hidden="true"></span>' +
          '<span>Hozircha ushbu qurilmadagi natijalar ko‘rsatilmoqda. Barcha talabalar bir jadvalda ko‘rinishi uchun Supabase ulanishi (<code>js/config.js</code> va <code>SUPABASE_LEADERBOARD.sql</code>) kiritilishi kerak.</span>' +
        '</div>'
      );
    } else if (result.source === 'fallback') {
      noticeHtml = (
        '<div class="ja-lb-notice">' +
          '<span class="ja-lb-notice-dot" aria-hidden="true"></span>' +
          '<span>Umumiy server bilan bog‘lanib bo‘lmadi — vaqtincha ushbu qurilmadagi natijalar ko‘rsatilmoqda.</span>' +
        '</div>'
      );
    }

    if (!rows.length) {
      return (
        noticeHtml +
        buildMeCardHtml(rows, period) +
        '<div class="ja-lb-empty">' +
          '<div class="ja-lb-empty-icon" aria-hidden="true">🏆</div>' +
          '<h3>Hozircha reyting bo‘sh</h3>' +
          '<p>' + esc(PERIOD_NOTES[period]) + ' Birinchi bo‘lib test ishlang va 1-o‘rinni egallang!</p>' +
          '<button type="button" class="go" style="max-width:240px;margin:0 auto" onclick="openManhaj()">Testni boshlash ↗</button>' +
        '</div>'
      );
    }

    var tableRowsHtml = rows.map(function (r) {
      var medal = medalForRank(r.rank);
      var pct = r.total_questions > 0 ? Math.round((r.total_good / r.total_questions) * 100) : 0;
      return (
        '<div class="ja-lb-row rank-' + r.rank + (r.is_me ? ' is-me' : '') + '">' +
          '<div class="ja-lb-row-left">' +
            '<div class="ja-lb-rank-badge' + (medal ? ' medal' : '') + '">' + (medal || r.rank) + '</div>' +
            '<div class="ja-lb-student">' +
              '<div class="ja-lb-student-name">' +
                '<b>' + esc(r.student_name) + '</b>' +
                (r.is_me ? '<span class="ja-lb-you-pill">Siz</span>' : '') +
              '</div>' +
              '<small>' + formatNum(r.tests_count) + ' ta test · ' + formatNum(r.total_good) + ' to‘g‘ri (' + pct + '%)</small>' +
            '</div>' +
          '</div>' +
          '<div class="ja-lb-row-right">' +
            '<b>' + formatNum(r.total_score) + ' ball</b>' +
            '<small>' + r.rank + '-o‘rin</small>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      noticeHtml +
      buildMeCardHtml(rows, period) +
      buildPodiumHtml(rows) +
      '<div class="ja-lb-list-head">' +
        '<h2 class="ja-section-title">' + esc(PERIOD_LABELS[period]) + '</h2>' +
        '<span class="ja-lb-count-pill">' + formatNum(rows.length) + ' nafar talaba</span>' +
      '</div>' +
      '<div class="ja-lb-table">' + tableRowsHtml + '</div>'
    );
  }

  function renderLeaderboardShell(period) {
    var periodTabs = [
      ['week', 'Haftalik'],
      ['month', 'Oylik'],
      ['all', 'Umumiy']
    ].map(function (item) {
      var active = item[0] === period;
      return (
        '<button type="button" class="ja-lb-period-btn' + (active ? ' active' : '') + '" ' +
          'aria-pressed="' + active + '" ' +
          'onclick="openLeaderboard(\'' + item[0] + '\')">' + item[1] + '</button>'
      );
    }).join('');

    return (
      '<div class="ja-results-page ja-lb-page">' +
        '<div class="ja-lb-topbar">' +
          '<button class="ja-back-pill" onclick="home()">← Bosh sahifa</button>' +
          '<button type="button" class="ja-lb-refresh-btn" onclick="openLeaderboard(\'' + period + '\')">↻ Yangilash</button>' +
        '</div>' +
        renderSwitcher('leaderboard') +
        '<section class="ja-lb-hero">' +
          '<div class="ja-lb-hero-ar" aria-hidden="true">التَّنَافُسُ</div>' +
          '<div class="ja-report-kicker">JASUR ARABIC · UMUMIY REYTING</div>' +
          '<h1>Talabalar reytingi</h1>' +
          '<p>Barcha fanlar va bo‘limlardan yig‘ilgan ballar jamlanmasi. Har bir to‘g‘ri javob reyting ballingizni oshiradi.</p>' +
          '<div class="ja-lb-periods" role="group" aria-label="Reyting davri">' + periodTabs + '</div>' +
        '</section>' +
        '<div id="ja-lb-body">' +
          '<div class="ja-lb-empty"><p style="margin:0">Reyting yuklanmoqda…</p></div>' +
        '</div>' +
      '</div>'
    );
  }

  function openLeaderboard(period) {
    if (typeof TM !== 'undefined' && TM && typeof tmInside !== 'undefined' && !tmInside && typeof tmStop === 'function') {
      tmStop();
    }
    if (period === 'week' || period === 'month' || period === 'all') {
      LB_PERIOD = period;
    }
    if (typeof setActiveNav === 'function') setActiveNav('results');
    if (typeof setBottomNavVisible === 'function') setBottomNavVisible(true);

    V(renderLeaderboardShell(LB_PERIOD));

    var reqId = ++LB_REQ_ID;
    var activePeriod = LB_PERIOD;
    fetchLeaderboard(activePeriod).then(function (result) {
      if (reqId !== LB_REQ_ID) return;
      var bodyEl = document.getElementById('ja-lb-body');
      if (!bodyEl) return;
      bodyEl.innerHTML = buildBodyHtml(result, activePeriod);
    });
  }

  /* 1) Shaxsiy natijalarim sahifasining boshiga tab almashtirgich qo'shish */
  if (typeof window.openMyResults === 'function') {
    var origOpenMyResults = window.openMyResults;
    var wrappedOpenMyResults = function () {
      var res = origOpenMyResults.apply(this, arguments);
      try {
        var page = document.querySelector('#v .ja-results-page');
        var backPill = page && page.querySelector('.ja-back-pill');
        if (page && backPill && !page.querySelector('.ja-res-switcher')) {
          backPill.insertAdjacentHTML('afterend', renderSwitcher('personal'));
        }
      } catch (e) {}
      return res;
    };
    window.openMyResults = wrappedOpenMyResults;
    openMyResults = wrappedOpenMyResults;
  }

  /* 2) Har bir test natijasini avtomatik Supabase reytingiga yuborish */
  if (typeof window.recordTestAttempt === 'function') {
    var origRecord = window.recordTestAttempt;
    var wrappedRecord = function (data) {
      var res = origRecord.apply(this, arguments);
      syncScoreToLeaderboard(data);
      return res;
    };
    window.recordTestAttempt = wrappedRecord;
    recordTestAttempt = wrappedRecord;
  }

  /* 3) "O'yla, izla, top" mashq rejimi natijasini ham umumiy reytingga qo'shish */
  if (typeof finish === 'function') {
    var origFinish = finish;
    finish = function () {
      try {
        if (typeof Q !== 'undefined' && Array.isArray(Q) && Q.length > 0 && typeof recordTestAttempt === 'function') {
          var practiceBook = typeof MB !== 'undefined' && MB ? MB : '1B';
          recordTestAttempt({
            section: 'Manhaj',
            topic: 'O‘yla, izla, top (' + practiceBook + ')',
            good: Number(good) || 0,
            total: Q.length,
            score: Number(score) || (Number(good) || 0) * 10,
            seconds: 0
          });
        }
      } catch (e) {}
      return origFinish.apply(this, arguments);
    };
  }

  /* 4) Supabase ulanganda Manhaj onlayn test natijasini ham yozish */
  if (typeof result === 'function') {
    var origResult = result;
    result = function (r) {
      try {
        if (hasSupabase() && r && r.total > 0 && typeof recordTestAttempt === 'function') {
          recordTestAttempt({
            section: 'Manhaj',
            topic: typeof label === 'function' && typeof T !== 'undefined' && T ? label(T.book) : 'Manhaj',
            good: Number(r.good) || 0,
            total: Number(r.total) || 0,
            score: Number(r.score) || (Number(r.good) || 0) * 10,
            seconds: Number(r.seconds) || 0
          });
        }
      } catch (e) {}
      return origResult.apply(this, arguments);
    };
  }

  /* Onlayn bo'lishi bilan yuborilmagan ballarni avtomatik sinxronlash */
  window.addEventListener('online', function () {
    flushPendingScores();
  });

  window.openLeaderboard = openLeaderboard;
  window.jaLeaderboard = {
    open: openLeaderboard,
    refresh: function () { openLeaderboard(LB_PERIOD); },
    getLocalRows: getLocalLeaderboardRows,
    flushPending: flushPendingScores
  };
})();
