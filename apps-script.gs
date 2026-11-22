/* استقبال الدرجات وتحليل الأداء في Google Sheet + إرسال إيميل تنبيه + عدّاد زيارات المنصة + لوحة متابعة المدرس.
   تطوير تقارير الصف الثاني الإعدادي — الفصل الثالث:
   الأعمدة السبعة المعتمدة لتشخيص الأداء بدقة:
   1. اسم الطالب (تلقائي)
   2. رقم الهاتف (11 رقم)
   3. الدرس / الجزء (تلقائي)
   4. الدرجة (من الدرجة الكلية)
   5. مشاكل الطالب (نقاط الضعف) مثال: الخلط بين الستروما والجرانا أو بين البناء والهدم
   6. نقاط القوة
   7. كيفية تحسين نقاط الضعف */

var SECRET = 'غيّر-كلمة-السر-هذه';   // كلمة سر لوحة المتابعة (اخترها بنفسك في Apps Script)
var NOTIFY = '';                      // اتركه فارغًا ليصلك الإيميل على بريد حسابك، أو اكتب بريدًا آخر

function safe(v){ v = String(v == null ? '' : v).slice(0, 500); return /^[=+\-@]/.test(v) ? "'" + v : v; }

function visitsSheet(){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName('الزيارات');
  if (!s) { s = ss.insertSheet('الزيارات'); s.appendRow(['الوقت', 'الجهاز (رقم عشوائي مجهول)', 'الصفحة']); }
  return s;
}

function regSheet(){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName('التسجيل');
  if (!s) { s = ss.insertSheet('التسجيل'); s.appendRow(['الوقت', 'الاسم', 'الصف', 'الهاتف', 'رسالة']); }
  return s;
}

// ورقة الصف الثاني الإعدادي — الفصل الثالث
function prep2Sheet(){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName('الصف الثاني الإعدادي');
  if (!s) {
    s = ss.insertSheet('الصف الثاني الإعدادي');
    var headers = ['الوقت', 'اسم الطالب', 'رقم الهاتف', 'الدرس / الجزء', 'الدرجة (من الدرجة الكلية)', 'مشاكل الطالب (نقاط الضعف)', 'نقاط القوة', 'كيفية تحسين نقاط الضعف'];
    s.appendRow(headers);
    s.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#064E3B').setFontColor('#FFFFFF');
  }
  return s;
}

// تهيئة ورقة النتائج العامة وضمان وجود أعمدة تحليل الأداء
function ensureResultsHeaders(sh) {
  var headers = ['الوقت', 'الاسم', 'الهاتف', 'الاختبار', 'الدرجة', 'الكلي', 'النسبة', 'الحالة', 'نقاط الضعف', 'نقاط القوة', 'خطة التحسين'];
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#14284B').setFontColor('#FFFFFF');
  } else {
    var currentHeaders = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
    if (currentHeaders.indexOf('نقاط القوة') === -1) {
      sh.getRange(1, 9).setValue('نقاط الضعف');
      sh.getRange(1, 10).setValue('نقاط القوة');
      sh.getRange(1, 11).setValue('خطة التحسين');
      sh.getRange(1, 1, 1, 11).setFontWeight('bold');
    }
  }
}

function doPost(e){
  var d = JSON.parse(e.postData.contents);

  // 1. طلبات التسجيل
  if (d.type === 'register') {
    var nm = safe(String(d.name).slice(0, 60)), gr = safe(d.grade), ph = safe(String(d.phone).slice(0, 14)), nt = safe(String(d.note).slice(0, 300));
    regSheet().appendRow([new Date(), nm, gr, ph, nt]);
    MailApp.sendEmail(NOTIFY || Session.getEffectiveUser().getEmail(), 'طلب تسجيل جديد: ' + nm, 'الاسم: ' + nm + '\nالصف: ' + gr + '\nالهاتف: ' + (ph || 'لم يكتب') + '\nرسالة: ' + (nt || '—'));
    return ContentService.createTextOutput('ok');
  }

  // 2. تسجيل زيارات المنصة
  if (d.type === 'visit') {
    visitsSheet().appendRow([new Date(), safe(String(d.dev).slice(0, 40)), safe(d.page)]);
    return ContentService.createTextOutput('ok');
  }

  // 3. استقبال نتائج الاختبارات مع الأعمدة التشخيصية الدقيقة
  var name = safe(String(d.name || d.studentName || 'طالب').slice(0, 60));
  var phone = safe(String(d.phone || d.studentPhone || '—').slice(0, 20));
  var quiz = safe(d.lessonPart || d.quiz || d.quizTitle || 'اختبار');
  var score = Number(d.ok != null ? d.ok : d.score) || 0;
  var total = Number(d.total) || (score > 0 ? score : 10);
  var pct = Number(d.pct != null ? d.pct : Math.round((score / total) * 100)) || 0;
  var passed = d.passed != null ? (d.passed ? 'ناجح' : 'لم ينجح بعد') : (pct >= 70 ? 'ناجح' : 'لم ينجح بعد');

  // الأعمدة التشخيصية السبعة المعتمدة
  var weak = safe(d.weak || d.weakness || 'لا توجد أخطاء (إتقان تام)');
  var strength = safe(d.strengths || d.strength || 'أتقن جميع مفاهيم الاختبار بنجاح');
  var plan = safe(d.plan || d.improvementPlan || (pct >= 90 ? 'ممتاز جدًا! استمر على هذا المستوى وجرّب التحديات المتقدمة.' : 'مراجعة المفاهيم الضعيفة وحل تدريبات المعمل الافتراضي.'));
  var scoreFormatted = score + ' من ' + total + ' (' + pct + '%)';

  // إذا كان الاختبار تابعاً للصف الثاني الإعدادي (الوحدة الثالثة) يُسجل في ورقة الصف الثاني الإعدادي المخصصة
  var isPrep2 = d.grade === 'prep2' || (quiz && (quiz.indexOf('البناء الضوئي') !== -1 || quiz.indexOf('التنفس الخلوي') !== -1 || quiz.indexOf('تدفق الطاقة') !== -1));
  if (isPrep2) {
    prep2Sheet().appendRow([new Date(), name, phone, quiz, scoreFormatted, weak, strength, plan]);
  }

  // ويُسجل كذلك في الورقة العامة للمنصة
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  ensureResultsHeaders(sh);
  sh.appendRow([new Date(), name, phone, quiz, score, total, pct, passed, weak, strength, plan]);

  // إرسال إيميل مفصل للأستاذ يشمل التقرير التحليلي
  var to = NOTIFY || Session.getEffectiveUser().getEmail();
  var mailSubject = 'نتيجة جديدة: ' + name + ' – ' + quiz + ' (' + pct + '%)';
  var mailBody = 'نتائج الطالب وتحليل الأداء الدقيق:\n' +
                 '------------------------------------\n' +
                 '👤 اسم الطالب: ' + name + '\n' +
                 '📱 رقم الهاتف: ' + phone + '\n' +
                 '📖 الدرس / الجزء: ' + quiz + '\n' +
                 '📊 الدرجة: ' + scoreFormatted + '\n' +
                 '🎖️ الحالة: ' + passed + '\n\n' +
                 '📌 التشخيص الدقيق للأداء:\n' +
                 '⚠️ مشاكل الطالب (نقاط الضعف): ' + weak + '\n' +
                 '🌟 نقاط القوة: ' + strength + '\n' +
                 '🎯 كيفية تحسين نقاط الضعف: ' + plan + '\n' +
                 '------------------------------------\n' +
                 'منصة أتعب هتلاقي – أستاذ كيرلس عماد';

  MailApp.sendEmail(to, mailSubject, mailBody);
  return ContentService.createTextOutput('ok');
}

function visitStats(){
  var v = visitsSheet().getDataRange().getValues(), now = Date.now(), week = 0, uniq = {}, days = {};
  for (var i = 1; i < v.length; i++) {
    var t = new Date(v[i][0]).getTime(); uniq[v[i][1]] = 1;
    if (now - t < 7 * 864e5) { week++; var k = Utilities.formatDate(new Date(t), Session.getScriptTimeZone(), 'yyyy-MM-dd'); days[k] = (days[k] || 0) + 1; }
  }
  return {total: Math.max(0, v.length - 1), week: week, unique: Object.keys(uniq).length, days: days};
}

function doGet(e){
  var out = ContentService.createTextOutput().setMimeType(ContentService.MimeType.JSON), p = e.parameter || {};
  if (p.pub) return out.setContent(JSON.stringify({total: visitStats().total}));   // رقم عام فقط (إجمالي الزيارات)
  if (p.key !== SECRET) return out.setContent(JSON.stringify({error: 'denied'}));

  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  ensureResultsHeaders(sh);
  var v = sh.getDataRange().getValues(), rows = [];

  for (var i = 1; i < v.length; i++) {
    rows.push({
      time: v[i][0],
      name: v[i][1],
      phone: v[i][2],
      quiz: v[i][3],
      ok: v[i][4],
      total: v[i][5],
      pct: v[i][6],
      passed: String(v[i][7]).indexOf('ناجح') !== -1,
      weak: v[i][8] || '—',
      strength: v[i][9] || '—',
      plan: v[i][10] || '—'
    });
  }

  var rv = regSheet().getDataRange().getValues(), regs = [];
  for (var j = 1; j < rv.length; j++) {
    regs.push({time: rv[j][0], name: rv[j][1], grade: rv[j][2], phone: rv[j][3], note: rv[j][4]});
  }

  return out.setContent(JSON.stringify({rows: rows, visits: visitStats(), regs: regs}));
}
