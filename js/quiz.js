(function(){
var $=function(i){return document.getElementById(i);},CFG=window.PLATFORM;
var pass=+(new URLSearchParams(location.search).get('pass'))||CFG.passPercent; if(pass<1||pass>100)pass=CFG.passPercent;
var cur=null,items=[],idx=0,name='',phone='';
function L(t){return String(t).replace(/\{\{(.*?)\}\}/g,'<span class="ltr">$1</span>');}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function show(id){['vStart','vQ','vR'].forEach(function(v){$(v).hidden=v!==id;});window.scrollTo(0,0);}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function stars(n){return n?'⭐'.repeat(n):'☆';}
function summary(){var d=Store.get(),b=d.best||{},pts=0,st=0;QUIZZES.forEach(function(z){if(b[z.id]){pts+=b[z.id].pts;st+=b[z.id].stars;}});
  $('sum').innerHTML='نجومك: <b>'+st+' / '+QUIZZES.length*3+' ⭐</b> — نقاطك: <b>'+pts+'</b>'+(QUIZZES.some(function(z){return b[z.id]&&b[z.id].badge;})?'<br>شاراتك: '+QUIZZES.filter(function(z){return b[z.id]&&b[z.id].badge;}).map(function(z){return '🏅 '+z.badge;}).join(' ، '):'');}
$('passTxt').textContent=pass+'%';
$('priv').textContent=CFG.endpoint?'عند إنهاء الاختبار يُرسل اسمك ودرجتك ونقاط الضعف إلى أستاذك كيرلس لمتابعتك. النقاط والنجوم تُحفظ على جهازك فقط.':'اسمك ودرجتك لا تُرسل تلقائيًا لأي جهة، ويمكنك إرسالها لأستاذك بنفسك بزر واتساب بعد الاختبار. النقاط والنجوم تُحفظ على جهازك فقط.';
summary();
$('qlist').innerHTML=QUIZZES.map(function(z,i){
  var isComp=z.id==='unit2_comprehensive'||z.id==='prep2_comprehensive';
  var isGen=z.id==='genetics_part1';
  var isPrep2=z.grade==='prep2'||(z.id&&z.id.indexOf('prep2')!==-1);
  var st='text-align:start;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px';
  if(isPrep2) st+=';border:2px solid #34D399;background:linear-gradient(135deg,#064E3B,#065F46);color:#fff;box-shadow:0 4px 14px rgba(6,78,59,0.35)';
  else if(isGen) st+=';border:2px solid #C084FC;background:linear-gradient(135deg,#3B0764,#6B21A8);color:#fff;box-shadow:0 4px 14px rgba(107,33,168,0.35)';
  else if(isComp) st+=';border:2px solid #D4AF37;background:linear-gradient(135deg,#14284B,#1E3A6E);color:#fff;box-shadow:0 4px 14px rgba(212,175,55,0.3)';
  var icon = isPrep2 ? '🌿 ' : (isGen ? '🧬 ' : (isComp ? '🏆 ' : ''));
  return '<button class="btn" type="button" data-i="'+i+'" style="'+st+'"><span>'+icon+z.title+'</span><small style="opacity:0.85">('+z.questions.length+' أسئلة)</small></button>';
}).join('');
$('qlist').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  name=$('sname').value.trim();
  phone=$('sphone').value.trim();
  var nameWords=name.split(/\s+/).filter(function(w){return w.length>0;});
  var phoneOk=/^(010|011|012|015)\d{8}$/.test(phone);
  var valid=true;
  if(nameWords.length<3){$('nameErr').hidden=false;$('sname').focus();valid=false;}else{$('nameErr').hidden=true;}
  if(!phoneOk){$('phoneErr').hidden=false;if(valid)$('sphone').focus();valid=false;}else{$('phoneErr').hidden=true;}
  if(!valid)return;
  start(+b.dataset.i);});
function start(i){
  cur=QUIZZES[i];idx=0;
  items=shuffle(cur.questions.map(function(q){var o=q.o.map(function(t,k){return {t:t,c:k===q.a};});return {q:q,o:shuffle(o),pick:-1};})); /* كل سؤال يُحتسب مرة واحدة */
  show('vQ');ask();
}
function ask(){
  var it=items[idx];$('qn').textContent='السؤال '+(idx+1)+' من '+items.length;$('pr').style.width=(idx/items.length*100)+'%';
  $('qtxt').innerHTML=L(it.q.q);
  if(it.q.diag){$('qdiag').innerHTML=it.q.diag;$('qdiag').hidden=false;}else{$('qdiag').innerHTML='';$('qdiag').hidden=true;}
  $('nx').textContent=idx===items.length-1?'إنهاء الاختبار':'التالي';$('nx').disabled=it.pick<0;
  $('qo').innerHTML=it.o.map(function(o,k){return '<button type="button" class="opt" data-k="'+k+'" aria-pressed="'+(it.pick===k)+'">'+L(o.t)+'</button>';}).join('');
}
$('qo').addEventListener('click',function(e){var b=e.target.closest('.opt');if(!b)return;items[idx].pick=+b.dataset.k;ask();});
$('nx').addEventListener('click',function(){if(items[idx].pick<0)return;if(idx<items.length-1){idx++;ask();}else finish();});
function level(p){for(var i=0;i<CFG.levels.length;i++)if(p>=CFG.levels[i].min)return CFG.levels[i];return CFG.levels[CFG.levels.length-1];}
function finish(){
  var ok=items.filter(function(it){return it.o[it.pick].c;}).length,n=items.length,pc=Math.round(ok/n*100),passed=pc>=pass;
  var wrong={}, correct={};
  items.forEach(function(it){
    var tag=it.q.t;
    if(it.o[it.pick].c) correct[tag]=(correct[tag]||0)+1;
    else wrong[tag]=(wrong[tag]||0)+1;
  });
  var wt=Object.keys(wrong);

  // 1. نقاط القوة (المفاهيم التي أتقنها الطالب)
  var strongKeys=Object.keys(correct).filter(function(t){return !wrong[t];});
  if(!strongKeys.length && Object.keys(correct).length) strongKeys=Object.keys(correct);
  var strL=strongKeys.map(function(t){return (TAGS[t]||[t])[0];});
  var strStr=strL.length?strL.join(' ، '):'إلمام عام بالمفاهيم الأساسية';

  // 2. نقاط الضعف (المفاهيم التي أخطأ فيها)
  var weakL=wt.map(function(t){return (TAGS[t]||[t])[0];});
  var weakStr=weakL.length?weakL.join(' ، '):'لا توجد أخطاء (إتقان تام لكافة مفاهيم الاختبار)';

  // 3. خطة التحسين (توصيات ومقترحات لمعالجة نقاط الضعف)
  var planItems=[];
  if(pc===100){
    planItems.push('أداء ممتاز واستثنائي بنسبة 100%! استمر على هذا المستوى وجرّب التحديات المتقدمة في المعمل الافتراضي.');
  } else {
    wt.forEach(function(t){
      var T=TAGS[t]||[t,''];
      if(T[1]) planItems.push('في «'+T[0]+'»: '+T[1]);
      else planItems.push('مراجعة درس «'+T[0]+'» وإعادة حل تدريباته.');
    });
    if(!passed) planItems.push('إعادة استكشاف الدرس بالمعمل التفاعلي ثم إعادة المحاولة لتحقيق نسبة النجاح '+pass+'%.');
    else planItems.push('التركيز على مراجعة الأسئلة غير الموفقة للوصول إلى الدرجة النهائية 100%.');
  }
  var planStr=planItems.join(' • ');

  $('rt').textContent=passed?'أحسنت يا '+name+'! لقد نجحت':'نتيجتك يا '+name;
  $('rOk').textContent=ok;$('rNo').textContent=n-ok;$('rPc').textContent=pc+'%';
  $('rMsg').textContent=passed?'درجتك '+ok+' من '+n+' وحد النجاح '+pass+'%.':CFG.retryMessage+' (حد النجاح '+pass+'%)';
  
  /* النقاط والنجوم */
  var pts=ok*10+(passed?20:0),sc=pc>=90?3:pc>=80?2:passed?1:0,d=Store.get();d.best=d.best||{};var old=d.best[cur.id]||{pts:0,stars:0,badge:false},newB=passed&&!old.badge;
  d.best[cur.id]={pts:Math.max(old.pts,pts),stars:Math.max(old.stars,sc),badge:old.badge||passed};Store.set(d);summary();
  $('rGame').innerHTML=stars(sc)+' &nbsp; +'+pts+' نقطة'+(newB?'<br>🏅 حصلت على شارة «'+cur.badge+'»!':'')+'<br><small>تُحتسب أعلى نتيجة لك في كل اختبار.</small>';
  
  /* عرض تحليل الأداء الشامل (نقاط القوة + نقاط الضعف + خطة التحسين) */
  var strBox=$('rStrengths');
  if(strBox) {
    strBox.innerHTML=strL.length?strL.map(function(s){return '<div class="rev ok" style="margin:4px 0"><b>✓ '+esc(s)+'</b></div>';}).join(''):'<p class="lead">راجع مفاهيم الدرس للبدء في اكتساب نقاط القوة.</p>';
  }
  var weakWrap=$('rWeakWrap');
  if(weakWrap) weakWrap.hidden=!wt.length;
  $('rAn').innerHTML=wt.length?wt.sort(function(a,b){return wrong[b]-wrong[a];}).map(function(t){var T=TAGS[t]||[t,''];return '<div class="rev no" style="margin:4px 0"><b>✗ '+esc(T[0])+'</b> — أخطأت في '+wrong[t]+' من الأسئلة<br><span class="lead">'+esc(T[1])+'</span></div>';}).join(''):'<div class="rev ok" style="margin:4px 0"><b>🎉 ممتاز جدًا!</b> لا توجد لديك أي أخطاء في هذا الاختبار.</div>';
  var planBox=$('rPlan');
  if(planBox) planBox.textContent=planStr;

  /* الشهادة */
  $('certWrap').hidden=!passed;
  if(passed){var lv=level(pc);$('cT').textContent=cur.certTitle;$('cN').textContent=name;$('cS').innerHTML='الدرجة: '+ok+' من '+n+' ('+pc+'%) – '+lv.label;$('cP').textContent=lv.phrase;$('cD').textContent=new Date().toLocaleDateString('ar-EG');}
  $('rev').innerHTML=items.map(function(it,i){var good=it.o[it.pick].c,right=it.o.filter(function(o){return o.c;})[0];
    return '<div class="rev '+(good?'ok':'no')+'"><b>'+(i+1)+'. '+L(it.q.q)+'</b>'+(it.q.diag?'<div style="max-width:380px;margin:8px 0">'+it.q.diag+'</div>':'')+'<br>إجابتك: '+L(it.o[it.pick].t)+(good?' ✓':' ✗ — الصحيحة: '+L(right.t))+'<br><span class="lead">'+L(it.q.e)+'</span></div>';}).join('');

  /* تجهيز حمولة الإرسال مع الأعمدة التشخيصية السبعة المعتمدة */
  var lessonPartName = cur.lessonPart || cur.title;
  var scoreFormatted = ok + ' من ' + n + ' (' + pc + '%)';
  var payload={
    name: name.slice(0,60),
    phone: phone,
    grade: cur.grade || 'prep3',
    quiz: cur.title,
    lessonPart: lessonPartName,
    scoreFormatted: scoreFormatted,
    ok: ok,
    total: n,
    pct: pc,
    passed: passed,
    weak: weakStr,
    weakness: weakStr,
    strengths: strStr,
    strength: strStr,
    plan: planStr,
    improvementPlan: planStr,
    studentName: name,
    studentPhone: phone,
    quizTitle: cur.title,
    score: ok
  };

  var msg='تقرير متابعة الطالب:\n'+
          '------------------------------------\n'+
          '👤 اسم الطالب: '+name+'\n'+
          '📱 رقم الهاتف: '+phone+'\n'+
          '📖 الدرس / الجزء: '+lessonPartName+'\n'+
          '📊 الدرجة: '+scoreFormatted+'\n'+
          '🎖️ الحالة: '+(passed?'ناجح 🎖️':'لم ينجح بعد 🔄')+'\n\n'+
          '⚠️ مشاكل الطالب (نقاط الضعف): '+weakStr+'\n'+
          '🌟 نقاط القوة: '+strStr+'\n'+
          '🎯 كيفية تحسين نقاط الضعف: '+planStr+'\n'+
          '------------------------------------\n'+
          'منصة أتعب هتلاقي التعليمية – أستاذ كيرلس عماد';
  var wa='https://wa.me/'+CFG.waNumber+'?text='+encodeURIComponent(msg);
  $('rSend').innerHTML='<span id="sst"></span><br><a class="btn alt" style="display:inline-block;text-decoration:none;margin-top:8px" target="_blank" rel="noopener" href="'+wa+'">أرسل نتيجتك لأستاذك على واتساب</a>';

  if(CFG.endpoint){
    $('sst').textContent='جارٍ إرسال نتيجتك وتحليل الأداء لأستاذك…';
    fetch(CFG.endpoint,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).then(function(){$('sst').textContent='تم إرسال نتيجتك وتحليل أدائك إلى أستاذك كيرلس بنجاح.';},function(){$('sst').textContent='تعذّر الإرسال التلقائي (تأكد من الإنترنت). استخدم زر واتساب.';});
  }else $('sst').textContent='يمكنك إرسال نتيجتك لأستاذك:';

  /* إرسال إلى Google Sheets (قاعدة بيانات الطلاب مع أعمدة التحليل) */
  var GS_URL='https://script.google.com/macros/s/AKfycbw5oRkgj34sY_lRjLZ6Y12MLf4HUzSDvBTDIklp-wJGF66PIr1duq2MwWOYh1e7xiSBAw/exec';
  fetch(GS_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).catch(function(){});

  if(window.Helper)Helper.say(passed?CFG.helperPass:CFG.helperFail);
  show('vR');
}
$('retry').addEventListener('click',function(){start(QUIZZES.indexOf(cur));});
$('home').addEventListener('click',function(){show('vStart');});
$('prn').addEventListener('click',function(){window.print();});
})();
