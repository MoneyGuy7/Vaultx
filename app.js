'use strict';
/* VaultX – demo crypto trading app. Balances, prices and trades are simulated. */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const D=864e5,H=36e5,M5=3e5,KEY='vaultx_v3',MKEY='vaultx_mkt3',SPEED=4,DRIFT=.006;
const nf=(n,d=2)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=n=>(n<0?'-$':'$')+nf(Math.abs(n)),sg=n=>(n<0?'-$':'+$')+nf(Math.abs(n));
const pc=n=>n==null||isNaN(n)?'–':(n<0?'':'+')+nf(n)+'%';
const pr=p=>p==null?'–':p>=1?usd(p):'$'+p.toFixed(p<1e-4?8:p<.01?6:4);
const cp=n=>n==null?'–':'$'+new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n);
const qf=q=>q.toLocaleString('en-US',{maximumFractionDigits:8}),cls=n=>n>=0?'up':'dn',r8=x=>Math.round(x*1e8)/1e8;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=s=>{const n=parseFloat(String(s).replace(/[$,\s]/g,''));return isFinite(n)?n:NaN};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
/* [ticker, name, price, volatility, circulating supply, max supply, category] */
const A0=[['BTC','Bitcoin',97000,.022,19.8e6,21e6,'Store of value'],['ETH','Ethereum',3400,.028,120.7e6,0,'Smart contracts'],['XRP','XRP',2.3,.04,57e9,100e9,'Payments'],['BNB','BNB',690,.03,145e6,0,'Exchange'],['SOL','Solana',190,.04,480e6,0,'Smart contracts'],['DOGE','Dogecoin',.38,.05,147e9,0,'Meme'],['ADA','Cardano',1.05,.045,36e9,45e9,'Smart contracts'],['TRX','TRON',.25,.035,86e9,0,'Smart contracts'],['AVAX','Avalanche',41,.05,410e6,720e6,'Smart contracts'],['LINK','Chainlink',24,.045,630e6,1e9,'Oracle'],['TON','Toncoin',5.6,.045,2.5e9,0,'Smart contracts'],['SHIB','Shiba Inu',.000024,.055,589e12,0,'Meme'],['DOT','Polkadot',7.8,.045,1.5e9,0,'Interoperability'],['SUI','Sui',3.9,.06,3e9,10e9,'Smart contracts'],['XLM','Stellar',.4,.05,31e9,50e9,'Payments'],['BCH','Bitcoin Cash',480,.04,19.8e6,21e6,'Payments'],['LTC','Litecoin',105,.04,75e6,84e6,'Payments'],['HBAR','Hedera',.3,.05,38e9,50e9,'Smart contracts'],['UNI','Uniswap',14,.05,600e6,1e9,'DeFi'],['NEAR','NEAR Protocol',5.5,.055,1.2e9,0,'Smart contracts'],['APT','Aptos',9.5,.055,470e6,0,'Smart contracts'],['ICP','Internet Computer',11,.05,470e6,0,'Smart contracts'],['ETC','Ethereum Classic',27,.045,150e6,210e6,'Smart contracts'],['XMR','Monero',205,.04,18.4e6,0,'Privacy'],['ATOM','Cosmos',8.4,.05,390e6,0,'Interoperability'],['FIL','Filecoin',5.5,.05,600e6,0,'Storage'],['IMX','Immutable',1.6,.06,1.6e9,2e9,'Gaming'],['ARB','Arbitrum',.8,.055,4e9,10e9,'Layer 2'],['OP','Optimism',1.9,.055,1.7e9,4.3e9,'Layer 2'],['VET','VeChain',.05,.05,73e9,86e9,'Supply chain'],['AAVE','Aave',330,.05,15e6,16e6,'DeFi'],['MKR','Maker',1500,.045,920e3,0,'DeFi'],['INJ','Injective',22,.06,98e6,100e6,'DeFi'],['RUNE','THORChain',5,.06,340e6,500e6,'DeFi'],['GRT','The Graph',.22,.055,9.6e9,0,'Data'],['ALGO','Algorand',.35,.05,8.3e9,10e9,'Smart contracts'],['STX','Stacks',2,.06,1.5e9,1.8e9,'Layer 2'],['SEI','Sei',.45,.065,5.6e9,10e9,'Smart contracts'],['TIA','Celestia',5.5,.065,850e6,0,'Modular'],['RENDER','Render',7,.06,520e6,0,'AI'],['FET','Fetch.ai',1.3,.065,2.6e9,2.7e9,'AI'],['THETA','Theta Network',2.2,.055,1e9,1e9,'Media'],['SAND','The Sandbox',.55,.06,2.1e9,3e9,'Gaming'],['MANA','Decentraland',.45,.06,1.9e9,0,'Gaming'],['AXS','Axie Infinity',6.5,.06,150e6,270e6,'Gaming'],['CRV','Curve DAO',.9,.06,1.3e9,0,'DeFi'],['LDO','Lido DAO',1.5,.055,890e6,1e9,'DeFi'],['SNX','Synthetix',2.2,.06,340e6,0,'DeFi'],['COMP','Compound',70,.05,6.7e6,10e6,'DeFi'],['1INCH','1inch',.4,.06,1.4e9,1.5e9,'DeFi'],['CHZ','Chiliz',.1,.06,8.9e9,8.9e9,'Fan tokens'],['FLOW','Flow',.8,.055,1.5e9,0,'Smart contracts'],['EOS','EOS',.7,.05,1.1e9,0,'Smart contracts'],['XTZ','Tezos',1.1,.05,1e9,0,'Smart contracts'],['NEO','Neo',14,.05,70e6,100e6,'Smart contracts'],['KAS','Kaspa',.12,.065,25e9,28.7e9,'Proof of work'],['PEPE','Pepe',.000021,.075,420e12,420e12,'Meme'],['BONK','Bonk',.00003,.08,77e12,88e12,'Meme'],['WIF','dogwifhat',2.3,.08,1e9,1e9,'Meme'],['FLOKI','FLOKI',.00015,.075,9.7e12,10e12,'Meme'],['JUP','Jupiter',.9,.07,1.4e9,10e9,'DeFi'],['ENA','Ethena',1.2,.07,3e9,15e9,'DeFi'],['PYTH','Pyth Network',.4,.065,5.7e9,10e9,'Oracle'],['ONDO','Ondo',1.4,.065,3.1e9,10e9,'Real-world assets'],['TAO','Bittensor',480,.06,8.5e6,21e6,'AI'],['EGLD','MultiversX',40,.055,28e6,31e6,'Smart contracts'],['QNT','Quant',105,.045,12e6,14.5e6,'Interoperability'],['CRO','Cronos',.22,.05,36e9,100e9,'Exchange'],['ZEC','Zcash',45,.055,16e6,21e6,'Privacy'],['DASH','Dash',35,.05,12e6,19e6,'Payments'],['KAVA','Kava',.5,.06,1.1e9,0,'DeFi'],['GALA','Gala',.04,.065,43e9,50e9,'Gaming'],['ENS','Ethereum Name Service',30,.055,34e6,100e6,'Identity'],['BAT','Basic Attention Token',.23,.05,1.5e9,1.5e9,'Advertising'],['ZIL','Zilliqa',.02,.06,17e9,21e9,'Smart contracts']];
const A=A0.map(a=>({id:a[0],n:a[1],t:a[0],base:a[2],vol:a[3],sup:a[4],max:a[5],cat:a[6],vf:.03+Math.random()*.05}));
const DEF={name:'Investor',start:0,tx:[],watch:['BTC','ETH','SOL','XRP','DOGE'],alerts:[],seeded:0,set:{theme:'system',range:'1D',refresh:5,hide:false,flip:false,compact:false}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY))||{};return{...DEF,...s,set:{...DEF.set,...s.set}}}catch(e){return{...DEF}}};
let S=load(),M=null,C={},L=[],G=null,CH=null,HI=null,SU=null,RT=0,timer=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},saveM=()=>{try{localStorage.setItem(MKEY,JSON.stringify(M))}catch(e){}};
const ST={v:'home',id:null,prev:'home',rg:S.set.range,q:'',filt:'all',tab:'pos',n:50};
const hide=s=>S.set.hide?'••••':s,money=n=>S.set.compact&&Math.abs(n)>=1e6?cp(n):usd(n);
const d24=c=>c.p24h,pcs=(c,k)=>c['p'+k];

/* ---------- market engine: random prices with an upward trend ---------- */
const stepFor=r=>r>14*D?D:r>D?H:M5;
const mv=(p,vol,dt)=>{let z=gauss();if(Math.random()<Math.min(.03,dt*.03))z*=3;return +(p*Math.exp(DRIFT*dt+vol*Math.sqrt(dt)*z)).toPrecision(7)};
function genMarket(){const now=Date.now();let t=now-730*D;const T=[t];while(now-t>M5/2){t+=Math.min(stepFor(now-t),now-t);T.push(t)}
 const n=T.length,sp=T[n-1]-T[0];M={T,P:{}};
 A.forEach(a=>{const ratio=2.5+Math.random()*12,rc=.2+Math.random()*.3,w=[0];for(let i=1;i<n;i++)w.push(w[i-1]+a.vol*.55*(now-T[i]<2*D?.4:1)*Math.sqrt((T[i]-T[i-1])/D)*gauss());
  M.P[a.id]=w.map((x,i)=>{const f=(T[i]-T[0])/sp,g=Math.max(0,1-(now-T[i])/(30*D));return +(a.base*Math.exp(x-w[n-1]*f-Math.log(ratio)*(1-f)-rc*(1-g))).toPrecision(7)})});saveM();build()}
function catchUp(){const now=Date.now();let t=M.T.at(-1);while(now-t>M5){const st=Math.min(stepFor(now-t),now-t);t+=st;M.T.push(t);A.forEach(a=>{const p=M.P[a.id];p.push(mv(p.at(-1),a.vol,st/D*SPEED))})}}
function tick(){const now=Date.now(),n=M.T.length,nw=now-M.T[n-2]>=M5,dt=Math.min(15,Math.max(1,(now-M.T[n-1])/1e3))*SPEED/86400;
 A.forEach(a=>{const p=M.P[a.id],v=mv(p[n-1],a.vol,dt);nw?p.push(v):p[n-1]=v});nw?M.T.push(now):M.T[n-1]=now;build()}
const ix=t=>{let a=0,b=M.T.length-1;while(a<b){const m=(a+b)>>1;M.T[m]<t?a=m+1:b=m}return a};
const LG=t=>[`https://assets.coincap.io/assets/icons/${t.toLowerCase()}@2x.png`,`https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@0.18.1/128/color/${t.toLowerCase()}.png`];
function build(){const now=Date.now(),i1=ix(now-D),i7=ix(now-7*D);C={};
 A.forEach(a=>{const p=M.P[a.id],c=p.at(-1),f=ms=>p[ix(now-ms)],pp=ms=>(c/f(ms)-1)*100,day=p.slice(i1),ath=Math.max(...p),mc=c*a.sup;
  const sp=p.slice(i7).filter((_,i)=>i%4==0);sp.push(c);
  C[a.id]={id:a.id,name:a.n,symbol:a.t,cat:a.cat,image:LG(a.t)[0],current_price:c,price_change_24h:c-f(D),p1h:pp(H),p24h:pp(D),p7d:pp(7*D),p30d:pp(30*D),p1y:pp(365*D),market_cap:mc,fully_diluted_valuation:a.max?c*a.max:null,total_volume:mc*a.vf,high_24h:Math.max(...day),low_24h:Math.min(...day),circulating_supply:a.sup,max_supply:a.max||null,ath,atl:Math.min(...p),ath_change_percentage:(c/ath-1)*100,sparkline_in_7d:{price:sp}}});
 L=Object.values(C).sort((a,b)=>b.market_cap-a.market_cap);L.forEach((c,i)=>c.market_cap_rank=i+1);
 const cap=L.reduce((s,c)=>s+c.market_cap,0);G={cap,chg:L.reduce((s,c)=>s+c.market_cap*c.p24h,0)/cap,btc:C.BTC.market_cap/cap*100,n:L.length}}
const RM={'1D':D,'1W':7*D,'1M':30*D,'3M':91*D,'1Y':365*D,'ALL':0};
const apts=(id,ms)=>{const i0=ms?ix(Date.now()-ms):0;return M.T.slice(i0).map((t,j)=>[t,M.P[id][i0+j]])};
const cash=()=>S.tx.reduce((s,x)=>s+(x.side=='buy'?-1:1)*x.q*x.p,S.start);
function all(){const m={};for(const x of S.tx){const h=m[x.id]||(m[x.id]={id:x.id,q:0,cost:0,real:0});
 if(x.side=='buy'){h.q+=x.q;h.cost+=x.q*x.p}else{const a=h.q?h.cost/h.q:0;h.real+=x.q*(x.p-a);h.cost-=a*x.q;h.q-=x.q}}return Object.values(m)}
const POS=()=>all().filter(h=>h.q>1e-9&&C[h.id]);
function tot(){let v=0,cost=0,day=0;POS().forEach(h=>{const c=C[h.id];v+=h.q*c.current_price;cost+=h.cost;day+=h.q*c.price_change_24h});const ca=cash(),acct=v+ca;
 return{v,cost,ca,acct,day,dp:acct-day?day/(acct-day)*100:0,gl:acct-S.start,real:all().reduce((s,h)=>s+h.real,0)}}
function series(ms){const i0=ms?ix(Date.now()-ms):0,out=[],q={};let ca=S.start,k=0;
 for(let i=0;i<M.T.length;i++){for(;k<S.tx.length&&S.tx[k].ts<=M.T[i];k++){const x=S.tx[k],b=x.side=='buy';ca+=b?-x.q*x.p:x.q*x.p;q[x.id]=(q[x.id]||0)+(b?x.q:-x.q)}
  if(i>=i0)out.push([M.T[i],ca+Object.keys(q).reduce((s,id)=>s+q[id]*M.P[id][i],0)])}return out}
/* demo portfolio: ~target value, bought in lots at historical prices so returns look natural */
function seed(target){S.tx=[];const W=[['BTC',.34],['ETH',.2],['SOL',.09],['XRP',.07],['BNB',.05],['DOGE',.04],['ADA',.03],['AVAX',.03],['LINK',.03],['SUI',.02],['LTC',.02],['TON',.02],['NEAR',.02]],sw=W.reduce((s,w)=>s+w[1],0),ca=target*(.06+Math.random()*.06);let spent=0;
 W.forEach(([id,w])=>{const c=C[id],val=(target-ca)*w/sw*(.85+Math.random()*.3),lots=2+(Math.random()*2|0);let rest=val;
  for(let i=0;i<lots;i++){const v=i==lots-1?rest:rest*(.3+Math.random()*.4);rest-=v;const ts=Date.now()-(20+Math.random()*680)*D,p=M.P[id][ix(ts)],q=r8(v/c.current_price);S.tx.push({id,sym:c.symbol,name:c.name,side:'buy',q,p,fee:0,ts});spent+=q*p}});
 S.tx.sort((a,b)=>a.ts-b.ts);S.start=Math.round((ca+spent)*100)/100;S.seeded=1;save()}
const randTarget=()=>Math.round(4e7*(.93+Math.random()*.14)*100)/100;
function checkAlerts(){S.alerts.forEach(a=>{const c=C[a.id];if(a.done||!c)return;const p=c.current_price;
 if(a.dir=='above'?p>=a.price:p<=a.price){a.done=Date.now();const m=`${c.name} is ${a.dir} ${pr(a.price)} (now ${pr(p)})`;toast(m);try{if(Notification.permission=='granted')new Notification('VaultX price alert',{body:m})}catch(e){}}});save()}

/* ---------- chart ---------- */
const cv_=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function drawChart(){const{cv,c,pts}=CH,dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 if(cv.width!=Math.round(w*dpr)||cv.height!=Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const col=cv_(pts.at(-1)[1]>=pts[0][1]?'--up':'--dn');
 let mn=Infinity,mx=-Infinity;for(const p of pts){if(p[1]<mn)mn=p[1];if(p[1]>mx)mx=p[1]}
 const pad=(mx-mn)*.1||Math.abs(mx)*.01||1;mn-=pad;mx+=pad;const n=pts.length,X=i=>8+i/(n-1||1)*(w-16),Y=v=>12+(1-(v-mn)/(mx-mn))*(h-24);
 c.beginPath();c.moveTo(X(0),Y(pts[0][1]));for(let i=1;i<n;i++)c.lineTo(X(i),Y(pts[i][1]));c.lineWidth=2;c.lineJoin='round';c.strokeStyle=col;c.stroke();
 const i=CH.act==null?n-1:CH.act,x=X(i),y=Y(pts[i][1]);
 if(CH.act!=null){c.strokeStyle=cv_('--mut');c.lineWidth=1;c.beginPath();c.moveTo(x,6);c.lineTo(x,h-6);c.stroke()}
 c.fillStyle=col;c.strokeStyle=cv_('--bg');c.lineWidth=2;c.beginPath();c.arc(x,y,5,0,6.2832);c.fill();c.stroke()}
function plot(pts,paint){const cv=$('#cv');if(!cv)return;
 if(!CH){CH={cv,c:cv.getContext('2d'),act:null,rs:()=>CH&&drawChart(),destroy(){removeEventListener('resize',CH.rs)}};
  const at=e=>{const r=cv.getBoundingClientRect(),t=e.touches&&e.touches[0]||e;CH.act=Math.max(0,Math.min(CH.pts.length-1,Math.round((t.clientX-r.left-8)/(r.width-16)*(CH.pts.length-1))));HI=CH.act;CH.paint();drawChart()};
  const off=()=>{CH.act=HI=null;CH.paint();drawChart()};
  cv.addEventListener('mousemove',at);cv.addEventListener('touchstart',at,{passive:true});cv.addEventListener('touchmove',at,{passive:true});
  ['mouseleave','touchend','touchcancel'].forEach(ev=>cv.addEventListener(ev,off));addEventListener('resize',CH.rs)}
 CH.pts=pts;CH.paint=paint;CH.act=HI=null;drawChart();paint()}
const fd=(t,r)=>new Date(t).toLocaleString('en-US',r=='1D'||r=='1W'?{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}:{month:'short',day:'numeric',year:'numeric'});
const spk=(a,w=64,h=26)=>{if(!a||a.length<2)return'';const mn=Math.min(...a),mx=Math.max(...a),d=mx-mn||1;
 return`<svg class="sp ${cls(a.at(-1)-a[0])}" width="${w}" height="${h}"><polyline points="${a.map((v,i)=>(i/(a.length-1)*w).toFixed(1)+','+(h-2-(v-mn)/d*(h-4)).toFixed(1)).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`};

/* ---------- ui helpers ---------- */
const hue=s=>[...s].reduce((h,c)=>h*31+c.charCodeAt(0),7)%360;
const ic=(c,s='')=>{const l=LG(c.symbol);return`<span class="ic ${s}" style="background:hsl(${hue(c.symbol)} 45% 42%);color:#fff">${esc(c.symbol.slice(0,3).toUpperCase())}<img loading="lazy" alt="" src="${l[0]}" data-f="${l[1]}" onerror="lf(this)"></span>`};
window.lf=i=>{if(i.dataset.f){i.src=i.dataset.f;i.dataset.f=''}else i.remove()};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(()=>t.classList.remove('on'),2800)};
const sheet=h=>{const s=$('#sh');s.innerHTML=`<div class="bk"></div><div class="pn">${h}</div>`;s.offsetHeight;s.classList.add('on');$('.bk').onclick=close};
const close=()=>{$('#sh').classList.remove('on');SU=null};
const ask=(t,m,l,fn)=>{sheet(`<h3>${t}</h3><p class="mut" style="margin-bottom:16px">${m}</p><div class="btns"><button id="c">Cancel</button><button class="dng" id="o">${l}</button></div>`);$('#c').onclick=close;$('#o').onclick=()=>{close();fn()}};
function form(t,f,ok,fn,note=''){sheet(`<h3>${t}</h3>${note?`<p class="mut sm" style="margin:-6px 0 12px">${note}</p>`:''}${f.map(x=>`<label class="fl">${x.l}<input name="${x.k}" value="${esc(x.v??'')}" inputmode="${x.m||'text'}" autocomplete="off"></label>`).join('')}<div class="er" id="er"></div><button class="pri" id="ok">${ok}</button>`);
 $('#ok').onclick=()=>{const o={};$$('#sh input').forEach(i=>o[i.name]=i.value.trim());const e=fn(o);if(e)$('#er').textContent=e;else close()}}
const live=()=>`<div class="live s-live" id="lv"><i></i>Markets open · ${new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</div>`;
const LOGO='<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#00b36b"/><path d="M8 10l8 13 8-13" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BELL='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';
const hdr=()=>`<header class="top"><div class="brand">${LOGO}VaultX</div>${live()}</header>`;
const rg=()=>`<div class="rg">${Object.keys(RM).map(r=>`<button data-r="${r}" class="${ST.rg==r?'on':''}">${r}</button>`).join('')}</div>`;
const chips=(items,key)=>`<div class="chips">${items.map(([k,l])=>`<button data-k="${k}" class="${ST[key]==k?'on':''}">${l}</button>`).join('')}</div>`;
const bind=()=>{$$('.row[data-id],.mc[data-id]').forEach(r=>r.onclick=()=>go('coin',r.dataset.id));
 $$('.rg button').forEach(b=>b.onclick=()=>{ST.rg=b.dataset.r;render()});const f=$('#fa');if(f)f.onclick=()=>go('markets')};
const crow=(c,i)=>`<button class="row" data-id="${c.id}">${i?`<span class="rk">${i}</span>`:''}${ic(c)}<div class="gr"><b>${esc(c.name)}</b><span class="mut">${c.symbol}</span></div>${spk(c.sparkline_in_7d.price)}<div class="rt"><b>${pr(c.current_price)}</b><span class="${cls(d24(c))}">${pc(d24(c))}</span></div></button>`;
const prow=h=>{const c=C[h.id],v=h.q*c.current_price;return`<button class="row" data-id="${c.id}">${ic(c)}<div class="gr"><b>${esc(c.name)}</b><span class="mut">${hide(qf(h.q))} ${c.symbol}</span></div>${spk(c.sparkline_in_7d.price)}<div class="rt"><b>${hide(money(v))}</b><span class="${cls(d24(c))}">${pc(d24(c))}</span></div></button>`};
const rw=(l,x)=>`<div class="rw"><span class="mut">${l}</span><b>${x}</b></div>`,gl=(n,b)=>`<span class="${cls(n)}">${hide(sg(n))}${b?' ('+pc(n/b*100)+')':''}</span>`;

/* ---------- views ---------- */
const V={};
V.home=()=>{const P=POS(),t=tot(),W=S.watch.map(i=>C[i]).filter(Boolean),top=L.slice(0,100).sort((a,b)=>d24(b)-d24(a)).slice(0,8);
 $('#v').innerHTML=hdr()+`<section class="hero"><div class="lbl">Investing</div><div class="big" id="big"></div><div class="sub" id="sub"></div></section><div class="cw"><canvas id="cv"></canvas></div>${rg()}
 <div class="grid">${[['Today',gl(t.day,t.acct-t.day)],['Total return',gl(t.gl,S.start)],['Buying power',hide(money(t.ca))],['Realized P&amp;L',gl(t.real)]].map(([l,x])=>`<div class="card"><span class="mut sm">${l}</span><b>${x}</b></div>`).join('')}</div>
 <h4>Crypto</h4>${P.length?P.sort((a,b)=>b.q*C[b.id].current_price-a.q*C[a.id].current_price).map(prow).join(''):'<div class="empty">You don\'t own any crypto yet.<button class="sec" id="fa">Browse markets</button></div>'}
 <h4>Top movers · 24h</h4><div class="mv">${top.map(c=>`<button class="mc" data-id="${c.id}">${ic(c,'sm2')}<b>${c.symbol}</b><span>${pr(c.current_price)}</span><br><span class="${cls(d24(c))}">${pc(d24(c))}</span></button>`).join('')}</div>
 <h4>Watchlist</h4>${W.length?W.map(c=>crow(c)).join(''):'<div class="empty">Tap ★ on any coin to add it here.</div>'}`;bind();
 plot(series(RM[ST.rg]),()=>{const p=CH.pts,h=p[HI]||p.at(-1),d=h[1]-p[0][1],v=HI!=null?h[1]:t.acct;$('#big').textContent=hide(money(v));
  $('#sub').innerHTML=HI!=null?`<span class="${cls(d)}">${hide(sg(d))} (${pc(d/(p[0][1]||1)*100)})</span> <span class="mut">${fd(h[0],ST.rg)}</span>`:`<span class="${cls(t.day)}">${hide(sg(t.day))} (${pc(t.dp)})</span> <span class="mut">Today</span>`})};

V.markets=()=>{const q=ST.q.toLowerCase().trim();let l=L;
 if(ST.filt=='gain')l=[...L].sort((a,b)=>d24(b)-d24(a));if(ST.filt=='loss')l=[...L].sort((a,b)=>d24(a)-d24(b));if(ST.filt=='watch')l=S.watch.map(i=>C[i]).filter(Boolean);
 if(q)l=L.filter(c=>c.name.toLowerCase().includes(q)||c.symbol.toLowerCase().includes(q)).sort((a,b)=>b.symbol.toLowerCase().startsWith(q)-a.symbol.toLowerCase().startsWith(q));
 $('#v').innerHTML=hdr()+`<h1>Markets</h1><div class="sb"><input id="q" type="search" placeholder="Search coins" value="${esc(ST.q)}" autocomplete="off"></div>${chips([['all','All coins'],['gain','Gainers'],['loss','Losers'],['watch','Watchlist']],'filt')}
 <div class="card"><div class="grid" style="margin:0"><div><span class="mut sm">Market cap</span><b>${cp(G.cap)}</b></div><div><span class="mut sm">24h change</span><b class="${cls(G.chg)}">${pc(G.chg)}</b></div><div><span class="mut sm">BTC dominance</span><b>${nf(G.btc,1)}%</b></div><div><span class="mut sm">Coins</span><b>${G.n}</b></div></div></div>
 <div>${l.slice(0,ST.n).map(c=>crow(c,ST.filt=='all'&&!q?c.market_cap_rank:0)).join('')||'<div class="empty">Nothing here.</div>'}</div>${l.length>ST.n?'<button class="sec" id="mr" style="margin-top:14px">Show more</button>':''}`;
 bind();$$('.chips button').forEach(b=>b.onclick=()=>{ST.filt=b.dataset.k;ST.n=50;render()});
 const m=$('#mr');if(m)m.onclick=()=>{ST.n+=50;render()};
 $('#q').oninput=e=>{ST.q=e.target.value;ST.n=50;clearTimeout(V.t);V.t=setTimeout(()=>{SKIP=0;render();const x=$('#q');x.focus();x.setSelectionRange(99,99)},200)}};

V.coin=()=>{const c=C[ST.id];if(!c)return go('markets');const w=S.watch.includes(c.id),h=POS().find(x=>x.id==c.id),sy=c.symbol,t=tot();
 $('#v').innerHTML=`<header class="top"><button class="bk2" id="bk" aria-label="Back">‹</button>${live()}<span class="tr"><button id="al" aria-label="Price alert">${BELL}</button><button class="star ${w?'on':''}" id="wl" aria-label="Watchlist">${w?'★':'☆'}</button></span></header><div class="ah">${ic(c,'lg')}<div><b>${esc(c.name)}</b><div class="mut">${sy} · Rank #${c.market_cap_rank}</div></div></div><div class="big" id="big"></div><div class="sub" id="sub"></div><div class="cw"><canvas id="cv"></canvas></div>${rg()}
 <div class="card"><b>Your position</b>${h?rw('Quantity',hide(qf(h.q)+' '+sy))+rw('Market value',hide(usd(h.q*c.current_price)))+rw('Average cost',pr(h.cost/h.q))+rw('Total return',gl(h.q*c.current_price-h.cost,h.cost))+rw('Today',gl(h.q*c.price_change_24h,h.q*c.current_price))+rw('Portfolio diversity',nf(h.q*c.current_price/t.acct*100,1)+'%'):`<p class="mut">You don't own any ${sy} yet.</p>`}</div>
 <div class="card"><b>Buying power</b>${rw('Available to trade',hide(usd(t.ca)))}</div>
 <div class="card"><b>Performance</b>${[['1 hour','1h'],['24 hours','24h'],['7 days','7d'],['30 days','30d'],['1 year','1y']].map(([l,k])=>rw(l,`<span class="${cls(pcs(c,k))}">${pc(pcs(c,k))}</span>`)).join('')}</div>
 <div class="card"><b>Key statistics</b>${rw('Market cap',cp(c.market_cap))+rw('Fully diluted value',cp(c.fully_diluted_valuation))+rw('24h volume',cp(c.total_volume))+rw('24h low / high',pr(c.low_24h)+' / '+pr(c.high_24h))+rw('Circulating supply',nf(c.circulating_supply,0)+' '+sy)+rw('Max supply',c.max_supply?nf(c.max_supply,0)+' '+sy:'No cap')+rw('All-time high',pr(c.ath)+` <span class="${cls(c.ath_change_percentage)} sm">${pc(c.ath_change_percentage)}</span>`)+rw('All-time low',pr(c.atl))}</div>
 <div class="card"><b>About ${esc(c.name)}</b><p class="sm">${esc(c.name)} (${sy}) is a ${esc(c.cat.toLowerCase())} cryptocurrency currently ranked #${c.market_cap_rank} by market capitalization.</p></div>
 <div class="ba">${h?'<button class="sell pri" id="b2">Sell</button>':''}<button class="buy" id="b1">Buy</button></div>`;
 bind();$('#bk').onclick=()=>go(ST.prev);$('#wl').onclick=()=>{S.watch=w?S.watch.filter(i=>i!=c.id):[...S.watch,c.id];save();toast(w?'Removed from watchlist':'Added to watchlist');render()};
 $('#b1').onclick=()=>trade(c.id,'buy');if(h)$('#b2').onclick=()=>trade(c.id,'sell');$('#al').onclick=()=>alertSheet(c);
 plot(apts(c.id,RM[ST.rg]),()=>{const p=CH.pts,x=p[HI]||p.at(-1),d=x[1]-p[0][1];$('#big').textContent=HI!=null?pr(x[1]):pr(c.current_price);$('#sub').innerHTML=`<span class="${cls(d)}">${d<0?'-':'+'}${pr(Math.abs(d))} (${pc(d/p[0][1]*100)})</span> <span class="mut">${HI!=null?fd(x[0],ST.rg):ST.rg}</span>`})};

const HUES=['#00b36b','#3b82f6','#f59e0b','#a855f7','#ef4444','#14b8a6','#ec4899','#64748b'];
V.portfolio=()=>{const P=POS().sort((a,b)=>b.q*C[b.id].current_price-a.q*C[a.id].current_price),t=tot(),X=S.tx.slice().reverse().slice(0,200);
 $('#v').innerHTML=hdr()+`<h1>Portfolio</h1><div class="card"><div class="lbl">Total account value</div><div class="big" style="font-size:32px">${hide(money(t.acct))}</div>${rw('Today\'s change',gl(t.day,t.acct-t.day))}${rw('Total gain/loss',gl(t.gl,S.start))}${rw('Crypto value',hide(money(t.v)))}${rw('Buying power',hide(money(t.ca)))}${rw('Cost basis',hide(money(t.cost)))}${rw('Realized gain/loss',gl(t.real))}
 ${P.length?`<div class="al">${P.map((h,i)=>`<i style="width:${h.q*C[h.id].current_price/t.acct*100}%;background:${HUES[i%8]}"></i>`).join('')}</div><div class="lg2">${P.slice(0,6).map((h,i)=>`<span><i style="background:${HUES[i%8]}"></i>${h.id} ${nf(h.q*C[h.id].current_price/t.acct*100,1)}%</span>`).join('')}</div>`:''}</div>
 <div class="seg"><button data-t="pos" class="${ST.tab=='pos'?'on':''}">Positions</button><button data-t="act" class="${ST.tab=='act'?'on':''}">Activity</button></div>
 <div>${ST.tab=='pos'?(P.length?P.map(h=>{const c=C[h.id],v=h.q*c.current_price,g=v-h.cost;return`<button class="row" data-id="${c.id}">${ic(c)}<div class="gr"><b>${c.symbol}</b><span class="mut">${hide(qf(h.q))} · Last ${pr(c.current_price)}<br>Avg cost ${pr(h.cost/h.q)} · ${nf(v/t.acct*100,1)}% of account</span></div><div class="rt"><b>${hide(money(v))}</b><span class="${cls(g)}">${hide(sg(g))}<br>${pc(g/h.cost*100)}</span></div></button>`}).join(''):'<div class="empty">No positions yet.<button class="sec" id="fa">Browse markets</button></div>')
 :(X.length?X.map(x=>{const b=x.side=='buy',c=C[x.id]||{symbol:x.sym};return`<div class="row">${ic(c,'sm2')}<div class="gr"><b>${b?'Bought':'Sold'} ${esc(x.name)}</b><span class="mut">${new Date(x.ts).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}</span></div><div class="rt"><b>${hide(usd(x.q*x.p))}</b><span class="mut">${hide(qf(x.q))} ${x.sym} @ ${pr(x.p)}</span></div></div>`}).join(''):'<div class="empty">No activity yet.</div>')}</div>`;
 bind();$$('.seg button').forEach(b=>b.onclick=()=>{ST.tab=b.dataset.t;render()})};

const segr=(k,o)=>`<div class="seg" data-k="${k}">${o.map(([v,l])=>`<button data-v="${v}" class="${S.set[k]==v?'on':''}">${l}</button>`).join('')}</div>`;
const tgl=(k,l,s)=>`<button class="set" data-tg="${k}"><span>${l}<small>${s}</small></span><span class="tg ${S.set[k]?'on':''}"></span></button>`;
function applySet(){const r=document.documentElement;r.dataset.theme=S.set.theme;r.dataset.flip=S.set.flip?'1':'0';clearInterval(timer);if(S.set.refresh)timer=setInterval(step,S.set.refresh*1e3)}
const resetAcct=(n,seedIt)=>{if(seedIt)seed(n);else{S.tx=[];S.start=n;S.seeded=1}save();toast('Account ready');render()};
V.account=()=>{const t=tot(),ar=S.alerts;
 $('#v').innerHTML=hdr()+`<h1>Account</h1><div class="card"><div class="pf"><span class="ic" id="av">${esc((S.name[0]||'V').toUpperCase())}</span><input id="nm" value="${esc(S.name)}" maxlength="24" aria-label="Display name"></div>${rw('Account value',hide(usd(t.acct)))}${rw('Buying power',hide(usd(t.ca)))}${rw('Total deposits',hide(usd(S.start)))}${rw('Total return',gl(t.gl,S.start))}</div>
 <div class="card"><b>Appearance</b><div class="fl">Theme</div>${segr('theme',[['system','System'],['light','Light'],['dark','Dark']])}<div style="height:12px"></div>${tgl('flip','Red up / green down','Swap gain and loss colors')}${tgl('compact','Compact numbers','Show $1.2M instead of $1,234,567.00')}${tgl('hide','Hide balances','Mask account values')}</div>
 <div class="card"><b>Charts &amp; prices</b><div class="fl">Default chart range</div>${segr('range',Object.keys(RM).map(x=>[x,x]))}<div class="fl" style="margin-top:14px">Price update speed</div>${segr('refresh',[[3,'3s'],[5,'5s'],[15,'15s'],[0,'Paused']])}</div>
 <div class="card"><b>Price alerts</b>${ar.length?ar.map((a,i)=>`<div class="rw"><span>${esc(a.sym)} ${a.dir} ${pr(a.price)}${a.done?' <span class="mut sm">· triggered</span>':''}</span><button class="lk" data-da="${i}">Remove</button></div>`).join(''):'<p class="mut sm">Open any coin and tap the bell to create an alert.</p>'}<button class="set" id="nt"><span>Browser notifications<small>${window.Notification?Notification.permission:'Not supported'}</small></span><span class="lk">Enable</span></button></div>
 <div class="card"><b>Demo account</b><button class="set" id="s1">Generate demo portfolio<small>Fills the account with holdings worth about the amount you choose</small></button><button class="set" id="s2">Reset to cash only<small>Clears all holdings and sets a new cash balance</small></button><button class="set" id="s3">Reshuffle market<small>Generates new random price histories</small></button><button class="set d" id="s4">Delete all data<small>Erases everything on this device</small></button></div>
 <p class="mut sm" style="padding:0 4px">Demo mode: VaultX uses simulated prices and a simulated balance. No real money is used and no real orders are placed.</p>`;
 bind();$('#nm').oninput=e=>{S.name=e.target.value||'Investor';$('#av').textContent=(S.name[0]||'V').toUpperCase();save()};
 $$('.seg[data-k] button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k,v=b.dataset.v;S.set[k]=isNaN(v)?v:+v;if(k=='range')ST.rg=v;save();applySet();render()});
 $$('[data-tg]').forEach(b=>b.onclick=()=>{S.set[b.dataset.tg]=!S.set[b.dataset.tg];save();applySet();render()});
 $$('[data-da]').forEach(b=>b.onclick=()=>{S.alerts.splice(+b.dataset.da,1);save();render()});
 $('#nt').onclick=()=>window.Notification?Notification.requestPermission().then(()=>render()):toast('Not supported in this browser');
 const amt=(t,ok,seedIt,v)=>form(t,[{k:'a',l:'Amount (USD)',v,m:'decimal'}],ok,o=>{const n=num(o.a);if(!(n>=1&&n<=1e12))return'Enter an amount between $1 and $1,000,000,000,000.';setTimeout(()=>ask('Replace account?','Your current holdings and activity will be replaced.',ok,()=>resetAcct(n,seedIt)),0)});
 $('#s1').onclick=()=>amt('Demo portfolio value','Generate',true,randTarget());$('#s2').onclick=()=>amt('Starting cash','Reset',false,'10000');
 $('#s3').onclick=()=>ask('Reshuffle market?','Every coin gets a new random price history. Your holdings stay.','Reshuffle',()=>{genMarket();toast('Market reshuffled');render()});
 $('#s4').onclick=()=>ask('Delete all data?','Your account, watchlist and settings are erased and a new demo account is created.','Delete everything',()=>{localStorage.removeItem(KEY);localStorage.removeItem(MKEY);location.reload()})};

/* ---------- trading ---------- */
function trade(id,side){const a=C[id],buy=side=='buy';let m='usd',all_=false;if(!buy&&!POS().find(h=>h.id==id))return;
 sheet(`<div class="th"><h3>${buy?'Buy':'Sell'} ${esc(a.name)}</h3><span class="mut" id="tp"></span></div>${buy?'':`<div class="seg" id="sg"><button data-m="usd" class="on">Dollars</button><button data-m="qty">${a.symbol}</button></div>`}<div class="amt"><span id="cu">$</span><input id="ai" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Amount"></div>
 <div class="chips">${(buy?['1000','10000','100000','Max']:['25%','50%','100%']).map(x=>`<button data-f="${x}">${buy&&x!='Max'?'$'+nf(+x,0):x}</button>`).join('')}</div><div class="sum" id="sm"></div><div class="er" id="er"></div><button class="pri ${side}" id="ok">${buy?'Confirm purchase':'Confirm sale'}</button>`);
 const setM=x=>{m=x;$$('#sg button').forEach(b=>b.classList.toggle('on',b.dataset.m==x));$('#cu').textContent=x=='usd'?'$':'';$('#ai').placeholder=x=='usd'?'0':'0 '+a.symbol};
 const calc=()=>{const p=C[id].current_price,h=POS().find(x=>x.id==id),ca=cash(),raw=$('#ai').value.trim(),v=num(raw);let q=0,amt=0,err='';
  if(raw!==''){if(!(v>0))err='Enter an amount greater than zero.';
   else if(buy){amt=v;q=r8(v/p);if(amt<.01||q<=0)err='Amount is too small.';else if(amt>ca+1e-6)err='Amount exceeds your buying power of '+usd(ca)+'.'}
   else{q=all_?h.q:m=='usd'?r8(v/p):r8(v);if(!all_&&m=='usd'&&Math.abs(v-h.q*p)<.0051)q=h.q;if(q>h.q&&q<=h.q*1.000001)q=h.q;amt=q*p;if(q>h.q+1e-9)err='You only own '+qf(h.q)+' '+a.symbol+'.';else if(q<=0)err='Amount is too small.'}}
  const R=(l,x)=>`<div><span>${l}</span><span>${x}</span></div>`,ok=q>0&&!err;let s='';
  if(buy)s=R('Buying power',usd(ca))+R('Estimated quantity',(q?qf(q):'0')+' '+a.symbol)+R('Total cost',usd(amt))+R('Buying power after',usd(Math.max(0,ca-amt)));
  else{const pl=amt-q*(h.cost/h.q);s=R('Available',qf(h.q)+' '+a.symbol)+R('Estimated quantity',(q?qf(q):'0')+' '+a.symbol)+R('Estimated proceeds',usd(amt))+R('Estimated profit/loss',`<b class="${cls(pl)}">${q?sg(pl):'$0.00'}</b>`)}
  $('#tp').textContent='Price '+pr(p);$('#sm').innerHTML=s;$('#er').textContent=err;$('#ok').disabled=!ok;return{q,amt,err,p,ok}};
 SU=calc;$('#ai').oninput=()=>{all_=false;calc()};$$('#sg button').forEach(b=>b.onclick=()=>{setM(b.dataset.m);all_=false;$('#ai').value='';calc()});
 $$('.chips button').forEach(b=>b.onclick=()=>{const f=b.dataset.f,i=$('#ai'),h=POS().find(x=>x.id==id);all_=false;
  if(buy)i.value=f=='Max'?(Math.floor(cash()*100)/100).toFixed(2):f;else{setM('qty');const k=parseFloat(f)/100;all_=k==1;i.value=all_?h.q:r8(h.q*k)}calc()});
 $('#ok').onclick=()=>{const c=calc();if(!c.ok)return;exec(id,side,c.q,c.p,c.amt)};calc()}
function exec(id,side,q,p,amt){const a=C[id],h0=POS().find(x=>x.id==id);let pl;if(side=='sell')pl=amt-q*(h0.cost/h0.q);
 const now=Date.now();S.tx.push({id,sym:a.symbol,name:a.name,side,q,p,fee:0,ts:now});M.T[M.T.length-1]=Math.max(M.T.at(-1),now);save();saveM();SU=null;render();
 sheet(`<div class="done"><div class="chk">✓</div><h3>${side=='buy'?'Purchase':'Sale'} complete</h3><p>${qf(q)} ${a.symbol} at ${pr(p)}</p><p><b style="font-size:26px">${usd(amt)}</b></p>${pl!=null?`<p class="${cls(pl)}">Realized ${sg(pl)}</p>`:''}<button class="pri" id="dn" style="margin-top:16px">Done</button></div>`);$('#dn').onclick=close}
function alertSheet(c){let dir='above';sheet(`<h3>${esc(c.name)} price alert</h3><p class="mut sm" style="margin-bottom:12px">Current price ${pr(c.current_price)}</p><div class="seg" id="sd"><button data-s="above" class="on">Rises above</button><button data-s="below">Falls below</button></div><label class="fl">Target price (USD)<input id="tp" inputmode="decimal"></label><div class="er" id="er"></div><button class="pri" id="ok">Create alert</button>`);
 $$('#sd button').forEach(b=>b.onclick=()=>{dir=b.dataset.s;$$('#sd button').forEach(x=>x.classList.toggle('on',x==b))});
 $('#ok').onclick=()=>{const p=num($('#tp').value);if(!(p>0))return $('#er').textContent='Enter a target price.';if(dir=='above'&&p<=c.current_price||dir=='below'&&p>=c.current_price)return $('#er').textContent=`Target must be ${dir} the current price.`;
  S.alerts.push({id:c.id,sym:c.symbol,dir,price:p});save();close();toast('Alert created');try{if(window.Notification&&Notification.permission=='default')Notification.requestPermission()}catch(e){}}}

/* ---------- nav & boot ---------- */
const NAV={home:['Investing','<path d="M3 17l5-6 4 4 8-10"/><path d="M15 5h5v5"/>'],markets:['Markets','<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'],portfolio:['Portfolio','<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M16 3.5A9 9 0 0 1 20.5 8H16z"/>'],account:['Account','<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>']};
$('#nav').innerHTML=Object.keys(NAV).map(k=>`<button data-v="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${NAV[k][1]}</svg>${NAV[k][0]}</button>`).join('');
$$('#nav button').forEach(b=>b.onclick=()=>{close();go(b.dataset.v)});
function render(){if(CH){CH.destroy();CH=null}HI=null;V[ST.v]();$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==(ST.v=='coin'?ST.prev:ST.v)))}
let SKIP=0;
function step(){tick();checkAlerts();if(SU)SU();if(HI!=null||$('#sh.on')||document.activeElement&&document.activeElement.tagName=='INPUT'){const e=$('#lv');if(e)e.outerHTML=live();return}const y=scrollY;render();scrollTo(0,y)}
function go(v,id){if(v=='coin'&&ST.v!='coin')ST.prev=ST.v;ST.v=v;ST.id=id||null;if(v!='markets')ST.q='';render();scrollTo(0,0)}
try{M=JSON.parse(localStorage.getItem(MKEY))}catch(e){M=null}
if(M&&M.T&&M.P&&A.every(a=>M.P[a.id])){catchUp();build()}else genMarket();
if(!S.seeded)seed(randTarget());
applySet();render();
addEventListener('pagehide',()=>{save();saveM()});setInterval(saveM,60000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();saveM()}else{catchUp();build();render()}});
