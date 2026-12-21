const LEAD=.07, T=t=>{t=+t;let i=1;while(i<MAP.length-1&&MAP[i][0]<t)i++;const[a,b]=MAP[i-1],[c,d]=MAP[i];return b+(t-a)*(d-b)/(c-a)};
const A=(t,c,h,tag='div')=>`<${tag} class="${c}" data-a="${t}">${h}</${tag}>`;
const M=(t,h,c='')=>`<span class="m ${c}" data-m="${t}">${h}</span>`;
const X=(t,h)=>`<span class="x">${h}<u data-x="${t}"></u></span>`;
const ar='<svg class="ar" viewBox="0 0 110 44" fill="none" stroke="#0B0B0C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M104 22H8M26 6L8 22l18 16"/></svg>';
const R=(a,l,b,r)=>`<div class="row"><div class="w" data-a="${a}" style="width:760px;font-size:70px">${l}</div><div class="row" data-a="${b}">${ar}<span class="w">${r}</span></div></div>`;
// زر يوتيوب: كيطلع مع t، والضغطة فـ c
const YT=(t,c)=>`<div class="yt" data-a="${t}" data-c="${c}"><div class="av"></div><div class="nm"><div><b>الأستاذ زكرياء</b><small>@ostad.zakaria</small></div><svg viewBox="0 0 90 64" width="90" height="64"><rect width="90" height="64" rx="17" fill="#FF0000"/><path d="M36 18l26 14-26 14z" fill="#fff"/></svg></div><div class="pill"><span class="p0" dir="ltr">S'abonner</span><span class="p1" dir="ltr"><svg viewBox="0 0 40 44" width="38" height="42" fill="#0B0B0C"><path d="M20 2c-8 0-13 6-13 14v9l-5 7v3h36v-3l-5-7v-9C33 8 28 2 20 2zM15 38a5 5 0 0010 0z"/></svg>Abonné</span></div><svg class="cur" viewBox="0 0 40 52" width="62" height="80"><path d="M4 3v38l10-9 7 16 8-4-7-15h13z" fill="#fff" stroke="#0B0B0C" stroke-width="4" stroke-linejoin="round"/></svg></div>`;
const WR=(t,h)=>`<span class="wr" data-w="${t}">${h}</span>`;   // كتابة من اليمين لليسار
const CH=['','1 · شنو هو؟','2 · كيفاش نصاوبوه؟','3 · شنو كيدير فالجملة؟','4 · فالامتحان'];
const card=(t,q,ta,s,tn,n)=>`<div class="card" data-a="${t}">${q}<strong data-a="${ta}">${s}</strong><span data-a="${tn}" style="display:block">${n}</span></div>`;
