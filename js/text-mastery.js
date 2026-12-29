(function(){
  'use strict';
  const KEY='ja_text_mastery_v1';
  const escT=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DEMO=[{
    id:'demo-daily-life',
    title:'Kundalik hayotim',
    level:'Namuna darsi',
    source:'NAMUNA — Al-Manhajul Alami kitobidan olingan matn emas',
    topic:'Kundalik hayot',
    text:'أَسْتَيْقِظُ مُبَكِّرًا كُلَّ يَوْمٍ، وَأُحِبُّ أَنْ أَقْرَأَ الْكُتُبَ بَعْدَ صَلَاةِ الْفَجْرِ. ثُمَّ أَذْهَبُ إِلَى الْمَدْرَسَةِ لِطَلَبِ الْعِلْمِ، وَأَقْضِي وَقْتِي مَعَ أَصْدِقَائِي.',
    uz:'Men har kuni erta uyg‘onaman. Bomdod namozidan keyin kitob o‘qishni yaxshi ko‘raman. So‘ng ilm talab qilish uchun maktabga boraman va vaqtimni do‘stlarim bilan o‘tkazaman.',
    patterns:[
      {form:'أُحِبُّ أَنْ ...',meaning:'Men ... qilishni yaxshi ko‘raman.',example:'أُحِبُّ أَنْ أَقْرَأَ الْكُتُبَ.',hint:'Fe’lni va uning mazmunini o‘zingiz tanlang.'},
      {form:'أَذْهَبُ إِلَى ... لِـ...',meaning:'... uchun ...ga boraman.',example:'أَذْهَبُ إِلَى الْمَدْرَسَةِ لِطَلَبِ الْعِلْمِ.',hint:'Borgan joyingiz va maqsadingizni o‘zgartiring.'},
      {form:'أَقْضِي وَقْتِي فِي ...',meaning:'Vaqtimni ...da o‘tkazaman.',example:'أَقْضِي وَقْتِي مَعَ أَصْدِقَائِي.',hint:'Vaqtingizni qayerda yoki kim bilan o‘tkazishingizni yozing.'}
    ],
    writingTopic:'Ilm olishga bo‘lgan qiziqishim',
    writingGuide:'O‘zingizning ilm olishga bo‘lgan qiziqishingiz haqida yangi matn yozing. O‘rgangan qoliplaringizdan foydalaning, lekin avvalgi matnni ko‘chirmang.'
  }];
  function readStore(){
    try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}
  }
  function store(){try{localStorage.setItem(KEY,JSON.stringify(progress))}catch(e){}}
  const student=()=>{try{return (localStorage.getItem('ja_name')||'talaba').trim().toLowerCase()}catch(e){return 'talaba'}};
  let all=readStore(),progress=all[student()]||{};
  function saveProgress(){all=readStore();all[student()]=progress;try{localStorage.setItem(KEY,JSON.stringify(all))}catch(e){}}
  let lesson=DEMO[0],patternIndex=0;
  function back(){home()}
  function homeCard(){
    const grid=document.querySelector('.feature-grid');
    if(!grid||grid.querySelector('.jtm-home-card'))return;
    grid.insertAdjacentHTML('beforeend',`<button class="jtm-home-card" onclick="openTextMastery()"><span class="jtm-home-icon">ن</span><span class="jtm-home-copy"><b>Matnlarni o‘zlashtirish</b><small>Jumla qoliplarini mashq qiling va mustaqil matn yozing.</small></span><span class="jtm-arrow">↗</span></button>`);
  }
  const oldHome=home;
  home=function(){oldHome();homeCard()};
  window.home=home;
  window.openTextMastery=()=>renderHome();
  function getLessonProgress(){return progress[lesson.id]||(progress[lesson.id]={patterns:{},draft:''})}
  function countSaved(){
    let n=0;DEMO.forEach(l=>{const p=progress[l.id]?.patterns||{};Object.values(p).forEach(a=>n+=a.filter(x=>String(x||'').trim()).length)});return n;
  }
  const syncNav=()=>{if(window.setBottomNavVisible)window.setBottomNavVisible(true);if(window.setActiveNav)window.setActiveNav('matnlar')};
  function renderHome(){
    syncNav();
    const done=countSaved();
    V(`<div class="jtm-wrap">
      <button class="jtm-back" onclick="home()">← Bosh sahifa</button>
      <section class="jtm-hero"><div class="jtm-kicker">JASUR ARABIC · AMALIY TATBIQ</div><h1>Matnni o‘qing. Qolipni o‘zlashtiring. O‘zingiz yozing.</h1><p>Matndagi foydali jumla shakllarini mustaqil gaplarda qo‘llang va yangi mavzuda o‘z matningizni yarating.</p><div class="jtm-hero-ar">التَّطْبِيقُ</div></section>
      <div class="jtm-stat-row"><div class="jtm-stat"><b>${DEMO.length}</b><small>Namuna matn</small></div><div class="jtm-stat"><b>${DEMO.reduce((n,l)=>n+l.patterns.length,0)}</b><small>Jumla qolipi</small></div><div class="jtm-stat"><b>${done}</b><small>Yozilgan jumla</small></div></div>
      <div class="jtm-section-title"><div><div class="jtm-kicker" style="color:#a47b49">MATNLAR KUTUBXONASI</div><h2>O‘rganishni boshlang</h2><p>Matnni o‘qing, so‘ng uning qoliplarini amalda qo‘llang.</p></div></div>
      ${DEMO.map(l=>`<button class="jtm-lesson" onclick="jtmOpenLesson('${l.id}')"><span class="jtm-lesson-icon">نَصّ</span><span class="jtm-lesson-copy"><b>${escT(l.title)}</b><small>${escT(l.level)} · ${l.patterns.length} ta jumla qolipi</small><small>${escT(l.source)}</small></span><span class="jtm-arrow">↗</span></button>`).join('')}
      <div class="jtm-note">Eslatma: hozircha bitta namunaviy dars mavjud. U Al-Manhajul Alami kitobidan olingan asl matn emas. Kitob matnlari tegishli materiallar taqdim etilgach, asl holida kiritiladi.</div>
    </div>`);
  }
  window.jtmOpenLesson=id=>{lesson=DEMO.find(x=>x.id===id)||DEMO[0];renderLesson()};
  function renderLesson(){
    syncNav();
    const p=getLessonProgress();
    V(`<div class="jtm-wrap">
      <button class="jtm-back" onclick="openTextMastery()">← Matnlar ro‘yxati</button>
      <section class="jtm-hero"><div class="jtm-kicker">${escT(lesson.level)}</div><h1>${escT(lesson.title)}</h1><p>Avval matnni diqqat bilan o‘qing va mazmunini tushuning. Keyin jumla qoliplarini mashq qiling.</p><div class="jtm-hero-ar">اِقْرَأْ</div></section>
      <div class="jtm-text-paper"><div class="jtm-kicker" style="color:#a47b49">النَّصُّ</div><div class="jtm-text-ar">${escT(lesson.text)}</div><p>${escT(lesson.uz)}</p></div>
      <div class="jtm-note">${escT(lesson.source)}. Matn ostidagi lug‘at alohida takrorlanmaydi: talaba mavjud Manhaj lug‘at va iboralar bo‘limidan foydalanadi.</div>
      <div class="jtm-card"><div class="jtm-kicker" style="color:#a47b49">KEYINGI QADAM</div><h2 style="font:700 21px Georgia,serif;margin:7px 0">Matnni o‘zlashtirish</h2><p style="font-size:11px;line-height:1.8;color:#728092">Matndan olingan jumla qoliplarini o‘rganing. Har bir qolip asosida beshta yangi jumla tuzing. Jumla qolipidagi namunani aynan ko‘chirmang. Barcha qoliplarga istalgan tartibda o‘tishingiz mumkin.</p><div class="jtm-actions"><button class="jtm-primary" onclick="jtmPractice('${lesson.id}',0)">Mashqlarni boshlash ↗</button><button class="jtm-secondary" onclick="jtmPractice('${lesson.id}',${lesson.patterns.length})">Yangi matn yozish</button></div></div>
    </div>`);
  }
  window.jtmPractice=(id,idx)=>{
    lesson=DEMO.find(x=>x.id===id)||DEMO[0];
    if(idx>=lesson.patterns.length){renderComposition();return}
    patternIndex=Math.max(0,Math.min(idx,lesson.patterns.length-1));renderPattern();
  };
  function renderPattern(){
    syncNav();
    const p=getLessonProgress(),saved=p.patterns[patternIndex]||['','','','',''],pat=lesson.patterns[patternIndex];
    const total=saved.filter(x=>String(x||'').trim()).length;
    const nav=lesson.patterns.map((x,i)=>`<button class="${i===patternIndex?'active':''}" onclick="jtmPractice('${lesson.id}',${i})">Qolip ${i+1}</button>`).join('');
    const inputs=saved.map((x,i)=>`<div class="jtm-field"><label>YANGI JUMLA ${i+1}</label><input dir="rtl" lang="ar" autocomplete="off" value="${escT(x)}" placeholder="اُكْتُبْ جُمْلَةً جَدِيدَةً" oninput="jtmSaveSentence(${patternIndex},${i},this.value)"></div>`).join('');
    V(`<div class="jtm-wrap">
      <button class="jtm-back" onclick="jtmOpenLesson('${lesson.id}')">← Matnga qaytish</button>
      <div class="jtm-kicker" style="color:#a47b49">1-BOSQICH · JUMLA QOLIPLARI</div>
      <div class="jtm-section-title"><div><h2>${escT(lesson.title)}</h2><p>Qoliplarni istalgan tartibda mashq qiling. Keyingi qolip ochiq.</p></div><span class="jtm-step-pill">${patternIndex+1}/${lesson.patterns.length}</span></div>
      <div class="jtm-pattern-nav">${nav}<button onclick="jtmPractice('${lesson.id}',${lesson.patterns.length})">Yangi matn ↗</button></div>
      <section class="jtm-pattern"><div class="jtm-kicker" style="color:#a47b49">JUMLA QOLIPI ${patternIndex+1}</div><h3>${escT(pat.form)}</h3><p class="jtm-meaning">${escT(pat.meaning)}</p><div class="jtm-example"><small>MATNDAGI NAMUNA</small><div>${escT(pat.example)}</div></div><p style="font-size:10px;color:#788493;line-height:1.7">${escT(pat.hint)}</p></section>
      <div class="jtm-step-head"><b style="font-size:13px">Mustaqil jumlalar</b><span class="jtm-count">${total}/5 kiritildi</span></div><div class="jtm-status"><strong>Tekshiruv hozircha o‘chiq.</strong> Jumlalaringiz saqlanadi, ammo AI ulanmagani sababli to‘g‘ri yoki xato deb baholanmaydi va bajarilgan deb belgilanmaydi.</div>
      ${inputs}
      <div class="jtm-note">Har bir jumla matndagi tayyor gapdan farq qilishi va yangi mazmun ifodalashi kerak. Hozircha yozuvlar qurilmangizda saqlanadi. AI tekshiruvi yo‘q: shu sababli bu jumlalar hali bajarilgan deb belgilanmaydi.</div>
      <div class="jtm-actions"><button class="jtm-secondary" onclick="jtmPractice('${lesson.id}',${Math.max(0,patternIndex-1)})">← Oldingi qolip</button><button class="jtm-primary" onclick="jtmPractice('${lesson.id}',${Math.min(lesson.patterns.length-1,patternIndex+1)})">Keyingi qolip →</button><button class="jtm-secondary" onclick="jtmPractice('${lesson.id}',${lesson.patterns.length})">Yangi matn yozish ↗</button></div>
    </div>`);
  }
  window.jtmSaveSentence=(pi,si,val)=>{
    const p=getLessonProgress();p.patterns[pi]=p.patterns[pi]||['','','','',''];p.patterns[pi][si]=val;saveProgress();
    const n=p.patterns[pi].filter(x=>String(x||'').trim()).length;
    const el=document.querySelector('.jtm-count');if(el)el.textContent=n+'/5 kiritildi';
  };
  function renderComposition(){
    syncNav();
    const p=getLessonProgress(),draft=p.draft||'';
    V(`<div class="jtm-wrap">
      <button class="jtm-back" onclick="jtmPractice('${lesson.id}',${lesson.patterns.length-1})">← Qoliplarga qaytish</button>
      <div class="jtm-kicker" style="color:#a47b49">2-BOSQICH · MUSTAQIL MATN</div>
      <section class="jtm-hero"><div class="jtm-kicker">YANGI MATN YARATISH</div><h1>O‘rgangan qoliplaringizni yangi mavzuda qo‘llang.</h1><p>Avvalgi matnni ko‘chirmang. O‘z fikringizni yangi mazmunda bayon qiling.</p><div class="jtm-hero-ar">تَعْبِيرٌ</div></section>
      <div class="jtm-final-prompt"><b>Mavzu: ${escT(lesson.writingTopic)}</b><p>${escT(lesson.writingGuide)}</p></div>
      <div class="jtm-field"><label>YANGI MATNINGIZNI ARAB TILIDA YOZING</label><textarea dir="rtl" lang="ar" placeholder="اُكْتُبْ نَصًّا جَدِيدًا هُنَا..." oninput="jtmSaveDraft(this.value)">${escT(draft)}</textarea></div>
      <div class="jtm-status"><strong>Oldingi qoliplar holati:</strong> ${lesson.patterns.filter((_,i)=>(p.patterns[i]||[]).filter(x=>String(x||'').trim()).length===5).length}/${lesson.patterns.length} tasida 5 ta jumla kiritilgan. Oldingi topshiriqlar to‘liq kiritilmagan bo‘lsa ham bu sahifani ko‘rishingiz va yozishingiz mumkin; yakunlangan deb hisoblash uchun keyinchalik tekshiruv kerak bo‘ladi.</div><div class="jtm-note">Matn yozuvi hozircha qurilmangizda saqlanadi. AI ulanmagani sababli grammatik, sarfiy, mazmuniy va uslubiy to‘g‘rilik tekshirilmaydi. Shu bois platforma xato jumlalarni bajarilgan deb hisoblamaydi.</div>
      <div class="jtm-actions"><button class="jtm-primary" onclick="jtmSaveDraft(document.querySelector('.jtm-field textarea').value);jtmSavedNotice()">Matnni saqlash</button><button class="jtm-secondary" onclick="jtmPractice('${lesson.id}',0)">Qoliplarga qaytish</button></div>
      <div id="jtm-save-notice" aria-live="polite"></div>
    </div>`);
  }
  window.jtmSaveDraft=v=>{getLessonProgress().draft=v;saveProgress()};
  window.jtmSavedNotice=()=>{const e=document.querySelector('#jtm-save-notice');if(e)e.innerHTML='<div class="jtm-feedback">Matningiz ushbu qurilmada saqlandi.</div>'};
  // The dashboard card is injected whenever the existing home screen is rendered.
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',homeCard);else homeCard();
})();
