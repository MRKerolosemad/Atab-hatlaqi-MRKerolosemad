/* محرك النماذج الاسترشادية التفاعلية – الصف الثالث الإعدادي – علوم – 2027 */
(function () {
  'use strict';

  var STORAGE_KEY = 'atab_models_v1';
  var OVERRIDE_KEY = 'atab_models_teacher_v1';
  var LETTERS = ['أ', 'ب', 'ج', 'د'];
  var TYPE_LABELS = {
    mcq: 'اختيار من متعدد',
    diagram: 'من الرسم المقابل',
    meaning: 'ما معنى قولنا',
    term: 'المصطلح العلمي',
    compare: 'جدول مقارنة',
    determine: 'حدد / معادلة',
    explain: 'علل لما يأتي',
    what_happens: 'ماذا يحدث عند',
    math: 'مسألة حسابية',
    genetics: 'مسألة وراثة / بانيت'
  };

  var rootEl = document.getElementById('modelsApp');
  if (!rootEl) return;

  var state = {
    view: 'hub', // 'hub' | 'model' | 'mistakes_all' | 'teacher'
    modelId: null,
    mode: 'practice', // 'practice' | 'exam' | 'challenge' | 'mistakes'
    phase: 'solve', // 'solve' | 'review' | 'result'
    queue: [],
    qIndex: 0,
    responses: {}, // { qId: { ... } }
    checked: {},   // { qId: { checked: bool, isOk: bool|null, selfMark: 'ok'|'no'|null, revealed: bool } }
    flagged: {},   // { qId: true }
    timerSec: 0,
    timerTotal: 0,
    timerId: null,
    timerPaused: false,
    startedAt: 0,
    reviewFilter: 'all',
    lastResult: null
  };

  /* ================= أدوات مساعدة والتخزين المحلي ================= */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : {};
      if (!data.models) data.models = {};
      if (!data.wrongBank) data.wrongBank = {};
      return data;
    } catch (e) {
      return { models: {}, wrongBank: {} };
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function loadOverrides() {
    try {
      var raw = localStorage.getItem(OVERRIDE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveOverrides(ov) {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify(ov));
    } catch (e) {}
  }

  function getAnswer(qId) {
    var base = (window.MODEL_ANSWERS && window.MODEL_ANSWERS[qId]) || { status: 'pending_teacher' };
    var ov = loadOverrides()[qId];
    return ov ? Object.assign({}, base, ov) : base;
  }

  function isObjectiveQuestion(q, ans) {
    if (!ans || ans.status !== 'approved') return false;
    if (q.type === 'mcq') return typeof ans.correctIndex === 'number';
    if (typeof ans.expectedNumber === 'number') return true;
    if (ans.expectedFields && Object.keys(ans.expectedFields).length > 0) return true;
    if (q.type === 'genetics' && ans.expectedGenetics) {
      if (q.geneticsConfig && q.geneticsConfig.askPercent && typeof ans.expectedGenetics.percent === 'number') return true;
      if (q.geneticsConfig && q.geneticsConfig.mode === 'punnett_4x1') return true;
    }
    return false;
  }

  function normalizeGen(str) {
    return String(str || '').replace(/\s+/g, '').trim();
  }

  function playTone(ok) {
    try {
      if (window.AudioFX) {
        if (ok && window.AudioFX.playCorrect) window.AudioFX.playCorrect();
        else if (!ok && window.AudioFX.playWrong) window.AudioFX.playWrong();
      }
    } catch (e) {}
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer(seconds) {
    stopTimer();
    state.timerSec = seconds;
    state.timerTotal = seconds;
    state.timerPaused = false;
    state.timerId = setInterval(function () {
      if (state.timerPaused || state.phase !== 'solve') return;
      state.timerSec--;
      var el = document.getElementById('wsTimerText');
      var pill = document.getElementById('wsTimerPill');
      if (el) el.textContent = fmtTime(state.timerSec);
      if (pill) {
        if (state.timerSec <= 180) pill.classList.add('danger');
        else pill.classList.remove('danger');
      }
      if (state.timerSec <= 0) {
        stopTimer();
        finishExam(true);
      }
    }, 1000);
  }

  function getModel(id) {
    var list = window.GUIDED_MODELS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === Number(id)) return list[i];
    }
    return null;
  }

  function findQuestionById(qId) {
    var list = window.GUIDED_MODELS || [];
    for (var i = 0; i < list.length; i++) {
      var qs = list[i].questions;
      for (var j = 0; j < qs.length; j++) {
        if (qs[j].id === qId) return { model: list[i], q: qs[j] };
      }
    }
    return null;
  }

  /* ================= تقييم السؤال الموضوعي ================= */
  function evaluateObjective(q, resp, ans) {
    if (!ans || ans.status !== 'approved') return null;
    resp = resp || {};

    if (q.type === 'mcq') {
      if (typeof resp.mcq !== 'number') return false;
      return resp.mcq === ans.correctIndex;
    }

    if (typeof ans.expectedNumber === 'number') {
      var v = parseFloat(String(resp.num || '').replace(',', '.'));
      if (isNaN(v)) return false;
      var tol = ans.tolerance || 0.01;
      return Math.abs(v - ans.expectedNumber) <= tol;
    }

    if (ans.expectedFields && q.subFields) {
      var fields = resp.fields || {};
      for (var i = 0; i < q.subFields.length; i++) {
        var f = q.subFields[i];
        var val = parseFloat(String(fields[f.key] || '').replace(',', '.'));
        if (isNaN(val) || Math.abs(val - ans.expectedFields[f.key]) > 0.05) return false;
      }
      return true;
    }

    if (q.type === 'genetics' && ans.expectedGenetics) {
      var eg = ans.expectedGenetics;
      if (q.geneticsConfig && q.geneticsConfig.askPercent && typeof eg.percent === 'number') {
        var pv = parseFloat(String(resp.percent || '').replace('%', '').trim());
        if (isNaN(pv) || Math.abs(pv - eg.percent) > 0.1) return false;
        // تحقق أيضًا من خلايا بانيت إن تم ملؤها
        if (resp.cells && resp.cells.some(function (c) { return normalizeGen(c) !== ''; })) {
          var got = resp.cells.map(normalizeGen);
          for (var k = 0; k < 4; k++) {
            if (got[k] !== eg.offspring[k]) return false;
          }
        }
        return true;
      }
      if (q.geneticsConfig && q.geneticsConfig.mode === 'punnett_4x1') {
        var fg = (resp.fatherGametes || []).map(normalizeGen);
        var off = (resp.offspring || []).map(normalizeGen);
        if (fg.length < 4 || off.length < 4) return false;
        // التحقق من صحة ناتج كل جاميت مع hb
        for (var idx = 0; idx < 4; idx++) {
          if (!fg[idx] || !off[idx]) return false;
        }
        var expectedSet = eg.offspring.slice().sort().join(',');
        var gotSet = off.slice().sort().join(',');
        return expectedSet === gotSet;
      }
    }
    return null;
  }

  function hasStudentInput(q, resp) {
    if (!resp) return false;
    if (q.type === 'mcq') return typeof resp.mcq === 'number';
    if (resp.text && resp.text.trim()) return true;
    if (resp.num && String(resp.num).trim()) return true;
    if (resp.percent && String(resp.percent).trim()) return true;
    if (resp.fields && Object.keys(resp.fields).some(function (k) { return String(resp.fields[k] || '').trim() !== ''; })) return true;
    if (resp.table && resp.table.some(function (r) { return Array.isArray(r) ? r.some(function (c) { return String(c || '').trim() !== ''; }) : String(r || '').trim() !== ''; })) return true;
    if (resp.cells && resp.cells.some(function (c) { return String(c || '').trim() !== ''; })) return true;
    if (resp.offspring && resp.offspring.some(function (c) { return String(c || '').trim() !== ''; })) return true;
    return false;
  }

  /* ================= تحليل أداء الطالب ================= */
  function computeAnalytics() {
    var prog = loadProgress();
    var models = window.GUIDED_MODELS || [];
    var completedCount = 0;
    var totalAttempts = 0;
    var improvements = [];
    var wrongIds = Object.keys(prog.wrongBank || {}).filter(function (id) { return prog.wrongBank[id] > 0; });

    models.forEach(function (m) {
      var mp = prog.models[m.id];
      if (!mp) return;
      if (mp.completed) completedCount++;
      var atts = mp.attempts || [];
      totalAttempts += atts.length;
      if (atts.length >= 2) {
        var first = atts[0].pct;
        var last = atts[atts.length - 1].pct;
        improvements.push(last - first);
      }
    });

    var avgImprovement = null;
    if (improvements.length > 0) {
      var sum = improvements.reduce(function (a, b) { return a + b; }, 0);
      avgImprovement = Math.round(sum / improvements.length);
    }

    return {
      prog: prog,
      completedCount: completedCount,
      totalAttempts: totalAttempts,
      avgImprovement: avgImprovement,
      wrongIds: wrongIds
    };
  }

  /* ================= بناء قائمة الأسئلة حسب الوضع ================= */
  function buildQueue(model, mode) {
    var prog = loadProgress();
    var wrongBank = prog.wrongBank || {};
    if (mode === 'practice' || mode === 'exam') {
      return model.questions.slice();
    }
    if (mode === 'challenge') {
      var wrongQs = [];
      var otherQs = [];
      model.questions.forEach(function (q) {
        if (wrongBank[q.id] > 0) wrongQs.push(q);
        else otherQs.push(q);
      });
      return shuffle(wrongQs).concat(shuffle(otherQs));
    }
    if (mode === 'mistakes') {
      return model.questions.filter(function (q) { return wrongBank[q.id] > 0; });
    }
    return model.questions.slice();
  }

  function openModel(modelId, mode) {
    var model = getModel(modelId);
    if (!model) return openHub();
    stopTimer();
    state.view = 'model';
    state.modelId = model.id;
    state.mode = mode || 'practice';
    state.phase = 'solve';
    state.queue = buildQueue(model, state.mode);
    if (state.mode === 'mistakes' && !state.queue.length) {
      state.mode = 'practice';
      state.queue = model.questions.slice();
    }
    state.qIndex = 0;
    state.responses = {};
    state.checked = {};
    state.flagged = {};
    state.lastResult = null;
    state.reviewFilter = 'all';
    state.startedAt = Date.now();

    if (state.mode === 'exam') {
      startTimer((window.MODELS_META.defaultExamMinutes || 45) * 60);
    } else if (state.mode === 'challenge') {
      var secs = Math.max(10, state.queue.length) * (window.MODELS_META.challengeSecondsPerQ || 45);
      startTimer(secs);
    }
    var targetHash = '#model-' + model.id;
    if (location.hash !== targetHash) history.replaceState(null, '', targetHash);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openMistakesAll() {
    stopTimer();
    var prog = loadProgress();
    var ids = Object.keys(prog.wrongBank || {}).filter(function (id) { return prog.wrongBank[id] > 0; });
    var qs = [];
    ids.forEach(function (id) {
      var found = findQuestionById(id);
      if (found) qs.push(Object.assign({ _modelTitle: found.model.shortName }, found.q));
    });
    if (!qs.length) return openHub();
    state.view = 'mistakes_all';
    state.modelId = null;
    state.mode = 'mistakes';
    state.phase = 'solve';
    state.queue = qs;
    state.qIndex = 0;
    state.responses = {};
    state.checked = {};
    state.flagged = {};
    state.lastResult = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openHub() {
    stopTimer();
    state.view = 'hub';
    state.modelId = null;
    if (location.hash && location.hash !== '#hub') history.replaceState(null, '', '#hub');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ================= العرض الرئيسي ================= */
  function render() {
    if (state.view === 'hub') renderHub();
    else if (state.view === 'teacher') renderTeacherView();
    else renderWorkspace();
  }

  function renderHub() {
    var meta = window.MODELS_META || {};
    var models = window.GUIDED_MODELS || [];
    var an = computeAnalytics();
    var icons = window.MODEL_ICONS || {};

    var impText = an.avgImprovement === null
      ? '—'
      : (an.avgImprovement >= 0 ? '+' + an.avgImprovement + '%' : an.avgImprovement + '%');

    var html = '' +
      '<section class="models-hero">' +
      '  <span class="models-hero-badge">📘 الإصدار التفاعلي 2027 – متكامل داخل المنصة</span>' +
      '  <h1>' + esc(meta.title) + '</h1>' +
      '  <p>' + esc(meta.subtitle) + ' — حل الأسئلة تفاعليًا بالرسومات والمعادلات ومربعات بانيت، واختر بين وضع التدرب أو محاكاة الامتحان أو تحدي المتفوقين.</p>' +
      '  <div class="hero-stats">' +
      '    <span class="hero-stat-pill">🗂️ 6 نماذج استرشادية كاملة</span>' +
      '    <span class="hero-stat-pill">📝 ' + meta.totalQuestions + ' سؤالًا مطابقًا للملف الأصلي</span>' +
      '    <span class="hero-stat-pill">🎯 3 أوضاع (تدرب • امتحان • تحدي المتفوقين)</span>' +
      '  </div>' +
      '</section>' +

      '<section class="analytics-card" aria-label="سجل الطالب وتحليل الأداء">' +
      '  <div class="analytics-head">' +
      '    <div>' +
      '      <h2 style="margin:0">📊 سجل الطالب وتحليل الأداء</h2>' +
      '      <p class="lead" style="font-size:14px">تابع تقدمك في النماذج الستة وراجع الأسئلة التي أخطأت فيها لرفع مستواك.</p>' +
      '    </div>' +
      '    <div style="display:flex;gap:8px;flex-wrap:wrap">' +
      (an.wrongIds.length ? '<button type="button" class="btn" id="btnRetryAllMistakes" style="background:#B85A05">🎯 إعادة حل الأسئلة الخاطئة (' + an.wrongIds.length + ')</button>' : '') +
      (an.totalAttempts ? '<button type="button" class="btn alt" id="btnResetProgress" style="font-size:13.5px;min-height:40px">🗑️ تصفير السجل المحلي</button>' : '') +
      '    </div>' +
      '  </div>' +
      '  <div class="analytics-grid">' +
      '    <div class="stat-tile good"><small>النماذج المكتملة</small><b>' + an.completedCount + ' / ' + models.length + '</b></div>' +
      '    <div class="stat-tile"><small>إجمالي مرات المحاولة</small><b>' + an.totalAttempts + '</b></div>' +
      '    <div class="stat-tile"><small>نسبة التحسن بين المحاولات</small><b class="ltr">' + impText + '</b></div>' +
      '    <div class="stat-tile warn"><small>الأسئلة التي أخطأت فيها</small><b>' + an.wrongIds.length + '</b></div>' +
      '  </div>' +
      '  <div class="storage-note">💾 <b>ملاحظة حفظ البيانات:</b> نظرًا لعدم وجود نظام حسابات أو قاعدة بيانات سحابية في المنصة، يتم حفظ تقدمك ودرجاتك وسجل أخطائك محليًا على هذا المتصفح/الجهاز فقط (عبر <code>localStorage</code>) ولا تنتقل تلقائيًا إلى أجهزة أخرى.</div>' +
      '</section>' +

      '<section aria-label="النماذج الاسترشادية الستة">' +
      '  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
      '    <h2>اختر النموذج الاسترشادي للبدء</h2>' +
      '    <span class="lead" style="font-size:14px">لكل نموذج أيقونة وهوية بصرية مميزة</span>' +
      '  </div>' +
      '  <div class="models-grid">';

    models.forEach(function (m) {
      var mp = (an.prog.models && an.prog.models[m.id]) || {};
      var atts = mp.attempts || [];
      var best = typeof mp.bestPct === 'number' ? mp.bestPct + '%' : 'لم يُحل بعد';
      var mWrongCount = m.questions.filter(function (q) { return an.prog.wrongBank && an.prog.wrongBank[q.id] > 0; }).length;

      html += '' +
        '<button type="button" class="model-card" data-open-model="' + m.id + '" style="--m-color:' + m.themeColor + '">' +
        '  <div class="model-card-top" style="background:' + m.accentGrad + '">' +
        '    <div class="model-icon-wrap">' + (icons[m.iconKey] || '') + '</div>' +
        '    <div class="model-top-meta">' +
        '      <span class="model-num-pill">النموذج ' + m.id + ' • ' + esc(m.iconLabel) + '</span>' +
        '      <h2>' + esc(m.name) + '</h2>' +
        '    </div>' +
        '  </div>' +
        '  <div class="model-card-body">' +
        '    <p class="model-desc">' + esc(m.subtitle) + '</p>' +
        '    <div class="model-badges">' +
        '      <span class="m-badge">📋 ' + m.totalCount + ' سؤالًا</span>' +
        '      <span class="m-badge">🔘 ' + m.mcqCount + ' اختيار من متعدد</span>' +
        (mp.completed ? '<span class="m-badge done">✓ مكتمل (الأفضل: ' + best + ')</span>' : (atts.length ? '<span class="m-badge">محاولات: ' + atts.length + ' (الأفضل: ' + best + ')</span>' : '')) +
        (mWrongCount ? '<span class="m-badge warn">↺ ' + mWrongCount + ' أخطاء للمراجعة</span>' : '') +
        '    </div>' +
        '    <div class="model-card-foot">' +
        '      <span>افتح النموذج والتدريب التفاعلي</span>' +
        '      <span>ابدأ الآن ←</span>' +
        '    </div>' +
        '  </div>' +
        '</button>';
    });

    var waNum = (window.PLATFORM && window.PLATFORM.waNumber) || '201019793696';
    var waPdfUrl = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent('السلام عليكم مستر كيرلس عماد، لو سمحت محتاج ملف PDF بإجابات النماذج الاسترشادية التفاعلية – الصف الثالث الإعدادي 2027.');

    html += '  </div></section>' +
      '<section class="card" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;border:2px solid #D4AF37;background:linear-gradient(135deg,var(--surface),var(--surface2))">' +
      '  <div>' +
      '    <h3 style="margin-bottom:4px;color:var(--c-v)">📄 هل تحتاج ملف PDF بالإجابات النموذجية؟</h3>' +
      '    <p style="font-size:15px;font-weight:700">لو محتاج PDF بالإجابات تواصل مع المستر كيرلس عماد عبر الواتساب</p>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '    <a class="btn" href="' + waPdfUrl + '" target="_blank" rel="noopener" style="text-decoration:none;background:#1B8049;color:#fff;font-size:14.5px">💬 تواصل عبر الواتساب</a>' +
      '    <a class="btn alt" href="grade3.html" style="text-decoration:none;font-size:14px">← بوابة 3 إعدادي</a>' +
      '  </div>' +
      '</section>';

    rootEl.innerHTML = html;

    rootEl.querySelectorAll('[data-open-model]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openModel(Number(btn.getAttribute('data-open-model')), 'practice');
      });
    });

    var retryAllBtn = document.getElementById('btnRetryAllMistakes');
    if (retryAllBtn) retryAllBtn.addEventListener('click', openMistakesAll);

    var resetBtn = document.getElementById('btnResetProgress');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (confirm('هل تريد مسح سجل المحاولات والدرجات والأخطاء المحفوظ على هذا المتصفح؟')) {
          localStorage.removeItem(STORAGE_KEY);
          renderHub();
        }
      });
    }
  }

  /* ================= بوابة المدرس السريعة لتعديل/اعتماد الإجابات ================= */
  function renderTeacherView() {
    var models = window.GUIDED_MODELS || [];
    var ov = loadOverrides();

    var html = '<section class="card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
      '  <div><h2>👩‍🏫 بوابة المدرس – مراجعة واعتماد الإجابات النموذجية</h2><p class="lead" style="font-size:14px">يمكنك تعديل أو اعتماد الإجابات محليًا وتصدير التعديلات لملف <code>js/models-answers.js</code>.</p></div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '    <button type="button" class="btn" id="btnExportAnswers" style="font-size:14px">📋 نسخ كود الإجابات المحدث</button>' +
      '    <button type="button" class="btn alt" id="btnBackHubFromTeacher">← العودة للنماذج</button>' +
      '  </div>' +
      '</div>' +
      '<div class="storage-note" style="margin-top:10px">الأسئلة المعلّمة حاليًا بـ <b>«تحتاج مراجعة واعتماد المدرس»</b> تظهر في مقدمة كل نموذج لتسهيل اعتمادها فورًا.</div>' +
      '</section>';

    models.forEach(function (m) {
      var listItems = m.questions.map(function (q) {
        var ans = getAnswer(q.id);
        var isPend = ans.status !== 'approved';
        return '<div class="rev-item ' + (isPend ? 'pending' : 'ok') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
          '  <b>س' + q.num + ' (' + esc(TYPE_LABELS[q.type] || q.type) + ')</b>' +
          '  <span class="m-badge ' + (isPend ? 'warn' : 'done') + '">' + (isPend ? '⏳ تحتاج مراجعة واعتماد المدرس' : '✓ معتمدة') + '</span>' +
          '</div>' +
          '<p style="margin:6px 0">' + q.text + '</p>' +
          '<label class="lbl" style="font-size:13px">الحالة:</label>' +
          '<select class="field ar" data-t-status="' + q.id + '" style="font-size:14px;padding:6px 10px">' +
          '  <option value="approved"' + (!isPend ? ' selected' : '') + '>معتمدة (approved)</option>' +
          '  <option value="pending_teacher"' + (isPend ? ' selected' : '') + '>تحتاج مراجعة واعتماد المدرس (pending_teacher)</option>' +
          '</select>' +
          (q.type === 'mcq' ? '<label class="lbl" style="font-size:13px">رقم الاختيار الصحيح (0=أ، 1=ب، 2=ج، 3=د):</label><input type="number" min="0" max="3" class="field" data-t-idx="' + q.id + '" value="' + (typeof ans.correctIndex === 'number' ? ans.correctIndex : 0) + '" style="max-width:120px;font-size:15px">' :
            '<label class="lbl" style="font-size:13px">نص الإجابة النموذجية:</label><textarea class="essay-box" style="min-height:66px;font-size:14px" data-t-ans="' + q.id + '">' + esc(ans.modelAnswer || '') + '</textarea>') +
          '<label class="lbl" style="font-size:13px">التفسير العلمي:</label>' +
          '<textarea class="essay-box" style="min-height:56px;font-size:14px" data-t-exp="' + q.id + '">' + esc(ans.explanation || '') + '</textarea>' +
          '<div style="margin-top:8px"><button type="button" class="btn" style="padding:7px 14px;min-height:38px;font-size:13.5px" data-t-save="' + q.id + '">💾 حفظ التعديل محليًا</button></div>' +
          '</div>';
      });
      // ترتيب المعلق أولًا
      var pendingItems = [];
      var okItems = [];
      m.questions.forEach(function (q, idx) {
        if (getAnswer(q.id).status !== 'approved') pendingItems.push(listItems[idx]);
        else okItems.push(listItems[idx]);
      });
      html += '<details class="card"' + (pendingItems.length ? ' open' : '') + '><summary style="cursor:pointer;font-weight:800;font-size:18px">' + esc(m.name) + ' (' + m.totalCount + ' سؤالًا — معلق: ' + pendingItems.length + ')</summary>' + pendingItems.concat(okItems).join('') + '</details>';
    });

    rootEl.innerHTML = html;

    document.getElementById('btnBackHubFromTeacher').addEventListener('click', openHub);
    document.getElementById('btnExportAnswers').addEventListener('click', function () {
      var full = {};
      (window.GUIDED_MODELS || []).forEach(function (m) {
        m.questions.forEach(function (q) { full[q.id] = getAnswer(q.id); });
      });
      var out = 'window.MODEL_ANSWERS = ' + JSON.stringify(full, null, 2) + ';';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(out).then(function () {
          alert('تم نسخ كامل بيانات الإجابات المحدّثة إلى الحافظة! يمكنك لصقها في js/models-answers.js.');
        }).catch(function () { prompt('انسخ الكود التالي:', out); });
      } else {
        prompt('انسخ الكود التالي:', out);
      }
    });

    rootEl.querySelectorAll('[data-t-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qId = btn.getAttribute('data-t-save');
        var stEl = rootEl.querySelector('[data-t-status="' + qId + '"]');
        var expEl = rootEl.querySelector('[data-t-exp="' + qId + '"]');
        var idxEl = rootEl.querySelector('[data-t-idx="' + qId + '"]');
        var ansEl = rootEl.querySelector('[data-t-ans="' + qId + '"]');
        var cur = getAnswer(qId);
        cur.status = stEl ? stEl.value : cur.status;
        cur.explanation = expEl ? expEl.value.trim() : cur.explanation;
        if (idxEl) cur.correctIndex = Math.max(0, Math.min(3, parseInt(idxEl.value, 10) || 0));
        if (ansEl) cur.modelAnswer = ansEl.value.trim();
        ov[qId] = cur;
        saveOverrides(ov);
        btn.textContent = '✓ تم الحفظ';
        setTimeout(function () { renderTeacherView(); }, 500);
      });
    });
  }

  /* ================= مساحة حل النموذج ================= */
  function renderWorkspace() {
    var model = getModel(state.modelId);
    var isAllMistakes = state.view === 'mistakes_all';
    var icons = window.MODEL_ICONS || {};
    var prog = loadProgress();
    var mWrongCount = model ? model.questions.filter(function (q) { return prog.wrongBank && prog.wrongBank[q.id] > 0; }).length : 0;

    var title = isAllMistakes ? 'مراجعة وإعادة حل الأسئلة الخاطئة (جميع النماذج)' : model.name;
    var subtitle = isAllMistakes ? 'ركّز على الأسئلة التي أخطأت فيها سابقًا لتثبيت الفهم' : model.subtitle;
    var grad = isAllMistakes ? 'linear-gradient(135deg,#9A3412,#C2410C)' : model.accentGrad;
    var iconSvg = isAllMistakes ? (icons.trophy || '') : (icons[model.iconKey] || '');

    var html = '<section class="ws-topbar">' +
      '<div class="ws-head-row">' +
      '  <div class="ws-title-group">' +
      '    <div class="ws-mini-icon" style="background:' + grad + '">' + iconSvg + '</div>' +
      '    <div><h1 style="font-size:clamp(19px,3.5vw,24px)">' + esc(title) + '</h1><p class="lead" style="font-size:13.5px">' + esc(subtitle) + '</p></div>' +
      '  </div>' +
      '  <button type="button" class="btn alt" id="btnBackToHub" style="min-height:42px">← العودة لقائمة النماذج</button>' +
      '</div>';

    if (!isAllMistakes) {
      html += '<div class="mode-tabs" role="tablist" aria-label="أوضاع التدريب والامتحان">' +
        '<button type="button" class="mode-btn' + (state.mode === 'practice' ? ' active' : '') + '" data-switch-mode="practice">📘 وضع تدرب وتعلم</button>' +
        '<button type="button" class="mode-btn' + (state.mode === 'exam' ? ' active' : '') + '" data-switch-mode="exam">⏱️ وضع امتحن نفسك</button>' +
        '<button type="button" class="mode-btn challenge' + (state.mode === 'challenge' ? ' active' : '') + '" data-switch-mode="challenge">🏆 وضع تحدي المتفوقين</button>' +
        (mWrongCount ? '<button type="button" class="mode-btn' + (state.mode === 'mistakes' ? ' active' : '') + '" data-switch-mode="mistakes">🎯 أخطائي هنا (' + mWrongCount + ')</button>' : '') +
        '</div>';
    }

    if (state.phase === 'solve') {
      var answeredCount = state.queue.filter(function (q) { return hasStudentInput(q, state.responses[q.id]); }).length;
      var pctDone = state.queue.length ? Math.round((answeredCount / state.queue.length) * 100) : 0;

      html += '<div class="ws-status-bar">' +
        '<div class="prog-wrap">' +
        '  <div class="prog-label"><span>التقدم: ' + answeredCount + ' من ' + state.queue.length + ' سؤال</span><span>' + pctDone + '%</span></div>' +
        '  <div class="prog"><i style="width:' + pctDone + '%"></i></div>' +
        '</div>';

      if (state.mode === 'exam' || state.mode === 'challenge') {
        html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<div class="timer-pill' + (state.timerSec <= 180 ? ' danger' : '') + '" id="wsTimerPill">⏱️ <span id="wsTimerText">' + fmtTime(state.timerSec) + '</span></div>' +
          (state.mode === 'exam' ? '<button type="button" class="btn alt" id="btnTogglePause" style="min-height:38px;padding:6px 12px;font-size:13.5px">' + (state.timerPaused ? '▶ استئناف' : '⏸ إيقاف مؤقت') + '</button>' : '') +
          '</div>';
      }
      html += '</div>';

      // خريطة الأسئلة
      html += '<div class="q-map" aria-label="الانتقال السريع بين الأسئلة">';
      state.queue.forEach(function (q, idx) {
        var cls = ['q-dot'];
        if (idx === state.qIndex) cls.push('current');
        if (state.flagged[q.id]) cls.push('flagged');
        var ch = state.checked[q.id];
        if (state.mode === 'practice' || state.mode === 'mistakes') {
          if (ch && ch.checked) {
            if (ch.isOk === true) cls.push('ok');
            else if (ch.isOk === false) cls.push('no');
            else cls.push('answered');
          } else if (hasStudentInput(q, state.responses[q.id])) cls.push('answered');
        } else if (hasStudentInput(q, state.responses[q.id])) {
          cls.push('answered');
        }
        html += '<button type="button" class="' + cls.join(' ') + '" data-jump-q="' + idx + '" title="سؤال ' + q.num + '">' + q.num + '</button>';
      });
      html += '</div>';
    }

    html += '</section>';

    if (state.phase === 'solve') {
      html += renderActiveQuestion();
    } else if (state.phase === 'review') {
      html += renderPreSubmitReview();
    } else {
      html += renderResultScreen();
    }

    rootEl.innerHTML = html;
    bindWorkspaceEvents();
  }

  /* ================= عرض السؤال الحالي ================= */
  function renderActiveQuestion() {
    var q = state.queue[state.qIndex];
    if (!q) return '';
    var ans = getAnswer(q.id);
    var resp = state.responses[q.id] || {};
    var ch = state.checked[q.id] || {};
    var prog = loadProgress();
    var wasWrongBefore = prog.wrongBank && prog.wrongBank[q.id] > 0;
    var diagFn = q.diagram && window.QUESTION_DIAGRAMS && window.QUESTION_DIAGRAMS[q.diagram];
    var isImmediateMode = state.mode === 'practice' || state.mode === 'mistakes';

    var html = '<article class="q-card" aria-live="polite">' +
      '<div class="q-meta-row">' +
      '  <div class="q-sec-pill">' + (q._modelTitle ? esc(q._modelTitle) + ' • ' : '') + esc(q.section) + '</div>' +
      '  <div class="q-tags">' +
      (wasWrongBefore ? '<span class="q-mistake-pill">🎯 من أخطائك السابقة</span>' : '') +
      '    <span class="q-type-badge">' + esc(TYPE_LABELS[q.type] || q.type) + '</span>' +
      (ans.status !== 'approved' ? '<span class="m-badge warn">⏳ تحتاج مراجعة واعتماد المدرس</span>' : '') +
      '    <button type="button" class="flag-btn' + (state.flagged[q.id] ? ' flagged' : '') + '" id="btnFlagQ">' + (state.flagged[q.id] ? '🚩 مميز للمراجعة' : '⚑ تمييز للمراجعة') + '</button>' +
      '  </div>' +
      '</div>' +
      '<div class="q-stem"><span class="q-num-circle">' + q.num + '</span>' + q.text + '</div>';

    if (diagFn) {
      html += '<div class="q-diag-wrap">' + diagFn() + '</div>';
    }

    /* مدخلات حسب نوع السؤال */
    if (q.type === 'mcq') {
      html += '<div class="mcq-list" role="radiogroup" aria-label="اختيارات السؤال">';
      q.options.forEach(function (opt, idx) {
        var cls = ['mcq-opt'];
        var selected = resp.mcq === idx;
        if (isImmediateMode && ch.checked && ans.status === 'approved') {
          if (idx === ans.correctIndex) cls.push('correct');
          else if (selected && idx !== ans.correctIndex) cls.push('wrong');
        } else if (selected) {
          cls.push('selected');
        }
        html += '<button type="button" class="' + cls.join(' ') + '" data-pick-mcq="' + idx + '">' +
          '<span class="mcq-letter">' + LETTERS[idx] + '</span>' +
          '<span>' + opt + '</span>' +
          '</button>';
      });
      html += '</div>';
    } else if (q.type === 'compare') {
      var tbl = resp.table || [];
      html += '<div class="cmp-table-wrap"><table class="cmp-table"><thead><tr>';
      q.tableHeaders.forEach(function (h) { html += '<th>' + esc(h) + '</th>'; });
      html += '</tr></thead><tbody>';
      q.tableRows.forEach(function (rowTitle, rIdx) {
        var rowVals = tbl[rIdx] || ['', ''];
        html += '<tr><td style="font-weight:800;background:var(--surface2)">' + esc(rowTitle) + '</td>' +
          '<td><textarea rows="2" data-cmp-r="' + rIdx + '" data-cmp-c="0" placeholder="اكتب إجابتك هنا...">' + esc(rowVals[0] || '') + '</textarea></td>' +
          '<td><textarea rows="2" data-cmp-r="' + rIdx + '" data-cmp-c="1" placeholder="اكتب إجابتك هنا...">' + esc(rowVals[1] || '') + '</textarea></td>' +
          '</tr>';
      });
      html += '</tbody></table></div>';
    } else if (q.type === 'genetics') {
      html += renderGeneticsInput(q, resp);
    } else if (q.subFields) {
      html += '<label class="lbl" for="qStepsBox">خطوات الحل والقانون (اختياري للتدريب):</label>' +
        '<textarea id="qStepsBox" class="essay-box" style="min-height:66px" data-essay-input placeholder="اكتب القانون وخطوات التعويض هنا...">' + esc(resp.text || '') + '</textarea>' +
        '<div class="math-fields">';
      var fvals = resp.fields || {};
      q.subFields.forEach(function (sf) {
        html += '<div class="math-field-item">' +
          '<label for="sf_' + sf.key + '">' + esc(sf.label) + '</label>' +
          '<div class="num-input-row">' +
          '  <input type="text" inputmode="decimal" id="sf_' + sf.key + '" data-subfield="' + sf.key + '" value="' + esc(fvals[sf.key] || '') + '" placeholder="الناتج">' +
          '  <span class="unit-tag">' + esc(sf.unit) + '</span>' +
          '</div></div>';
      });
      html += '</div>';
    } else if (q.type === 'math') {
      html += '<label class="lbl" for="qStepsBox">خطوات الحل (القانون والتعويض):</label>' +
        '<textarea id="qStepsBox" class="essay-box" style="min-height:76px" data-essay-input placeholder="اكتب القانون والتعويض هنا...">' + esc(resp.text || '') + '</textarea>' +
        '<div class="math-fields"><div class="math-field-item">' +
        '<label for="qNumInput">الناتج النهائي:</label>' +
        '<div class="num-input-row">' +
        '  <input type="text" inputmode="decimal" id="qNumInput" data-num-input value="' + esc(resp.num || '') + '" placeholder="أدخل الرقم">' +
        '  <span class="unit-tag">' + esc(q.resultUnit || '') + '</span>' +
        '</div></div></div>';
    } else {
      html += '<label class="lbl" for="qEssayInput">إجابتك:</label>' +
        '<textarea id="qEssayInput" class="essay-box" data-essay-input placeholder="اكتب إجابتك العلمية هنا...">' + esc(resp.text || '') + '</textarea>';
    }

    /* أزرار التحقق والتغذية الراجعة في وضع تدرب وتعلم */
    if (isImmediateMode) {
      html += '<div style="display:flex;gap:8px;flex-wrap:wrap">';
      if (isObjectiveQuestion(q, ans)) {
        html += '<button type="button" class="btn" id="btnCheckQ">✓ تحقق من الإجابة</button>';
        if (ch.checked) html += '<button type="button" class="btn alt" id="btnRetryQ">↺ إعادة المحاولة</button>';
      } else {
        html += '<button type="button" class="btn" id="btnRevealQ">' + (ans.status === 'approved' ? '👁️ عرض الإجابة النموذجية الاسترشادية' : 'ℹ️ حالة اعتماد الإجابة') + '</button>';
      }
      html += '</div>';

      if (ch.checked || ch.revealed) {
        html += renderImmediateFeedback(q, resp, ans, ch);
      }
    }

    /* أزرار التنقل */
    html += '<div class="q-nav-row">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '  <button type="button" class="btn alt" id="btnPrevQ"' + (state.qIndex === 0 ? ' disabled' : '') + '>→ السؤال السابق</button>' +
      '  <button type="button" class="btn" id="btnNextQ"' + (state.qIndex >= state.queue.length - 1 ? ' disabled' : '') + '>السؤال التالي ←</button>' +
      '</div>';

    if (state.mode === 'exam' || state.mode === 'challenge') {
      html += '<button type="button" class="btn" id="btnGoReview" style="background:#0A8585">📋 مراجعة وتسليم (' + state.queue.length + ' سؤالًا)</button>';
    } else if (state.qIndex === state.queue.length - 1) {
      html += '<button type="button" class="btn" id="btnFinishPractice" style="background:#1B8049">✓ إنهاء وحفظ التقدم</button>';
    }

    html += '</div></article>';
    return html;
  }

  /* ================= مدخلات مسائل الوراثة ومربعات بانيت ================= */
  function renderGeneticsInput(q, resp) {
    var cfg = q.geneticsConfig || {};
    var html = '<div class="punnett-interactive">';

    if (cfg.mode === 'punnett_4x1') {
      var fg = resp.fatherGametes || ['', '', '', ''];
      var off = resp.offspring || ['', '', '', ''];
      html += '<div class="punnett-chip-bar"><span style="font-weight:800;font-size:13.5px">🧬 أزرار مساعدة سريعة لجاميتات الأب (HhBb):</span>' +
        ['HB', 'Hb', 'hB', 'hb'].map(function (g) {
          return '<button type="button" class="allele-chip" data-fill-g4="' + g + '">' + g + '</button>';
        }).join('') +
        '</div>' +
        '<div class="cmp-table-wrap"><table class="punnett-grid-tbl">' +
        '<thead><tr><th>' + esc(cfg.fatherLabel) + '<br>' + esc(cfg.motherLabel) + '</th>' +
        [0, 1, 2, 3].map(function (i) {
          return '<th><input type="text" data-p4-fg="' + i + '" value="' + esc(fg[i] || '') + '" placeholder="جاميت ' + (i + 1) + '"></th>';
        }).join('') +
        '</tr></thead><tbody><tr><th style="background:#9333EA">' + esc(cfg.motherGamete) + '</th>' +
        [0, 1, 2, 3].map(function (i) {
          return '<td><input type="text" data-p4-off="' + i + '" value="' + esc(off[i] || '') + '" placeholder="التركيب الجيني"></td>';
        }).join('') +
        '</tr><tr><th>النسبة</th><td colspan="4"><input type="text" style="direction:rtl" data-p4-ratio value="' + esc(resp.ratio || '') + '" placeholder="اكتب نسب الطرز المظهرية المحتملة للأبناء..."></td></tr>' +
        '</tbody></table></div>';
    } else if (cfg.mode === 'punnett_2x2') {
      var cells = resp.cells || ['', '', '', ''];
      var p1 = cfg.alleles || ['R', 'r'];
      html += '<div style="font-weight:800;font-size:14px">🧬 مربع بانيت التفاعلي (تزاوج ' + esc(cfg.parent1Default) + ' × ' + esc(cfg.parent2Default) + '):</div>' +
        '<div class="cmp-table-wrap"><table class="punnett-grid-tbl">' +
        '<thead><tr><th>الأمشاج</th><th>' + esc(p1[0]) + '</th><th>' + esc(p1[1]) + '</th></tr></thead>' +
        '<tbody>' +
        '<tr><th>' + esc(p1[0]) + '</th><td><input type="text" data-p2-cell="0" value="' + esc(cells[0] || '') + '" placeholder="?"></td><td><input type="text" data-p2-cell="1" value="' + esc(cells[1] || '') + '" placeholder="?"></td></tr>' +
        '<tr><th>' + esc(p1[1]) + '</th><td><input type="text" data-p2-cell="2" value="' + esc(cells[2] || '') + '" placeholder="?"></td><td><input type="text" data-p2-cell="3" value="' + esc(cells[3] || '') + '" placeholder="?"></td></tr>' +
        '</tbody></table></div>' +
        '<div class="math-field-item"><label for="genPctIn">النسبة المئوية المحتملة لولادة طفل مصاب بالمرض (rr):</label>' +
        '<div class="num-input-row"><input type="text" inputmode="decimal" id="genPctIn" data-gen-pct value="' + esc(resp.percent || '') + '" placeholder="مثال: 25"><span class="unit-tag">%</span></div></div>';
    } else if (cfg.mode === 'phenotype_table') {
      var pt = resp.table || ['', ''];
      html += '<div class="cmp-table-wrap"><table class="punnett-grid-tbl">' +
        '<thead><tr>' + cfg.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>' +
        '<tbody><tr><th>' + esc(cfg.rowTitle) + '</th>' +
        '<td><input type="text" style="direction:rtl" data-pt-col="0" value="' + esc(pt[0] || '') + '" placeholder="الطراز المظهري لـ BB"></td>' +
        '<td><input type="text" style="direction:rtl" data-pt-col="1" value="' + esc(pt[1] || '') + '" placeholder="الطراز المظهري لـ bb"></td>' +
        '</tr></tbody></table></div>';
    } else {
      // cross_1trait (M1 Q26, M3 Q21, M6 Q20)
      var cr = resp.cross || { p1: '', p2: '', g1: '', g2: '', f: '', ratio: '' };
      var labels = cfg.rowLabels || ['الأبوان P', 'الجاميتات G', 'الجيل الناتج F', 'النسبة'];
      html += '<div style="font-weight:800;font-size:14px">🧬 جدول التزاوج الوراثي (مطابق للجدول الأصلي):</div>' +
        '<div class="cmp-table-wrap"><table class="punnett-grid-tbl">' +
        '<tbody>' +
        '<tr><th>' + esc(labels[0]) + '</th><td colspan="2"><input type="text" data-cr-k="p1" value="' + esc(cr.p1 || '') + '" placeholder="مثال: ' + esc(cfg.parent1Default) + '"></td><td colspan="2"><input type="text" data-cr-k="p2" value="' + esc(cr.p2 || '') + '" placeholder="مثال: ' + esc(cfg.parent2Default) + '"></td></tr>' +
        '<tr><th>' + esc(labels[1]) + '</th><td colspan="2"><input type="text" data-cr-k="g1" value="' + esc(cr.g1 || '') + '" placeholder="الأمشاج"></td><td colspan="2"><input type="text" data-cr-k="g2" value="' + esc(cr.g2 || '') + '" placeholder="الأمشاج"></td></tr>' +
        '<tr><th>' + esc(labels[2]) + '</th><td colspan="4"><input type="text" data-cr-k="f" value="' + esc(cr.f || '') + '" placeholder="أفراد الجيل الناتج (مثال: TT , Tt , Tt , tt)"></td></tr>' +
        '<tr><th>' + esc(labels[3]) + '</th><td colspan="4"><input type="text" style="direction:rtl" data-cr-k="ratio" value="' + esc(cr.ratio || '') + '" placeholder="النسبة المظهرية / الجينية"></td></tr>' +
        '</tbody></table></div>';
    }

    html += '</div>';
    return html;
  }

  /* ================= التغذية الراجعة الفورية ================= */
  function renderImmediateFeedback(q, resp, ans, ch) {
    if (!ans || ans.status !== 'approved') {
      return '<div class="answer-box pending">' +
        '<b>⏳ تحتاج مراجعة واعتماد المدرس</b><br>' +
        'لا تُعرض إجابة غير مؤكدة أو تصحيح آلي لهذا السؤال حتى يتم اعتماده من أستاذ المادة.' +
        (ans && ans.explanation ? '<br><small>' + esc(ans.explanation) + '</small>' : '') +
        '</div>';
    }

    if (isObjectiveQuestion(q, ans)) {
      var ok = ch.isOk === true;
      var cls = ok ? 'ok' : 'no';
      var head = ok ? '✓ إجابة صحيحة! أحسنت' : '✗ إجابة غير صحيحة — راجع التفسير التالي';
      return '<div class="answer-box ' + cls + '">' +
        '<b>' + head + '</b>' +
        (ans.modelAnswer ? '<p style="margin-top:6px"><b>الحل النموذجي:</b> ' + esc(ans.modelAnswer).replace(/\n/g, '<br>') + '</p>' : '') +
        (ans.explanation ? '<p style="margin-top:6px"><b>التفسير العلمي:</b> ' + esc(ans.explanation) + '</p>' : '') +
        '</div>';
    }

    // سؤال مقالي / مقارنة معتمد: لا تصحيح آلي، بل نموذج إجابة + تقييم ذاتي
    var html = '<div class="answer-box">' +
      '<b>📘 نموذج الإجابة الاسترشادي المعتمد (للمقارنة الذاتية):</b>';
    if (q.type === 'compare' && ans.tableAnswers) {
      html += '<div class="cmp-table-wrap" style="margin-top:8px"><table class="cmp-table"><thead><tr>' +
        q.tableHeaders.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        q.tableRows.map(function (rTitle, rIdx) {
          var rowA = ans.tableAnswers[rIdx] || ['', ''];
          return '<tr><td style="font-weight:800">' + esc(rTitle) + '</td><td>' + esc(rowA[0]) + '</td><td>' + esc(rowA[1]) + '</td></tr>';
        }).join('') +
        '</tbody></table></div>';
    } else if (ans.modelAnswer) {
      html += '<p style="margin-top:6px">' + esc(ans.modelAnswer).replace(/\n/g, '<br>') + '</p>';
    }
    if (ans.explanation) {
      html += '<p style="margin-top:6px;color:var(--muted)"><b>التفسير العلمي:</b> ' + esc(ans.explanation) + '</p>';
    }
    html += '<div class="self-mark-row">' +
      '<span style="font-size:13.5px;font-weight:700;align-self:center">قيّم إجابتك بنفسك:</span>' +
      '<button type="button" class="self-btn' + (ch.selfMark === 'ok' ? ' active-ok' : '') + '" data-self-mark="ok">✓ طابقت الإجابة النموذجية</button>' +
      '<button type="button" class="self-btn' + (ch.selfMark === 'no' ? ' active-no' : '') + '" data-self-mark="no">↺ أحتاج مراجعة هذا السؤال</button>' +
      '</div></div>';
    return html;
  }

  /* ================= شاشة المراجعة قبل التسليم ================= */
  function renderPreSubmitReview() {
    var answered = 0;
    var flagged = 0;
    var tiles = state.queue.map(function (q, idx) {
      var has = hasStudentInput(q, state.responses[q.id]);
      var fl = !!state.flagged[q.id];
      if (has) answered++;
      if (fl) flagged++;
      return '<button type="button" class="q-dot ' + (has ? 'ok' : '') + (fl ? ' flagged' : '') + '" style="min-width:48px;height:44px" data-review-jump="' + idx + '">س' + q.num + '</button>';
    }).join('');

    return '<section class="card">' +
      '<h2>📋 مراجعة الإجابات قبل التسليم</h2>' +
      '<p class="lead" style="margin:6px 0 12px">أجبت عن <b>' + answered + '</b> من <b>' + state.queue.length + '</b> سؤالًا • أسئلة مميزة للمراجعة: <b>' + flagged + '</b>. اضغط على أي رقم للعودة إليه وتعديل إجابتك.</p>' +
      '<div class="q-map" style="margin-bottom:16px">' + tiles + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '  <button type="button" class="btn alt" id="btnBackToSolve">→ العودة للأسئلة</button>' +
      '  <button type="button" class="btn" id="btnFinalSubmit" style="background:#1B8049">✅ تسليم وإنهاء الامتحان</button>' +
      '</div></section>';
  }

  /* ================= تسليم الامتحان وحساب الدرجات ================= */
  function finishExam(timedOut) {
    stopTimer();
    var elapsed = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
    var autoTotal = 0;
    var autoOk = 0;
    var essayCount = 0;
    var pendingCount = 0;
    var wrongIds = [];
    var correctIds = [];

    state.queue.forEach(function (q) {
      var ans = getAnswer(q.id);
      var resp = state.responses[q.id] || {};
      if (ans.status !== 'approved') {
        pendingCount++;
        state.checked[q.id] = { checked: true, isOk: null, revealed: true };
      } else if (isObjectiveQuestion(q, ans)) {
        autoTotal++;
        var ok = evaluateObjective(q, resp, ans) === true;
        if (ok) {
          autoOk++;
          correctIds.push(q.id);
        } else {
          wrongIds.push(q.id);
        }
        state.checked[q.id] = { checked: true, isOk: ok, revealed: true };
      } else {
        essayCount++;
        state.checked[q.id] = { checked: true, isOk: null, revealed: true };
      }
    });

    var pct = autoTotal > 0 ? Math.round((autoOk / autoTotal) * 100) : 0;
    var prog = loadProgress();
    var prevBest = null;
    var prevLast = null;

    if (state.modelId) {
      var mp = prog.models[state.modelId] || { attempts: [], completed: false, bestPct: 0 };
      if (mp.attempts.length) {
        prevLast = mp.attempts[mp.attempts.length - 1].pct;
        prevBest = mp.bestPct;
      }
      mp.attempts.push({
        date: new Date().toISOString(),
        mode: state.mode,
        ok: autoOk,
        totalAuto: autoTotal,
        pct: pct,
        timeSec: elapsed
      });
      mp.completed = true;
      mp.bestPct = Math.max(mp.bestPct || 0, pct);
      prog.models[state.modelId] = mp;
    }

    wrongIds.forEach(function (id) {
      prog.wrongBank[id] = (prog.wrongBank[id] || 0) + 1;
    });
    correctIds.forEach(function (id) {
      if (prog.wrongBank[id]) delete prog.wrongBank[id];
    });
    saveProgress(prog);

    playTone(pct >= 60);

    state.lastResult = {
      timedOut: !!timedOut,
      elapsed: elapsed,
      autoOk: autoOk,
      autoTotal: autoTotal,
      pct: pct,
      essayCount: essayCount,
      pendingCount: pendingCount,
      wrongIds: wrongIds,
      prevLast: prevLast,
      prevBest: prevBest
    };
    state.phase = 'result';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ================= شاشة النتائج التفصيلية ================= */
  function renderResultScreen() {
    var r = state.lastResult;
    if (!r) return '';
    var tier = r.pct >= 90 ? '🏆 عبقري العلوم' : (r.pct >= 75 ? '🌟 متفوق' : (r.pct >= 50 ? '💪 جيد – واصل التقدم' : '📘 يحتاج مراجعة مركزة'));
    var delta = r.prevLast !== null ? (r.pct - r.prevLast) : null;
    var deltaStr = delta === null ? 'أول محاولة' : (delta > 0 ? '+' + delta + '% تحسن' : (delta < 0 ? delta + '% عن السابقة' : 'نفس النتيجة السابقة'));

    var html = '<section class="card">' +
      (r.timedOut ? '<div class="fb no" style="margin-bottom:12px">⏰ انتهى الوقت المحدد وتم تسليم الإجابات المسجلة تلقائيًا.</div>' : '') +
      '<h2>' + (state.mode === 'challenge' ? '🏆 نتيجة تحدي المتفوقين' : '📊 نتيجة الامتحان وتحليل الأداء') + '</h2>' +
      '<div class="analytics-grid" style="margin-top:12px">' +
      '  <div class="stat-tile good"><small>الدرجة الآلية (الأسئلة الموضوعية)</small><b>' + r.autoOk + ' / ' + r.autoTotal + '</b></div>' +
      '  <div class="stat-tile"><small>النسبة المئوية</small><b class="ltr">' + r.pct + '%</b></div>' +
      '  <div class="stat-tile"><small>المستوى / التقدير</small><b style="font-size:18px">' + tier + '</b></div>' +
      '  <div class="stat-tile warn"><small>التحسن والوقت</small><b style="font-size:16px">' + deltaStr + ' • ' + fmtTime(r.elapsed) + '</b></div>' +
      '</div>' +
      '<div class="storage-note" style="margin-top:12px">' +
      '  📝 الأسئلة المقالية وجداول المقارنة المعتمدة (' + r.essayCount + ' سؤالًا) لا تُصحَّح آليًا؛ راجع إجاباتك أدناه مقارنةً بالإجابات النموذجية المعتمدة.' +
      (r.pendingCount ? ' • ⏳ يوجد <b>' + r.pendingCount + '</b> سؤالًا بانتظار اعتماد المدرس.' : '') +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
      '  <button type="button" class="btn" id="btnRetryModel">🔄 إعادة المحاولة</button>' +
      (r.wrongIds.length && state.modelId ? '<button type="button" class="btn" id="btnRetryModelWrong" style="background:#B85A05">🎯 إعادة حل الأخطاء فقط (' + r.wrongIds.length + ')</button>' : '') +
      '  <button type="button" class="btn alt" id="btnResultToHub">🏠 قائمة النماذج الستة</button>' +
      '</div>' +
      '<div class="storage-note" style="margin-top:12px">📄 <b>لو محتاج PDF بالإجابات تواصل مع المستر كيرلس عماد عبر الواتساب:</b> <a href="https://wa.me/' + ((window.PLATFORM && window.PLATFORM.waNumber) || '201019793696') + '?text=' + encodeURIComponent('السلام عليكم مستر كيرلس عماد، لو سمحت محتاج ملف PDF بإجابات النماذج الاسترشادية التفاعلية – الصف الثالث الإعدادي 2027.') + '" target="_blank" rel="noopener" style="color:var(--good);font-weight:800">اضغط هنا للتواصل عبر الواتساب</a></div>' +
      '</section>';

    /* مراجعة تفصيلية لكل الأسئلة */
    html += '<section class="card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
      '  <h3>مراجعة الأسئلة والإجابات</h3>' +
      '  <div class="review-filter-bar">' +
      '    <button type="button" class="unit-btn' + (state.reviewFilter === 'all' ? ' active' : '') + '" data-rev-filter="all">الكل (' + state.queue.length + ')</button>' +
      '    <button type="button" class="unit-btn' + (state.reviewFilter === 'wrong' ? ' active' : '') + '" data-rev-filter="wrong">الأخطاء فقط (' + r.wrongIds.length + ')</button>' +
      '    <button type="button" class="unit-btn' + (state.reviewFilter === 'essay' ? ' active' : '') + '" data-rev-filter="essay">المقالية والمعلقة</button>' +
      '  </div>' +
      '</div>';

    state.queue.forEach(function (q) {
      var ans = getAnswer(q.id);
      var resp = state.responses[q.id] || {};
      var ch = state.checked[q.id] || {};
      var isObj = isObjectiveQuestion(q, ans);
      var isPend = ans.status !== 'approved';

      if (state.reviewFilter === 'wrong' && ch.isOk !== false) return;
      if (state.reviewFilter === 'essay' && isObj) return;

      var statusCls = isPend ? 'pending' : (isObj ? (ch.isOk ? 'ok' : 'no') : '');
      html += '<div class="rev-item ' + statusCls + '">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
        '  <b>س' + q.num + ' • ' + esc(TYPE_LABELS[q.type] || q.type) + '</b>' +
        '  <span>' + (isPend ? '⏳ تحتاج مراجعة واعتماد المدرس' : (isObj ? (ch.isOk ? '✓ صحيحة' : '✗ خاطئة') : '📘 مراجعة ذاتية')) + '</span>' +
        '</div>' +
        '<p style="margin:6px 0;font-weight:700">' + q.text + '</p>';

      if (q.type === 'mcq') {
        var picked = typeof resp.mcq === 'number' ? q.options[resp.mcq] : 'لم تُجب';
        var right = ans.status === 'approved' ? q.options[ans.correctIndex] : '—';
        html += '<p>إجابتك: <b>' + picked + '</b>' + (ans.status === 'approved' && !ch.isOk ? ' — الإجابة الصحيحة: <b style="color:var(--good)">' + right + '</b>' : '') + '</p>';
      } else if (resp.text || resp.num || resp.percent) {
        html += '<p>ما كتبته: <b>' + esc(resp.text || resp.num || (resp.percent ? resp.percent + '%' : '')) + '</b></p>';
      }

      if (isPend) {
        html += '<p style="color:#92400E;margin-top:4px">⏳ تحتاج مراجعة واعتماد المدرس.</p>';
      } else {
        if (ans.modelAnswer) html += '<p style="margin-top:4px"><b>الإجابة النموذجية:</b> ' + esc(ans.modelAnswer).replace(/\n/g, '<br>') + '</p>';
        if (ans.explanation) html += '<p class="lead" style="font-size:14px;margin-top:4px"><b>التفسير:</b> ' + esc(ans.explanation) + '</p>';
      }
      html += '</div>';
    });

    html += '</section>';
    return html;
  }

  /* ================= ربط الأحداث ================= */
  function bindWorkspaceEvents() {
    var backBtn = document.getElementById('btnBackToHub');
    if (backBtn) backBtn.addEventListener('click', openHub);

    rootEl.querySelectorAll('[data-switch-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        openModel(state.modelId, b.getAttribute('data-switch-mode'));
      });
    });

    var pauseBtn = document.getElementById('btnTogglePause');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        state.timerPaused = !state.timerPaused;
        pauseBtn.textContent = state.timerPaused ? '▶ استئناف' : '⏸ إيقاف مؤقت';
      });
    }

    rootEl.querySelectorAll('[data-jump-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.qIndex = Number(b.getAttribute('data-jump-q'));
        render();
      });
    });

    var q = state.queue[state.qIndex];
    if (state.phase === 'solve' && q) {
      var ans = getAnswer(q.id);
      var resp = state.responses[q.id] = state.responses[q.id] || {};

      var flagBtn = document.getElementById('btnFlagQ');
      if (flagBtn) {
        flagBtn.addEventListener('click', function () {
          state.flagged[q.id] = !state.flagged[q.id];
          render();
        });
      }

      rootEl.querySelectorAll('[data-pick-mcq]').forEach(function (optBtn) {
        optBtn.addEventListener('click', function () {
          resp.mcq = Number(optBtn.getAttribute('data-pick-mcq'));
          if (state.mode === 'practice' || state.mode === 'mistakes') {
            var ok = ans.status === 'approved' ? (resp.mcq === ans.correctIndex) : null;
            state.checked[q.id] = { checked: true, isOk: ok, revealed: true };
            updateWrongBankSingle(q.id, ok);
            if (ok !== null) playTone(ok);
          }
          render();
        });
      });

      var essayIn = rootEl.querySelector('[data-essay-input]');
      if (essayIn) {
        essayIn.addEventListener('input', function () { resp.text = essayIn.value; });
      }

      var numIn = rootEl.querySelector('[data-num-input]');
      if (numIn) {
        numIn.addEventListener('input', function () { resp.num = numIn.value; });
      }

      rootEl.querySelectorAll('[data-subfield]').forEach(function (sfIn) {
        sfIn.addEventListener('input', function () {
          resp.fields = resp.fields || {};
          resp.fields[sfIn.getAttribute('data-subfield')] = sfIn.value;
        });
      });

      rootEl.querySelectorAll('[data-cmp-r]').forEach(function (ta) {
        ta.addEventListener('input', function () {
          var r = Number(ta.getAttribute('data-cmp-r'));
          var c = Number(ta.getAttribute('data-cmp-c'));
          resp.table = resp.table || [];
          resp.table[r] = resp.table[r] || ['', ''];
          resp.table[r][c] = ta.value;
        });
      });

      /* مدخلات الوراثة */
      rootEl.querySelectorAll('[data-p4-fg]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          resp.fatherGametes = resp.fatherGametes || ['', '', '', ''];
          resp.fatherGametes[Number(inp.getAttribute('data-p4-fg'))] = inp.value;
        });
      });
      rootEl.querySelectorAll('[data-p4-off]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          resp.offspring = resp.offspring || ['', '', '', ''];
          resp.offspring[Number(inp.getAttribute('data-p4-off'))] = inp.value;
        });
      });
      var ratioIn = rootEl.querySelector('[data-p4-ratio]');
      if (ratioIn) ratioIn.addEventListener('input', function () { resp.ratio = ratioIn.value; });

      rootEl.querySelectorAll('[data-fill-g4]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          var val = chip.getAttribute('data-fill-g4');
          resp.fatherGametes = resp.fatherGametes || ['', '', '', ''];
          for (var i = 0; i < 4; i++) {
            if (!resp.fatherGametes[i]) { resp.fatherGametes[i] = val; break; }
          }
          render();
        });
      });

      rootEl.querySelectorAll('[data-p2-cell]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          resp.cells = resp.cells || ['', '', '', ''];
          resp.cells[Number(inp.getAttribute('data-p2-cell'))] = inp.value;
        });
      });
      var genPctIn = rootEl.querySelector('[data-gen-pct]');
      if (genPctIn) genPctIn.addEventListener('input', function () { resp.percent = genPctIn.value; });

      rootEl.querySelectorAll('[data-pt-col]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          resp.table = resp.table || ['', ''];
          resp.table[Number(inp.getAttribute('data-pt-col'))] = inp.value;
        });
      });
      rootEl.querySelectorAll('[data-cr-k]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          resp.cross = resp.cross || {};
          resp.cross[inp.getAttribute('data-cr-k')] = inp.value;
        });
      });

      var checkBtn = document.getElementById('btnCheckQ');
      if (checkBtn) {
        checkBtn.addEventListener('click', function () {
          var ok = evaluateObjective(q, resp, ans);
          state.checked[q.id] = { checked: true, isOk: ok, revealed: true };
          updateWrongBankSingle(q.id, ok);
          if (ok !== null) playTone(ok);
          render();
        });
      }

      var retryQBtn = document.getElementById('btnRetryQ');
      if (retryQBtn) {
        retryQBtn.addEventListener('click', function () {
          delete state.checked[q.id];
          delete state.responses[q.id];
          render();
        });
      }

      var revealBtn = document.getElementById('btnRevealQ');
      if (revealBtn) {
        revealBtn.addEventListener('click', function () {
          state.checked[q.id] = Object.assign({}, state.checked[q.id] || {}, { revealed: true });
          render();
        });
      }

      rootEl.querySelectorAll('[data-self-mark]').forEach(function (sb) {
        sb.addEventListener('click', function () {
          var mark = sb.getAttribute('data-self-mark');
          state.checked[q.id] = Object.assign({}, state.checked[q.id] || {}, {
            checked: true,
            revealed: true,
            selfMark: mark,
            isOk: mark === 'ok'
          });
          updateWrongBankSingle(q.id, mark === 'ok');
          playTone(mark === 'ok');
          render();
        });
      });

      var prevBtn = document.getElementById('btnPrevQ');
      if (prevBtn) prevBtn.addEventListener('click', function () { if (state.qIndex > 0) { state.qIndex--; render(); } });
      var nextBtn = document.getElementById('btnNextQ');
      if (nextBtn) nextBtn.addEventListener('click', function () { if (state.qIndex < state.queue.length - 1) { state.qIndex++; render(); } });

      var goRev = document.getElementById('btnGoReview');
      if (goRev) goRev.addEventListener('click', function () { state.phase = 'review'; render(); });

      var finPrac = document.getElementById('btnFinishPractice');
      if (finPrac) finPrac.addEventListener('click', function () { finishExam(false); });
    }

    if (state.phase === 'review') {
      rootEl.querySelectorAll('[data-review-jump]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.qIndex = Number(b.getAttribute('data-review-jump'));
          state.phase = 'solve';
          render();
        });
      });
      var backSolve = document.getElementById('btnBackToSolve');
      if (backSolve) backSolve.addEventListener('click', function () { state.phase = 'solve'; render(); });
      var finalSub = document.getElementById('btnFinalSubmit');
      if (finalSub) finalSub.addEventListener('click', function () { finishExam(false); });
    }

    if (state.phase === 'result') {
      var retryM = document.getElementById('btnRetryModel');
      if (retryM) retryM.addEventListener('click', function () {
        if (state.view === 'mistakes_all') openMistakesAll();
        else openModel(state.modelId, state.mode);
      });
      var retryW = document.getElementById('btnRetryModelWrong');
      if (retryW) retryW.addEventListener('click', function () { openModel(state.modelId, 'mistakes'); });
      var resHub = document.getElementById('btnResultToHub');
      if (resHub) resHub.addEventListener('click', openHub);

      rootEl.querySelectorAll('[data-rev-filter]').forEach(function (fb) {
        fb.addEventListener('click', function () {
          state.reviewFilter = fb.getAttribute('data-rev-filter');
          render();
        });
      });
    }
  }

  function updateWrongBankSingle(qId, ok) {
    if (ok === null) return;
    var prog = loadProgress();
    if (ok) {
      if (prog.wrongBank[qId]) delete prog.wrongBank[qId];
    } else {
      prog.wrongBank[qId] = (prog.wrongBank[qId] || 0) + 1;
    }
    saveProgress(prog);
  }

  /* ================= التوجيه عبر الرابط ================= */
  function syncFromLocation() {
    var params = new URLSearchParams(location.search);
    var mParam = params.get('m') || params.get('model');
    var h = location.hash || '';
    var match = h.match(/^#model-(\d+)/);
    var targetId = match ? Number(match[1]) : (mParam ? Number(mParam) : null);
    if (targetId && getModel(targetId)) {
      if (state.view !== 'model' || state.modelId !== targetId) {
        openModel(targetId, params.get('mode') || 'practice');
        return;
      }
    } else if (state.view !== 'hub') {
      openHub();
      return;
    }
    render();
  }

  window.addEventListener('hashchange', syncFromLocation);
  syncFromLocation();
})();
