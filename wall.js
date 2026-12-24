/* Noor wallpapers v2: our own artwork, served from the site.
   Grid loads small previews only; the full 1440x3200 file is fetched when the user taps save. */
(()=>{
const BASE='https://noor-islamic-app.github.io/';
const MAN=BASE+'wallpapers/index.json';
let DATA=null;
function el(t,s){const e=document.createElement(t);if(s)e.style.cssText=s;return e}
async function load(){
  if(DATA)return DATA;
  const r=await fetch(MAN,{cache:'force-cache'});
  if(!r.ok)throw new Error('manifest '+r.status);
  DATA=await r.json();return DATA;
}
async function saveFull(item){
  const native=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform();
  const url=BASE+item.f;
  if(!native){window.open(url,'_blank');return}
  const P=Capacitor.Plugins&&Capacitor.Plugins.NoorGallery;
  if(!P){alert('الحفظ غير متاح في هذه النسخة');return}
  try{
    const r=await fetch(url);const b=await r.blob();
    const data=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result).split(',')[1]);fr.onerror=rej;fr.readAsDataURL(b)});
    await P.saveImage({data,name:item.f.split('/').pop()});
    alert('تم حفظ الخلفية في معرض الصور (1440×3200)');
  }catch(e){alert('تعذر الحفظ: '+e.message)}
}
window.NOOR_WALL=async function(){
  const host=V();
  host.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><b>الخلفيات</b><span class="mut" id="wcount">…</span></div>
  <div class="row" id="wcats" style="flex-wrap:wrap;gap:6px"></div>
  <div class="warn">صور فوتوغرافية حقيقية مرخّصة للاستخدام داخل التطبيق. الشبكة تحمّل صورًا صغيرة، والصورة الكاملة 1440×3200 تُنزَّل عند الحفظ وتُحفظ في معرض الصور.</div>
  <div id="wgrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px"></div>
  <div class="warn" id="wnote" style="display:none">تعذر تحميل قائمة الخلفيات. تحتاج اتصالًا بالإنترنت أول مرة.</div></div>`;
  const cats=host.querySelector('#wcats'),grid=host.querySelector('#wgrid'),note=host.querySelector('#wnote'),cnt=host.querySelector('#wcount');
  let cat='all',D;
  try{D=await load()}catch(e){note.style.display='';cnt.textContent='';return}
  cnt.textContent=D.items.length+' خلفية';
  cats.innerHTML=[{k:'all',n:'الكل'}].concat(D.categories).map(c=>`<button class="b${c.k==='all'?' f':''}" data-c="${c.k}" style="padding:5px 10px;font-size:12px">${c.n}</button>`).join('');
  const draw=()=>{
    grid.innerHTML=D.items.filter(w=>cat==='all'||w.c===cat).map(w=>`<div data-f="${w.f}" style="position:relative;aspect-ratio:9/20;border-radius:10px;overflow:hidden;background:#06241E"><img src="${BASE+w.p}" alt="${w.n}" loading="lazy" style="width:100%;height:100%;object-fit:cover"><span style="position:absolute;bottom:0;right:0;left:0;font-size:10px;padding:3px 5px;background:#00000088;color:#fff">${w.n}</span></div>`).join('');
    grid.querySelectorAll('[data-f]').forEach(d=>d.onclick=()=>preview(D.items.find(x=>x.f===d.dataset.f)));
  };
  cats.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;cats.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('f',x===b));draw()});
  function preview(w){
    const ov=el('div','position:fixed;inset:0;background:#000e;z-index:9600;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px');
    ov.innerHTML=`<div id="wload" class="mut" style="color:#cbb">…</div><img id="wimg" style="max-width:100%;max-height:76%;border-radius:12px;display:none"><div style="display:flex;gap:8px;margin-top:12px"><button class="b f" id="ws" style="padding:9px 18px" disabled>حفظ في المعرض</button><button class="b" id="wx" style="padding:9px 18px">رجوع</button></div>`;
    document.body.appendChild(ov);
    const img=ov.querySelector('#wimg'),ld=ov.querySelector('#wload'),sv=ov.querySelector('#ws');
    img.onload=()=>{ld.style.display='none';img.style.display='';sv.disabled=false};
    img.onerror=()=>{ld.textContent='تعذر تحميل الصورة، جرّب تاني'};
    img.src=BASE+w.f;
    sv.onclick=()=>saveFull(w);
    ov.querySelector('#wx').onclick=()=>ov.remove();
  }
  draw();
};
})();
