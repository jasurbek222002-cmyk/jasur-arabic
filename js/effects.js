(function(){
  if(document.getElementById('ja-gold-dust'))return;
  const layer=document.createElement('div');layer.id='ja-gold-dust';layer.setAttribute('aria-hidden','true');
  let seed=17;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  for(let n=0;n<30;n++){const p=document.createElement('i');p.style.setProperty('--x',(rnd()*100).toFixed(2)+'%');p.style.setProperty('--s',(3+rnd()*4).toFixed(1)+'px');p.style.setProperty('--d',(15+rnd()*17).toFixed(1)+'s');p.style.setProperty('--delay',(-rnd()*28).toFixed(1)+'s');p.style.setProperty('--o',(0.48+rnd()*.35).toFixed(2));p.style.setProperty('--drift',(-35+rnd()*70).toFixed(0)+'px');layer.appendChild(p)}
  document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(layer));
  if(document.body)document.body.appendChild(layer);
})();

(()=>{
  const root=document.documentElement;
  const btn=document.getElementById('ja-theme-toggle');
  if(!btn)return;
  const icon=btn.querySelector('.ja-theme-icon');
  const label=btn.querySelector('.ja-theme-label');
  let saved='light';
  try{saved=localStorage.getItem('ja-appearance')||'light'}catch(e){}
  const apply=(theme)=>{
    const dark=theme==='dark';
    root.dataset.jaTheme=dark?'dark':'light';
    icon.textContent=dark?'☀':'☾';
    label.textContent=dark?'Yorug‘ rejim':'Tungi rejim';
    const next=dark?'Yorug‘ rejimga o‘tish':'Tungi rejimga o‘tish';
    btn.setAttribute('aria-label',next);btn.title=next;
    const mc=document.querySelector('meta[name="theme-color"]');
    if(mc)mc.setAttribute('content',dark?'#081326':'#0B1A36');
  };
  apply(saved==='dark'?'dark':'light');
  btn.addEventListener('click',()=>{
    const next=root.dataset.jaTheme==='dark'?'light':'dark';
    apply(next);
    try{localStorage.setItem('ja-appearance',next)}catch(e){}
  });
})();
