(function () {
  'use strict';
  const { $, f4, esc, redraws, links, initThemes, card, ctxOf, css, text, dot } = AK;
  links('space');
  const v3 = id => { const a = $(id).value.split(/[,\s]+/).filter(Boolean).map(Number); return a.length === 3 && a.every(isFinite) ? a : null; };
  let rotY = 0.7, rotX = 0.4;
  const triple = (a, b, c) => MC.dot(a, MC.cross(b, c));
  let S = null;
  function run() {
    const A = v3('A'), B = v3('B'), C = v3('C'), P = v3('P'), Q = v3('Q'), D = v3('D'), el = $('cards');
    if (![A, B, C, P, Q, D].every(Boolean)) { el.innerHTML = '<p class="err">كل نقطة تتكتب ٣ أرقام مفصولة بفاصلة.</p>'; return; }
    const AB = MC.sub(B, A), AC = MC.sub(C, A), AP = MC.sub(P, A), AQ = MC.sub(Q, A);
    const cr = MC.cross(AB, AC), area = MC.norm(cr) / 2, pl = MC.plane3(A, B, C), nn = MC.norm(pl.n);
    const col = MC.norm(cr) < 1e-9;
    const eqn = (pl.n[0] + 'x + ' + pl.n[1] + 'y + ' + pl.n[2] + 'z = ' + pl.d).replace(/\+ -/g, '− ');
    let h = '';
    h += card('١) المتجهات والضرب القياسي والزاوية', 'المتجهان غير صفريين. القياسي = 0 يعني تعامد', 'AB = B − A، AC = C − A، cosθ = AB·AC / (|AB||AC|)',
      '<p dir="ltr">AB = (' + AB.join(', ') + ') ، AC = (' + AC.join(', ') + ')</p><p dir="ltr">AB·AC = ' + MC.dot(AB, AC) + ' ، الزاوية BAC = <b>' + f4(MC.angleBetween(AB, AC)) + '°</b></p>', [['AB ≠ 0 و AC ≠ 0', MC.norm(AB) > 0 && MC.norm(AC) > 0]]);
    h += card('٢) الضرب الاتجاهي والمساحة', 'يعطي متجه عمودي على المتجهين. الصفر يعني توازي أو A وB وC على استقامة', '|AB × AC| = مساحة متوازي الأضلاع، النصف للمثلث',
      '<p dir="ltr">AB × AC = (' + cr.join(', ') + ')</p><p>مساحة المثلث ABC = <b>' + f4(area) + '</b> وحدة مربعة</p>', [['A وB وC ليست على استقامة واحدة', !col]]);
    h += card('٣) معادلة المستوى', 'ثلاث نقط ليست على استقامة واحدة', 'المتجه العمودي n = AB × AC ثم n·(X − A) = 0',
      col ? '<p>لا يوجد مستوى وحيد.</p>' : '<p dir="ltr">المستوى: <b>' + esc(eqn) + '</b></p>', [['AB × AC ≠ 0', !col]]);
    const dist = col ? NaN : MC.distPointPlane(P, pl);
    h += card('٤) بعد نقطة عن مستوى', 'المستوى معروف ومعادلته غير صفرية', '|n·P − d| / |n|',
      col ? '<p>غير متاح.</p>' : '<p>ارتفاع الدرون P عن السطح = <b>' + f4(dist) + '</b></p>', [['المستوى معرف', !col]]);
    const al = col ? NaN : MC.angleLinePlane(D, pl.n), par = !col && Math.abs(MC.dot(D, pl.n)) < 1e-9;
    h += card('٥) زاوية مستقيم مع مستوى وتوازيه', 'sin φ = |d·n| / (|d||n|). التوازي: d·n = 0', 'استخدم اتجاه المستقيم d والعمودي n',
      col ? '<p>غير متاح.</p>' : '<p>زاوية مسار الهبوط مع السطح = <b>' + f4(al) + '°</b></p>' + (par ? '<p>المسار موازي للسطح ولن يصل إليه.</p>' : '<p>طول المسار حتى السطح = <b>' + f4(dist / Math.sin(al * Math.PI / 180)) + '</b></p>'), [['d ≠ 0', MC.norm(D) > 0], ['المسار غير موازي', !par]]);
    const vol = Math.abs(triple(AB, AC, AP)) / 6;
    h += card('٦) الحجم والتحقق من وقوع النقط في مستوى واحد', 'المتجهات الثلاثة AB وAC وAP: الضرب الثلاثي = 0 معناه في نفس المستوى', 'حجم رباعي الوجوه = |AB·(AC×AP)| / 6',
      '<p>حجم الهرم ABCP = <b>' + f4(vol) + '</b></p><p>هل Q في مستوى ABC؟ <b>' + (Math.abs(triple(AB, AC, AQ)) < 1e-9 ? 'نعم' : 'لا') + '</b></p>', [['A وB وC لا يقعان على استقامة', !col]]);
    const proj = MC.dot(AP, AB) / MC.dot(AB, AB);
    h += card('٧) المستقيم والإسقاط', 'المستقيم: نقطة واتجاه. الإسقاط على AB: (AP·AB)/|AB|²', 'نقطة تقاطع المستقيم X = P + tD مع المستوى (لو غير موازي)',
      (col || par ? '<p>لا يوجد تقاطع وحيد.</p>' : (() => { const t = (pl.d - MC.dot(pl.n, P)) / MC.dot(pl.n, D); const X = P.map((v, i) => v + t * D[i]); return '<p dir="ltr">نقطة الهبوط = <b>(' + X.map(f4).join(', ') + ')</b> عند t = ' + f4(t) + '</p>'; })()) + '<p>إسقاط P على AB عند معامل = ' + f4(proj) + '</p>', [['المستوى معرف والمسار غير موازي', !col && !par]]);
    el.innerHTML = h; S = { A, B, C, P, Q, D, pl, col, dist };
    draw();
    $('link-note').innerHTML = '<b>الربط:</b> المتجه العمودي (٢) هو نفسه معامل المستوى (٣)، وبه يتحسب البعد (٤) والزاوية (٥) والحجم (٦). النقط هنا بتتحرك مع معدل زمني في <a href="https://amer-karim-calculus-project.vercel.app">مشروع التفاضل</a>، والعدّ والترتيب في <a href="https://amer-karim-algebra-project.vercel.app">مشروع الجبر</a>.';
  }
  function draw() {
    if (!S) return; const { c, x } = ctxOf('cv'), W = c.width, H = c.height;
    const pts = [S.A, S.B, S.C, S.P, S.Q]; const mx = Math.max(1, ...pts.flat().map(Math.abs), ...S.D.map(Math.abs)); const sc = Math.min(W, H) * 0.32 / mx;
    const pr = p => { const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX); const x1 = p[0] * cy + p[1] * sy, y1 = -p[0] * sy + p[1] * cy, z1 = p[2]; return [W / 2 + x1 * sc, H / 2 + 20 - (z1 * cx + y1 * sx) * sc]; };
    const line = (a, b, colr, w) => { const A = pr(a), B = pr(b); x.strokeStyle = colr; x.lineWidth = w || 2; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.stroke(); };
    [[[-mx, 0, 0], [mx, 0, 0]], [[0, -mx, 0], [0, mx, 0]], [[0, 0, -mx], [0, 0, mx]]].forEach(l => line(l[0], l[1], css('--grid'), 1));
    if (!S.col) { const t = pr(S.A), u = pr(S.B), v = pr(S.C); x.fillStyle = css('--c1'); x.globalAlpha = 0.25; x.beginPath(); x.moveTo(...t); x.lineTo(...u); x.lineTo(...v); x.closePath(); x.fill(); x.globalAlpha = 1; line(S.A, S.B, css('--c1'), 2.5); line(S.B, S.C, css('--c1'), 2.5); line(S.C, S.A, css('--c1'), 2.5); }
    const end = S.P.map((v, i) => v + S.D[i]); line(S.P, end, css('--c2'), 3);
    [['A', S.A, '--c1'], ['B', S.B, '--c1'], ['C', S.C, '--c1'], ['P', S.P, '--c2'], ['Q', S.Q, '--c3']].forEach(e => { const p = pr(e[1]); dot(x, p[0], p[1], css(e[2]), 6); text(x, e[0], p[0] + 8, p[1] - 8, css(e[2]), 15); });
  }
  const cv = $('cv'); let drag = null;
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drag) return; rotY += (e.clientX - drag[0]) * 0.01; rotX += (e.clientY - drag[1]) * 0.01; drag = [e.clientX, e.clientY]; draw(); };
  cv.onpointerup = () => drag = null; cv.style.touchAction = 'none';
  $('presets').innerHTML = 'اسحب الرسم بإصبعك لتدويره. مسائل جاهزة: <button data-v="0,0,0|4,0,1|0,3,1|1,1,6|2,2,2|1,1,-2">رمب ودرون</button> <button data-v="0,0,0|1,0,0|0,1,0|2,3,5|1,1,1|0,0,-1">المستوى xy</button>';
  $('presets').querySelectorAll('button').forEach(b => b.onclick = () => { b.dataset.v.split('|').forEach((s, i) => $(['A', 'B', 'C', 'P', 'Q', 'D'][i]).value = s.replace(/,/g, ', ')); run(); });
  ['A', 'B', 'C', 'P', 'Q', 'D'].forEach(id => $(id).oninput = run);
  redraws.sp = draw; initThemes(); run();
})();
