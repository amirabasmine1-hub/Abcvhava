(function(){
const {S,defaults,allCities,city,LEVELS,level,ADVICE}=CORE;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=()=>S.prefs.lang==='fa';
const t=k=>I18N.t(k,S.prefs.lang);
const loc=()=>fa()?'fa-IR':'en-GB';
const n=(v,d=0)=>v==null?'–':new Intl.NumberFormat(fa()?'fa-IR':'en-US',{maximumFractionDigits:d}).format(v);
const when=(ms,o={month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})=>ms?new Intl.DateTimeFormat(loc(),o).format(ms):'–';
const cname=c=>fa()?c.fa:c.en;
const country=cc=>{try{return new Intl.DisplayNames([S.prefs.lang],{type:'region'}).of(cc)}catch{return cc}};
const aqiOf=id=>S.cur[id]?.aqi;
const ST={route:'dashboard',arg:null,busy:false,error:null,sel:'ir-tehran',range:'24h',rank:'world',map:null,mapView:null,mapSel:null,charts:[],
  f:{cat:'all',region:'',cc:'',prov:'',level:'',sort:'aqiHigh',limit:48},school:'',ann:null};
ST.sel=S.prefs.home;

const NAV=[['dashboard','M4 13h7V4H4zm9 7h7v-9h-7zM4 20h7v-4H4zm9-16v4h7V4z'],['cities','M3 21V8l6-3v16m0-12h12v12M13 13h4m-4 4h4M5 11h2m-2 4h2'],['map','M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zm0 0v14m6-12v14'],['analytics','M4 20V4m0 16h16M7 15l4-5 3 3 5-7'],['alerts','M6 17v-6a6 6 0 1 1 12 0v6l2 2H4zm4 4h4'],['compare','M7 4v16M3 8l4-4 4 4m6 12V4m-4 12 4 4 4-4'],['rankings','M5 20v-7h4v7zm5 0V4h4v16zm5 0V9h4v11z'],['school','M2 9l10-5 10 5-10 5zm4 3v5c3 3 9 3 12 0v-5'],['settings','M4 7h10m4 0h2M4 17h2m4 0h10M16 5v4M8 15v4'],['about','M12 11v6m0-10h.01M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0']];
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const btn=(act,label,arg='',cls='')=>`<button type="button" class="btn ${cls}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;
const chips=(act,list,on)=>`<div class="chips">${list.map(([v,l])=>btn(act,l,v,v===on?'on':'')).join('')}</div>`;
const select=(name,opts,val,label)=>`<label class="field"><span>${label}</span><select data-ch="${name}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
const cityOptions=()=>allCities().map(c=>[c.id,cname(c)]).sort((a,b)=>a[1].localeCompare(b[1],S.prefs.lang));
const panel=(title,body,cls='')=>`<section class="panel ${cls}">${title?`<h2>${title}</h2>`:''}${body}</section>`;

/* ---------- components ---------- */
function toast(msg){const el=document.createElement('div');el.className='toast';el.textContent=msg;$('#toasts').append(el);setTimeout(()=>el.remove(),4500)}
const scale=a=>`<div class="scale" dir="ltr">${LEVELS.map(l=>`<i style="background:${l.c}" title="${t(l.k)}"></i>`).join('')}${a==null?'':`<b style="left:${a<=200?a/50*100/6:a<=300?66.7+(a-200)/100*16.6:Math.min(99,83.3+(a-300)/200*16.6)}%"></b>`}</div>`;
function gauge(a){const L=level(a),f=a==null?0:Math.min(a/500,1);
  return `<div class="gauge"><svg viewBox="0 0 200 200"><circle class="track" cx="100" cy="100" r="84" pathLength="100" stroke-dasharray="75 100"/><circle class="arc" cx="100" cy="100" r="84" pathLength="100" style="stroke:${L.c};--v:${Math.max(a==null?0:2,Math.sqrt(f)*75)}"/></svg><div><strong>${n(a==null?null:Math.round(a))}</strong><span>AQI</span></div></div>`}
/* The signature: a mountain skyline that fades into haze as PM2.5 rises */
function sky(pm){const haze=pm==null?0:Math.min(.93,pm/130);
  let b='';[[20,30,22],[48,48,16],[70,26,26],[120,60,10],[136,38,24],[180,52,18],[215,30,30],[262,44,16],[300,24,28],[345,56,14],[368,34,24]].forEach(([x,h,w])=>b+=`<rect x="${x}" y="${150-h}" width="${w}" height="${h}"/>`);
  return `<svg class="sky" viewBox="0 0 800 150" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${t('visibility')}"><rect width="800" height="150" fill="var(--sky)"/><circle cx="520" cy="34" r="15" fill="#fde68a"/>${[0,400].map(x=>`<g transform="translate(${x} 0)"><path d="M0 120 70 62l30 24 68-70 52 58 36-26 60 52 34-22 50 38v54H0z" fill="var(--ridge)"/><path d="m140 45 28-29 26 29-16-6-9 9-10-10z" fill="#fff" opacity=".85"/><g fill="var(--town)">${b}</g></g>`).join('')}<rect width="800" height="150" fill="url(#hz)" style="opacity:${haze}"/><defs><linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8906e" stop-opacity=".65"/><stop offset=".55" stop-color="#a8906e"/><stop offset="1" stop-color="#8d775c"/></linearGradient></defs></svg>`}
function freshness(id){const c=S.cur[id];if(!c)return `<p class="warn">${t('noData')}</p>`;
  return `<p class="meta">${t('dataTime')}: ${when(c.time)}. ${t('fetched')}: ${when(c.at)}${Date.now()-c.at>72e5||!navigator.onLine?` <mark>${t('stale')}</mark>`:''}</p>`}
function card(c){const d=S.cur[c.id],L=level(d?.aqi),on=S.favs.includes(c.id);
  return `<article class="city" style="--lv:${L.c}"><button type="button" class="open" data-act="open" data-arg="${esc(c.id)}"><span><b>${esc(cname(c))}</b><small>${esc(country(c.cc))}</small></span><span class="val">${n(d?Math.round(d.aqi):null)}</span><small class="st">${t(L.k)}</small></button><button type="button" class="star ${on?'on':''}" data-act="fav" data-arg="${esc(c.id)}" aria-label="${t(on?'unfavorite':'favorite')}">★</button></article>`}
const grid=list=>`<div class="grid">${list.map(card).join('')}</div>`;
function pollutant(label,v,max){return `<div class="pol"><span>${label}</span><b>${n(v,1)}</b><small>µg/m³</small><i><em style="width:${v==null?0:Math.min(100,v/max*100)}%"></em></i></div>`}
function analysisText(c){const d=S.cur[c.id];if(!d)return t('noData');
  const L=level(d.aqi),parts=[];
  const ratios=[['PM2.5',d.pm25,35.4],['PM10',d.pm10,154],['O₃',d.o3,140],['NO₂',d.no2,188],['SO₂',d.so2,196],['CO',d.co,10800]].filter(x=>x[1]!=null).sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
  parts.push(fa()?`کیفیت هوای ${c.fa} اکنون «${t(L.k)}» است (شاخص ${n(Math.round(d.aqi))}).`:`${c.en} currently has ${L.k==='good'?'good':L.k==='moderate'?'moderate':t(L.k).toLowerCase()} air quality (AQI ${n(Math.round(d.aqi))}).`);
  if(ratios[0]&&L.i>0)parts.push(fa()?`آلاینده‌ای که بیش از بقیه جلب توجه می‌کند ${ratios[0][0]} است.`:`The pollutant standing out most right now is ${ratios[0][0]}.`);
  parts.push(ADVICE[L.i][fa()?1:0][0]);
  return parts.join(' ')}
function conditions(c){const d=S.cur[c.id],w=S.wx[c.id],L=level(d?.aqi);
  return `<section class="hero panel" style="--lv:${L.c}">${sky(d?.pm25)}<div class="herobody">${gauge(d?.aqi)}<div class="heroinfo"><h1>${esc(cname(c))}</h1><p class="status">${t(L.k)}</p>${scale(d?.aqi)}${freshness(c.id)}<div class="row">${btn('fav',t(S.favs.includes(c.id)?'unfavorite':'favorite'),c.id)}${btn('share',t('share'),c.id)}${btn('home',t('setHome'),c.id)}${btn('tocompare',t('addCompare'),c.id)}</div></div></div></section>
  ${panel(t('weather'),`<div class="wx"><div><b>${w?.temp==null?'–':n(w.temp,1)+'°C'}</b><span>${t('temp')}</span></div><div><b>${w?.hum==null?'–':n(w.hum)+'%'}</b><span>${t('humidity')}</span></div><div><b>${n(w?.wind,1)}</b><span>${t('wind')} (${t('kmh')})</span></div></div>${w?`<p class="meta">${t('fetched')}: ${when(w.at)}</p>`:''}`)}
  ${panel(t('particles'),`<div class="pols">${pollutant('PM2.5',d?.pm25,150)}${pollutant('PM10',d?.pm10,350)}</div>`)}
  ${panel(t('gases'),`<div class="pols">${pollutant('CO',d?.co,10000)}${pollutant('NO₂',d?.no2,200)}${pollutant('SO₂',d?.so2,200)}${pollutant('O₃',d?.o3,200)}</div><p class="meta">${t('modelNote')}</p>`)}`}
function advice(c){const d=S.cur[c.id],L=level(d?.aqi);
  return panel(t('analysis'),`<p class="lead">${analysisText(c)}</p><h3>${t('health')}</h3>${d?`<ul>${ADVICE[L.i][fa()?1:0].map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<p class="meta">${t('analysisNote')}</p>`)}
const canvas=(id,tall)=>`<div class="chart ${tall?'tall':''}"><canvas id="${id}"></canvas></div>`;
function ranked(scope){return allCities().filter(c=>S.cur[c.id]&&(scope!=='iran'||c.cc==='IR')).sort((a,b)=>S.cur[b.id].aqi-S.cur[a.id].aqi)}
function rankList(list){return list.length?`<ol class="rank">${list.map(c=>`<li><button type="button" data-act="open" data-arg="${esc(c.id)}"><span>${esc(cname(c))} <small>${esc(country(c.cc))}</small></span><b style="background:${level(aqiOf(c.id)).c}">${n(Math.round(aqiOf(c.id)))}</b></button></li>`).join('')}</ol>`:`<p>${t('noData')}</p>`}
const clocks=()=>`<div class="clocks">${[['Asia/Tehran','Tehran','تهران'],['Europe/London','London','لندن'],['Europe/Berlin','Berlin','برلین'],['America/New_York','New York','نیویورک'],['Asia/Dubai','Dubai','دبی'],['Asia/Kolkata','Delhi','دهلی'],['Asia/Shanghai','Beijing','پکن'],['Asia/Tokyo','Tokyo','توکیو']].map(([z,e,f])=>`<div><span>${fa()?f:e}</span><b data-zone="${z}"></b></div>`).join('')}</div>`;
function tick(){document.querySelectorAll('[data-zone]').forEach(el=>el.textContent=new Intl.DateTimeFormat(loc(),{timeZone:el.dataset.zone,hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date()))}

/* ---------- views ---------- */
const V={};
V.dashboard=()=>{const c=city(S.prefs.home);
  const W={gauge:()=>conditions(c),analysis:()=>advice(c),chart:()=>panel(`${t('aqiTrend')}: ${t('h24')}`,canvas('c-home'),'wide'),favs:()=>panel(t('favorites'),S.favs.length?grid(S.favs.map(city)):`<p>${t('noFav')}</p>`,'wide'),
    rank:()=>{const r=ranked('world');return panel(t('aqiHigh'),rankList(r.slice(0,5)))+panel(t('aqiLow'),rankList(r.slice(-5).reverse()))},clock:()=>panel(t('clock'),clocks(),'wide')};
  return `<div class="layout">${S.prefs.widgets.filter(w=>w[1]&&W[w[0]]).map(w=>W[w[0]]()).join('')}</div>`};
V.city=()=>{const c=city(ST.arg);return `<div class="layout">${conditions(c)}${advice(c)}${panel(`${t('aqiTrend')}: ${t('h24')}`,canvas('c-home')+btn('analyze',t('analytics'),c.id),'wide')}</div>`};
V.cities=()=>{const f=ST.f,all=allCities();
  let list=all.filter(c=>(f.cat==='all'||(f.cat==='iran'&&c.cc==='IR')||(f.cat==='capitals'&&c.cap)||(f.cat==='megacities'&&c.mega)||(f.cat==='favs'&&S.favs.includes(c.id)))&&(!f.region||c.region===f.region)&&(!f.cc||c.cc===f.cc)&&(!f.prov||c.prov===f.prov)&&(f.level===''||level(aqiOf(c.id)).k===f.level));
  list.sort((a,b)=>{if(f.sort==='name')return cname(a).localeCompare(cname(b),S.prefs.lang);const x=aqiOf(a.id),y=aqiOf(b.id);if(x==null||y==null)return (x==null)-(y==null);return f.sort==='aqiLow'?x-y:y-x});
  const ccs=[...new Set(all.map(c=>c.cc).filter(Boolean))].map(cc=>[cc,country(cc)]).sort((a,b)=>a[1].localeCompare(b[1],S.prefs.lang));
  const provs=Object.entries(DATA.PROVINCES).map(([k,v])=>[k,v[fa()?1:0]]);
  return chips('cat',['all','iran','capitals','megacities','favs'].map(k=>[k,t(k)]),f.cat)+`<div class="filters">
  ${select('region',[['',t('all')],...['me','eu','as','af','na','sa','oc'].map(k=>[k,t(k)])],f.region,t('region'))}
  ${select('cc',[['',t('all')],...ccs],f.cc,t('country'))}
  ${select('prov',[['',t('allProv')],...provs],f.prov,t('province'))}
  ${select('level',[['',t('all')],...LEVELS.map(l=>[l.k,t(l.k)])],f.level,t('level'))}
  ${select('sort',['aqiHigh','aqiLow','name'].map(k=>[k,t(k)]),f.sort,t('sort'))}</div><p class="meta">${n(list.length)} ${t('found')}</p>${grid(list.slice(0,f.limit))}${list.length>f.limit?btn('more',t('showMore')):''}`};
V.map=()=>`<div id="map"></div><div class="legend">${LEVELS.map(l=>`<span><i style="background:${l.c}"></i>${t(l.k)}</span>`).join('')}</div><div id="mapinfo" class="layout"></div><p class="meta">${t('modelNote')}</p>`;
V.analytics=()=>`${select('sel',cityOptions(),ST.sel,t('cities'))}${chips('range',[['24h',t('h24')],['7d',t('d7')],['30d',t('d30')]],ST.range)}<div id="an"><p>${t('loading')}</p></div>`;
V.compare=()=>{const list=S.compare.map(city);
  const rows=[['AQI','aqi'],['PM2.5','pm25'],['PM10','pm10'],['CO','co'],['NO₂','no2'],['SO₂','so2'],['O₃','o3']];
  return `${select('addcmp',[['',t('addCity')],...cityOptions()],'',t('compare'))}<p class="meta">${t('compareHint')}</p><div class="row">${list.map(c=>btn('uncompare',`${esc(cname(c))} ✕`,c.id)).join('')}</div>`+(list.length<2?'':
  `<div class="layout">${panel('',`<div class="scroll"><table><tr><th></th>${list.map(c=>`<th>${esc(cname(c))}</th>`).join('')}</tr>${rows.map(([l,k])=>`<tr><th>${l}</th>${list.map(c=>`<td>${n(S.cur[c.id]?.[k],1)}</td>`).join('')}</tr>`).join('')}</table></div>`,'wide')}${panel('AQI',canvas('c-cmpbar'),'wide')}${panel(`${t('aqiTrend')}: ${t('d7')}`,canvas('c-cmp',1),'wide')}</div>`)};
V.rankings=()=>{const r=ranked(ST.rank),a=r.map(c=>aqiOf(c.id));
  return `${chips('rank',[['world',t('world')],['iran',t('iran')]],ST.rank)}<p class="meta">${t('rankNote')}</p><div class="layout">${r.length?panel(t('average'),`<p class="big">${n(a.reduce((x,y)=>x+y,0)/a.length)}</p>${LEVELS.map(l=>{const k=a.filter(v=>level(v).k===l.k).length;return `<div class="bar"><span>${t(l.k)}</span><i><em style="width:${k/a.length*100}%;background:${l.c}"></em></i><b>${n(k)}</b></div>`}).join('')}`,'wide'):''}${panel(t('aqiHigh'),rankList(r.slice(0,15)))}${panel(t('aqiLow'),rankList(r.slice(-15).reverse()))}</div>`};
const official=u=>{try{const x=new URL(u);return x.protocol==='https:'&&x.hostname.endsWith('.ir')}catch{return false}};
V.school=()=>{const a=ST.ann,today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Tehran'});
  const items=(a?.items||[]).filter(i=>i.verified===true&&official(i.sourceUrl)&&i.published&&i.date&&(!ST.school||i.province===ST.school||i.province==='ALL')).sort((x,y)=>y.date.localeCompare(x.date));
  const col=(type,title)=>{const l=items.filter(i=>i.type===type);return panel(t(title),l.length?l.map(i=>`<article class="ann ${i.date<today?'old':''}"><b>${esc(fa()?i.titleFa:i.titleEn)}</b><p>${esc(DATA.PROVINCES[i.province]?.[fa()?1:0]||t('allProv'))}</p><p class="meta">${t('published')}: ${esc(i.published)}<br>${t('appliesTo')}: ${esc(i.date)} ${i.date<today?`<mark>${t('past')}</mark>`:''}</p><a href="${esc(i.sourceUrl)}" target="_blank" rel="noopener">${t('source')}: ${esc(i.sourceName)}</a></article>`).join(''):`<p class="lead">${t('noAnn')}</p>`)};
  return `${select('school',[['',t('allProv')],...Object.entries(DATA.PROVINCES).map(([k,v])=>[k,v[fa()?1:0]])],ST.school,t('province'))}<p class="warn">${t('annCaveat')}</p><div class="layout three">${col('school','schoolK')}${col('university','univK')}${col('office','officeK')}</div>
  ${panel(t('sources'),`<div class="row">${[['IRNA','https://www.irna.ir'],['medu.ir','https://medu.ir'],['msrt.ir','https://msrt.ir'],['moi.ir','https://moi.ir']].map(([l,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener">${l}</a>`).join('')}</div><p class="meta">${t('lastChecked')}: ${esc(a?.reviewed||t('never'))}</p>`)}`};
V.alerts=()=>{S.notes.forEach(x=>x.read=true);S.persist('notes');
  const p=S.prefs.notif,sys=!('Notification'in window)?'blocked':Notification.permission;
  const tog=(k,l)=>`<label class="toggle"><input type="checkbox" data-ch="notif" data-key="${k}" ${p[k]?'checked':''}><span>${t(l)}</span></label>`;
  return `<div class="layout">${panel(t('notifCenter'),(S.notes.length?`<ul class="notes">${S.notes.map(x=>`<li style="--lv:${level(x.aqi).c}"><button type="button" data-act="open" data-arg="${esc(x.id)}"><b>${t(x.type)}: ${esc(cname(city(x.id)))}</b><span>AQI ${n(x.aqi)}, ${when(x.time)}</span></button></li>`).join('')}</ul>${btn('clearnotes',t('clear'))}`:`<p>${t('noNotif')}</p>`),'wide')}
  ${panel(t('customAlerts'),`${select('ruleCity',cityOptions(),ST.sel,t('cities'))}<label class="field"><span>${t('threshold')}</span><input id="limit" type="number" min="1" max="500" value="100"></label>${btn('addrule',t('add'))}<ul>${S.rules.map((r,i)=>`<li>${esc(cname(city(r.id)))}: ≥ ${n(r.limit)} ${btn('delrule',t('remove'),i)}</li>`).join('')}</ul>`)}
  ${panel(t('prefs'),`${tog('unhealthy','pUnhealthy')}${tog('high','pHigh')}${tog('sudden','pSudden')}<p>${t('pSystem')}: ${sys==='granted'&&p.system?t('enabled'):sys==='denied'||sys==='blocked'?t('blocked'):btn('sysnotif',t('enable'))}</p><p class="meta">${t('watched')}</p>`)}</div>`};
V.settings=()=>`<div class="layout">
  ${panel(t('appearance'),chips('theme',[['dark',t('dark')],['light',t('light')]],S.prefs.theme)+`<h3>${t('language')}</h3>`+chips('lang',[['en','English'],['fa','فارسی']],S.prefs.lang))}
  ${panel(t('auto'),chips('auto',[['0',t('off')],['15',`${n(15)} ${t('min')}`],['30',`${n(30)} ${t('min')}`],['60',`${n(60)} ${t('min')}`]],String(S.prefs.auto))+select('homecity',cityOptions(),S.prefs.home,t('homeCity')))}
  ${panel(t('widgets'),S.prefs.widgets.map(([k,on],i)=>`<div class="wrow"><label class="toggle"><input type="checkbox" data-ch="widget" data-key="${i}" ${on?'checked':''}><span>${t('w_'+k)}</span></label><span>${i?`<button type="button" class="btn" data-act="wup" data-arg="${i}" aria-label="${t('up')}">↑</button>`:''}${i<S.prefs.widgets.length-1?`<button type="button" class="btn" data-act="wup" data-arg="${i+1}" aria-label="${t('down')}">↓</button>`:''}</span></div>`).join(''))}
  ${panel(t('exportT'),`<div class="row">${btn('expcur',t('expCur'))}${btn('exphist',t('expHist'))}${btn('expall',t('expAll'))}</div><h3>${t('install')}</h3>${btn('install',t('install'))}<p class="meta">${t('installHint')}</p><h3>${t('clearData')}</h3>${btn('wipe',t('clearData'),'','danger')}`)}</div>`;
V.about=()=>`<div class="layout">${panel('AIR MONITOR PRO',`<p class="lead">${t('aboutText')}</p><p class="big">${t('createdBy')}</p><p>${t('modelNote')}</p><p class="meta">${t('credits')}</p>`,'wide')}
  ${panel(t('report'),`<p class="meta">${t('reportHint')}</p><label class="field"><span>${t('what')}</span><textarea id="rep" rows="4"></textarea></label>${btn('report',t('saveReport'))}<ul>${S.reports.slice(0,5).map(r=>`<li>${when(r.at)}: ${esc(r.text)}</li>`).join('')}</ul>`,'wide')}</div>`;

/* ---------- charts and map ---------- */
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const COL=['#22d3ee','#f472b6','#a3e635','#fbbf24','#818cf8'];
function chart(id,type,labels,datasets,extra={}){const el=document.getElementById(id);if(!el||!window.Chart)return;
  Chart.defaults.color=css('--muted');Chart.defaults.borderColor=css('--line');Chart.defaults.font.family='Vazirmatn, system-ui';
  ST.charts.push(new Chart(el,{type,data:{labels,datasets},options:Object.assign({responsive:true,maintainAspectRatio:false,locale:loc(),interaction:{mode:'index',intersect:false},plugins:{legend:{display:datasets.length>1,rtl:fa()},tooltip:{rtl:fa()}},scales:{x:{reverse:fa(),ticks:{maxTicksLimit:7,maxRotation:0}},y:{position:fa()?'right':'left',beginAtZero:true}}},extra)}))}
const line=(label,data,color,fill)=>({label,data,borderColor:color,backgroundColor:color+'33',fill:!!fill,pointRadius:0,borderWidth:2,tension:.25});
const stamp=(s,short)=>s.map(x=>when(x*1000,short?{hour:'2-digit',minute:'2-digit'}:{month:'short',day:'numeric',hour:'2-digit'}));
let token=0;
async function drawAsync(){const my=token,route=ST.route;
  try{
    if(route==='dashboard'||route==='city'){const c=city(route==='city'?ST.arg:S.prefs.home);if(!$('#c-home'))return;
      const s=await CORE.fetchSeries(c,2);if(my!==token)return;chart('c-home','line',stamp(s.t.slice(-24),1),[line('AQI',s.aqi.slice(-24),COL[0],1)]);}
    if(route==='analytics'){const s=await CORE.fetchSeries(city(ST.sel),60);if(my!==token)return;analytics(s)}
    if(route==='compare'&&S.compare.length>1){const list=S.compare.map(city);
      chart('c-cmpbar','bar',list.map(cname),[{label:'AQI',data:list.map(c=>aqiOf(c.id)),backgroundColor:list.map(c=>level(aqiOf(c.id)).c),borderRadius:6}]);
      const all=[];for(const c of list)all.push(await CORE.fetchSeries(c,7));if(my!==token)return;
      const base=all[0].t.slice(-168);
      chart('c-cmp','line',stamp(base),all.map((s,i)=>{const m=new Map(s.t.map((x,j)=>[x,s.aqi[j]]));return line(cname(list[i]),base.map(x=>m.get(x)??null),COL[i])}))}
  }catch(e){if(my!==token)return;const m=t(e.message.startsWith('err')?e.message:'errServer');const an=$('#an');if(an)an.innerHTML=`<p class="warn">${m}</p>${btn('retry',t('refresh'))}`;else toast(m)}
}
const stats=a=>{const v=a.filter(x=>x!=null).sort((x,y)=>x-y);return v.length?{min:v[0],max:v.at(-1),avg:v.reduce((x,y)=>x+y,0)/v.length,med:v[Math.floor(v.length/2)],v}:null};
function analytics(s){const hours={'24h':24,'7d':168,'30d':720}[ST.range],cut=k=>s[k].slice(-hours),prev=k=>s[k].slice(-2*hours,-hours);
  const x=stats(cut('aqi')),p=stats(prev('aqi')),el=$('#an');if(!el)return;if(!x){el.innerHTML=`<p>${t('noData')}</p>`;return}
  const at=v=>{const a=cut('aqi'),i=a.lastIndexOf(v);return when(cut('t')[i]*1000)};
  const tile=(l,v,sub='')=>`<div class="tile" style="--lv:${level(v).c}"><span>${l}</span><b>${n(v)}</b><small>${sub}</small></div>`;
  const days=new Map();cut('t').forEach((ts,i)=>{const d=when(ts*1000,{month:'short',day:'numeric'}),v=cut('aqi')[i];if(v!=null){if(!days.has(d))days.set(d,[]);days.get(d).push(v)}});
  const diff=p?x.avg-p.avg:null;
  el.innerHTML=`<div class="tiles">${tile(t('highest'),x.max,at(x.max))}${tile(t('lowest'),x.min,at(x.min))}${tile(t('average'),x.avg)}${tile(t('median'),x.med)}</div><div class="layout">
  ${panel(t('aqiTrend'),canvas('c-aqi',1),'wide')}${panel('PM2.5 (µg/m³)',canvas('c-pm25'))}${panel('PM10 (µg/m³)',canvas('c-pm10'))}
  ${panel(t('historical'),canvas('c-hist')+`<p class="lead">${diff==null?'':`${t('current_')}: ${n(x.avg)}, ${t('previous')}: ${n(p.avg)} (${diff>0?'+':''}${n(diff)})`}</p>`,'wide')}
  ${panel(t('hoursBy'),LEVELS.map(l=>{const k=x.v.filter(v=>level(v).k===l.k).length;return `<div class="bar"><span>${t(l.k)}</span><i><em style="width:${k/x.v.length*100}%;background:${l.c}"></em></i><b>${n(k)}</b></div>`}).join(''))}
  ${panel(t('daily'),`<div class="scroll short"><table>${[...days].reverse().map(([d,v])=>{const a=v.reduce((q,w)=>q+w,0)/v.length;return `<tr><th>${d}</th><td><mark style="background:${level(a).c}">${n(a)}</mark></td></tr>`}).join('')}</table></div>`)}</div><p class="meta">${t('modelNote')}</p>`;
  const lab=stamp(cut('t'),hours===24);
  chart('c-aqi','line',lab,[line('AQI',cut('aqi'),COL[0],1)]);chart('c-pm25','line',lab,[line('PM2.5',cut('pm25'),COL[1],1)]);chart('c-pm10','line',lab,[line('PM10',cut('pm10'),COL[3],1)]);
  chart('c-hist','line',lab,[line(t('current_'),cut('aqi'),COL[0]),line(t('previous'),prev('aqi'),'#94a3b8')])}
function drawMap(){if(!window.L)return;
  const v=ST.mapView||{c:[32.5,53.5],z:5};
  const m=ST.map=L.map('map',{worldCopyJump:true,preferCanvas:true}).setView(v.c,v.z);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:12,attribution:'© OpenStreetMap'}).addTo(m);
  allCities().forEach(c=>{const d=S.cur[c.id];L.circleMarker([c.lat,c.lon],{radius:9,color:'#fff',weight:1.5,fillColor:level(d?.aqi).c,fillOpacity:.95}).bindTooltip(`${esc(cname(c))}: ${n(d?Math.round(d.aqi):null)}`).on('click',()=>pick(c.id)).addTo(m)});
  m.on('moveend',()=>ST.mapView={c:m.getCenter(),z:m.getZoom()});
  if(ST.mapSel)mapInfo()}
function mapInfo(){const el=$('#mapinfo');if(el&&ST.mapSel)el.innerHTML=conditions(city(ST.mapSel))}
async function pick(id){ST.mapSel=id;mapInfo();$('#mapinfo').scrollIntoView({behavior:'smooth'});await loadOne(city(id));mapInfo()}

/* ---------- shell ---------- */
function shell(){const d=document.documentElement;d.lang=S.prefs.lang;d.dir=fa()?'rtl':'ltr';d.dataset.theme=S.prefs.theme;
  $('meta[name=theme-color]').content=S.prefs.theme==='dark'?'#071426':'#eef5fb';
  const unread=S.notes.filter(x=>!x.read).length;
  const link=([k,ic])=>`<a href="#${k}" class="${ST.route===k?'on':''}">${icon(ic)}<span>${t(k)}</span>${k==='alerts'&&unread?`<em>${n(unread)}</em>`:''}</a>`;
  $('#side').innerHTML=`<div class="brand">AIR MONITOR <b>PRO</b></div>${NAV.map(link).join('')}`;
  $('#tabs').innerHTML=NAV.slice(0,4).map(link).join('')+`<button type="button" data-act="menu">${icon('M4 7h16M4 12h16M4 17h16')}<span>${t('more')}</span></button>`;
  $('#sheet').innerHTML=NAV.slice(4).map(link).join('');
  $('#q').placeholder=t('search');
  $('#refresh').textContent=ST.busy?t('refreshing'):t('refresh');$('#refresh').disabled=ST.busy;
  $('#themebtn').textContent=S.prefs.theme==='dark'?'☀':'☾';$('#themebtn').setAttribute('aria-label',t('appearance'));
  $('#langbtn').textContent=fa()?'EN':'فا';
  const last=Math.max(0,...Object.values(S.cur).map(x=>x.at));
  $('#status').innerHTML=(!navigator.onLine?`<p class="warn">${t('offline')}</p>`:ST.error?`<p class="warn">${t(ST.error)}</p>`:'')+(last?`<p class="meta">${t('updated')}: ${when(last)}</p>`:'')}
function render(keepScroll){token++;const y=scrollY;
  ST.charts.forEach(c=>c.destroy());ST.charts=[];if(ST.map){ST.map.remove();ST.map=null}
  shell();$('#view').innerHTML=(ST.route==='city'?'':`<h1 class="title">${t(ST.route)}</h1>`)+V[ST.route]();
  tick();if(ST.route==='map')drawMap();drawAsync();scrollTo(0,keepScroll?y:0)}
/* Do not rebuild the page under someone who is typing or choosing */
function softRender(){if(document.activeElement?.matches('#view input,#view textarea,#view select'))shell();else render(true)}
async function loadOne(c){if(!navigator.onLine)return;
  const fresh=x=>x&&Date.now()-x.at<6e5;
  try{await Promise.all([fresh(S.cur[c.id])||CORE.fetchCurrent([c]),fresh(S.wx[c.id])||CORE.fetchWeather(c)])}catch(e){ST.error=e.message;shell()}}
let lastAll=+localStorage.getItem('amp:lastAll')||0;
async function refresh(force){if(ST.busy)return;if(!navigator.onLine){shell();if(force)toast(t('offline'));return}
  ST.busy=true;ST.error=null;shell();
  try{
    const list=allCities(),full=force?Date.now()-lastAll>3e5:Date.now()-lastAll>36e5;
    await CORE.fetchCurrent(full?list:CORE.watched().map(city));
    if(full){lastAll=Date.now();localStorage.setItem('amp:lastAll',lastAll)}
    await CORE.fetchWeather(city(ST.route==='city'?ST.arg:S.prefs.home));
    if(force)toast(t('updated'));
  }catch(e){ST.error=e.message.startsWith('err')?e.message:'errServer';if(force)toast(t(ST.error))}
  ST.busy=false;softRender()}

/* ---------- files and sharing ---------- */
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const csv=rows=>'\ufeff'+rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[=+\-@]/.test(s)&&isNaN(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`}).join(',')).join('\n');
async function share(text){try{if(navigator.share){await navigator.share({title:'AIR MONITOR PRO',text});return}await navigator.clipboard.writeText(text);toast(t('copied'))}catch(e){if(e.name!=='AbortError')download('report.txt',text,'text/plain')}}

/* ---------- search ---------- */
let found=[];
const norm=s=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s'-]/g,'');
function results(list,extra=''){const box=$('#results');box.hidden=false;
  box.innerHTML=list.map(c=>`<button type="button" data-act="result" data-arg="${esc(c.id)}">${esc(cname(c))} <small>${esc([c.admin,c.cc&&country(c.cc)].filter(Boolean).join(', '))}</small></button>`).join('')+extra}
function search(){const q=$('#q').value.trim();found=[];
  if(!q){const r=S.recent.map(city);results(r,r.length?'':`<p>${t('searchHint')}</p>`);return}
  const hit=allCities().filter(c=>norm(c.en).includes(norm(q))||norm(c.fa).includes(norm(q))).slice(0,8);
  results(hit,q.length>1?`<button type="button" data-act="online">${t('searchOnline')}: ${esc(q)}</button>`:'')}

/* ---------- actions ---------- */
let installEvt=null;
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
const A={
  open:id=>go('city/'+id),
  fav:id=>{S.favs=S.favs.includes(id)?S.favs.filter(x=>x!==id):[...S.favs,id];S.persist('favs');render(true)},
  home:id=>{S.prefs.home=ST.sel=id;S.persist('prefs');toast(t('saved'))},
  tocompare:id=>{if(!S.compare.includes(id)){if(S.compare.length>=5)return toast(t('limit5'));S.compare.push(id);S.persist('compare')}go('compare')},
  uncompare:id=>{S.compare=S.compare.filter(x=>x!==id);S.persist('compare');render(true)},
  share:id=>{const c=city(id),d=S.cur[id];if(!d)return toast(t('noData'));
    share(`${cname(c)}: AQI ${n(Math.round(d.aqi))} (${t(level(d.aqi).k)})\nPM2.5 ${n(d.pm25,1)} µg/m³, PM10 ${n(d.pm10,1)} µg/m³\n${t('dataTime')}: ${when(d.time)}\n${t('modelNote')}`)},
  analyze:id=>{ST.sel=id;go('analytics')},
  cat:v=>{ST.f.cat=v;ST.f.limit=48;render(true)},more:()=>{ST.f.limit+=48;render(true)},
  range:v=>{ST.range=v;render(true)},rank:v=>{ST.rank=v;render(true)},retry:()=>render(true),
  theme:v=>{S.prefs.theme=v;S.persist('prefs');render(true)},
  lang:v=>{S.prefs.lang=v;S.persist('prefs');render(true)},
  auto:v=>{S.prefs.auto=+v;S.persist('prefs');schedule();render(true)},
  wup:i=>{const w=S.prefs.widgets;i=+i;[w[i-1],w[i]]=[w[i],w[i-1]];S.persist('prefs');render(true)},
  clearnotes:()=>{S.notes=[];S.persist('notes');render(true)},
  addrule:()=>{const id=$('[data-ch=ruleCity]').value,limit=+$('#limit').value;if(!(limit>=1&&limit<=500))return toast('1–500');S.rules=S.rules.filter(r=>r.id!==id).concat({id,limit});S.persist('rules');render(true);refresh()},
  delrule:i=>{S.rules.splice(+i,1);S.persist('rules');render(true)},
  sysnotif:async()=>{const r=await Notification.requestPermission();S.prefs.notif.system=r==='granted';S.persist('prefs');render(true)},
  expcur:()=>download('aqi-cities.csv',csv([['city','country','aqi','pm2_5','pm10','co','no2','so2','o3','data_time','fetched_at'],...ranked('world').map(c=>{const d=S.cur[c.id];return [c.en,c.cc,d.aqi,d.pm25,d.pm10,d.co,d.no2,d.so2,d.o3,new Date(d.time).toISOString(),new Date(d.at).toISOString()]})]),'text/csv'),
  exphist:async()=>{try{const c=city(ST.sel),s=await CORE.fetchSeries(c,30);download(`history-${c.id}.csv`,csv([['time_utc','aqi','pm2_5','pm10'],...s.t.map((x,i)=>[new Date(x*1000).toISOString(),s.aqi[i],s.pm25[i],s.pm10[i]])]),'text/csv')}catch(e){toast(t('errNet'))}},
  expall:()=>download('air-monitor-backup.json',JSON.stringify(Object.fromEntries(Object.entries(S).filter(([,v])=>typeof v!=='function')),null,1),'application/json'),
  wipe:()=>{if(!confirm(t('confirmClear')))return;Object.keys(localStorage).filter(k=>k.startsWith('amp:')).forEach(k=>localStorage.removeItem(k));location.hash='';location.reload()},
  install:async()=>{if(installEvt){installEvt.prompt();installEvt=null}else toast(t('installHint'))},
  report:()=>{const text=$('#rep').value.trim();if(!text)return $('#rep').focus();S.reports.unshift({at:Date.now(),text});S.reports=S.reports.slice(0,20);S.persist('reports');
    share(`AIR MONITOR PRO report\n${text}\n${navigator.userAgent}\nlast error: ${ST.error||'none'}`);render(true)},
  menu:()=>$('#sheet').classList.toggle('open'),
  online:async()=>{const q=$('#q').value.trim();try{found=await CORE.geocode(q,S.prefs.lang);results(found,found.length?'':`<p>${t('noResults')}</p>`)}catch(e){results([],`<p>${t('errNet')}</p>`)}},
  result:id=>{const g=found.find(c=>c.id===id);if(g&&!allCities().some(c=>c.id===id)){S.custom.push(g);S.persist('custom')}
    S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,6);S.persist('recent');$('#results').hidden=true;$('#q').value='';$('#q').blur();go('city/'+id)}
};
const CH={
  region:v=>ST.f.region=v,cc:v=>ST.f.cc=v,prov:v=>{ST.f.prov=v;if(v){ST.f.cc='';ST.f.region='';ST.f.cat='all'}},level:v=>ST.f.level=v,sort:v=>ST.f.sort=v,
  sel:v=>ST.sel=v,school:v=>ST.school=v,ruleCity:v=>ST.sel=v,
  addcmp:v=>{if(!v||S.compare.includes(v))return;if(S.compare.length>=5)return toast(t('limit5'));S.compare.push(v);S.persist('compare')},
  homecity:v=>{S.prefs.home=ST.sel=v;S.persist('prefs');loadOne(city(v))},
  notif:(v,el)=>{S.prefs.notif[el.dataset.key]=el.checked;S.persist('prefs')},
  widget:(v,el)=>{S.prefs.widgets[el.dataset.key][1]=el.checked;S.persist('prefs')}
};
function route(){const [r,arg]=location.hash.slice(1).split('/');ST.route=V[r]?r:'dashboard';ST.arg=arg;if(r==='city')ST.sel=city(arg).id;
  $('#sheet').classList.remove('open');render();
  if(r==='city'){const c=city(arg);loadOne(c).then(()=>{if(ST.route==='city'&&ST.arg===arg)render(true)})}}
let timer;
function schedule(){clearInterval(timer);if(S.prefs.auto)timer=setInterval(()=>{if(!document.hidden)refresh()},S.prefs.auto*6e4)}

document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');
  if(!e.target.closest('.search'))$('#results').hidden=true;
  if(b)A[b.dataset.act]?.(b.dataset.arg);
  else if(!e.target.closest('#sheet'))$('#sheet').classList.remove('open')});
document.addEventListener('change',e=>{const k=e.target.dataset.ch;if(!k)return;CH[k]?.(e.target.value,e.target);if(k!=='ruleCity'){e.target.blur();render(true)}});
$('#q').addEventListener('input',search);$('#q').addEventListener('focus',search);
$('#refresh').onclick=()=>refresh(true);
$('#themebtn').onclick=()=>A.theme(S.prefs.theme==='dark'?'light':'dark');
$('#langbtn').onclick=()=>A.lang(fa()?'en':'fa');
addEventListener('hashchange',route);
addEventListener('online',()=>{ST.error=null;refresh()});addEventListener('offline',shell);
document.addEventListener('visibilitychange',()=>{const last=S.cur[S.prefs.home]?.at||0;if(!document.hidden&&S.prefs.auto&&Date.now()-last>S.prefs.auto*6e4)refresh()});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
addEventListener('amp-alert',async e=>{const x=e.detail,msg=`${t(x.type)}: ${cname(city(x.id))} (AQI ${n(x.aqi)})`;toast(msg);
  if(S.prefs.notif.system&&window.Notification?.permission==='granted'){try{const reg=await navigator.serviceWorker?.ready;reg?reg.showNotification('AIR MONITOR PRO',{body:msg,icon:'icons/icon-192.png',tag:x.key}):new Notification(msg)}catch{}}});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
fetch('data/announcements.json',{cache:'no-store'}).then(r=>r.json()).then(a=>{ST.ann=a;if(ST.route==='school')render(true)}).catch(()=>{});
setInterval(tick,1000);
route();schedule();refresh();
})();
