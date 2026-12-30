// سوق أغنامي - النسخة التجريبية
window.khrMarket=(fs,uid,o={})=>{
window.khrMarketEl?.remove();
const login=()=>{el.remove();toast('سجّل دخول أو اعمل حساب جديد')};
if(!document.getElementById('mkcss'))document.head.insertAdjacentHTML('beforeend',`<style id="mkcss">
.mk{max-width:900px;margin:auto;padding:0 14px 40px}.mk-h{background:var(--pri);color:#fff;border-radius:0 0 26px 26px;padding:calc(14px + env(safe-area-inset-top,0px)) 14px 16px;margin:0 -14px 12px}
.mk-h h2{margin:12px 0 10px;font-size:24px}.mk-b{display:flex;gap:8px;flex-wrap:wrap}.mk-b button{border:0;border-radius:99px;padding:9px 14px;font:inherit;font-weight:700;background:#fff;color:#2a2f1c}
.mk input:not([type=checkbox]),.mk select{width:100%;box-sizing:border-box;border:1px solid var(--card2);background:var(--card);color:inherit;border-radius:14px;padding:12px;font:inherit;font-size:16px;min-width:0}
.mk-c{display:flex;gap:8px;overflow-x:auto;padding:10px 0}.mk-c button{flex:none;white-space:nowrap;border:0;font:inherit;font-weight:700}.mk-f{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.mk summary{font-weight:700;padding:6px 0}
.mk-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}.mk-g .card{margin:0;padding:10px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.08)}.mk-g img,.mk-no{display:block;width:100%;height:190px;object-fit:cover;border-radius:16px;margin-bottom:8px}.mk-no{background:var(--card2);text-align:center;line-height:190px;font-size:54px}
.mk-t{display:inline-block;background:var(--card2);border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700;margin-inline-end:6px}</style>`);
const GOV='القاهرة،الجيزة،الإسكندرية،القليوبية،الشرقية،الدقهلية،الغربية،المنوفية،البحيرة،كفر الشيخ،دمياط،بورسعيد،الإسماعيلية،السويس،شمال سيناء،جنوب سيناء،الفيوم،بني سويف،المنيا،أسيوط،سوهاج،قنا،الأقصر،أسوان،البحر الأحمر،الوادي الجديد،مطروح'.split('،');
const CAT=['غنم للبيع','نعاج وكباش للتربية','غنم صغيرة'],TY={kilo:'بالكيلو',retail:'بالرأس'},SX=[['ذكر','دكر'],['أنثى','نتاية'],['مختلط','دكور ونتايات']],PU=['تربية','تسمين','دبح أو عقيقة','أضحية','أي غرض'],ST={active:'نشط',paused:'موقوف',sold:'مباع'};
const CLOUD='eyu3d3p4',PRESET='kharfany';
// أسماء الإعلانات القديمة تتعرض بالأسماء الجديدة
const REN={'أغنام للبيع':'غنم للبيع','أمهات وفحول التربية':'نعاج وكباش للتربية','حملان صغيرة':'غنم صغيرة','بيع جملة وقطعان':'غنم للبيع'};
const fix=a=>({...a,cat:REN[a.cat]||a.cat,purpose:a.purpose=='أخرى'?'أي غرض':a.purpose});
const way=t=>TY[t]||'العدد كله مع بعض',sxn=v=>(SX.find(x=>x[0]==v)||[v,v])[1];
// ضغط الصورة على الموبايل قبل الرفع
async function shrink(src,max,q){const k=Math.min(1,max/Math.max(src.width,src.height)),c=document.createElement('canvas');c.width=Math.round(src.width*k);c.height=Math.round(src.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);
 const out=ty=>new Promise(ok=>c.toBlob(ok,ty,q));let b=await out('image/webp');if(!b||b.type!='image/webp')b=await out('image/jpeg');return b}
async function prep(file){if(!file.type.startsWith('image/')||file.size>15e6)throw Error('الملف لازم يكون صورة أقل من 15 ميجا');
 const url=URL.createObjectURL(file),img=new Image();img.src=url;try{await img.decode()}catch(_){throw Error('الصورة دي مش مدعومة، جرّب JPG')}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
 let full;for(const[m,q]of[[1280,.8],[1280,.7],[1080,.7],[900,.65]]){full=await shrink(img,m,q);if(full.size<=4e5)break}
 if(full.size>4e5)throw Error('الصورة كبيرة حتى بعد الضغط');const thumb=await shrink(img,400,.75);return{full,thumb,see:URL.createObjectURL(thumb)}}
async function up(blob){const f=new FormData();f.append('file',blob,blob.type=='image/webp'?'a.webp':'a.jpg');f.append('upload_preset',PRESET);const r=await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`,{method:'POST',body:f}),j=await r.json();if(!r.ok)throw Error('رفع الصورة فشل: '+(j.error?.message||r.status));return j.secure_url}
const img=(u,css)=>/^https:\/\/res\.cloudinary\.com\/[\w\-.\/]+$/.test(u)?`<img src="${u}" loading="lazy" style="width:100%;border-radius:16px;${css}">`:'';
const col=fs.collection('listings'),con=fs.collection('listingContacts'),T=firebase.firestore.Timestamp;
let L=[],mine=false,F={};
const el=document.createElement('div');el.className='sheet';el.style.cssText='z-index:45;display:block;overflow:auto;background:var(--bg);padding:16px 14px 40px';
const opt=(a,v,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>{const[k,n]=Array.isArray(x)?x:[x,x];return`<option value="${k}" ${k==v?'selected':''}>${n}</option>`}).join('');
const live=a=>a.expires.toMillis()>Date.now(),money=a=>{const p=(+a.price).toLocaleString('ar-EG')+' ج ';return a.type=='kilo'?(+a.price>0?p+'للكيلو':'البيع بالكيلو'):p+(a.type=='lot'?'للعدد كله':'للرأس')};
const title=a=>esc(a.breed)+' · '+a.count+' رأس · '+way(a.type);
const pop=h=>{const m=document.createElement('div');m.className='sheet';m.style.zIndex=50;m.innerHTML='<form>'+h+'<button type="button" class="ghost" data-x>إغلاق</button></form>';m.onclick=e=>{if(e.target==m||e.target.dataset.x!=null)m.remove()};document.body.append(m);return m};
const fail=e=>toast('خطأ: '+(e.code||e.message));
async function load(){
 const box=el.querySelector('#ml');if(!navigator.onLine){box.innerHTML='<div class="card">📡 السوق محتاج إنترنت. برنامج المزرعة شغال عادي.</div>';return}
 box.textContent='جاري التحميل…';
 try{const q=await(mine?col.where('owner','==',uid):col.where('status','==','active').limit(200)).get();L=q.docs.map(d=>fix({id:d.id,...d.data()}));draw()}catch(e){box.textContent='تعذر التحميل ('+(e.code||e.message)+')'}}
function draw(){
 const s=(F.q||'').trim(),n=(v,d)=>v?+v:d;
 let R=L.filter(a=>(mine||live(a))&&(!F.type||a.type==F.type)&&(!F.cat||a.cat==F.cat)&&(!F.sex||a.sex==F.sex)&&(!F.pu||a.purpose==F.pu)&&(!F.gov||a.gov==F.gov)&&(!s||[a.breed,a.city,a.village,a.desc,a.cat].join(' ').includes(s))&&a.avgw>=n(F.w1,0)&&a.avgw<=n(F.w2,1e9)&&a.age<=n(F.age,1e9)&&(!F.pr||(a.price>0&&a.price<=+F.pr&&(F.type||a.type!='kilo')))&&a.count>=n(F.cn,0));
 const so=F.so,k=so&&so[0]=='w'?'avgw':so&&so[0]=='p'?'price':null,dir=so&&so[1]=='1'?1:-1;
 R.sort((a,b)=>(k=='price'&&(a.type!=b.type||!a.price!=!b.price))?(!a.price-!b.price||(a.type=='retail'?-1:1)):k?(a[k]-b[k])*dir:b.created.toMillis()-a.created.toMillis());
 el.querySelector('#ml').innerHTML=R.map(a=>`<div class="card" data-v="${a.id}" role="button">${a.imgs?.[0]&&img(a.imgs[0].t,'')||'<div class="mk-no">🐑</div>'}<span class="mk-t">${way(a.type)}</span><span class="mk-t">${esc(a.cat)}</span><div class="n" style="margin-top:6px">${esc(a.breed)} · ${a.count} رأس</div><div class="n gr" style="font-size:21px">${money(a)}</div><div class="mut">متوسط الوزن التقريبي ${a.avgw} كجم</div><div class="mut">📍 ${esc(a.gov)} - ${esc(a.city)}${mine?' · '+(live(a)?ST[a.status]:'منتهي'):''}</div></div>`).join('')||'<div class="card mut">مفيش إعلانات لسه.</div>'}
function form(a={}){
 const val=n=>esc(String(a[n]||'')),lb=(t,x)=>`<div class="lbl">${t}</div>${x}`;
 const i=(n,t,p,type='number',req='required')=>lb(t,`<input name="${n}" type="${type}" placeholder="${p}" value="${val(n)}" ${type=='number'?'min="0" step="any" inputmode="decimal"':'maxlength="60"'} ${req}>`),s=(n,t,arr,p)=>lb(t,`<select name="${n}" required>${opt(arr,a[n],p)}</select>`);
 const m=pop(`<div class="n">${a.id?'تعديل الإعلان':'إعلان جديد'}</div>${s('cat','بتعرض إيه؟',CAT,'اختار')}${i('breed','السلالة','مثلاً: برقي، رحماني، أوسيمي، بلدي','text')}${s('sex','دكر ولا نتاية؟',SX,'اختار')}${s('purpose','تنفع لإيه؟',PU,'اختار')}${i('count','معاك كام رأس؟','مثلاً: 5')}${i('avgw','وزن الرأس تقريباً (كيلو)','مثلاً: 45')}${i('age','السن تقريباً (بالشهور)','مثلاً: 8')}${s('type','هتبيع إزاي؟',[['kilo','بالكيلو (على الميزان)'],['retail','بالرأس (سعر للواحدة)']],'اختار')}<div class="lbl" id="pl"></div><input name="price" type="number" min="0" step="any" inputmode="decimal" value="${a.type=='lot'?'':val('price')}"><label><input type="checkbox" name="neg" ${a.neg?'checked':''}> السعر فيه فصال</label>${s('gov','المحافظة',GOV,'اختار')}${i('city','المركز أو المدينة','مثلاً: منيا القمح','text')}${i('village','القرية (لو حابب)','','text','')}${lb('تفاصيل تهم المشتري',`<textarea name="desc" maxlength="800" rows="4" placeholder="مثلاً: بياكلوا إيه، متحصنين ولا لأ، تتشاف فين وامتى">${esc(a.desc||'')}</textarea>`)}${lb('اسمك أو اسم المزرعة','<input name="seller" required maxlength="60">')}${lb('رقم موبايلك (اللي عليه واتساب)','<input name="phone" type="tel" placeholder="01xxxxxxxxx" pattern="01[0-9]{9}" required>')}<label><input type="checkbox" required> موافق إن اسمي ورقمي يظهروا لأي حد يشوف الإعلان</label><div class="n">الصور (أول صورة هي الرئيسية، لحد ٨)</div><input type="file" accept="image/*" multiple><div id="pv" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"></div><button class="go">حفظ ونشر</button>`);
 const f=m.querySelector('form'),E=f.elements,lab=()=>{const k=E.type.value=='kilo';m.querySelector('#pl').textContent=k?'سعر الكيلو (مش لازم، سيبه فاضي لو هتتفقوا)':'سعر الرأس الواحدة (جنيه)';E.price.required=!k};E.type.onchange=lab;lab();
 let P=(a.imgs||[]).map(p=>({...p,see:p.t})),busy=false;const pv=m.querySelector('#pv'),pick=f.querySelector('[type=file]'),show=()=>pv.innerHTML=P.map((p,i)=>`<div><img src="${esc(p.see)}" style="width:100%;height:90px;object-fit:cover;border-radius:12px"><div class="mut">${i?'':'الرئيسية '}${p.full?Math.round(p.full.size/1024)+'KB':''}</div>${i?`<button type="button" class="chip" data-p="m${i}">رئيسية</button>`:''}<button type="button" class="chip" data-p="d${i}">حذف</button></div>`).join('');show();
 pv.onclick=e=>{const k=e.target.dataset.p;if(!k||f.querySelector('.go').disabled)return;const[x]=P.splice(+k.slice(1),1);if(k[0]=='m')P.unshift(x);show()};
 pick.onchange=async()=>{busy=true;for(const file of[...pick.files]){if(P.length>=8){toast('أقصى حاجة ٨ صور');break}try{P.push(await prep(file));show()}catch(er){toast(er.message)}}pick.value='';busy=false};
 if(a.id)con.doc(a.id).get().then(x=>{if(x.exists){E.seller.value=x.data().seller;E.phone.value=x.data().phone}}).catch(fail);
 f.onsubmit=async e=>{e.preventDefault();if(!navigator.onLine)return toast('مفيش إنترنت');
  const v=n=>E[n].value.trim(),d={owner:uid,neg:E.neg.checked,status:a.status||'active',created:a.created||T.now(),updated:T.now(),expires:a.expires||T.fromMillis(Date.now()+30*864e5)};
  for(const n of['type','cat','breed','sex','purpose','gov','city','village','desc'])d[n]=v(n);for(const n of['avgw','age','count','price'])d[n]=+v(n);
  if(!((d.type=='kilo'?d.price>=0:d.price>0)&&d.avgw>0&&d.count>0&&Number.isInteger(d.count)))return toast('راجع السعر والوزن والعدد');
  if(/[0-9٠-٩]{8,}/.test((d.desc+d.breed+d.village).replace(/[\s-]/g,'')))return toast('متكتبش رقم التليفون في الوصف');
  if(!a.id&&L.some(x=>x.owner==uid&&x.status=='active'&&live(x)&&['type','breed','count','price'].every(n=>x[n]==d[n])))return toast('الإعلان ده منشور قبل كده');
  if(busy)return toast('استنى لحد ما الصور تجهز');if(!P.length)return toast('لازم صورة رئيسية');
  const b=f.querySelector('.go');b.disabled=true;
  try{d.imgs=[];for(const[i,p]of P.entries()){b.textContent=`رفع الصور ${i+1}/${P.length}…`;if(!p.u){p.u=await up(p.full);p.t=null}if(!p.t)p.t=await up(p.thumb);d.imgs.push({u:p.u,t:p.t})}
   const r=a.id?col.doc(a.id):col.doc(),w=fs.batch();w.set(r,d);w.set(con.doc(r.id),{owner:uid,seller:v('seller'),phone:v('phone')});await w.commit();m.remove();toast('اتنشر ✅');load()}catch(er){b.disabled=false;b.textContent='حفظ ونشر';toast(er.message||er.code)}}}
function view(a){
 const own=!!uid&&a.owner==uid,left=Math.ceil((a.expires.toMillis()-Date.now())/864e5),row=(k,v)=>v?`<div class="row"><div class="grow mut">${k}</div><div class="n">${esc(String(v))}</div></div>`:'';
 const m=pop(`${(a.imgs||[]).length?`<div style="display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory">${a.imgs.map(p=>`<div style="flex:0 0 100%;scroll-snap-align:start">${img(p.u,'max-height:320px;object-fit:contain')}</div>`).join('')}</div>${a.imgs.length>1?'<div class="mut">اسحب لباقي الصور</div>':''}`:''}<div class="n" style="font-size:18px">${title(a)}</div><div class="n gr" style="font-size:24px">${money(a)}</div>${row('فيه فصال؟',a.neg?'أيوه':'لا')}${row('متوسط الوزن التقريبي',a.avgw+' كجم')}${row('العمر التقريبي',a.age+' شهر')}${row('دكر ولا نتاية',sxn(a.sex))}${row('تنفع لإيه',a.purpose)}${row('المكان',[a.gov,a.city,a.village].filter(Boolean).join(' - '))}${row('تاريخ النشر',a.created.toDate().toLocaleDateString('ar-EG'))}${row('الحالة',live(a)?ST[a.status]:'منتهي')}<div>${esc(a.desc)}</div><div id="ct" class="mut"></div><button type="button" class="ghost" data-o="share">🔗 مشاركة الإعلان</button>${own?'':'<button type="button" class="ghost" data-o="report">🚩 إبلاغ عن الإعلان</button>'}${o.admin&&!own?'<button type="button" class="ghost" data-o="pause">إيقاف (إدارة)</button><button type="button" class="ghost r" data-o="del">حذف (إدارة)</button>':''}${own?`${left>0&&left<=5?`<div class="card am">⏳ الإعلان هينتهي بعد ${left} يوم</div>`:''}<button type="button" class="go" data-o="edit">تعديل</button><button type="button" class="ghost" data-o="renew">تجديد 30 يوم</button><button type="button" class="ghost" data-o="pause">${a.status=='paused'?'تشغيل':'إيقاف مؤقت'}</button><button type="button" class="ghost" data-o="sold">تم البيع</button><button type="button" class="ghost r" data-o="del">حذف الإعلان</button>`:''}`);
// بيانات البائع ظاهرة لأي زائر
 if(!own)con.doc(a.id).get().then(x=>{if(!x.exists)return;const c=x.data(),p=String(c.phone).replace(/\D/g,''),msg=encodeURIComponent('السلام عليكم، بسأل عن إعلانك في سوق أغنامي: '+a.breed+' ('+a.count+' رأس)\n'+location.origin+location.pathname+'?ad='+a.id),btn='style="display:block;text-decoration:none;text-align:center;margin-top:8px"';
  m.querySelector('#ct').innerHTML=`<div class="n">${esc(c.seller)}</div><div class="n" dir="ltr" style="text-align:right;font-size:22px;user-select:all">${p}</div><a ${btn} class="go" href="https://wa.me/2${p}?text=${msg}" target="_blank" rel="noopener">💬 كلّمه واتساب</a><a ${btn} class="ghost" href="tel:${p}">📞 اتصال</a>`}).catch(()=>m.querySelector('#ct').textContent='بيانات البائع مش متاحة دلوقتي');
 m.addEventListener('click',async e=>{const k=e.target.dataset.o;if(!k)return;const link=location.origin+location.pathname+'?ad='+a.id;
  if(k=='share'){try{if(navigator.share)await navigator.share({title:'سوق أغنامي',url:link});else{await navigator.clipboard.writeText(link);toast('اتنسخ الرابط ✅')}}catch(_){}return}
  if(k=='report'){window.open('https://wa.me/201055156553?text='+encodeURIComponent('بلاغ عن إعلان: '+link),'_blank');return}
  if(k=='edit'){m.remove();return form(a)}
  try{if(k=='del'){if(!confirm('حذف الإعلان؟ الحيوانات مش هتتأثر.'))return;const w=fs.batch();w.delete(col.doc(a.id));w.delete(con.doc(a.id));await w.commit()}
   else await col.doc(a.id).update({updated:T.now(),...(k=='renew'?{expires:T.fromMillis(Date.now()+30*864e5),status:'active'}:{status:k=='sold'?'sold':a.status=='paused'?'active':'paused'})});
   m.remove();load()}catch(er){fail(er)}})}
const sel=(n,a,l)=>`<select data-f="${n}">${opt(a,'',l)}</select>`,num=(n,p)=>`<input type="number" min="0" data-f="${n}" placeholder="${p}">`;
function open(){F={};mine=false;const btn=(c,x)=>`<button type="button" data-c="${c}">${x}</button>`;
el.innerHTML=`<div class="mk"><div class="mk-h"><div class="mk-b">${!uid?btn('login','دخول / حساب جديد'):o.only?btn('out','خروج'):btn('close','→ المزرعة')}${btn('add','＋ أضف إعلانك')}${o.sub?btn('sub','⭐ الاشتراك'):''}${uid?btn('mine','إعلاناتي'):''}</div><h2>🐑 سوق أغنامي</h2><input data-f="q" placeholder="🔍 ابحث بالسلالة أو المكان"></div>${o.note?`<div class="card am">${o.note}</div>`:''}<div class="mk-c">${['',...CAT].map(c=>`<button type="button" class="chip ${c?'':'on'}" data-cat="${c}">${c||'الكل'}</button>`).join('')}</div><details><summary>⚙️ الفلاتر والترتيب</summary><div class="mk-f">${sel('type',Object.entries(TY),'طريقة البيع')}${sel('sex',SX,'دكر / نتاية')}${sel('pu',PU,'الغرض')}${sel('gov',GOV,'المحافظة')}${num('w1','متوسط الوزن من (كجم)')}${num('w2','متوسط الوزن إلى (كجم)')}${num('age','أقصى عمر (شهور)')}${num('pr','أقصى سعر')}${num('cn','أقل عدد رؤوس')}${sel('so',[['p1','الأقل سعراً'],['p0','الأعلى سعراً'],['w1','الأقل وزناً'],['w0','الأعلى وزناً']],'الأحدث')}</div></details><div id="ml" class="mk-g" style="margin-top:10px"></div></div>`;document.body.append(el);load()}
el.addEventListener('input',e=>{const k=e.target.dataset.f;if(k){F[k]=e.target.value;draw()}});
el.addEventListener('click',e=>{const g=e.target.closest('[data-cat]'),c=e.target.closest('[data-c]'),v=e.target.closest('[data-v]');
 if(g){F.cat=g.dataset.cat;el.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('on',x==g));return draw()}
 if(v)return view(L.find(a=>a.id==v.dataset.v));if(!c)return;const k=c.dataset.c;
 if(k=='sub')o.sub();else if(k=='close')el.remove();else if(k=='login')login();else if(k=='out')firebase.auth().signOut().then(()=>location.reload());else if(k=='add')uid?form():login();else{mine=!mine;c.textContent=mine?'كل الإعلانات':'إعلاناتي';load()}});
window.khrMarketEl=el;el.style.padding='0';
if(uid&&!o.only){document.getElementById('mktBtn')?.remove();$('#topbar').insertAdjacentHTML('beforeend','<button class="chip on" id="mktBtn">🛒 السوق</button>');$('#mktBtn').onclick=open}
if(!uid){document.getElementById('mktBack')?.remove();document.getElementById('lf').insertAdjacentHTML('beforeend','<button type="button" class="ghost" id="mktBack">🛒 تصفح السوق</button>');document.getElementById('mktBack').onclick=open}
const ad=new URLSearchParams(location.search).get('ad');
if(!uid||o.only||ad)open();
if(ad&&/^\w+$/.test(ad))col.doc(ad).get().then(x=>x.exists?view(fix({id:x.id,...x.data()})):toast('الإعلان مش موجود')).catch(()=>toast('الإعلان مش متاح'));
};
