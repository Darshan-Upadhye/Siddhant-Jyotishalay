/* extra.js – सणवार, शुभ दिवस, मासिक, दोष, गोचर, पर्ची निवड */
const Ax=window.Astronomy,DAY=864e5,IST=198e5,NU=360/27;
const md=x=>((x%360)+360)%360,d30=x=>((x%30)+30)%30;
const sidL=(b,d)=>{const t=Ax.MakeTime(new Date(d)),v=b=='Moon'?Ax.GeoMoon(t):Ax.GeoVector(b,t,true);return md(Ax.SphereFromVector(Ax.RotateVector(Ax.Rotation_EQJ_ECT(t),v)).lon-AS.ayan(new Date(d)))};
const mlon=d=>sidL('Moon',d),slon=d=>sidL('Sun',d);
const elong=d=>Ax.MoonPhase(new Date(d)),tit=d=>Math.floor(elong(d)/12)+1;
const place=()=>AS.places[LST.get('sn_place',0)]||AS.places[0];
const iso=ms=>new Date(ms+IST).toISOString().slice(0,10),at=ds=>Date.parse(ds)-IST,plusD=(ds,n)=>iso(at(ds)+n*DAY+36e5);
function sun(ds,p){const o=new Ax.Observer(p.lat,p.lon,0),r=Ax.SearchRiseSet('Sun',o,1,new Date(at(ds)),1).date,s=Ax.SearchRiseSet('Sun',o,-1,r,1).date;return{o,r:+r,s:+s}}
const rs=(b,o,dir,ms)=>{const x=Ax.SearchRiseSet(b,o,dir,new Date(ms),1.1);return x?+x.date:null};
/* चंद्र L अंशांवर येण्याची वेळ */
const edge=(L,ms)=>{for(let i=0;i<6;i++)ms+=(md(L-mlon(ms)+180)-180)/13.18*DAY;return ms};
/* ms -> ds च्या मध्यरात्रीपासून तास:मिनिट (२४ च्या पुढे *) */
const clk=(ms,ds)=>{if(ms==null)return'-';let m=Math.floor((ms-at(ds))/6e4);const h=Math.floor(m/60);m=((m%60)+60)%60;return h<0?'आदल्या दिवशी '+clk(ms+DAY,ds):dv(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))+(h>=24?'*':'')};
const tname=t=>(t<16?'शुक्ल ':'कृष्ण ')+(t==15?'पौर्णिमा':t==30?'अमावस्या':AS.names.tithi[(t-1)%15]);
const table=rows=>'<table class="tb">'+rows.map(([l,v])=>`<tr><th>${l}</th><td>${v}</td></tr>`).join('')+'</table>';

/* ---------- सणवार: महिना(1=चैत्र, अमावास्यांत) तिथी(1-30) काळ नाव ---------- */
const RL=`1 1 S गुढी पाडवा, चैत्र नवरात्र आरंभ|1 9 M श्रीराम नवमी|1 13 S महावीर जयंती|1 15 S हनुमान जयंती|2 3 S अक्षय तृतीया|2 15 S बुद्ध पौर्णिमा|2 30 A शनी जयंती, वट सावित्री अमावस्या|3 15 M वट पौर्णिमा|3 15 S स्नान यात्रा|4 1 S आषाढ गुप्त नवरात्र|4 2 S जगन्नाथ रथ यात्रा|4 11 S चातुर्मास आरंभ|4 15 M गुरु पौर्णिमा|5 5 M नागपंचमी|5 15 S रक्षा बंधन|5 23 S श्रीकृष्ण जन्माष्टमी|5 30 S बैल पोळा|6 3 S हरतालिका|6 4 M श्री गणेश चतुर्थी|6 5 M ऋषी पंचमी|6 14 S अनंत चतुर्दशी|6 15 A पितृपक्ष आरंभ|6 30 A सर्वपित्री अमावस्या|7 1 S घटस्थापना, शारदीय नवरात्र|7 8 S दुर्गाष्टमी|7 10 A विजयादशमी (दसरा)|7 15 N कोजागिरी पौर्णिमा|7 19 C करवा चौथ|7 28 P धनत्रयोदशी|7 29 U नरक चतुर्दशी|7 30 P लक्ष्मीपूजन (दीपावली)|8 1 S बलिप्रतिपदा (पाडवा)|8 2 A भाऊबीज|8 6 P छठ पूजा|8 12 P तुलसी विवाह|8 15 S कार्तिक (त्रिपुरारी) पौर्णिमा|9 15 P दत्त जयंती|11 1 S माघ गुप्त नवरात्र|11 4 M श्री गणेश जयंती|11 5 M वसंत पंचमी|11 7 S रथ सप्तमी|11 29 N महाशिवरात्री|12 8 S होलाष्टक आरंभ|12 15 P होळी|12 20 S रंगपंचमी|0 11 S E|0 26 S E|0 13 P प्रदोष|0 28 P प्रदोष|0 19 C संकष्टी चतुर्थी|0 4 M विनायकी चतुर्थी|0 15 S पौर्णिमा|0 30 S अमावस्या`.split('|').map(s=>{const a=s.split(' ');return{m:+a[0],t:+a[1],k:a[2],n:a.slice(3).join(' ')}});
const EK=['कामदा,वरूथिनी','मोहिनी,अपरा','निर्जला,योगिनी','देवशयनी (आषाढी),कामिका','श्रावण पुत्रदा,अजा','परिवर्तिनी,इंदिरा','पापांकुशा,रमा','प्रबोधिनी (कार्तिकी),उत्पत्ती','मोक्षदा,सफला','पौष पुत्रदा,षट्तिला','जया,विजया','आमलकी,पापमोचनी'].map(s=>s.split(','));
const FC={};
function fest(y){const p=place(),key=y+p.n;if(FC[key])return FC[key];
 const nm=[],MC={};for(let t=Date.UTC(y-1,9,25);t<Date.UTC(y+1,2,1);){const m=+Ax.SearchMoonPhase(0,new Date(t),40).date;nm.push(m);t=m+DAY}
 const rashi=i=>MC[i]??(MC[i]=Math.floor(slon(nm[i])/30));
 const mon=ms=>{const i=nm.findIndex(x=>x>ms)-1;return{m:(rashi(i)+1)%12+1,ad:rashi(i)==rashi(i+1)}};
 const D=[];for(let i=-2;i<368;i++){const ds=iso(Date.UTC(y,0,1)+i*DAY),S=sun(ds,p),len=S.s-S.r,
  k={S:S.r,U:S.r-36e5,M:S.r+len/2,A:S.r+len*.7,P:S.s+36e5,N:S.s+(DAY-len)/2,C:S.s+108e5};
  if([18,19,20].includes(tit(S.s)))k.C=rs('Moon',S.o,1,S.s)||k.C;
  const T={};for(const x in k)T[x]=tit(k[x]);D.push({ds,S,k,T,wd:new Date(ds).getUTCDay()})}
 const out=[],add=(ds,n)=>out.push({ds,n});
 for(let i=1;i<D.length-1;i++){const d=D[i],S=mon(d.S.r),nak=Math.floor(mlon(d.k.M)/NU);
  for(const r of RL){const c=d.T[r.k],n=D[i+1].T[r.k],hit=c==r.t?D[i-1].T[r.k]!=c:d30(r.t-c)<d30(n-c)&&d30(n-c)<4;
   if(!hit)continue;const M=mon(c!=r.t&&r.t==1?D[i+1].k[r.k]:d.k[r.k]);if(r.m&&(M.m!=r.m||M.ad))continue;
   let name=r.n;if(name=='E')name=(M.ad?(r.t<16?'पद्मिनी':'परमा'):EK[M.m-1][r.t<16?0:1])+' एकादशी';
   if(r.t==19&&r.m==0&&d.wd==2)name='अंगारकी '+name;const on=r.n=='E'&&c==r.t&&d30(n-c)==2?D[i-1].ds:c!=r.t&&D[i+1].T.S==r.t?D[i+1].ds:d.ds;add(on,name);if(name=='होळी')add(plusD(on,1),'धूलिवंदन')}
  if(S.m==5&&!S.ad){if(d.wd==1)add(d.ds,'श्रावण सोमवार');if(d.wd==2)add(d.ds,'मंगळागौरी व्रत')}
  if(S.m==6&&d.T.M>4&&d.T.M<12&&nak==17&&Math.floor(mlon(D[i-1].k.M)/NU)!=17){add(D[i-1].ds,'ज्येष्ठा गौरी आवाहन');add(d.ds,'ज्येष्ठा गौरी पूजन');add(D[i+1].ds,'ज्येष्ठा गौरी विसर्जन')}
  if(nak==21&&Math.floor(slon(d.k.M)/30)==4)add(d.ds,'ओणम (तिरुवोणम)');
  if(Math.floor(slon(d.S.s)/30)==9&&Math.floor(slon(D[i-1].S.s)/30)==8)add(d.ds,'मकर संक्रांती')}
 return FC[key]=out.filter(f=>f.ds.startsWith(y+'-')).sort((a,b)=>a.ds.localeCompare(b.ds))}
const fList=(L,today)=>L.map(f=>{const n=Math.round((at(f.ds)-at(today))/DAY);return`<div class="ti"><span><b>${esc(f.n)}</b><br><small>${esc(fd(f.ds))}</small></span><small>${n>0?dv(n)+' दिवस':n==0?'आज':''}</small></div>`}).join('')||'<p class="nt">या महिन्यात नोंद नाही.</p>';
const MONTH=i=>MN[i]+' ';
let SY=+todayS().slice(0,4);
function rSan(){$('#syl').textContent=dv(SY);$('#slist').innerHTML='<p class="nt">गणित सुरू…</p>';setTimeout(()=>{const L=fest(SY),t=todayS();
 $('#slist').innerHTML=`<p class="nt">ठिकाण: ${esc(place().n)}</p>`+MN.map((m,i)=>{const a=L.filter(f=>+f.ds.slice(5,7)==i+1);return`<details${(SY+'-'+String(i+1).padStart(2,'0'))>=t.slice(0,7)?' open':''}><summary>${m} ${dv(SY)} (${dv(a.length)})</summary>${fList(a,t)}</details>`}).join('')},30)}

/* ---------- शुभ दिवस ---------- */
const VG=[50,24,30,40,14,21,30,20,32,30,20,18,21,20,14,14,10,14,56,24,20,10,10,18,16,24,30],DUR=[[14],[9,12],[4],[8],[6,12],[4,9],[1,2]];
function shubh(ds){const p=place(),S=sun(ds,p),nx=sun(plusD(ds,1),p).r,D=S.s-S.r,N=nx-S.s,d=D/15,n=N/15,wd=new Date(ds).getUTCDay(),
 seg=k=>[S.r+D/8*(k-1),S.r+D/8*k],R=[['राहू काळ',...seg([8,2,7,5,6,4,3][wd]),0],['यमघंट',...seg([5,4,3,2,1,7,6][wd]),0],['गुलिक काळ',...seg(7-wd),2],
 ['अभिजित',S.r+7*d,S.r+8*d,wd==3?0:1],...DUR[wd].map(k=>['दुर्मुहूर्त',S.r+(k-1)*d,S.r+k*d,0])];
 if(wd==2)R.push(['दुर्मुहूर्त',S.s+6*n,S.s+7*n,0]);
 const n0=Math.floor(mlon(S.r)/NU);for(let i=0;i<3;i++){const a=edge((n0+i)%27*NU,S.r+(i-.3)*DAY),b=edge((n0+i+1)%27*NU,a+DAY),v=a+VG[(n0+i)%27]/60*(b-a),w=v+(b-a)/15;if(v<nx&&w>S.r)R.push(['वर्ज्यम',v,w,0])}
 R.push(['प्रदोष',S.s,S.s+3*n,1],['ब्रह्म मुहूर्त',nx-2*n,nx-n,1]);
 return{p,S,nx,D,N,R,mr:rs('Moon',S.o,1,S.r),ms:rs('Moon',S.o,-1,S.r)}}
function shHTML(ds){const x=shubh(ds),P=AS.panchang(ds,x.p.lat,x.p.lon,330),T=v=>clk(+v,ds),dur=v=>dv(Math.floor(v/36e5)+' तास '+Math.floor(v/6e4%60)+' मि.'),
 L=slon(x.S.r),two=a=>a.map(v=>v.name+' '+T(v.end)+' पर्यंत').join('<br>'),f=fest(+ds.slice(0,4)).filter(f=>f.ds==ds);
 return`<div class="q"><h3>${esc(fd(ds))}</h3><p class="nt">${esc(x.p.n)} · ${P.month}, ${P.paksha} पक्ष</p>${f.map(f=>`<span class="dch">${esc(f.n)}</span>`).join('')}${table([['तिथी',two(P.tithi.slice(0,1))],['नक्षत्र',two(P.nak.slice(0,1))],['योग',two(P.yoga.slice(0,1))],['करण',two(P.karana)],['सूर्योदय / सूर्यास्त',T(x.S.r)+' / '+T(x.S.s)],['दिवस',dur(x.D)],['रात्र',dur(x.N)],['चंद्रोदय / चंद्रास्त',clk(x.mr,ds)+' / '+clk(x.ms,ds)],['सूर्योदय लग्न',AS.names.rashi[Math.floor(L/30)]+' '+dg(L%30)]])}</div>
 <div class="q"><h3>मुहूर्त</h3>${x.R.map(([l,a,b,g])=>`<div class="ti mu g${g}"><span><b>${l}</b></span><span>${T(a)} - ${T(b)}</span><small>${['अशुभ','शुभ',''][g]}</small></div>`).join('')}<p class="nt">* = मध्यरात्रीनंतर, पुढील सूर्योदयापूर्वी.</p></div>`}
const rSh=()=>{$('#shres').innerHTML=shHTML($('#shd').value)};

/* ---------- मासिक ---------- */
let CM=todayS().slice(0,7),CD=todayS();
function moon(ms,t){const e=elong(ms),f=Math.round((1-Math.cos(e*Math.PI/180))*50),g=e<180?`#222 ${100-f}%,#aaa 0`:`#aaa ${f}%,#222 0`;return`<span class="mo" style="background:linear-gradient(90deg,${g})">${t}</span>`}
function rCal(){const[y,m]=CM.split('-').map(Number),p=place(),F=fest(y),n=new Date(Date.UTC(y,m,0)).getUTCDate(),first=new Date(Date.UTC(y,m-1,1)).getUTCDay();
 $('#cml').textContent=MONTH(m-1)+dv(y);let h=['रवि','सोम','मंगळ','बुध','गुरु','शुक्र','शनि'].map(x=>`<small>${x}</small>`).join('')+'<span></span>'.repeat(first);
 let cur=sun(CM+'-01',p).r;for(let d=1;d<=n;d++){const ds=CM+'-'+String(d).padStart(2,'0'),nx=sun(plusD(ds,1),p).r,t=tit(cur),skip=d30(tit(nx)-t)==2,f=F.filter(x=>x.ds==ds);
  h+=`<button type="button" data-d="${ds}" class="${f.length?'f':''}${ds==CD?' sel':''}${ds==todayS()?' td':''}">${moon(cur,dv(t)+(skip?'/'+dv(t%30+1):''))}<b>${dv(d)}</b></button>`;cur=nx}
 $('#cgrid').innerHTML=h;$('#cday').innerHTML=shHTML(CD)+`<div class="q"><h3>या महिन्यातील सणवार</h3>${fList(F.filter(f=>f.ds.startsWith(CM)),todayS())}</div>`}
const shiftM=k=>{const[y,m]=CM.split('-').map(Number);CM=new Date(Date.UTC(y,m-1+k,1)).toISOString().slice(0,7);CD=CM==todayS().slice(0,7)?todayS():CM+'-01';rCal()};

/* ---------- दोष, गोचर, कुंडली तपशील ---------- */
const dg=d=>dv(Math.floor(d)+'°'+String(Math.floor(d%1*60)).padStart(2,'0')+"'");
const manglik=K=>[1,4,7,8,12].includes(K.planets[2].house)?'आहे':'नाही';
function doshas(K){const g=K.planets,side=g.slice(0,7).map(p=>md(p.lon-g[7].lon)<180);
 return[['मंगळ दोष',manglik(K)],['कालसर्प दोष',side.every(x=>x)||!side.some(x=>x)?'आहे':'नाही'],['गंडमूळ नक्षत्र',[0,8,9,17,18,26].includes(K.moon.nak)?'आहे':'नाही']]}
const PAYA=n=>n>=26||n<2?'सुवर्ण':n<5?'लोह':n<17?'रौप्य':'ताम्र';
function birthP(K){const u=Date.parse(K.date+'T'+K.time+':00Z')-K.tz*6e4;let ds=K.date,P=AS.panchang(ds,K.lat,K.lon,K.tz);
 if(u<P.sunrise){ds=new Date(Date.parse(ds)-DAY).toISOString().slice(0,10);P=AS.panchang(ds,K.lat,K.lon,K.tz)}
 const k=Math.floor(elong(u)/6),h=(u-P.sunrise)/36e5*2.5,g=Math.floor(h),pl=Math.floor((h-g)*60),vp=Math.floor(((h-g)*60-pl)*60),sr=new Date(+P.sunrise+K.tz*6e4).toISOString().slice(11,16);
 return[['तिथी',tname(tit(u))],['नक्षत्र, पद',K.janmaNak+' '+dv(K.moon.pada)],['योग',AS.names.yoga[Math.floor(md(slon(u)+mlon(u))/NU)]],['करण',k==0?'किंस्तुघ्न':k>=57?AS.names.karanaFixed[k-57]:AS.names.karana[(k-1)%7]],['इष्टकाल',dv(g+':'+String(pl).padStart(2,'0')+':'+String(vp).padStart(2,'0'))],['सूर्योदय',dv(sr)],['वार, महिना',P.vara+', '+P.month],['विक्रम संवत',dv(P.shaka+135)]]}
const SC={};
function gochar(K){const m=K.moon.rashi,now=Date.now(),key=K.date+m;
 if(!SC[key]){const iv=[],b=Date.parse(K.date);for(let i=0;i<1250;i++){const t=b+i*30*DAY;if((Math.floor(sidL('Saturn',t)/30)-m+13)%12<3){const l=iv[iv.length-1];l&&t-l[1]<900*DAY?l[1]=t:iv.push([t,t])}}SC[key]=iv}
 const yr=t=>new Date(t).getUTCFullYear(),ph=(Math.floor(sidL('Saturn',now)/30)-m+13)%12,
 n=Math.floor(mlon(now)/NU),r=Math.floor(mlon(now)/30),tara=(n-K.moon.nak+27)%27%9+1,cp=(r-m+12)%12+1,
 till=ms=>clk(ms,todayS()),TN=['जन्म','संपत','विपत','क्षेम','प्रत्यरी','साधक','वध','मित्र','परम मित्र'];
 return[['साडेसाती',ph<3?'सध्या आहे, '+['चढती','मधली','उतरती'][ph]:'सध्या नाही'],['साडेसाती काळ',SC[key].map(([a,b])=>dv(yr(a)+'–'+yr(b))).join(', ')],
 ['तारा बल (आज)',`${[3,5,7].includes(tara)?'अशुभ':tara==1?'मध्यम':'शुभ'}: ${TN[tara-1]} (${dv(tara)}), ${AS.names.nak[n]} ${till(edge((n+1)*NU,now))} पर्यंत`],
 ['चंद्र बल (आज)',`${[1,3,6,7,10,11].includes(cp)?'शुभ':'अशुभ'}: ${AS.names.rashi[r]} ${till(edge((r+1)%12*30,now))} पर्यंत`]]}
const ORB=[[0,12,17,14,11,10,15],[0,12,17,12,11,8,15]];
function grah(K,sayan){return[K.lagna,...K.planets].map((p,i)=>{const L=sayan?md(p.lon+K.ayanamsa):p.lon,a=i>1&&i<8&&Math.abs(md(p.lon-K.planets[0].lon+180)-180)<ORB[p.retro?1:0][i-1];
 return{n:p.name+(p.retro?' *':'')+(a?' ^':''),r:AS.names.rashi[Math.floor(L/30)],d:dg(L%30),nk:AS.names.nak[p.nak]+' '+dv(p.pada)+' '+((NAMA[p.nak]||[])[p.pada-1]||'')}})}
const NAMA='चू चे चो ला|ली लू ले लो|अ ई उ ए|ओ वा वी वू|वे वो का की|कू घ ङ छ|के को हा ही|हू हे हो डा|डी डू डे डो|मा मी मू मे|मो टा टी टू|टे टो पा पी|पू ष ण ठ|पे पो रा री|रू रे रो ता|ती तू ते तो|ना नी नू ने|नो या यी यू|ये यो भा भी|भू धा फा ढा|भे भो जा जी|खी खू खे खो|गा गी गू गे|गो सा सी सू|से सो दा दी|दू थ झ ञ|दे दो च ची'.split('|').map(s=>s.split(' '));
const avk=K=>[...AV(K).map(r=>[r.c[0].s,r.c[1].s]),['नक्षत्र पाया',PAYA(K.moon.nak)]];
let SAY=false;
function KX(K){const G=grah(K,SAY),sec=(h,r)=>`<h3 style="margin-top:14px">${h}</h3>${table(r)}`;
 $('#kinfo').innerHTML=`<p class="nt">${esc(K.place)} (${dv(K.lat)}°, ${dv(K.lon)}°)<br>${esc(fd(K.date))}, ${dv(K.time)}</p>`+
 sec('सारांश',[['राशी',K.janmaRashi],['नाम',GM.avak(K).nama],['लग्न',AS.names.rashi[K.lagna.rashi]+' '+dg(K.lagna.deg)],...doshas(K)])+sec('पंचांग',birthP(K))+sec('अवकहडा चक्र',avk(K))+
 `<div class="row" style="margin-top:14px"><button type="button" class="mt${SAY?'':' on'}" data-s="0">निरायण</button><button type="button" class="mt${SAY?' on':''}" data-s="1">सायन</button></div><table class="tb"><tr><th>ग्रह</th><th>राशी, अंश</th><th>नक्षत्र, पद</th></tr>${G.map(g=>`<tr><td>${g.n}</td><td>${g.r} ${g.d}</td><td>${g.nk}</td></tr>`).join('')}</table><p class="nt">* वक्री, ^ अस्त. अयनांश: लाहिरी ${dg(K.ayanamsa)}. राहू-केतू सरासरी नोड.</p>`+sec('गोचर',gochar(K))}
$('#kinfo').onclick=e=>{const b=e.target.closest('[data-s]');if(b){SAY=b.dataset.s=='1';KX(KC)}};
/* जन्मकुंडली पर्ची */
function KB(z){const t=(k,rows,c=[.42,.58],s=10)=>({k,t:rows.map(([l,v])=>({c:[{s:l,i:0},{s:v,i:0}]})),c,z:z-s}),b=[{k:'मथळा',t:[{inv:1,c:[{s:'जन्मकुंडली',a:'c',z:z-2,i:0}]}],c:[1]}],K=KC;if(!K)return b;
 const hc=s=>({s,z:z-14,i:0}),g={g:8};
 b.push(g,t('जन्म तपशील',[['नाव',K.name||'-'],['तारीख',fd(K.date)],['वेळ',ft(K.time)],['गाव',K.place]],[.26,.74],8),g,t('दोष',doshas(K),[.58,.42],8),g,{k:'कुंडली चार्ट',ch:K},g,
 {k:'ग्रह तक्ता',t:[{th:1,c:[hc('ग्रह'),hc('राशी'),hc('अंश'),hc('नक्षत्र')]},...grah(K,SAY).map(p=>({c:[p.n,p.r,p.d,p.nk].map(s=>({s,i:0}))}))],c:[.23,.2,.23,.34],z:z-14,pd:3},g,
 t('रास व नक्षत्र',[['लग्न रास',AS.names.rashi[K.lagna.rashi]],['जन्म रास',K.janmaRashi],['जन्म नक्षत्र',K.janmaNak+' - चरण '+dv(K.moon.pada)]],undefined,8),g,
 t('पंचांग तपशील',birthP(K),undefined,12),g,t('अवकहडा',avk(K),undefined,12),g,t('गोचर',gochar(K),[.36,.64],12),{g:4},{k:'अयनांश',s:'अयनांश: लाहिरी '+dg(K.ayanamsa),z:18,b:1,n:1});return b}

/* ---------- पर्चीत काय हवे ---------- */
const OFF=new Set();let PS='';
function PT(bl){const lab=b=>b.k||b.bar||(b.ch?'चार्ट':b.li?b.li.n:b.s?b.s:b.t?(b.t[0].th||b.t[0].inv?b.t[0].c.map(c=>c.s):b.t.map(r=>r.c[0].s)).filter(Boolean).join(', '):'');
 const names=['शीर्षलेख'],keep=bl.filter(b=>{const l=String(lab(b)).split('\n')[0].slice(0,26);if(!l)return true;if(!names.includes(l))names.push(l);return!OFF.has(cur+'|'+l)});
 const html=names.map(l=>`<label class="pk"><input type="checkbox" data-k="${esc(l)}"${OFF.has(cur+'|'+l)?'':' checked'}> ${esc(l)}</label>`).join('');
 if(cur+html!=PS){PS=cur+html;$('#parts').innerHTML='<p class="nt">पर्चीत काय हवे? टिक काढल्यास तो भाग छापला जाणार नाही.</p>'+html}return keep}
$('#parts').onchange=e=>{const k=cur+'|'+e.target.dataset.k;e.target.checked?OFF.delete(k):OFF.add(k);PS='';upd()};

/* ---------- जोडणी ---------- */
$('#syp').onclick=()=>{SY--;rSan()};$('#syn').onclick=()=>{SY++;rSan()};
$('#shd').value=todayS();$('#shd').oninput=rSh;$('#shm').onclick=()=>{$('#shd').value=plusD($('#shd').value,-1);rSh()};$('#shn').onclick=()=>{$('#shd').value=plusD($('#shd').value,1);rSh()};
$('#shp').innerHTML=AS.places.map((p,i)=>`<option value="${i}">${esc(p.n)}</option>`).join('');$('#shp').onchange=()=>{LST.set('sn_place',+$('#shp').value);rSh()};
$('#cmp').onclick=()=>shiftM(-1);$('#cmn').onclick=()=>shiftM(1);$('#cgrid').onclick=e=>{const b=e.target.closest('[data-d]');if(b){CD=b.dataset.d;rCal()}};
window.OPENS=id=>{if(id=='san')rSan();if(id=='shubh'){$('#shp').value=LST.get('sn_place',0);rSh()}if(id=='cal')rCal()};
const setView=g=>{$('#home').classList.toggle('grid',g);$('#vw').textContent=g?'☰ लिस्ट':'▦ ग्रिड'};
$('#vw').onclick=()=>{const g=!$('#home').classList.contains('grid');LST.set('sn_grid',g);setView(g)};setView(LST.get('sn_grid',false));
go('home');
