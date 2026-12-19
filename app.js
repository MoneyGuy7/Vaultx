'use strict';
/* VaultX – trading app. */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const D=864e5,H=36e5,M5=3e5,KEY='vaultx_v1';
const nf=(n,d=2)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=n=>(n<0?'-$':'$')+nf(Math.abs(n)),sg=n=>(n<0?'-$':'+$')+nf(Math.abs(n)),pc=n=>(n<0?'':'+')+nf(n)+'%';
const pr=p=>p>=1?usd(p):'$'+p.toFixed(p<.001?8:p<.1?5:4);
const qf=q=>q>=1?nf(q,4):q.toFixed(8),cls=n=>n>=0?'up':'dn',r8=x=>Math.round(x*1e8)/1e8;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=s=>{const n=parseFloat(String(s).replace(/[$,\s]/g,''));return isFinite(n)?n:NaN};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
const BASE=[['Bitcoin','BTC',97000,.028],['Ethereum','ETH',3400,.035],['Solana','SOL',190,.05],['XRP','XRP',2.3,.05],['Dogecoin','DOGE',.38,.06],['Cardano','ADA',1.05,.05],['Avalanche','AVAX',41,.055],['Chainlink','LINK',24,.05],['Polkadot','DOT',7.8,.05],['Litecoin','LTC',105,.04],['Stellar','XLM',.4,.055],['Toncoin','TON',5.6,.05],['Sui','SUI',3.9,.07],['Shiba Inu','SHIB',.000024,.06],['Bitcoin Cash','BCH',480,.045],['Monero','XMR',205,.04],['Cosmos','ATOM',8.4,.05],['Near Protocol','NEAR',5.5,.06],['Thorium','THOR',2.1,.08]];

/* ---------- state & market engine ---------- */
let S,CH=null,HI=null,upd=null,SU=null,TD=0;
const ST={v:'home',a:null,prev:'home',rg:{h:'1D',a:'1D'},sort:'val',filt:'all',q:''};
const fresh=(start=40000000)=>({name:'Investor',start,cash:start,goal:start*2,hold:{},tx:[],real:0,created:Date.now(),T:[],P:{},assets:BASE.map(b=>({id:b[1],n:b[0],t:b[1],vol:b[3],base:b[2]}))});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.T&&s.assets?s:null}catch(e){return null}};
// price move: small gaussian noise, mild positive drift, rare 3x jumps; dt in days
const mv=(p,vol,dt)=>{let z=gauss();if(Math.random()<Math.min(.03,dt*.03))z*=3;return +(p*Math.exp(.0007*dt+vol*Math.sqrt(dt)*z)).toPrecision(8)};
const stepFor=r=>r>14*D?D:r>D?H:M5;
function walk(vol,target){const a=[1];for(let i=1;i<S.T.length;i++)a.push(mv(a[i-1],vol,(S.T[i]-S.T[i-1])/D));const k=target/a.at(-1);return a.map(x=>+(x*k).toPrecision(8))}
function genMarket(){const now=Date.now();let t=now-730*D;S.T=[t];while(now-t>M5/2){t+=Math.min(stepFor(now-t),now-t);S.T.push(t)}S.P={};S.assets.forEach(a=>S.P[a.id]=walk(a.vol,a.base))}
function catchUp(){const now=Date.now();let t=S.T.at(-1);while(now-t>M5){const st=Math.min(stepFor(now-t),now-t);t+=st;S.T.push(t);S.assets.forEach(a=>{const p=S.P[a.id];p.push(mv(p.at(-1),a.vol,st/D))})}}
function tick(){const now=Date.now(),n=S.T.length,nw=now-S.T[n-2]>=M5,dt=Math.min(10,Math.max(3,(now-S.T[n-1])/1e3))*30/86400;
 S.assets.forEach(a=>{const p=S.P[a.id],v=mv(p[n-1],a.vol,dt);nw?p.push(v):p[n-1]=v});nw?S.T.push(now):S.T[n-1]=now}
const AS=id=>S.assets.find(a=>a.id==id),cur=id=>S.P[id].at(-1);
const ix=t=>{let a=0,b=S.T.length-1;while(a<b){const m=(a+b)>>1;S.T[m]<t?a=m+1:b=m}return a};
const chg=id=>{const p=S.P[id][ix(Date.now()-D)],c=cur(id);return[c-p,(c/p-1)*100]};
const mktv=()=>Object.entries(S.hold).reduce((s,[k,h])=>s+h.q*cur(k),0),inv=()=>Object.values(S.hold).reduce((s,h)=>s+h.cost,0),val=()=>S.cash+mktv();
const RM={'1D':D,'1W':7*D,'1M':30*D,'3M':91*D,'1Y':365*D,'ALL':0};
// portfolio history = replay of trades against each asset's own price history
function series(ms){const i0=ms?ix(Date.now()-ms):0,out=[],q={};let cash=S.start,k=0;
 for(let i=0;i<S.T.length;i++){for(;k<S.tx.length&&S.tx[k].ts<=S.T[i];k++){const x=S.tx[k],b=x.side=='buy';cash+=b?-x.amt:x.amt;q[x.id]=(q[x.id]||0)+(b?x.q:-x.q)}
  if(i>=i0)out.push([S.T[i],cash+Object.keys(q).reduce((s,id)=>s+q[id]*S.P[id][i],0)])}return out}
const apts=(id,ms)=>{const i0=ms?ix(Date.now()-ms):0;return S.T.slice(i0).map((t,j)=>[t,S.P[id][i0+j]])};
const fd=(t,r)=>new Date(t).toLocaleString('en-US',r=='1D'||r=='1W'?{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}:{month:'short',day:'numeric',year:'numeric'});

/* ---------- charts ---------- */
function drawChart(){const{cv,c,pts,col}=CH,dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||!pts.length)return;
 if(cv.width!=Math.round(w*dpr)||cv.height!=Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 let mn=Infinity,mx=-Infinity;for(const p of pts){if(p[1]<mn)mn=p[1];if(p[1]>mx)mx=p[1]}
 const pad=(mx-mn)*.1||Math.abs(mx)*.01||1;mn-=pad;mx+=pad;const n=pts.length,X=i=>8+i/(n-1||1)*(w-16),Y=v=>12+(1-(v-mn)/(mx-mn))*(h-24);
 const ln=new Path2D();ln.moveTo(X(0),Y(pts[0][1]));
 for(let i=1;i<n;i++){const x0=X(i-1),y0=Y(pts[i-1][1]);ln.quadraticCurveTo(x0,y0,(x0+X(i))/2,(y0+Y(pts[i][1]))/2)}ln.lineTo(X(n-1),Y(pts[n-1][1]));
 const fl=new Path2D(ln);fl.lineTo(X(n-1),h);fl.lineTo(X(0),h);fl.closePath();
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,col+'40');g.addColorStop(1,col+'00');c.fillStyle=g;c.fill(fl);
 c.lineWidth=2;c.lineJoin='round';c.strokeStyle=col;c.stroke(ln);
 const i=CH.act==null?n-1:CH.act,x=X(i),y=Y(pts[i][1]);
 if(CH.act!=null){c.strokeStyle='#9aa1ab';c.lineWidth=1;c.beginPath();c.moveTo(x,6);c.lineTo(x,h-6);c.stroke()}
 c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,5,0,6.2832);c.fill();c.stroke()}
function plot(pts,paint){const col=pts.at(-1)[1]>=pts[0][1]?'#0a9d56':'#e03b3b';
 if(!CH){const cv=$('#cv');CH={cv,c:cv.getContext('2d'),act:null,rs:()=>drawChart(),destroy(){removeEventListener('resize',CH.rs)}};
  const at=e=>{const r=cv.getBoundingClientRect(),t=e.touches&&e.touches[0]||e;CH.act=Math.max(0,Math.min(CH.pts.length-1,Math.round((t.clientX-r.left-8)/(r.width-16)*(CH.pts.length-1))));HI=CH.act;CH.paint();drawChart()};
  const off=()=>{CH.act=HI=null;CH.paint();drawChart()};
  cv.addEventListener('mousemove',at);cv.addEventListener('touchstart',at,{passive:true});cv.addEventListener('touchmove',at,{passive:true});
  ['mouseleave','touchend','touchcancel'].forEach(ev=>cv.addEventListener(ev,off));addEventListener('resize',CH.rs)}
 CH.pts=pts;CH.paint=paint;CH.col=col;CH.act=HI=HI!=null&&HI<pts.length?HI:null;drawChart();paint()}

/* ---------- ui helpers ---------- */
const hue=s=>[...s].reduce((h,c)=>h*31+c.charCodeAt(0),7)%360;
const LG=t=>[`https://assets.coincap.io/assets/icons/${t.toLowerCase()}@2x.png`,`https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@0.18.1/128/color/${t.toLowerCase()}.png`];
const ic=a=>{const l=a.custom?'':LG(a.t);return`<i class="ic" style="background:hsl(${hue(a.t)} 45% 42%)">${esc(a.ic||a.t.slice(0,3))}${l?`<img alt="" src="${l[0]}" data-f="${l[1]}" onerror="lf(this)">`:''}</i>`};
window.lf=i=>{if(i.dataset.f){i.src=i.dataset.f;i.dataset.f=''}else i.remove()};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(()=>t.classList.remove('on'),2600)};
const sheet=h=>{const s=$('#sh');s.innerHTML=`<div class="bk"></div><div class="pn">${h}</div>`;s.offsetHeight;s.classList.add('on');$('.bk').onclick=close};
const close=()=>{$('#sh').classList.remove('on');SU=null};
function form(t,f,ok,fn,note=''){sheet(`<h3>${t}</h3>${note?`<p class="mut sm" style="margin:-6px 0 12px">${note}</p>`:''}${f.map(x=>`<label class="fl">${x.l}<input name="${x.k}" value="${esc(x.v??'')}" ${x.m?`inputmode="${x.m}"`:''} ${x.max?`maxlength="${x.max}"`:''} autocomplete="off"></label>`).join('')}<div class="er" id="er"></div><button class="pri" id="ok">${ok}</button>`);
 $('#ok').onclick=()=>{const o={};$$('#sh input').forEach(i=>o[i.name]=i.value.trim());const e=fn(o);if(e)$('#er').textContent=e;else close()}}
const ask=(t,m,lbl,fn)=>{sheet(`<h3>${t}</h3><p class="mut">${m}</p><div class="btns"><button id="c">Cancel</button><button class="dng" id="o">${lbl}</button></div>`);$('#c').onclick=close;$('#o').onclick=()=>{close();fn()}};
const hdr=()=>`<header class="top"><b class="logo">VaultX</b></header>`;
const rangeBar=k=>`<div class="rg">${Object.keys(RM).map(r=>`<button data-r="${r}" class="${ST.rg[k]==r?'on':''}">${r}</button>`).join('')}</div>`;
const bindRg=k=>$$('.rg button').forEach(b=>b.onclick=()=>{ST.rg[k]=b.dataset.r;HI=null;$$('.rg button').forEach(x=>x.classList.toggle('on',x==b));upd()});
const arow=a=>{const c=chg(a.id);return`<button class="row" data-id="${a.id}">${ic(a)}<div class="gr"><b>${esc(a.n)}</b><span class="mut">${a.t}</span></div><div class="rt"><b>${pr(cur(a.id))}</b><span class="${cls(c[1])}">${pc(c[1])}</span></div></button>`};
const bindRows=()=>$$('.row[data-id]').forEach(r=>r.onclick=()=>go('asset',r.dataset.id));
const chipBar=(items,key)=>`<div class="chips">${items.map(([k,l])=>`<button data-k="${k}" class="${ST[key]==k?'on':''}">${l}</button>`).join('')}</div>`;
const bindChips=(key,fn)=>$$('.chips button').forEach(b=>b.onclick=()=>{ST[key]=b.dataset.k;$$('.chips button').forEach(x=>x.classList.toggle('on',x==b));fn()});

/* ---------- views ---------- */
const V={};
const editGoal=()=>form('Portfolio goal',[{k:'g',l:'Target portfolio value (USD)',v:S.goal,m:'decimal'}],'Save goal',o=>{const n=num(o.g);if(!(n>0&&n<1e12))return'Enter a target greater than zero.';S.goal=n;save();render()});
V.home=()=>{$('#v').innerHTML=hdr()+`<section class="hero"><div class="lbl">Total portfolio value</div><div class="big" id="big"></div><div class="sub" id="sub"></div></section><div class="cw"><canvas id="cv"></canvas></div>${rangeBar('h')}<div class="grid" id="st"></div><div class="card" id="goal"></div><div id="hl"></div><h3 style="margin:18px 0 2px">Markets</h3><div id="mk"></div>`;bindRg('h');
 upd=()=>{const r=ST.rg.h;TD=series(D)[0][1];
  plot(series(RM[r]),()=>{const p=CH.pts,h=p[HI]||p.at(-1);$('#big').textContent=usd(h[1]);
   if(HI!=null){const d=h[1]-p[0][1];$('#sub').innerHTML=`<span class="${cls(d)}">${sg(d)} (${pc(d/p[0][1]*100)})</span> <span class="mut">${fd(h[0],r)}</span>`}
   else{const d=val()-TD;$('#sub').innerHTML=`<span class="${cls(d)}">${sg(d)} (${pc(d/TD*100)})</span> <span class="mut">Today</span>`}});
  const t=val()-S.start,u=mktv()-inv();
  $('#st').innerHTML=[['Total return',`<span class="${cls(t)}">${sg(t)} (${pc(t/S.start*100)})</span>`],['Available cash',usd(S.cash)],['Invested value',usd(mktv())],['Realized P&amp;L',`<span class="${cls(S.real)}">${sg(S.real)}</span>`]].map(([l,v])=>`<div class="card"><span class="mut sm">${l}</span><b>${v}</b></div>`).join('');
  const v=val(),g=S.goal,pct=Math.min(100,Math.max(0,v/g*100));
  $('#goal').innerHTML=`<div class="rw"><b>Investment goal</b><button class="lk" id="eg">Edit goal</button></div><div class="gl">${usd(v)} <span class="mut">of ${usd(g)}</span></div><div class="bar"><i style="width:${pct}%"></i></div><div class="rw mut sm"><span>${nf(pct,1)}% complete</span><span>${v>=g?'Goal reached':usd(g-v)+' remaining'}</span></div>`;$('#eg').onclick=editGoal;
  $('#hl').innerHTML=Object.keys(S.hold).length?'':`<div class="empty">You haven't bought anything yet.<br>Your ${usd(S.cash)} of cash is ready.<br><button class="sec" id="fa">Find an asset</button></div>`;const f=$('#fa');if(f)f.onclick=()=>go('search');$('#mk').innerHTML=S.assets.slice(0,8).map(arow).join('');bindRows()};upd()};

const newAsset=(pre={})=>form('Create custom asset',[{k:'n',l:'Asset name',v:pre.n,max:30},{k:'t',l:'Ticker (2-6 letters or numbers)',v:pre.t,max:6},{k:'p',l:'Starting price (USD)',m:'decimal'},{k:'i',l:'Icon or initials (optional)',max:3}],'Create asset',o=>{
 const t=o.t.toUpperCase(),p=num(o.p);if(!o.n)return'Enter a name.';if(!/^[A-Z0-9]{2,6}$/.test(t))return'Ticker must be 2-6 letters or numbers.';if(S.assets.some(a=>a.t==t))return'That ticker already exists.';if(!(p>0&&p<1e9))return'Enter a starting price greater than zero.';
 const a={id:t,n:o.n,t,vol:.06,base:p,custom:1,ic:o.i};S.assets.push(a);S.P[t]=walk(a.vol,p);save();ST.q='';toast(o.n+' created');go('asset',t)},'Custom assets get their own price history and are fully tradable.');
V.search=()=>{$('#v').innerHTML=hdr()+`<h1>Search</h1><div class="sb"><input id="q" type="search" placeholder="Search name or ticker" value="${esc(ST.q)}" autocomplete="off"></div><div class="ls" id="ls"></div><button class="sec" id="ca">Create custom asset</button>`;
 upd=()=>{const q=ST.q.toLowerCase().trim(),l=S.assets.filter(a=>!q||a.n.toLowerCase().includes(q)||a.t.toLowerCase().includes(q));
  if(q)l.sort((a,b)=>b.t.toLowerCase().startsWith(q)-a.t.toLowerCase().startsWith(q));
  $('#ls').innerHTML=l.length?l.map(arow).join(''):`<div class="empty">No asset matches "${esc(ST.q)}".<br><button class="sec" id="cn">Create it as a custom asset</button></div>`;bindRows();const c=$('#cn');if(c)c.onclick=()=>newAsset(/^[A-Za-z0-9]{2,6}$/.test(ST.q)?{t:ST.q.toUpperCase()}:{n:ST.q})};
 $('#q').oninput=e=>{ST.q=e.target.value;upd()};$('#ca').onclick=()=>newAsset();upd()};

V.asset=()=>{const a=AS(ST.a);$('#v').innerHTML=`<header class="top"><button class="bk2" id="bk">‹ Back</button></header><div class="ah">${ic(a)}<div><b>${esc(a.n)}</b><div class="mut">${a.t}</div></div></div><div class="big" id="big"></div><div class="sub" id="sub"></div><div class="cw"><canvas id="cv"></canvas></div>${rangeBar('a')}<div class="card" id="pos"></div><div class="card" id="stt"></div><div class="ba"><button class="buy" id="b1">Buy</button><button class="sell" id="b2">Sell</button></div>`;
 $('#bk').onclick=()=>go(ST.prev);bindRg('a');$('#b1').onclick=()=>trade(a.id,'buy');$('#b2').onclick=()=>trade(a.id,'sell');
 upd=()=>{const r=ST.rg.a,id=a.id,h=S.hold[id];
  plot(apts(id,RM[r]),()=>{const p=CH.pts,x=p[HI]||p.at(-1);$('#big').textContent=pr(x[1]);
   if(HI!=null){const d=x[1]-p[0][1];$('#sub').innerHTML=`<span class="${cls(d)}">${sg(d)} (${pc(d/p[0][1]*100)})</span> <span class="mut">${fd(x[0],r)}</span>`}
   else{const c=chg(id);$('#sub').innerHTML=`<span class="${cls(c[0])}">${c[0]<0?'-':'+'}${pr(Math.abs(c[0]))} (${pc(c[1])})</span> <span class="mut">Today</span>`}});
  if(h){const v=h.q*cur(id),u=v-h.cost;$('#pos').innerHTML=`<b>Your position</b>`+[['Holdings',`${qf(h.q)} ${a.t}`],['Market value',usd(v)],['Average purchase price',pr(h.cost/h.q)],['Unrealized P&amp;L',`<span class="${cls(u)}">${sg(u)} (${pc(u/h.cost*100)})</span>`]].map(([l,x])=>`<div class="rw"><span class="mut">${l}</span><span>${x}</span></div>`).join('')}
  else $('#pos').innerHTML=`<b>Your position</b><p class="mut" style="margin-top:6px">You don't own any ${a.t} yet. Tap Buy to get started.</p>`;
  const rg=ms=>{const v=apts(id,ms).map(p=>p[1]);return[Math.min(...v),Math.max(...v)]},d=rg(D),y=rg(365*D);
  $('#stt').innerHTML='<b>Statistics</b>'+[['24h low',pr(d[0])],['24h high',pr(d[1])],['52-week low',pr(y[0])],['52-week high',pr(y[1])]].map(([l,x])=>`<div class="rw"><span class="mut">${l}</span><span>${x}</span></div>`).join('');
  $('#b2').disabled=!h};upd()};

V.portfolio=()=>{$('#v').innerHTML=hdr()+`<h1>Portfolio</h1><div class="card" id="sm"></div>${chipBar([['val','Largest value'],['gain','Biggest gain'],['loss','Biggest loss'],['az','A–Z']],'sort')}<div id="ls"></div>`;
 upd=()=>{const t=mktv()-inv();$('#sm').innerHTML=`<div class="lbl">Total account value</div><div class="big" style="font-size:32px">${usd(val())}</div>`+[['Available cash',usd(S.cash)],['Invested value',usd(mktv())],['Unrealized P&amp;L',`<span class="${cls(t)}">${sg(t)}</span>`],['Realized P&amp;L',`<span class="${cls(S.real)}">${sg(S.real)}</span>`]].map(([l,x])=>`<div class="rw"><span class="mut">${l}</span><b>${x}</b></div>`).join('');
  const l=Object.entries(S.hold).map(([id,h])=>{const v=h.q*cur(id),g=v-h.cost;return{a:AS(id),h,v,g,gp:g/h.cost*100}});
  l.sort({val:(a,b)=>b.v-a.v,gain:(a,b)=>b.g-a.g,loss:(a,b)=>a.g-b.g,az:(a,b)=>a.a.n.localeCompare(b.a.n)}[ST.sort]);
  $('#ls').innerHTML=l.length?l.map(x=>`<button class="row" data-id="${x.a.id}">${ic(x.a)}<div class="gr"><b>${esc(x.a.n)}</b><span class="mut">${qf(x.h.q)} ${x.a.t}<br>Price ${pr(cur(x.a.id))}, avg ${pr(x.h.cost/x.h.q)}</span></div><div class="rt"><b>${usd(x.v)}</b><span class="${cls(x.g)}">${sg(x.g)}<br>${pc(x.gp)}</span></div></button>`).join(''):`<div class="empty">No holdings yet.<br>Buy your first asset to see it here.<br><button class="sec" id="fa">Find an asset</button></div>`;bindRows();const f=$('#fa');if(f)f.onclick=()=>go('search')};
 bindChips('sort',upd);upd()};

V.activity=()=>{$('#v').innerHTML=hdr()+`<h1>Activity</h1>${chipBar([['all','All'],['buy','Buys'],['sell','Sells']],'filt')}<div id="ls"></div>`;
 upd=()=>{const l=S.tx.filter(x=>!x.hid&&(ST.filt=='all'||x.side==ST.filt)).reverse();
  $('#ls').innerHTML=l.length?l.map(x=>{const a=AS(x.id)||{n:x.id,t:x.id},b=x.side=='buy';return`<div class="row"><span class="tag ${x.side}">${b?'+':'−'}</span><div class="gr"><b>${b?'Bought':'Sold'} ${esc(a.n)}</b><span class="mut">${new Date(x.ts).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}</span></div><div class="rt"><b class="${b?'up':cls(x.pl)}">${usd(x.amt)}</b><span class="mut">${qf(x.q)} ${a.t} at ${pr(x.p)}</span>${b?'':`<br><span class="${cls(x.pl)}">Realized ${sg(x.pl)}</span>`}</div></div>`}).join(''):`<div class="empty">${S.tx.some(x=>!x.hid)?'No '+(ST.filt=='buy'?'buys':'sells')+' yet.':'No transactions yet.<br>Your buys and sells will appear here.'}</div>`};
 bindChips('filt',upd);upd()};

V.profile=()=>{const v=val(),t=v-S.start,row=(l,x)=>`<div class="rw"><span class="mut">${l}</span><b>${x}</b></div>`;
 $('#v').innerHTML=hdr()+`<h1>Profile</h1><div class="card"><div class="pf"><i class="ic lg" id="av" style="background:#14181f">${esc((S.name[0]||'V').toUpperCase())}</i><input id="nm" value="${esc(S.name)}" maxlength="24" aria-label="Account name"></div>${row('Account value',usd(v))}${row('Available cash',usd(S.cash))}${row('Starting balance',usd(S.start))}${row('Total return',`<span class="${cls(t)}">${sg(t)} (${pc(t/S.start*100)})</span>`)}${row('Realized P&amp;L',`<span class="${cls(S.real)}">${sg(S.real)}</span>`)}${row('Goal',usd(S.goal))}</div>
 <div class="card"><button class="set" id="s1">Edit portfolio goal<small>Currently ${usd(S.goal)}</small></button><button class="set" id="s2">Change starting cash<small>Resets your account with a new balance</small></button><button class="set d" id="s3">Clear transaction history<small>Hides past activity; holdings and P&amp;L are kept</small></button><button class="set d" id="s4">Reset market data<small>Generates new price histories for every asset</small></button><button class="set d" id="s5">Reset account<small>Restores ${usd(S.start)} cash and removes all holdings</small></button></div>
 <p class="mut sm">VaultX is a trading simulator. No real funds are used.</p>`;
 $('#nm').oninput=e=>{S.name=e.target.value||'Investor';$('#av').textContent=(S.name[0]||'V').toUpperCase();save()};
 $('#s1').onclick=editGoal;
 $('#s2').onclick=()=>form('Starting cash',[{k:'c',l:'New starting cash (USD)',v:S.start,m:'decimal'}],'Continue',o=>{const n=num(o.c);if(!(n>=1&&n<=1e9))return'Enter an amount between $1 and $1,000,000,000.';setTimeout(()=>ask('Reset account?',`Your holdings and history will be erased and your cash set to ${usd(n)}.`,'Reset account',()=>resetAcct(n)),0)});
 $('#s3').onclick=()=>ask('Clear transaction history?','Past activity will be hidden. Your holdings, cost basis and realized P&L are not changed.','Clear history',()=>{S.tx.forEach(x=>x.hid=1);save();toast('Transaction history cleared');render()});
 $('#s4').onclick=()=>ask('Reset market data?','Every asset gets a brand new price history. Your holdings stay, but their values will change.','Reset market',()=>{genMarket();save();toast('Market data reset');render()});
 $('#s5').onclick=()=>ask('Reset account?',`Your holdings and history will be erased and your cash set back to ${usd(S.start)}.`,'Reset account',()=>resetAcct(S.start))};
function resetAcct(n){S.start=S.cash=n;S.hold={};S.tx=[];S.real=0;S.created=Date.now();save();toast('Account reset');render()}

/* ---------- trading ---------- */
function trade(id,side){const a=AS(id),h0=S.hold[id];if(side=='sell'&&!h0)return;let m='usd',all=false;const buy=side=='buy';
 sheet(`<div class="th"><h3>${buy?'Buy':'Sell'} ${esc(a.n)}</h3><span class="mut" id="tp"></span></div>${buy?'':`<div class="seg"><button data-m="usd" class="on">Dollars</button><button data-m="qty">${a.t}</button></div>`}<div class="amt"><span id="cu">$</span><input id="ai" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Amount"></div>
 <div class="chips">${(buy?['1000','10000','100000','Max']:['25%','50%','100%']).map(x=>`<button data-f="${x}">${buy&&x!='Max'?'$'+nf(+x,0):x}</button>`).join('')}</div><div class="sum" id="sm"></div><div class="er" id="er"></div><button class="pri ${side}" id="ok">${buy?'Confirm purchase':'Confirm sale'}</button>`);
 const setM=x=>{m=x;$$('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m==x));$('#cu').textContent=x=='usd'?'$':'';$('#ai').placeholder=x=='usd'?'0':'0 '+a.t};
 const calc=()=>{const p=cur(id),h=S.hold[id],raw=$('#ai').value.trim(),v=num(raw);let q=0,amt=0,err='';
  if(raw!==''){if(!(v>0))err='Enter an amount greater than zero.';
   else if(buy){amt=v;q=r8(v/p);if(amt<.01||q<=0)err='Amount is too small.';else if(amt>S.cash+1e-9)err='Amount exceeds your available cash of '+usd(S.cash)+'.'}
   else{q=all?h.q:m=='usd'?r8(v/p):r8(v);if(!all&&m=='usd'&&Math.abs(v-h.q*p)<.0051)q=h.q;if(q>h.q&&q<=h.q*1.000001)q=h.q;amt=q*p;if(q>h.q+1e-9)err='You only own '+qf(h.q)+' '+a.t+'.';else if(q<=0)err='Amount is too small.'}}
  const R=(l,x)=>`<div><span>${l}</span><span>${x}</span></div>`,ok=q>0&&!err;let s='';
  if(buy)s=R('Available cash',usd(S.cash))+R('Estimated quantity',(q?qf(q):'0')+' '+a.t)+R('Total cost',usd(amt))+R('Cash after order',usd(Math.max(0,S.cash-amt)));
  else{const pl=amt-q*(h.cost/h.q);s=R('Available quantity',qf(h.q)+' '+a.t)+R('Estimated quantity',(q?qf(q):'0')+' '+a.t)+R('Estimated proceeds',usd(amt))+R('Estimated profit/loss',`<b class="${cls(pl)}">${q?sg(pl):'$0.00'}</b>`)}
  $('#tp').textContent='Price '+pr(p);$('#sm').innerHTML=s;$('#er').textContent=err;$('#ok').disabled=!ok;return{q,amt,err,p,ok}};
 SU=calc;$('#ai').oninput=()=>{all=false;calc()};$$('.seg button').forEach(b=>b.onclick=()=>{setM(b.dataset.m);all=false;$('#ai').value='';calc()});
 $$('.chips button').forEach(b=>b.onclick=()=>{const f=b.dataset.f,i=$('#ai'),h=S.hold[id];all=false;
  if(buy)i.value=f=='Max'?(Math.floor(S.cash*100)/100).toFixed(2):f;else{setM('qty');const k=parseFloat(f)/100;all=k==1;i.value=all?h.q:r8(h.q*k)}calc()});
 $('#ok').onclick=()=>{const c=calc();if(!c.ok)return;exec(id,side,c.q,c.p,c.amt)};calc()}
function exec(id,side,q,p,amt){const a=AS(id);let h=S.hold[id],pl;
 if(side=='buy'){S.cash-=amt;h=S.hold[id]=h||{q:0,cost:0};h.q=r8(h.q+q);h.cost+=amt}
 else{const part=h.cost/h.q*q;pl=amt-part;S.cash+=amt;S.real+=pl;h.cost-=part;h.q=r8(h.q-q);if(h.q<=0)delete S.hold[id]}
 S.cash=Math.max(0,Math.round(S.cash*1e6)/1e6);S.real=Math.round(S.real*1e6)/1e6;
 SU=null;const now=Date.now();S.tx.push({id,side,ts:now,q,p,amt,pl});S.T[S.T.length-1]=Math.max(S.T.at(-1),now);save();render();
 sheet(`<div class="done"><div class="chk">✓</div><h3>${side=='buy'?'Purchase':'Sale'} complete</h3><p>${qf(q)} ${a.t} at ${pr(p)}</p><p><b style="font-size:26px">${usd(amt)}</b></p>${pl!=null?`<p class="${cls(pl)}">Realized ${sg(pl)}</p>`:''}<button class="pri" id="dn">Done</button></div>`);$('#dn').onclick=close}

/* ---------- navigation & boot ---------- */
const ICONS={home:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',portfolio:'<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M16 3.5A9 9 0 0 1 20.5 8H16z"/>',activity:'<path d="M4 6h16M4 12h16M4 18h10"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'};
$('#nav').innerHTML=Object.keys(ICONS).map(k=>`<button data-v="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${k[0].toUpperCase()+k.slice(1)}</button>`).join('');
$$('#nav button').forEach(b=>b.onclick=()=>{close();go(b.dataset.v)});
function render(){if(CH){CH.destroy();CH=null}HI=null;upd=null;V[ST.v]();$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==(ST.v=='asset'?ST.prev:ST.v)))}
function go(v,a){if(v=='asset'&&ST.v!='asset')ST.prev=ST.v;ST.v=v;ST.a=a;render();scrollTo(0,0)}
S=load();if(S)catchUp();else{S=fresh();genMarket()}save();render();
setInterval(()=>{tick();if(upd)upd();if(SU)SU()},3000);setInterval(save,10000);
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{catchUp();if(upd)upd()}});
