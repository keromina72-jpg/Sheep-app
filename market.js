// سوق خرفاني - النسخة التجريبية
window.khrMarket=(fs,uid)=>{
const GOV='القاهرة،الجيزة،الإسكندرية،القليوبية،الشرقية،الدقهلية،الغربية،المنوفية،البحيرة،كفر الشيخ،دمياط،بورسعيد،الإسماعيلية،السويس،شمال سيناء،جنوب سيناء،الفيوم،بني سويف،المنيا،أسيوط،سوهاج،قنا،الأقصر،أسوان،البحر الأحمر،الوادي الجديد،مطروح'.split('،');
const CAT=['أغنام للبيع','أمهات وفحول التربية','حملان صغيرة','بيع جملة وقطعان'],TY={retail:'قطاعي',lot:'حبل واحد'},SX=['ذكر','أنثى','مختلط'],PU=['تسمين','تربية','أضحية','أخرى'],ST={active:'نشط',paused:'موقوف',sold:'مباع'};
const col=fs.collection('listings'),con=fs.collection('listingContacts'),T=firebase.firestore.Timestamp;
let L=[],mine=false,F={};
const el=document.createElement('div');el.className='sheet';el.style.cssText='z-index:45;display:block;overflow:auto;background:var(--bg);padding:16px 14px 40px';
const opt=(a,v,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>{const[k,n]=Array.isArray(x)?x:[x,x];return`<option value="${k}" ${k==v?'selected':''}>${n}</option>`}).join('');
const live=a=>a.expires.toMillis()>Date.now(),money=a=>(+a.price).toLocaleString('ar-EG')+' ج '+(a.type=='lot'?'للحبل كله':'للرأس');
const title=a=>esc(a.breed)+' · '+a.count+' رأس · '+TY[a.type];
const pop=h=>{const m=document.createElement('div');m.className='sheet';m.style.zIndex=50;m.innerHTML='<form>'+h+'<button type="button" class="ghost" data-x>إغلاق</button></form>';m.onclick=e=>{if(e.target==m||e.target.dataset.x!=null)m.remove()};document.body.append(m);return m};
const fail=e=>toast('خطأ: '+(e.code||e.message));
async function load(){
 const box=el.querySelector('#ml');if(!navigator.onLine){box.innerHTML='<div class="card">📡 السوق محتاج إنترنت. برنامج المزرعة شغال عادي.</div>';return}
 box.textContent='جاري التحميل…';
 try{const q=await(mine?col.where('owner','==',uid):col.where('status','==','active').limit(200)).get();L=q.docs.map(d=>({id:d.id,...d.data()}));draw()}catch(e){box.textContent='تعذر التحميل ('+(e.code||e.message)+')'}}
function draw(){
 const s=(F.q||'').trim(),n=(v,d)=>v?+v:d;
 let R=L.filter(a=>(mine||live(a))&&(!F.type||a.type==F.type)&&(!F.cat||a.cat==F.cat)&&(!F.sex||a.sex==F.sex)&&(!F.pu||a.purpose==F.pu)&&(!F.gov||a.gov==F.gov)&&(!s||[a.breed,a.city,a.village,a.desc,a.cat].join(' ').includes(s))&&a.avgw>=n(F.w1,0)&&a.avgw<=n(F.w2,1e9)&&a.age<=n(F.age,1e9)&&a.price<=n(F.pr,1e12)&&a.count>=n(F.cn,0));
 const so=F.so,k=so&&so[0]=='w'?'avgw':so&&so[0]=='p'?'price':null,dir=so&&so[1]=='1'?1:-1;
 R.sort((a,b)=>(k=='price'&&a.type!=b.type)?(a.type=='retail'?-1:1):k?(a[k]-b[k])*dir:b.created.toMillis()-a.created.toMillis());
 el.querySelector('#ml').innerHTML=R.map(a=>`<div class="card" data-v="${a.id}" role="button" style="margin-bottom:10px"><div class="n">${title(a)}</div><div class="n gr" style="font-size:20px">${money(a)}</div><div class="mut">متوسط الوزن التقريبي ${a.avgw} كجم · ${esc(a.gov)} - ${esc(a.city)}${mine?' · '+(live(a)?ST[a.status]:'منتهي'):''}</div></div>`).join('')||'<div class="card mut">مفيش إعلانات.</div>'}
function form(a={}){
 const i=(n,p,t='number',req='required')=>`<input name="${n}" type="${t}" placeholder="${p}" value="${esc(String(a[n]??''))}" ${t=='number'?'min="0" step="any"':'maxlength="60"'} ${req}>`,s=(n,arr,p)=>`<select name="${n}" required>${opt(arr,a[n],p)}</select>`;
 const m=pop(`<div class="n">${a.id?'تعديل الإعلان':'إعلان جديد'}</div>${s('type',Object.entries(TY),'نوع العرض')}${s('cat',CAT,'التصنيف')}${i('breed','السلالة أو السلالات','text')}${s('sex',SX,'الجنس')}${s('purpose',PU,'الغرض من البيع')}${i('avgw','متوسط الوزن التقريبي (كجم للرأس)')}${i('age','العمر التقريبي (بالشهور)')}${i('count','عدد الرؤوس')}${i('price','السعر')}<label><input type="checkbox" name="neg" ${a.neg?'checked':''}> قابل للتفاوض</label>${s('gov',GOV,'المحافظة')}${i('city','المركز أو المدينة','text')}${i('village','القرية (اختياري)','text','')}<textarea name="desc" maxlength="800" placeholder="الوصف (في الحبل: اوصف المجموعة)">${esc(a.desc||'')}</textarea><input name="seller" placeholder="اسمك أو اسم المزرعة" required maxlength="60"><input name="phone" type="tel" placeholder="رقم الموبايل 01xxxxxxxxx" pattern="01[0-9]{9}" required><label><input type="checkbox" required> موافق على إظهار اسمي ورقمي للمشتركين</label><button class="go">حفظ ونشر</button>`);
 const f=m.querySelector('form'),E=f.elements,lab=()=>E.price.placeholder=E.type.value=='lot'?'السعر الإجمالي للحبل بالكامل':'سعر الرأس الواحدة';E.type.onchange=lab;lab();
 if(a.id)con.doc(a.id).get().then(x=>{if(x.exists){E.seller.value=x.data().seller;E.phone.value=x.data().phone}}).catch(fail);
 f.onsubmit=async e=>{e.preventDefault();if(!navigator.onLine)return toast('مفيش إنترنت');
  const v=n=>E[n].value.trim(),d={owner:uid,neg:E.neg.checked,status:a.status||'active',created:a.created||T.now(),updated:T.now(),expires:a.expires||T.fromMillis(Date.now()+30*864e5)};
  for(const n of['type','cat','breed','sex','purpose','gov','city','village','desc'])d[n]=v(n);for(const n of['avgw','age','count','price'])d[n]=+v(n);
  if(!(d.price>0&&d.avgw>0&&d.count>0&&Number.isInteger(d.count)))return toast('راجع السعر والوزن والعدد');
  if(/[0-9٠-٩]{8,}/.test((d.desc+d.breed+d.village).replace(/[\s-]/g,'')))return toast('متكتبش رقم التليفون في الوصف');
  if(!a.id&&L.some(x=>x.owner==uid&&x.status=='active'&&live(x)&&['type','breed','count','price'].every(n=>x[n]==d[n])))return toast('الإعلان ده منشور قبل كده');
  const b=f.querySelector('.go');b.disabled=true;
  try{const r=a.id?col.doc(a.id):col.doc(),w=fs.batch();w.set(r,d);w.set(con.doc(r.id),{owner:uid,seller:v('seller'),phone:v('phone')});await w.commit();m.remove();toast('اتنشر ✅');load()}catch(er){b.disabled=false;fail(er)}}}
function view(a){
 const own=a.owner==uid,left=Math.ceil((a.expires.toMillis()-Date.now())/864e5),row=(k,v)=>v?`<div class="row"><div class="grow mut">${k}</div><div class="n">${esc(String(v))}</div></div>`:'';
 const m=pop(`<div class="n" style="font-size:18px">${title(a)}</div><div class="n gr" style="font-size:24px">${money(a)}</div>${row('قابل للتفاوض',a.neg?'نعم':'لا')}${row('متوسط الوزن التقريبي',a.avgw+' كجم')}${row('العمر التقريبي',a.age+' شهر')}${row('الجنس',a.sex)}${row('الغرض',a.purpose)}${row('المكان',[a.gov,a.city,a.village].filter(Boolean).join(' - '))}${row('تاريخ النشر',a.created.toDate().toLocaleDateString('ar-EG'))}${row('الحالة',live(a)?ST[a.status]:'منتهي')}<div>${esc(a.desc)}</div><div id="ct" class="mut"></div>${own?`${left>0&&left<=5?`<div class="card am">⏳ الإعلان هينتهي بعد ${left} يوم</div>`:''}<button type="button" class="go" data-o="edit">تعديل</button><button type="button" class="ghost" data-o="renew">تجديد 30 يوم</button><button type="button" class="ghost" data-o="pause">${a.status=='paused'?'تشغيل':'إيقاف مؤقت'}</button><button type="button" class="ghost" data-o="sold">تم البيع</button><button type="button" class="ghost r" data-o="del">حذف الإعلان</button>`:''}`);
 if(!own)con.doc(a.id).get().then(x=>{if(!x.exists)return;const c=x.data(),p=String(c.phone).replace(/\D/g,'');m.querySelector('#ct').innerHTML=`<div class="n">${esc(c.seller)}</div><a class="go" style="display:block;text-decoration:none;text-align:center" href="tel:${p}">📞 اتصال</a><a class="ghost" style="display:block;text-decoration:none;text-align:center" href="https://wa.me/2${p}" target="_blank" rel="noopener">💬 واتساب</a>`}).catch(()=>m.querySelector('#ct').textContent='بيانات التواصل للمشتركين فقط');
 m.addEventListener('click',async e=>{const o=e.target.dataset.o;if(!o)return;if(o=='edit'){m.remove();return form(a)}
  try{if(o=='del'){if(!confirm('حذف الإعلان؟ الحيوانات مش هتتأثر.'))return;const w=fs.batch();w.delete(col.doc(a.id));w.delete(con.doc(a.id));await w.commit()}
   else await col.doc(a.id).update({updated:T.now(),...(o=='renew'?{expires:T.fromMillis(Date.now()+30*864e5),status:'active'}:{status:o=='sold'?'sold':a.status=='paused'?'active':'paused'})});
   m.remove();load()}catch(er){fail(er)}})}
const sel=(n,a,l)=>`<select data-f="${n}">${opt(a,'',l)}</select>`,num=(n,p)=>`<input type="number" min="0" data-f="${n}" placeholder="${p}">`;
function open(){F={};mine=false;el.innerHTML=`<div style="max-width:620px;margin:auto"><div class="chips" style="flex-wrap:wrap"><button class="chip" data-c="close">✕ رجوع للمزرعة</button><button class="chip on" data-c="add">＋ إضافة إعلان</button><button class="chip" data-c="mine">إعلاناتي</button></div><h2>🛒 سوق خرفاني</h2><input data-f="q" placeholder="🔍 ابحث بالسلالة أو المكان">${sel('cat',CAT,'كل التصنيفات')}<details><summary>الفلاتر والترتيب</summary>${sel('type',Object.entries(TY),'نوع العرض')}${sel('sex',SX,'الجنس')}${sel('pu',PU,'الغرض')}${sel('gov',GOV,'المحافظة')}${num('w1','متوسط الوزن التقريبي من')}${num('w2','متوسط الوزن التقريبي إلى')}${num('age','أقصى عمر (شهور)')}${num('pr','أقصى سعر (للرأس أو للحبل)')}${num('cn','أقل عدد رؤوس')}${sel('so',[['p1','الأقل سعراً'],['p0','الأعلى سعراً'],['w1','الأقل وزناً'],['w0','الأعلى وزناً']],'الأحدث')}</details><div id="ml" style="margin-top:12px"></div></div>`;document.body.append(el);load()}
el.addEventListener('input',e=>{const k=e.target.dataset.f;if(k){F[k]=e.target.value;draw()}});
el.addEventListener('click',e=>{const c=e.target.closest('[data-c]'),v=e.target.closest('[data-v]');if(v)return view(L.find(a=>a.id==v.dataset.v));if(!c)return;const k=c.dataset.c;if(k=='close')el.remove();else if(k=='add')form();else{mine=!mine;c.classList.toggle('on',mine);load()}});
$('#topbar').insertAdjacentHTML('beforeend','<button class="chip" id="mktBtn">🛒 السوق (تجربة)</button>');$('#mktBtn').onclick=open;
};
