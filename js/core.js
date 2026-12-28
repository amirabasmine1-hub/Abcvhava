/* Storage, AQI rules, API access and alerts */
(function(){
const KEY='amp:';
const load=(k,d)=>{try{const v=localStorage.getItem(KEY+k);return v?JSON.parse(v):d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{/* storage full: drop history cache first */try{localStorage.removeItem(KEY+'series');localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}}};

const defaults={lang:'en',theme:'dark',home:'ir-tehran',auto:15,
  widgets:[['gauge',true],['analysis',true],['chart',true],['favs',true],['rank',true],['clock',true]],
  notif:{high:true,unhealthy:true,sudden:true,system:false}};
const S={
  prefs:Object.assign({},defaults,load('prefs',{})),
  favs:load('favs',['ir-tehran','ir-mashhad','ir-isfahan']),
  compare:load('compare',['ir-tehran','ir-mashhad']),
  recent:load('recent',[]),
  custom:load('custom',[]),
  cur:load('cur',{}),        // id -> {aqi,pm25,pm10,co,no2,so2,o3,time,at}
  wx:load('wx',{}),          // id -> {temp,hum,wind,at}
  series:load('series',{}),  // id -> {at,days,t[],aqi[],pm25[],pm10[]}
  rules:load('rules',[]),    // {id,limit}
  notes:load('notes',[]),
  reports:load('reports',[]),
  persist(...k){k.forEach(n=>save(n,S[n]))}
};
S.prefs.notif=Object.assign({},defaults.notif,S.prefs.notif);

const allCities=()=>DATA.cities.concat(S.custom);
const city=id=>allCities().find(c=>c.id===id)||DATA.cities[0];

const LEVELS=[
 {k:'good',max:50,c:'#22c55e'},{k:'moderate',max:100,c:'#facc15'},{k:'usg',max:150,c:'#fb923c'},
 {k:'unhealthy',max:200,c:'#ef4444'},{k:'veryUnhealthy',max:300,c:'#a855f7'},{k:'hazardous',max:Infinity,c:'#881337'}];
const level=a=>a==null?{k:'unknown',c:'#64748b',i:-1}:(i=>({...LEVELS[i],i}))(LEVELS.findIndex(l=>Math.round(a)<=l.max));

/* Activity guidance paraphrased from the US EPA AQI categories */
const ADVICE=[
 [['Air quality is fine for outdoor activity.','Open windows and air out your home.'],['هوا برای فعالیت بیرون مناسب است.','پنجره‌ها را باز کنید و خانه را تهویه کنید.']],
 [['Most people can be active outside as usual.','If you are unusually sensitive, shorten long or hard exertion and watch for coughing or breathlessness.'],['بیشتر افراد می‌توانند طبق معمول بیرون فعالیت کنند.','اگر خیلی حساس هستید، فعالیت طولانی یا سنگین را کمتر کنید و مراقب سرفه یا تنگی نفس باشید.']],
 [['Children, older adults, pregnant people and anyone with heart or lung disease should reduce long or hard outdoor exertion.','Take more breaks. People with asthma should keep their reliever medicine nearby.'],['کودکان، سالمندان، زنان باردار و بیماران قلبی یا ریوی فعالیت طولانی یا سنگین بیرون را کم کنند.','بیشتر استراحت کنید. افراد مبتلا به آسم داروی تسکین‌دهنده را همراه داشته باشند.']],
 [['Sensitive groups should avoid long or hard outdoor exertion.','Everyone else should reduce it. Move exercise indoors.','Keep windows closed.'],['گروه‌های حساس از فعالیت طولانی یا سنگین بیرون خودداری کنند.','سایر افراد آن را کاهش دهند. ورزش را به فضای بسته ببرید.','پنجره‌ها را ببندید.']],
 [['Sensitive groups should avoid all outdoor exertion.','Everyone else should avoid long or hard exertion outside.','A well-fitted N95 or FFP2 mask lowers particle exposure.'],['گروه‌های حساس هیچ فعالیت بدنی بیرون نداشته باشند.','سایر افراد از فعالیت طولانی یا سنگین بیرون پرهیز کنند.','ماسک مناسب N95 یا FFP2 تماس با ذرات را کم می‌کند.']],
 [['Everyone should avoid outdoor physical activity.','Stay indoors with windows closed and use a HEPA air cleaner if you have one.','Seek medical help for chest pain or serious trouble breathing.'],['همه از فعالیت بدنی در فضای باز خودداری کنند.','در خانه با پنجره بسته بمانید و در صورت امکان از تصفیه هوای HEPA استفاده کنید.','در صورت درد قفسه سینه یا مشکل جدی تنفس فوراً کمک پزشکی بگیرید.']]];

const AIR='https://air-quality-api.open-meteo.com/v1/air-quality';
const VARS='us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone';
async function getJSON(url){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),20000);
  try{
    let r;try{r=await fetch(url,{signal:ctl.signal,cache:'no-store'})}catch{throw new Error('errNet')}
    if(r.status===429)throw new Error('errLimit');
    if(!r.ok)throw new Error('errServer');
    return await r.json();
  }finally{clearTimeout(timer)}
}
const coords=list=>`latitude=${list.map(c=>c.lat).join(',')}&longitude=${list.map(c=>c.lon).join(',')}`;
const num=v=>typeof v==='number'?v:null;

async function fetchCurrent(list){
  for(let i=0;i<list.length;i+=90){
    const part=list.slice(i,i+90);
    const res=await getJSON(`${AIR}?${coords(part)}&current=${VARS}&timeformat=unixtime`);
    (Array.isArray(res)?res:[res]).forEach((r,j)=>{
      const c=r.current;if(!c||num(c.us_aqi)==null)return;
      const id=part[j].id,old=S.cur[id];
      const next={aqi:c.us_aqi,pm25:num(c.pm2_5),pm10:num(c.pm10),co:num(c.carbon_monoxide),no2:num(c.nitrogen_dioxide),so2:num(c.sulphur_dioxide),o3:num(c.ozone),time:c.time*1000,at:Date.now()};
      S.cur[id]=next;checkAlerts(id,old,next);
    });
    S.persist('cur');
  }
}
async function fetchWeather(c){
  const r=await getJSON(`https://api.open-meteo.com/v1/forecast?${coords([c])}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timeformat=unixtime`);
  const w=r.current;if(!w)return;
  S.wx[c.id]={temp:num(w.temperature_2m),hum:num(w.relative_humidity_2m),wind:num(w.wind_speed_10m),at:Date.now()};S.persist('wx');
}
/* Past hours only: forecast values are cut off so they are never shown as history */
async function fetchSeries(c,days){
  const have=S.series[c.id];
  if(have&&have.days>=days&&Date.now()-have.at<36e5)return have;
  if(!navigator.onLine){if(have)return have;throw new Error('errNet')}
  const r=await getJSON(`${AIR}?${coords([c])}&hourly=us_aqi,pm2_5,pm10&past_days=${days}&forecast_days=1&timeformat=unixtime`);
  const h=r.hourly,now=Date.now()/1000,n=h.time.filter(t=>t<=now).length;
  const out={at:Date.now(),days,t:h.time.slice(0,n),aqi:h.us_aqi.slice(0,n),pm25:h.pm2_5.slice(0,n),pm10:h.pm10.slice(0,n)};
  S.series[c.id]=out;
  Object.keys(S.series).sort((a,b)=>S.series[b].at-S.series[a].at).slice(6).forEach(k=>delete S.series[k]);
  S.persist('series');return out;
}
async function geocode(q,lang){
  const r=await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=${lang}`);
  return (r.results||[]).map(g=>({id:'g-'+g.id,en:g.name,fa:g.name,lat:g.latitude,lon:g.longitude,cc:g.country_code||'',admin:g.admin1||'',region:'',custom:true}));
}

const watched=()=>[...new Set([S.prefs.home,...S.favs,...S.rules.map(r=>r.id)])];
function checkAlerts(id,old,n){
  if(!watched().includes(id))return;
  const p=S.prefs.notif,hits=[];
  if(p.high&&n.aqi>=201)hits.push('aHigh');else if(p.unhealthy&&n.aqi>=151)hits.push('aUnhealthy');
  if(p.sudden&&old&&old.time<n.time&&n.time-old.time<=3*36e5&&n.aqi-old.aqi>=30)hits.push('aSudden');
  if(S.rules.some(r=>r.id===id&&n.aqi>=r.limit))hits.push('aCustom');
  for(const type of hits){
    const key=`${id}:${type}:${new Date(n.time).toISOString().slice(0,10)}`; // once per city, type and day
    if(S.notes.some(x=>x.key===key))continue;
    const note={key,id,type,aqi:Math.round(n.aqi),time:n.time,read:false};
    S.notes.unshift(note);S.notes=S.notes.slice(0,60);S.persist('notes');
    window.dispatchEvent(new CustomEvent('amp-alert',{detail:note}));
  }
}
window.CORE={S,defaults,allCities,city,LEVELS,level,ADVICE,fetchCurrent,fetchWeather,fetchSeries,geocode,watched};
})();
