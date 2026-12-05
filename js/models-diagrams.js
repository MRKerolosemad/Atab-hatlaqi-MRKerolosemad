/* الرسومات والأيقونات العلمية التفاعلية للنماذج الاسترشادية 2027 – منصة أتعب هتلاقي */
(function () {
  'use strict';

  /* 1. الأيقونات الست المميزة للنماذج */
  window.MODEL_ICONS = {
    atom: '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<defs><radialGradient id="nucG" cx="35%" cy="35%"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="50%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></radialGradient></defs>' +
      '<ellipse cx="32" cy="32" rx="25" ry="10" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(28 32 32)" opacity="0.85"/>' +
      '<ellipse cx="32" cy="32" rx="25" ry="10" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(-28 32 32)" opacity="0.85"/>' +
      '<ellipse cx="32" cy="32" rx="25" ry="10" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(90 32 32)" opacity="0.65"/>' +
      '<circle cx="32" cy="32" r="7" fill="url(#nucG)"/>' +
      '<circle cx="53" cy="20" r="3.2" fill="#38BDF8"/><circle cx="11" cy="44" r="3.2" fill="#FDE047"/><circle cx="32" cy="7" r="3.2" fill="#2DD4BF"/>' +
      '</svg>',

    bulb: '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<path d="M32 10c-10 0-17 7.4-17 16.5 0 6.2 3.3 10.6 7.3 14.3 1.7 1.6 2.7 3.7 2.7 5.7v2.5h14v-2.5c0-2 1-4.1 2.7-5.7 4-3.7 7.3-8.1 7.3-14.3C49 17.4 42 10 32 10z" fill="#FEF3C7" stroke="currentColor" stroke-width="2.5"/>' +
      '<path d="M26 37l3-9 3 5 3-5 3 9" fill="none" stroke="#D97706" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="25" y="49" width="14" height="4" rx="2" fill="currentColor"/><rect x="27" y="54.5" width="10" height="3.5" rx="1.7" fill="currentColor" opacity="0.8"/>' +
      '<path d="M32 2v4M12 10l3 3M52 10l-3 3M6 26h4M54 26h4" stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round"/>' +
      '</svg>',

    microscope: '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<path d="M36 10l7 4-9 18-7-4z" fill="#CCFBF1" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M39 7l5 3-2 4-5-3z" fill="currentColor"/>' +
      '<path d="M40 24c8 4 11 14 6 22-2.5 4-6.5 6-11 6H20" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<line x1="16" y1="38" x2="36" y2="38" stroke="#0D9488" stroke-width="3.2" stroke-linecap="round"/>' +
      '<rect x="14" y="52" width="36" height="5" rx="2.5" fill="currentColor"/>' +
      '<circle cx="43" cy="26" r="3.5" fill="#F59E0B"/>' +
      '</svg>',

    chromosome: '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<path d="M18 10c4 8 8 15 14 22-6 7-10 14-14 22" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round"/>' +
      '<path d="M46 10c-4 8-8 15-14 22 6 7 10 14 14 22" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round" opacity="0.88"/>' +
      '<path d="M18 10c4 8 8 15 14 22-6 7-10 14-14 22" fill="none" stroke="#E9D5FF" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>' +
      '<path d="M46 10c-4 8-8 15-14 22 6 7 10 14 14 22" fill="none" stroke="#E9D5FF" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>' +
      '<circle cx="32" cy="32" r="5" fill="#FDE047" stroke="#581C87" stroke-width="2"/>' +
      '</svg>',

    flask: '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<path d="M25 10h14M27 10v13L14 48c-1.5 2.8.5 6 3.7 6h28.6c3.2 0 5.2-3.2 3.7-6L37 23V10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M19 39h26l4 9c1 2-.4 4-2.6 4H17.6c-2.2 0-3.6-2-2.6-4z" fill="currentColor" opacity="0.25"/>' +
      '<circle cx="28" cy="44" r="2.3" fill="currentColor"/><circle cx="35" cy="47" r="1.8" fill="currentColor"/><circle cx="32" cy="35" r="2" fill="#F59E0B"/>' +
      '</svg>',

    trophy: '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<path d="M18 12h28v13c0 9.5-6.3 16-14 16s-14-6.5-14-16V12z" fill="#FEF3C7" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M18 16H9c0 8 4 12 9 13M46 16h9c0 8-4 12-9 13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M32 41v9M22 50h20M19 55h26" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
      '<polygon points="32,18 34.4,23 40,23.8 36,27.6 37,33 32,30.4 27,33 28,27.6 24,23.8 29.6,23" fill="#F59E0B"/>' +
      '</svg>'
  };

  /* 2. الرسومات العلمية الدقيقة المطابقة لملف PDF */
  window.QUESTION_DIAGRAMS = {
    /* النموذج 1 - س 13 (صفحة 2): ساق معدنية بين قطبي مغناطيس على قضيبين من النحاس */
    magnetic_rod: function () {
      return '<figure class="q-diag-card" aria-label="رسم توضيحي لساق معدنية بين قطبي مغناطيس">' +
        '<svg viewBox="0 0 420 220" class="q-svg" role="img" aria-label="ساق معدنية موضوعة بين قطبي مغناطيس N و S على قضيبين من النحاس متصلين بعمود كهربي ومفتاح">' +
        '<!-- قطب N -->' +
        '<rect x="46" y="18" width="56" height="32" rx="4" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/>' +
        '<text x="74" y="39" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">N</text>' +
        '<!-- قطب S -->' +
        '<rect x="46" y="168" width="56" height="32" rx="4" fill="#1E3A8A" stroke="#0F172A" stroke-width="2"/>' +
        '<text x="74" y="189" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">S</text>' +
        '<!-- القضيبان النحاسيان -->' +
        '<line x1="78" y1="86" x2="275" y2="86" stroke="#B45309" stroke-width="4.5" stroke-linecap="round"/>' +
        '<line x1="60" y1="126" x2="275" y2="126" stroke="#B45309" stroke-width="4.5" stroke-linecap="round"/>' +
        '<text x="172" y="75" text-anchor="middle" class="svg-lbl">قضيب من النحاس</text>' +
        '<!-- الساق المعدنية المائلة -->' +
        '<line x1="106" y1="74" x2="48" y2="148" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>' +
        '<line x1="106" y1="74" x2="48" y2="148" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round"/>' +
        '<text x="160" y="114" text-anchor="middle" class="svg-lbl">ساق معدنية</text>' +
        '<!-- أسهم اتجاه الحركة والمجال -->' +
        '<path d="M98 118 L86 154 M82 146 L86 155 L94 150" fill="none" stroke="#1E293B" class="svg-stroke" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M110 118 L98 154 M94 146 L98 155 L106 150" fill="none" stroke="#1E293B" class="svg-stroke" stroke-width="1.8" stroke-linecap="round"/>' +
        '<!-- الأسلاك والعمود والمفتاح -->' +
        '<path d="M275 86 L312 86" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '<!-- العمود الكهربي (+ يسار، - يمين) -->' +
        '<line x1="312" y1="71" x2="312" y2="101" class="svg-stroke" stroke-width="3"/>' +
        '<line x1="323" y1="78" x2="323" y2="94" class="svg-stroke" stroke-width="4.5"/>' +
        '<text x="309" y="65" text-anchor="middle" class="svg-sign">+</text>' +
        '<text x="326" y="65" text-anchor="middle" class="svg-sign">−</text>' +
        '<path d="M323 86 L378 86 L378 126 L360 126" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '<!-- المفتاح -->' +
        '<circle cx="360" cy="126" r="3" class="svg-dot"/>' +
        '<circle cx="332" cy="126" r="3" class="svg-dot"/>' +
        '<line x1="332" y1="126" x2="357" y2="112" class="svg-stroke" stroke-width="2.4" stroke-linecap="round"/>' +
        '<text x="346" y="146" text-anchor="middle" class="svg-lbl">مفتاح</text>' +
        '<path d="M332 126 L275 126" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '</svg>' +
        '<figcaption>الشكل المقابل: ساق معدنية قابلة للحركة بين قطبي مغناطيس</figcaption>' +
        '</figure>';
    },

    /* منحنى نمو الجماعة الحيوية (النموذج 1 س14، النموذج 2 س11، النموذج 5 س10) */
    population_curve: function () {
      return '<figure class="q-diag-card" aria-label="منحنى نمو جماعة من الأرانب مع الزمن">' +
        '<svg viewBox="0 0 400 220" class="q-svg" role="img" aria-label="رسم بياني يمثل حجم الجماعة الحيوية مقابل الزمن والنقاط X و Y و Z وخط السعة التحملية">' +
        '<!-- المحاور -->' +
        '<line x1="56" y1="22" x2="56" y2="184" class="svg-stroke" stroke-width="2.5"/>' +
        '<polygon points="56,14 51,24 61,24" class="svg-fill-ink"/>' +
        '<line x1="56" y1="184" x2="368" y2="184" class="svg-stroke" stroke-width="2.5"/>' +
        '<polygon points="376,184 366,179 366,189" class="svg-fill-ink"/>' +
        '<!-- خط السعة التحملية -->' +
        '<line x1="56" y1="42" x2="362" y2="42" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<text x="150" y="34" text-anchor="middle" class="svg-lbl" font-weight="800">السعة التحملية</text>' +
        '<!-- منحنى النمو اللوجستي S -->' +
        '<path d="M 70 176 C 120 175, 155 148, 195 104 C 235 60, 270 43, 345 43" fill="none" stroke="#EA580C" stroke-width="3.8" stroke-linecap="round"/>' +
        '<!-- النقاط X, Y, Z -->' +
        '<circle cx="106" cy="173" r="5.5" fill="#0F172A" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="100" y="160" text-anchor="middle" class="svg-sign">X</text>' +
        '<circle cx="192" cy="108" r="5.5" fill="#0F172A" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="176" y="100" text-anchor="middle" class="svg-sign">Y</text>' +
        '<circle cx="298" cy="43" r="5.5" fill="#0F172A" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="298" y="31" text-anchor="middle" class="svg-sign">Z</text>' +
        '<!-- عناوين المحاور -->' +
        '<text x="330" y="204" text-anchor="middle" class="svg-lbl" font-weight="700">الزمن</text>' +
        '<text x="28" y="106" text-anchor="middle" class="svg-lbl" font-weight="700" transform="rotate(-90 28 106)">حجم الجماعة الحيوية</text>' +
        '</svg>' +
        '<figcaption>اضغط/تأمل المراحل الثلاث: X (بداية النمو) ← Y (النمو السريع) ← Z (السعة التحملية)</figcaption>' +
        '</figure>';
    },

    /* النموذج 2 - س 10 (صفحة 7): دائرة تحقيق قانون أوم (الفولتميتر على التوالي والأميتر على التوازي) */
    ohm_circuit_m2: function () {
      return '<figure class="q-diag-card" aria-label="دائرة كهربية لتحقيق قانون أوم - النموذج الثاني">' +
        '<svg viewBox="0 0 420 220" class="q-svg" role="img" aria-label="دائرة كهربية بها بطارية ومفتاح وريوستات وفولتميتر متصل على التوالي ومقاومة ثابتة وأميتر متصل على التوازي">' +
        '<!-- الإطار الخارجي -->' +
        '<path d="M72 48 L120 48 M142 48 L182 48 M212 48 L250 48 M305 48 L352 48 L352 162 L274 162 M176 162 L72 162 L72 120 M72 88 L72 48" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '<!-- بطارية (+ يسار، - يمين) -->' +
        '<line x1="120" y1="34" x2="120" y2="62" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="130" y1="41" x2="130" y2="55" class="svg-stroke" stroke-width="4.2"/>' +
        '<line x1="136" y1="34" x2="136" y2="62" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="142" y1="41" x2="142" y2="55" class="svg-stroke" stroke-width="4.2"/>' +
        '<text x="115" y="29" text-anchor="middle" class="svg-sign">+</text>' +
        '<text x="145" y="29" text-anchor="middle" class="svg-sign">−</text>' +
        '<text x="131" y="21" text-anchor="middle" class="svg-lbl">بطارية</text>' +
        '<!-- مفتاح مغلق -->' +
        '<circle cx="182" cy="48" r="3" class="svg-dot"/><circle cx="212" cy="48" r="3" class="svg-dot"/>' +
        '<line x1="182" y1="48" x2="212" y2="48" class="svg-stroke" stroke-width="2.6"/>' +
        '<text x="197" y="24" text-anchor="middle" class="svg-lbl">مفتاح</text>' +
        '<!-- ريوستات -->' +
        '<polyline points="250,48 256,39 264,57 273,39 282,57 291,39 299,57 305,48" fill="none" class="svg-stroke" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<line x1="278" y1="26" x2="278" y2="39" class="svg-stroke" stroke-width="2"/>' +
        '<polyline points="274,34 278,39 282,34" fill="none" class="svg-stroke" stroke-width="2"/>' +
        '<text x="278" y="20" text-anchor="middle" class="svg-lbl">ريوستات</text>' +
        '<!-- فولتميتر V متصل على التوالي على اليسار -->' +
        '<circle cx="72" cy="104" r="16" class="svg-box" stroke-width="2.4"/>' +
        '<text x="72" y="109" text-anchor="middle" class="svg-sign">V</text>' +
        '<text x="114" y="109" text-anchor="middle" class="svg-lbl">فولتميتر</text>' +
        '<!-- مقاومة ثابتة -->' +
        '<polyline points="176,162 184,151 195,173 207,151 219,173 231,151 243,173 255,151 266,173 274,162" fill="none" class="svg-stroke" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<text x="225" y="138" text-anchor="middle" class="svg-lbl">مقاومة ثابتة</text>' +
        '<!-- أميتر A متصل على التوازي أسفل المقاومة -->' +
        '<path d="M168 162 L168 194 L208 194 M242 194 L282 194 L282 162" fill="none" class="svg-stroke" stroke-width="2.2"/>' +
        '<circle cx="225" cy="194" r="16" class="svg-box" stroke-width="2.4"/>' +
        '<text x="225" y="199" text-anchor="middle" class="svg-sign">A</text>' +
        '<text x="275" y="210" text-anchor="middle" class="svg-lbl">أميتر</text>' +
        '</svg>' +
        '<figcaption>دائرة تحقيق قانون أوم الموضحة في النموذج الثاني</figcaption>' +
        '</figure>';
    },

    /* النموذج 3 - س 10 (صفحة 12): جهاز (y) متصل على التوالي */
    series_device_y: function () {
      return '<figure class="q-diag-card" aria-label="دائرة كهربية تحتوي على الجهاز y">' +
        '<svg viewBox="0 0 380 210" class="q-svg" role="img" aria-label="دائرة كهربية بها عمود كهربي ومصباح والجهاز y متصل على التوالي">' +
        '<path d="M62 56 L154 56 M182 56 L305 56 L305 94 M305 128 L305 166 L204 166 M174 166 L62 166 Z" fill="none" class="svg-stroke" stroke-width="2.5"/>' +
        '<!-- عمود كهربي -->' +
        '<line x1="154" y1="38" x2="154" y2="74" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="165" y1="47" x2="165" y2="65" class="svg-stroke" stroke-width="4.5"/>' +
        '<line x1="173" y1="38" x2="173" y2="74" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="182" y1="47" x2="182" y2="65" class="svg-stroke" stroke-width="4.5"/>' +
        '<text x="147" y="42" text-anchor="middle" class="svg-sign">+</text>' +
        '<text x="188" y="42" text-anchor="middle" class="svg-sign">−</text>' +
        '<text x="112" y="40" text-anchor="middle" class="svg-lbl">عمود كهربي</text>' +
        '<!-- الجهاز y -->' +
        '<circle cx="305" cy="111" r="17" fill="#CBD5E1" stroke="#334155" stroke-width="2.4"/>' +
        '<text x="305" y="116" text-anchor="middle" fill="#0F172A" font-size="16" font-weight="800">y</text>' +
        '<text x="330" y="88" text-anchor="middle" class="svg-sign">−</text>' +
        '<text x="330" y="142" text-anchor="middle" class="svg-sign">+</text>' +
        '<!-- مصباح -->' +
        '<circle cx="189" cy="166" r="16" fill="#FDE047" stroke="#854D0E" stroke-width="2.4"/>' +
        '<line x1="178" y1="155" x2="200" y2="177" stroke="#854D0E" stroke-width="2.2"/>' +
        '<line x1="200" y1="155" x2="178" y2="177" stroke="#854D0E" stroke-width="2.2"/>' +
        '<text x="189" y="198" text-anchor="middle" class="svg-lbl">مصباح</text>' +
        '</svg>' +
        '<figcaption>الدائرة الكهربية للجهاز (y)</figcaption>' +
        '</figure>';
    },

    /* تركيب الكروموسوم (النموذج 3 س11، النموذج 4 س8) */
    chromosome: function () {
      return '<figure class="q-diag-card" aria-label="تركيب الكروموسوم والـ DNA والجين">' +
        '<svg viewBox="0 0 430 205" class="q-svg" role="img" aria-label="رسم تخطيطي لكروموسوم يوضح السنترومير والبروتين والحمض النووي DNA والجين">' +
        '<!-- الكروموسوم X -->' +
        '<path d="M40 30 C56 62, 62 84, 70 100 C62 116, 56 138, 40 170" fill="none" stroke="#7E22CE" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M100 30 C84 62, 78 84, 70 100 C78 116, 84 138, 100 170" fill="none" stroke="#9333EA" stroke-width="15" stroke-linecap="round"/>' +
        '<circle cx="70" cy="100" r="9" fill="#FDE047" stroke="#581C87" stroke-width="2.5"/>' +
        '<line x1="76" y1="95" x2="122" y2="68" class="svg-stroke" stroke-width="1.6"/>' +
        '<text x="135" y="64" text-anchor="middle" class="svg-lbl" font-weight="800">سنترومير</text>' +
        '<!-- خيط ملتوي + خرزات البروتين -->' +
        '<path d="M102 152 C122 145, 134 134, 152 124" fill="none" stroke="#7E22CE" stroke-width="3"/>' +
        '<circle cx="158" cy="120" r="8" fill="#F59E0B" stroke="#92400E" stroke-width="1.8"/>' +
        '<circle cx="176" cy="112" r="8" fill="#F59E0B" stroke="#92400E" stroke-width="1.8"/>' +
        '<circle cx="194" cy="104" r="8" fill="#F59E0B" stroke="#92400E" stroke-width="1.8"/>' +
        '<circle cx="212" cy="96" r="8" fill="#F59E0B" stroke="#92400E" stroke-width="1.8"/>' +
        '<circle cx="230" cy="88" r="8" fill="#F59E0B" stroke="#92400E" stroke-width="1.8"/>' +
        '<line x1="194" y1="112" x2="180" y2="150" class="svg-stroke" stroke-width="1.6"/>' +
        '<text x="180" y="166" text-anchor="middle" class="svg-lbl" font-weight="800">بروتين</text>' +
        '<!-- لولب DNA المزدوج -->' +
        '<path d="M238 88 Q262 60, 286 90 T334 90 T382 90 T405 78" fill="none" stroke="#0F766E" stroke-width="3.2"/>' +
        '<path d="M238 90 Q262 120, 286 90 T334 90 T382 90 T405 102" fill="none" stroke="#0284C7" stroke-width="3.2"/>' +
        '<line x1="258" y1="77" x2="258" y2="103" stroke="#64748B" stroke-width="2"/>' +
        '<line x1="270" y1="79" x2="270" y2="101" stroke="#64748B" stroke-width="2"/>' +
        '<line x1="304" y1="76" x2="304" y2="104" stroke="#64748B" stroke-width="2"/>' +
        '<line x1="318" y1="76" x2="318" y2="104" stroke="#64748B" stroke-width="2"/>' +
        '<line x1="352" y1="76" x2="352" y2="104" stroke="#64748B" stroke-width="2"/>' +
        '<line x1="366" y1="77" x2="366" y2="103" stroke="#64748B" stroke-width="2"/>' +
        '<!-- قوس الجين -->' +
        '<path d="M300 56 L300 48 L368 48 L368 56" fill="none" class="svg-stroke" stroke-width="2"/>' +
        '<line x1="334" y1="48" x2="334" y2="38" class="svg-stroke" stroke-width="2"/>' +
        '<text x="334" y="30" text-anchor="middle" class="svg-lbl" font-weight="800">جين</text>' +
        '<!-- تسمية DNA -->' +
        '<line x1="305" y1="108" x2="285" y2="144" class="svg-stroke" stroke-width="1.6"/>' +
        '<text x="285" y="160" text-anchor="middle" class="svg-sign">DNA</text>' +
        '</svg>' +
        '<figcaption>تركيب الكروموسوم: الحمض النووي DNA والبروتين والجين والسنترومير</figcaption>' +
        '</figure>';
    },

    /* النموذج 4 - س 9 (صفحة 16): الرسم البياني لقانون أوم I(A) مقابل V(V) */
    ohm_graph_m4: function () {
      return '<figure class="q-diag-card" aria-label="الرسم البياني للعلاقة بين شدة التيار وفرق الجهد">' +
        '<svg viewBox="0 0 380 235" class="q-svg" role="img" aria-label="رسم بياني محور الصادات I(A) من 0 إلى 5 ومحور السينات V(V) من 0 إلى 20 وخط مستقيم يمر بالنقطتين (8,2) و (16,4)">' +
        '<!-- شبكة -->' +
        '<g stroke="#CBD5E1" stroke-width="1">' +
        '<line x1="60" y1="35" x2="320" y2="35"/><line x1="60" y1="65" x2="320" y2="65"/><line x1="60" y1="95" x2="320" y2="95"/><line x1="60" y1="125" x2="320" y2="125"/><line x1="60" y1="155" x2="320" y2="155"/>' +
        '<line x1="112" y1="35" x2="112" y2="185"/><line x1="164" y1="35" x2="164" y2="185"/><line x1="216" y1="35" x2="216" y2="185"/><line x1="268" y1="35" x2="268" y2="185"/><line x1="320" y1="35" x2="320" y2="185"/>' +
        '</g>' +
        '<!-- المحوران -->' +
        '<line x1="60" y1="24" x2="60" y2="185" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="60" y1="185" x2="338" y2="185" class="svg-stroke" stroke-width="2.6"/>' +
        '<!-- تسميات المحاور -->' +
        '<text x="58" y="16" text-anchor="middle" class="svg-sign">I(A)</text>' +
        '<text x="352" y="205" text-anchor="middle" class="svg-sign">V(V)</text>' +
        '<!-- أرقام Y -->' +
        '<text x="46" y="159" text-anchor="end" class="svg-lbl">1</text>' +
        '<text x="46" y="129" text-anchor="end" class="svg-lbl">2</text>' +
        '<text x="46" y="99" text-anchor="end" class="svg-lbl">3</text>' +
        '<text x="46" y="69" text-anchor="end" class="svg-lbl">4</text>' +
        '<text x="46" y="39" text-anchor="end" class="svg-lbl">5</text>' +
        '<!-- أرقام X -->' +
        '<text x="60" y="205" text-anchor="middle" class="svg-lbl">0</text>' +
        '<text x="112" y="205" text-anchor="middle" class="svg-lbl">4</text>' +
        '<text x="164" y="205" text-anchor="middle" class="svg-lbl">8</text>' +
        '<text x="216" y="205" text-anchor="middle" class="svg-lbl">12</text>' +
        '<text x="268" y="205" text-anchor="middle" class="svg-lbl">16</text>' +
        '<text x="320" y="205" text-anchor="middle" class="svg-lbl">20</text>' +
        '<!-- الخط المستقيم -->' +
        '<line x1="60" y1="185" x2="320" y2="35" stroke="#EA580C" stroke-width="3.6" stroke-linecap="round"/>' +
        '<!-- النقاط المحددة -->' +
        '<circle cx="164" cy="125" r="5.5" fill="#0F172A" stroke="#fff" stroke-width="1.5"/>' +
        '<circle cx="268" cy="65" r="5.5" fill="#0F172A" stroke="#fff" stroke-width="1.5"/>' +
        '</svg>' +
        '<figcaption>العلاقة البيانية بين شدة التيار I(A) وفرق الجهد V(V)</figcaption>' +
        '</figure>';
    },

    /* النموذج 5 - س 9 (صفحة 20): الدائرتان (1) توازي و(2) توالي */
    parallel_series_m5: function () {
      return '<figure class="q-diag-card" aria-label="دائرتان لتوصيل ثلاث مقاومات متماثلة R">' +
        '<svg viewBox="0 0 430 215" class="q-svg" role="img" aria-label="الدائرة 1 تحتوي على ثلاث مقاومات R على التوازي، والدائرة 2 تحتوي على ثلاث مقاومات R على التوالي">' +
        '<!-- الدائرة (1) يسار: توازي -->' +
        '<path d="M36 38 L88 38 M112 38 L168 38 L168 158 L36 158 Z" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '<line x1="88" y1="26" x2="88" y2="50" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="98" y1="32" x2="98" y2="44" class="svg-stroke" stroke-width="4.2"/>' +
        '<line x1="104" y1="26" x2="104" y2="50" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="112" y1="32" x2="112" y2="44" class="svg-stroke" stroke-width="4.2"/>' +
        '<!-- أفرع التوازي الثلاثة -->' +
        '<path d="M56 74 L148 74 L148 158 M56 74 L56 158 M56 116 L148 116" fill="none" class="svg-stroke" stroke-width="2.2"/>' +
        '<rect x="78" y="64" width="46" height="18" rx="2" fill="#FEF08A" stroke="#475569" stroke-width="2"/>' +
        '<text x="101" y="59" text-anchor="middle" class="svg-sign" font-size="12">R</text>' +
        '<rect x="78" y="106" width="46" height="18" rx="2" fill="#FEF08A" stroke="#475569" stroke-width="2"/>' +
        '<text x="101" y="101" text-anchor="middle" class="svg-sign" font-size="12">R</text>' +
        '<rect x="78" y="149" width="46" height="18" rx="2" fill="#FEF08A" stroke="#475569" stroke-width="2"/>' +
        '<text x="101" y="144" text-anchor="middle" class="svg-sign" font-size="12">R</text>' +
        '<text x="102" y="196" text-anchor="middle" class="svg-sign">(1)</text>' +
        '<!-- الدائرة (2) يمين: توالي -->' +
        '<path d="M236 38 L294 38 M318 38 L394 38 L394 158 L236 158 Z" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '<line x1="294" y1="26" x2="294" y2="50" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="304" y1="32" x2="304" y2="44" class="svg-stroke" stroke-width="4.2"/>' +
        '<line x1="310" y1="26" x2="310" y2="50" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="318" y1="32" x2="318" y2="44" class="svg-stroke" stroke-width="4.2"/>' +
        '<rect x="248" y="149" width="38" height="18" rx="2" fill="#FEF08A" stroke="#475569" stroke-width="2"/>' +
        '<text x="267" y="142" text-anchor="middle" class="svg-sign" font-size="12">R</text>' +
        '<rect x="296" y="149" width="38" height="18" rx="2" fill="#FEF08A" stroke="#475569" stroke-width="2"/>' +
        '<text x="315" y="142" text-anchor="middle" class="svg-sign" font-size="12">R</text>' +
        '<rect x="344" y="149" width="38" height="18" rx="2" fill="#FEF08A" stroke="#475569" stroke-width="2"/>' +
        '<text x="363" y="142" text-anchor="middle" class="svg-sign" font-size="12">R</text>' +
        '<text x="315" y="196" text-anchor="middle" class="svg-sign">(2)</text>' +
        '</svg>' +
        '<figcaption>الدائرتان (1) و(2) بمقاومات متماثلة قيمة كل منها 3 أوم</figcaption>' +
        '</figure>';
    },

    /* النموذج 6 - س 8 (صفحة 24): دائرة قانون أوم */
    ohm_circuit_m6: function () {
      return '<figure class="q-diag-card" aria-label="دائرة كهربية لتحقيق قانون أوم - النموذج السادس">' +
        '<svg viewBox="0 0 420 225" class="q-svg" role="img" aria-label="دائرة كهربية بها مصدر كهربي ومفتاح مفتوح وريوستات ومقاومة ثابتة وأميتر متصل على التوازي وفولتميتر متصل على التوالي">' +
        '<!-- المسار الرئيسي -->' +
        '<path d="M72 48 L124 48 M152 48 L244 48 M274 48 L350 48 L350 90 M350 130 L350 166 L266 166 M174 166 L72 166 L72 118 M72 88 L72 48" fill="none" class="svg-stroke" stroke-width="2.4"/>' +
        '<!-- مصدر كهربي -->' +
        '<line x1="124" y1="33" x2="124" y2="63" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="134" y1="40" x2="134" y2="56" class="svg-stroke" stroke-width="4.2"/>' +
        '<line x1="142" y1="33" x2="142" y2="63" class="svg-stroke" stroke-width="2.6"/>' +
        '<line x1="152" y1="40" x2="152" y2="56" class="svg-stroke" stroke-width="4.2"/>' +
        '<text x="118" y="29" text-anchor="middle" class="svg-sign">+</text>' +
        '<text x="157" y="29" text-anchor="middle" class="svg-sign">−</text>' +
        '<text x="138" y="79" text-anchor="middle" class="svg-lbl">مصدر كهربي</text>' +
        '<!-- مفتاح مفتوح -->' +
        '<circle cx="244" cy="48" r="3" class="svg-dot"/><circle cx="274" cy="48" r="3" class="svg-dot"/>' +
        '<line x1="244" y1="48" x2="270" y2="33" class="svg-stroke" stroke-width="2.4" stroke-linecap="round"/>' +
        '<text x="259" y="23" text-anchor="middle" class="svg-lbl">مفتاح</text>' +
        '<!-- ريوستات على الضلع الأيمن -->' +
        '<polyline points="350,90 341,96 359,103 341,110 359,117 341,124 350,130" fill="none" class="svg-stroke" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<line x1="378" y1="110" x2="362" y2="110" class="svg-stroke" stroke-width="2.2"/>' +
        '<polyline points="367,106 361,110 367,114" fill="none" class="svg-stroke" stroke-width="2.2"/>' +
        '<text x="352" y="146" text-anchor="middle" class="svg-lbl">ريوستات</text>' +
        '<!-- فولتميتر V متصل على الضلع الأيسر -->' +
        '<circle cx="72" cy="103" r="16" class="svg-box" stroke-width="2.4"/>' +
        '<text x="72" y="108" text-anchor="middle" class="svg-sign">V</text>' +
        '<text x="50" y="84" text-anchor="middle" class="svg-sign">+</text>' +
        '<text x="114" y="108" text-anchor="middle" class="svg-lbl">فولتميتر</text>' +
        '<!-- مقاومة ثابتة -->' +
        '<polyline points="174,166 182,155 193,177 205,155 217,177 229,155 241,177 253,155 266,166" fill="none" class="svg-stroke" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<text x="220" y="142" text-anchor="middle" class="svg-lbl">مقاومة ثابتة</text>' +
        '<!-- أميتر A متصل على التوازي أسفل المقاومة -->' +
        '<path d="M166 166 L166 198 L204 198 M236 198 L274 198 L274 166" fill="none" class="svg-stroke" stroke-width="2.2"/>' +
        '<circle cx="220" cy="198" r="16" class="svg-box" stroke-width="2.4"/>' +
        '<text x="220" y="203" text-anchor="middle" class="svg-sign">A</text>' +
        '<text x="262" y="213" text-anchor="middle" class="svg-lbl">أميتر</text>' +
        '</svg>' +
        '<figcaption>الدائرة الموصلة لتحقيق قانون أوم في النموذج السادس</figcaption>' +
        '</figure>';
    }
  };
})();
