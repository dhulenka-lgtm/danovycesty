/* Danovy cesty: chování webu. Bez knihoven a bez služeb třetích stran. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const R=document.documentElement,KLID=matchMedia('(prefers-reduced-motion:reduce)').matches,MOB=innerWidth<760,DC=window.DC||{},M=window.MAPA;
const pole=x=>Array.isArray(x)?x:x&&Array.isArray(x.value)?x.value:[];DC.dest=pole(DC.dest).map(d=>({...d,lat:+d.lat,lon:+d.lon,zeme:String(d.zeme||'').split(' ').filter(Boolean)}));DC.zeme=pole(DC.zeme);
const LET={KTW:[50.47,19.08,'Katowic'],KRK:[50.08,19.78,'Krakova'],VIE:[48.11,16.57,'Vídně'],BTS:[48.17,17.21,'Bratislavy'],PRG:[50.1,14.26,'Prahy']};
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const LETADLO='M16 0-8-2-14-13-18-13-14-2-24-1-28-6-31-6-29 0-31 6-28 6-24 1-14 2-18 13-14 13-8 2Z';

// světlý a tmavý vzhled
$$('.rezim').forEach(b=>b.onclick=()=>{const t=R.dataset.theme==='dark'||(!R.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches)?'light':'dark';R.dataset.theme=t;try{localStorage.setItem('vzhled',t)}catch(e){}});
// menu na mobilu se zavře po klepnutí jinam
addEventListener('click',e=>{const d=$('.hl details');if(d&&d.open&&!d.contains(e.target))d.open=false});

// mapa: stejná projekce, jakou má mapa.js (Natural Earth, střed 55° v. d.)
function bod(lat,lon){let l=lon-55;if(l<-180)l+=360;if(l>180)l-=360;l*=Math.PI/180;const f=lat*Math.PI/180,f2=f*f,f4=f2*f2;return[+(M.t[0]+M.s*l*(.8707-.131979*f2+f4*(-.013791+f4*(.003971*f2-.001529*f4)))).toFixed(1),+(M.t[1]-M.s*f*(1.007226+f2*(.015085+f4*(-.044475+.028874*f2-.005916*f4)))).toFixed(1)]}
function oblouk([x,y],[u,v]){const d=Math.hypot(u-x,v-y);return`M${x} ${y}Q${(x+u)/2} ${(y+v)/2-d*.22} ${u} ${v}`}
const maClanek=k=>(DC.dest||[]).some(d=>d.zeme.includes(k))||(DC.zeme||[]).some(z=>z.kod===k&&z.clanek);
const zaklad=(vb,pom)=>`<svg class="svet" viewBox="${vb}" preserveAspectRatio="xMidYMid ${pom||'meet'}" role="img" aria-label="Mapa navštívených zemí"><path class="zem" d="${M.rest}"/>${M.vis.map(([k,n,d])=>`<path class="zem ${k==='cz'?'doma':'byl'+(maClanek(k)?' clanek':'')}" data-z="${k}" d="${d}"><title>${n}</title></path>`).join('')}<path class="hran" d="${M.borders}"/>`;

// malé mapy: hlavička článku bez fotky a výpis itinerářů
if(M)$$('[data-lat]').forEach(e=>{const la=+e.dataset.lat,lo=+e.dataset.lon,p=bod(la,lo),q=LET[e.dataset.let],a=q?bod(q[0],q[1]):bod(49.84,18.29),velka=e.id==='mapka',A=velka?innerHeight/innerWidth:.62,fx=velka&&!MOB?.68:.5,fy=velka?(MOB?.34:.42):.5,dx=q?a[0]-p[0]:0,dy=q?a[1]-p[1]:0;
const W=Math.max(velka?(MOB?230:480):190,Math.abs(dx)/(dx<0?fx-.05:.95-fx),Math.abs(dy)/A/(dy<0?fy-.12:.9-fy)),H=W*A;
e.innerHTML=zaklad([p[0]-W*fx,p[1]-H*fy,W,H].map(v=>v.toFixed(1)).join(' '),'slice')+`<g class="trasy">${q?`<path class="on" d="${oblouk(a,p)}"/>`:''}</g><g class="bod on" transform="translate(${p})"><circle class="tecka" r="${W/(velka?(MOB?60:150):44)}"/></g></svg>`;$$('.byl',e).forEach(x=>x.classList.toggle('on',(e.dataset.zeme||'').split(' ').includes(x.dataset.z)))});

// ---------- obálka ----------
if($('#sl')){const S=(DC.dest||[]).filter(d=>d.hero),sl=$('#sl');let i=0,c,stop=KLID;
sl.insertAdjacentHTML('beforeend',S.slice(1).map(d=>`<div class="sl"><img data-src="${d.foto}" data-m="${d.foto.replace('.webp','-m.webp')}" alt=""></div>`).join(''));
const nacti=n=>{const im=$$('.sl img',sl)[n%S.length];if(im&&im.dataset.src){im.sizes='(max-width:700px) 178vh,100vw';im.srcset=`${im.dataset.m} 800w,${im.dataset.src} 1600w`;im.src=im.dataset.src;delete im.dataset.src}};
const uk=n=>{i=(n+S.length)%S.length;nacti(i);const d=S[i];$$('.sl',sl).forEach((e,j)=>e.classList.toggle('on',j===i));$('#kde').href=d.slug+'.html';$('#kde').innerHTML=`<b>${esc(d.nazev)}</b>${d.cena&&LET[d.letiste]?`<span>letenka z ${LET[d.letiste][2]} ${esc(d.cena)} (${d.rok})</span>`:''}`;const l=$('.let');l.classList.remove('jede');void l.getBoundingClientRect();l.classList.add('jede');clearTimeout(c);if(!stop)c=setTimeout(()=>uk(i+1),7600);setTimeout(()=>nacti(i+1),1800)};
const ikona=()=>{const b=$('#st');$('path',b).setAttribute('d',stop?'M6 3l11 7-11 7z':'M7 4v12M13 4v12');b.setAttribute('aria-label',stop?'Spustit střídání fotografií':'Zastavit střídání fotografií')};
$('#zp').onclick=()=>uk(i-1);$('#da').onclick=()=>uk(i+1);$('#st').onclick=()=>{stop=!stop;ikona();stop?clearTimeout(c):uk(i+1)};ikona();uk(0)}

// ---------- rozcestník jako odletová tabule ----------
const T=$('.tabule');if(T){const B=$$('.tab-l button',T),P=$$('.tab-p section',T),AB='AÁBCČDEĚFGHIJKLMNOPRŘSŠTUVYZŽ0123456789';
const klap=el=>{if(KLID)return;const t=el.dataset.t||(el.dataset.t=el.textContent);el.setAttribute('aria-label',t);el.innerHTML=[...t].map(()=>'<span class="pi" aria-hidden="true">\u00a0</span>').join('');[...el.children].forEach((p,i)=>{let n=1+Math.floor(i*.35+Math.random()*3);const k=()=>{p.classList.remove('f');void p.offsetWidth;p.classList.add('f');if(n-->0){p.textContent=AB[Math.random()*AB.length|0];setTimeout(k,48)}else{p.textContent=t[i]===' '?'\u00a0':t[i];if(i===t.length-1)setTimeout(()=>{el.textContent=t},260)}};setTimeout(k,i*13)})};
const zvol=(n,f)=>{B.forEach((b,i)=>{b.setAttribute('aria-selected',i===n);b.tabIndex=i===n?0:-1});P.forEach((p,i)=>p.hidden=i!==n);$$('li b',P[n]).forEach(klap);if(f){B[n].focus({preventScroll:true});if(MOB)B[n].scrollIntoView({block:'nearest',inline:'center'})}};
$('.tab-l',T).setAttribute('role','tablist');B.forEach((b,i)=>{b.setAttribute('role','tab');b.onclick=()=>zvol(i,1);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();zvol((i+d+B.length)%B.length,1)}}});P.forEach(p=>p.setAttribute('role','tabpanel'));B.forEach((b,i)=>{b.setAttribute('aria-selected',!i);b.tabIndex=i?-1:0});P.forEach((p,i)=>p.hidden=!!i);
$$('[data-skup]').forEach(a=>a.addEventListener('click',()=>zvol(+a.dataset.skup)));
if(!KLID){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();$$('li b',P.find(p=>!p.hidden)).forEach(klap)}},{threshold:.3});o.observe($('.tab-p',T))}}

// ---------- velká mapa ----------
if($('#svet')&&M){const D=DC.dest.filter(d=>d.lat),PT=D.map(d=>bod(d.lat,d.lon));
const V=MOB?{vse:[130,60,860,830],evropa:[60,95,520,440],asie:[560,330,960,470],afrika:[170,370,470,240]}:{vse:[50,66,1490,745],evropa:[20,85,900,430],asie:[540,280,1040,530],afrika:[60,330,780,370]};
$('#svet').innerHTML=zaklad(V.vse.join(' '),'meet')+`<g class="trasy">${D.map((d,i)=>LET[d.letiste]?`<path data-i="${i}" d="${oblouk(bod(LET[d.letiste][0],LET[d.letiste][1]),PT[i])}"/>`:'').join('')}</g><g class="tecky">${M.tecky.map(([k,x,y])=>`<g class="bod maly" data-k="${k}" transform="translate(${x} ${y})"><circle class="plocha"/><circle class="tecka"/></g>`).join('')}</g><g class="body">${D.map((d,i)=>`<g class="bod" data-i="${i}" transform="translate(${PT[i]})"><circle class="plocha"/><circle class="tecka"/><title>${esc(d.nazev)}</title></g>`).join('')}</g><g class="letadla"></g></svg>`;
const S=$('#svet .svet'),K=$('#karta');let vb=V.vse.slice(),rf,mer=1;
const velikost=()=>{mer=vb[2]/(MOB?860:1490);const f=mer*(MOB?1.7:1);$$('.tecka',S).forEach(e=>{const b=e.parentNode;e.setAttribute('r',(b.classList.contains('on')?9:b.classList.contains('maly')?3.2:5)*f)});$$('.plocha',S).forEach(e=>e.setAttribute('r',(e.parentNode.classList.contains('maly')?7:15)*f))};
const jdi=c=>{cancelAnimationFrame(rf);const z=vb.slice(),t0=performance.now(),k=t=>{const p=KLID?1:Math.min(1,Math.max(0,(t-t0)/900)),q=p<.5?4*p**3:1-(-2*p+2)**3/2;vb=z.map((v,i)=>v+(c[i]-v)*q);S.setAttribute('viewBox',vb.join(' '));velikost();if(p<1)rf=requestAnimationFrame(k)};rf=requestAnimationFrame(k)};
const oznac=(zeme,n)=>{$$('.byl',S).forEach(e=>e.classList.toggle('on',zeme.includes(e.dataset.z)));$$('.body .bod',S).forEach(e=>e.classList.toggle('on',+e.dataset.i===n));$$('.trasy path',S).forEach(e=>e.classList.toggle('on',+e.dataset.i===n));$$('#zeme button').forEach(e=>e.classList.toggle('on',zeme.includes(e.dataset.z)));velikost()};
const vyb=n=>{const d=D[n];oznac(d.zeme,n);K.hidden=false;K.href=d.slug+'.html';K.innerHTML=`${d.foto?`<img src="${d.foto.replace('.webp','-m.webp')}" alt="">`:''}<div><h3>${esc(d.nazev)}</h3><p>${esc(d.text)}</p>${d.cena&&LET[d.letiste]?`<small>letenka z ${LET[d.letiste][2]} ${esc(d.cena)} (${d.rok})</small>`:''}</div>`};
const kolik={};const zem=k=>{const c=D.map((d,i)=>d.zeme.includes(k)?i:-1).filter(i=>i>=0);if(c.length){kolik[k]=((kolik[k]??-1)+1)%c.length;vyb(c[kolik[k]]);return}const z=DC.zeme.filter(z=>z.kod===k);oznac([k],-1);K.hidden=false;const s=(z.find(x=>x.clanek)||{}).clanek;if(s)K.href=s+'.html';else K.removeAttribute('href');K.innerHTML=`<div><h3>${z.map(x=>esc(x.nazev)).join(' a ')}</h3><p>${s?'Zmiňuju ji v článku o hotelech Accor.':'Byl jsem tam, ale cestopis zatím nemám.'}</p></div>`};
$$('.body .bod',S).forEach(e=>{e.onclick=()=>vyb(+e.dataset.i);e.onmouseenter=()=>vyb(+e.dataset.i)});$$('.byl',S).forEach(e=>e.onclick=()=>zem(e.dataset.z));$$('.tecky .bod',S).forEach(e=>e.onclick=()=>zem(e.dataset.k));
$$('#zeme button').forEach(b=>b.onclick=()=>{zem(b.dataset.z);if(MOB)$('#mapa .plat').scrollIntoView({block:'start'})});
$('#ovl').innerHTML=[['vse','Celý svět'],['evropa','Evropa'],['asie','Asie'],['afrika','Afrika']].map(([k,n],i)=>`<button type="button" data-k="${k}" class="${i?'':'on'}">${n}</button>`).join('')+(KLID?'':'<button type="button" id="lety" aria-pressed="false">Zastavit letadla</button>')+'<button type="button" id="prekvap">Překvap mě</button>';
$$('#ovl [data-k]').forEach(b=>b.onclick=()=>{$$('#ovl [data-k]').forEach(x=>x.classList.toggle('on',x===b));const k=b.dataset.k;jdi(V[k]);if(k!=='vse')vyb(D.findIndex(d=>d.svetadil===k))});
$('#prekvap').onclick=()=>{let n=0;const k=KLID?1:11,t=()=>{vyb(Math.random()*D.length|0);if(++n<k)setTimeout(t,60+n*22)};t()};
jdi(V.vse);vyb(0);
// letadla na trasách
if(!KLID){const C=$$('.trasy path',S),G=$('.letadla',S);let bezi=false,stoj=false;const L=[0,1,2,3].map(j=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',LETADLO);G.append(e);return{e,c:C[(j*5)%C.length],p:j*.27}});let z=0;
const krok=t=>{if(!bezi||stoj)return;const dt=Math.min(60,t-z);z=t;L.forEach(l=>{const len=l.d||(l.d=l.c.getTotalLength());l.p+=dt*.022/len;if(l.p>=1){l.p=0;l.c=C[Math.random()*C.length|0];l.d=0;return}const a=l.c.getPointAtLength(l.p*len),b=l.c.getPointAtLength(Math.min(len,l.p*len+1)),o=Math.min(1,l.p*8,(1-l.p)*8);l.e.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}) scale(${.62*mer*(MOB?1.4:1)})`);l.e.style.opacity=o});requestAnimationFrame(krok)};
const start=()=>{if(bezi&&!stoj){z=performance.now();requestAnimationFrame(krok)}};new IntersectionObserver(e=>{const n=e[0].isIntersecting;if(n&&!bezi){bezi=true;start()}else bezi=n}).observe(S);
$('#lety').onclick=e=>{stoj=!stoj;e.currentTarget.textContent=stoj?'Spustit letadla':'Zastavit letadla';e.currentTarget.setAttribute('aria-pressed',stoj);start()}}}

// ---------- kresby, které se promění ve fotku ----------
const poloha=(s,e)=>{const r=s.getBoundingClientRect();s.style.setProperty('--x',(e.clientX-r.left)/r.width*100+'%');s.style.setProperty('--y',(e.clientY-r.top)/r.height*100+'%')};
$$('.skica').forEach(s=>{const n=()=>{const f=$('.fo',s);if(f.dataset.src){f.src=f.dataset.src;delete f.dataset.src}};
s.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;n();poloha(s,e);s.classList.add('je')});s.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')s.classList.remove('je')});
s.addEventListener('click',e=>{if(e.pointerType==='mouse')return;n();if(e.clientX)poloha(s,e);const j=s.classList.toggle('je');s.setAttribute('aria-pressed',j)})});
const pas=$('#pas');if(pas){const k=d=>pas.scrollBy({left:d*pas.clientWidth*.7,behavior:KLID?'auto':'smooth'});$$('[data-pas]').forEach(b=>b.onclick=()=>k(+b.dataset.d));pas.onkeydown=e=>{if(e.target!==pas)return;if(e.key==='ArrowRight'){k(1);e.preventDefault()}if(e.key==='ArrowLeft'){k(-1);e.preventDefault()}}}

// ---------- jízda po Jordánsku ----------
if($('#jo')&&window.JORD){const J=JORD.pts,o=['amman','jerash','amman','mrtve','petra','wadirum','akaba','madaba'],N={amman:'Ammán',jerash:'Džaraš',mrtve:'Mrtvé moře',petra:'Petra',wadirum:'Wádí Ram',akaba:'Akaba',madaba:'Madaba'},dd='M'+o.map(k=>J[k]).join('L'),vlevo=['mrtve','akaba','madaba'];
$('#jo').innerHTML=`<svg viewBox="20 10 600 690" role="img" aria-label="Trasa po Jordánsku"><path class="j" d="${JORD.d}"/><path class="tr0" d="${dd}"/><path class="tr" pathLength="1" d="${dd}"/>${Object.keys(N).map(k=>`<circle cx="${J[k][0]}" cy="${J[k][1]}" r="6"/><text x="${J[k][0]+(k==='mrtve'||k==='akaba'?-16:16)}" y="${J[k][1]+(k==='wadirum'?-8:k==='madaba'?26:8)}" text-anchor="${k==='mrtve'||k==='akaba'?'end':'start'}">${N[k]}</text>`).join('')}<circle class="auto" r="13"/></svg>`;
const kum=[0];for(let i=1;i<o.length;i++)kum.push(kum[i-1]+Math.hypot(J[o[i]][0]-J[o[i-1]][0],J[o[i]][1]-J[o[i-1]][1]));
const L=$$('#dny li'),F=$('#jfot'),im={};let nyni=-1;
const den=n=>{if(n===nyni)return;nyni=n;L.forEach((l,i)=>l.classList.toggle('on',i===n));const f=L[n].dataset.f,b=+L[n].dataset.b;if(!im[f]){const e=new Image();e.sizes='(max-width:700px) 178vh,100vw';e.srcset=`foto/${f}-m.webp 800w,foto/${f}.webp 1600w`;e.alt='';F.append(e);im[f]=e;void e.offsetWidth}Object.keys(im).forEach(k=>im[k].classList.toggle('on',k===f));$('#jo .tr').style.strokeDashoffset=1-kum[b]/kum[kum.length-1];const[x,y]=J[o[b]],a=$('#jo .auto');a.setAttribute('cx',x);a.setAttribute('cy',y);a.style.cx=x+'px';a.style.cy=y+'px';$$('#dnu button').forEach((e,i)=>{e.classList.toggle('on',i===n);e.setAttribute('aria-pressed',i===n)})};
$('#dnu').innerHTML=L.map((l,i)=>`<button type="button" aria-label="${i+1}. den">${i+1}.<span> den</span></button>`).join('');$$('#dnu button').forEach((b,i)=>b.onclick=()=>den(i));
new IntersectionObserver((e,ob)=>{if(e[0].isIntersecting){ob.disconnect();den(0)}},{rootMargin:'400px'}).observe($('.jizda'))}

// ---------- čísla ----------
$$('#carky [data-n]').forEach(e=>{const n=+e.dataset.n;let d='',x=6;for(let i=0;i<n;i++){if(i%5===4){d+=`M${x-50} 44L${x+4} 16`;x+=22}else{d+=`M${x} ${8+i%3}L${x+2-i%2*4} ${54-i%2*3}`;x+=12}}e.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 ${x+4} 62" aria-hidden="true"><path d="${d}"/></svg>`)});
if(!KLID){const o=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;o.unobserve(x.target);const e=x.target,c=+e.dataset.do,t0=performance.now();(function k(t){const p=Math.min(1,Math.max(0,(t-t0)/1300));e.textContent=Math.round(c*(1-(1-p)**3));p<1&&requestAnimationFrame(k)})(t0)}),{threshold:.6});$$('[data-do]').forEach(e=>o.observe(e))}

// ---------- výpis cestopisů: filtr ----------
$$('.filtr').forEach(f=>{f.hidden=false;const B=$$('button',f);B.forEach(b=>b.onclick=()=>{const u=()=>{B.forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});const m=$('.mriz'),v=$$('.cl',m);if(!m.vse)m.vse=v;m.replaceChildren(...m.vse.filter(a=>!b.dataset.k||a.dataset.o===b.dataset.k))};document.startViewTransition&&!KLID?document.startViewTransition(u):u()})});

// ---------- článek: ukazatel čtení a obsah ----------
const tx=$('.text');if(tx&&$('#cteni')){const c=$('#cteni i'),s=$('#cteni svg'),H=$$('.text h2[id]'),A=$$('.obsahl a');let tk;const po=()=>{tk=0;const r=tx.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-innerHeight*.7)));$('#cteni').style.opacity=p>0&&p<1?1:0;c.style.transform=`scaleX(${p})`;s.style.transform=`translateX(${p*innerWidth}px)`;let n=-1;H.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.3)n=i});A.forEach((a,i)=>a.classList.toggle('on',i===n))};addEventListener('scroll',()=>{tk||(tk=requestAnimationFrame(po))},{passive:true});po()}
const od=$('.obsahl details');if(od&&innerWidth<=1000)od.open=false;

// kopírování čísla účtu
$$('[data-kopie]').forEach(b=>{const t=b.textContent;b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(b.dataset.kopie)}catch(e){ok=false}b.textContent=ok?'Zkopírováno':b.dataset.kopie;if(ok)setTimeout(()=>b.textContent=t,2500)}});

// jemné objevení při posunu
const O=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vid');O.unobserve(x.target)}}),{threshold:.12});$$('.od').forEach(e=>KLID?e.classList.add('vid'):O.observe(e));
})();
