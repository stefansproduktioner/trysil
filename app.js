
// Ge YouTube-spelaren sidans riktiga ursprung. Det hjälper YouTube att
// identifiera inbäddningar på publicerade HTTPS-sidor (t.ex. GitHub Pages).
const themeSongPlayer=document.getElementById('themeSongPlayer');
if(themeSongPlayer && (location.protocol==='https:' || location.protocol==='http:')){
 const playerUrl=new URL(themeSongPlayer.src);
 playerUrl.searchParams.set('origin',location.origin);
 themeSongPlayer.src=playerUrl.toString();
}
const mapModal=document.getElementById('mapModal');
const viewport=document.getElementById('mapViewport');
const mapImg=document.getElementById('zoomMap');
let scale=1,tx=0,ty=0,pointers=new Map(),startDist=0,startScale=1,startX=0,startY=0,lastX=0,lastY=0;
function renderMap(){mapImg.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;}
function openMap(){mapModal.classList.add('open');mapModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';resetMap();}
function closeMap(){mapModal.classList.remove('open');mapModal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function resetMap(){scale=1;tx=0;ty=0;renderMap();}
function zoom(factor){scale=Math.max(1,Math.min(5,scale*factor));renderMap();}
document.getElementById('openMap').addEventListener('click',openMap);
document.getElementById('closeMap').addEventListener('click',closeMap);
document.getElementById('zoomIn').addEventListener('click',()=>zoom(1.25));
document.getElementById('zoomOut').addEventListener('click',()=>zoom(.8));
document.getElementById('resetZoom').addEventListener('click',resetMap);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMap();});
viewport.addEventListener('pointerdown',e=>{viewport.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){lastX=e.clientX;lastY=e.clientY;}if(pointers.size===2){const p=[...pointers.values()];startDist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);startScale=scale;}});
viewport.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1&&scale>1){tx+=e.clientX-lastX;ty+=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;renderMap();}else if(pointers.size===2){const p=[...pointers.values()];const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);scale=Math.max(1,Math.min(5,startScale*d/(startDist||d)));renderMap();}});
function endPointer(e){pointers.delete(e.pointerId);}
viewport.addEventListener('pointerup',endPointer);viewport.addEventListener('pointercancel',endPointer);

const weatherCode={
  0:['☀️','Klart'],1:['🌤️','Mestadels klart'],2:['⛅','Växlande molnighet'],3:['☁️','Mulet'],
  45:['🌫️','Dimma'],48:['🌫️','Rimfrost-dimma'],51:['🌦️','Lätt duggregn'],53:['🌦️','Duggregn'],55:['🌧️','Kraftigt duggregn'],
  56:['🌧️','Underkylt duggregn'],57:['🌧️','Kraftigt underkylt duggregn'],61:['🌧️','Lätt regn'],63:['🌧️','Regn'],65:['🌧️','Kraftigt regn'],
  66:['🌧️','Underkylt regn'],67:['🌧️','Kraftigt underkylt regn'],71:['🌨️','Lätt snöfall'],73:['❄️','Snöfall'],75:['❄️','Kraftigt snöfall'],
  77:['❄️','Snökorn'],80:['🌧️','Regnskurar'],81:['🌧️','Regnskurar'],82:['🌧️','Kraftiga regnskurar'],85:['🌨️','Snöbyar'],86:['❄️','Kraftiga snöbyar'],
  95:['⛈️','Åska'],96:['⛈️','Åska och hagel'],99:['⛈️','Kraftig åska']
};
function fmtDate(iso){return new Date(iso+'T12:00:00').toLocaleDateString('sv-SE',{weekday:'short',day:'numeric',month:'short'});}
async function loadWeather(){
 const status=document.getElementById('weatherStatus'),grid=document.getElementById('weatherGrid');
 const url='https://api.open-meteo.com/v1/forecast?latitude=61.29926&longitude=12.24198&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum,wind_speed_10m_max&timezone=Europe%2FOslo&forecast_days=16';
 try{
  const res=await fetch(url);if(!res.ok)throw new Error('Väderdata kunde inte hämtas');const data=await res.json();
  const dates=data.daily.time;const from='2027-01-04',to='2027-01-09';const indices=dates.map((d,i)=>({d,i})).filter(x=>x.d>=from&&x.d<=to);
  if(!indices.length){status.textContent='Prognosen för resdagarna är ännu inte tillgänglig. Kom tillbaka närmare avresan – väderkort visas här automatiskt.';return;}
  status.textContent='Senast tillgängliga prognos för resdagarna. Långtidsprognoser är preliminära.';
  grid.innerHTML=indices.map(({d,i})=>{const [icon,label]=weatherCode[data.daily.weather_code[i]]||['🌡️','Varierande'];const hi=Math.round(data.daily.temperature_2m_max[i]),lo=Math.round(data.daily.temperature_2m_min[i]);const snow=Number(data.daily.snowfall_sum[i]||0).toFixed(1);const rain=data.daily.precipitation_probability_max[i];const wind=Math.round(data.daily.wind_speed_10m_max[i]);return `<article class="weather-day"><strong>${fmtDate(d)}</strong><div class="weather-icon">${icon}</div><div>${label}</div><div class="weather-temp">${hi}° / ${lo}°</div><div class="weather-detail">Snö: ${snow} cm<br>Nederbörd: ${rain??'–'}%<br>Vind: ${wind} km/h</div></article>`;}).join('');
 }catch(err){status.textContent='Kunde inte hämta vädret just nu. Kontrollera internetanslutningen eller prova igen senare.';}
}
loadWeather();
if('serviceWorker' in navigator && location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}

// Countdown to departure: 4 January 2027 at 09:00, Norway local time (CET).
function updateCountdown(){
  const target = new Date('2027-01-04T09:00:00+01:00').getTime();
  let remaining = Math.max(0, target - Date.now());
  const day = Math.floor(remaining / 86400000); remaining %= 86400000;
  const hour = Math.floor(remaining / 3600000); remaining %= 3600000;
  const minute = Math.floor(remaining / 60000); remaining %= 60000;
  const second = Math.floor(remaining / 1000);
  const values = {countDays:day,countHours:hour,countMinutes:minute,countSeconds:second};
  Object.entries(values).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.textContent=String(value).padStart(2,'0');});
}
updateCountdown();setInterval(updateCountdown,1000);

// The route draw UI is intentionally a preview until a verified piste/lift graph exists.
const drawButton=document.getElementById('drawTour');
if(drawButton){
 drawButton.addEventListener('click',()=>{
   const level=document.getElementById('difficulty').value;
   const labels={all:'Alla nivåer',easy:'Grön / blå',red:'Röd',black:'Svart'};
   const result=document.getElementById('tourResult');
   result.innerHTML=`<div class="route-placeholder"><strong>🎿 Dagens tur är snart redo!</strong><b>Vald nivå:</b> ${labels[level]}<br><b>Start:</b> Høyfjellssenteret<br><b>Plan:</b> Två sammanhängande åk med ett liftsystem mellan.<p class="prototype-note">Vi håller tillbaka själva lottningen tills vi har verifierat vilka pister som faktiskt hänger ihop med liftarna. Då slipper ni få en omöjlig tur.</p></div>`;
 });
}
let selectedPosition='top';
document.querySelectorAll('.position-button').forEach(button=>button.addEventListener('click',()=>{
 selectedPosition=button.dataset.position;
 document.querySelectorAll('.position-button').forEach(b=>b.classList.toggle('selected',b===button));
}));
const toiletButton=document.getElementById('nearestToilet');
if(toiletButton)toiletButton.addEventListener('click',()=>{
 const piste=document.getElementById('pisteNumber').value;
 const status=document.getElementById('homeStatus');
 status.textContent=piste?`Du har angett pist ${piste} (${selectedPosition==='top'?'toppen':'botten'}). Närmaste WC visas när pist- och toalettpositionerna har digitaliserats.`:'Skriv först in ett pistnummer.';
});


// Load the GeoJSON-derived vector network. Geometry is displayed faithfully; routing stays off until junctions and lift directions are verified.
async function loadNetworkInventory(){
 const status=document.getElementById('networkStatus');
 try{
  const response=await fetch('./assets/trysil-network.geojson');
  if(!response.ok) throw new Error('network data unavailable');
  const network=await response.json();
  const pistes=network.features.filter(f=>f.kind==='piste');
  const lifts=network.features.filter(f=>f.kind==='lift');
  document.getElementById('pisteCount').textContent=pistes.length;
  document.getElementById('liftCount').textContent=lifts.length;
  document.getElementById('wcCount').textContent='—';
  const all=network.features.flatMap(f=>f.coordinates);
  const lons=all.map(p=>p[0]),lats=all.map(p=>p[1]);
  const minX=Math.min(...lons),maxX=Math.max(...lons),minY=Math.min(...lats),maxY=Math.max(...lats);
  const w=900,h=620,pad=18;
  const project=p=>[pad+(p[0]-minX)/(maxX-minX)*(w-pad*2),h-pad-(p[1]-minY)/(maxY-minY)*(h-pad*2)];
  const paths=network.features.map(f=>{const pts=f.coordinates.map(project).map(p=>p.join(',')).join(' ');const color=f.kind==='lift'?'#247e9b':'#d34f3e';const width=f.kind==='lift'?2.8:2.1;return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity=".88"/>`;}).join('');
  document.getElementById('networkVisual').innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Vektorkarta med ${pistes.length} pister och ${lifts.length} liftar">${paths}</svg>`;
  const qa=network.qualityAudit;
  status.textContent=`${pistes.length} pistlinjer och ${lifts.length} liftlinjer inlästa från GeoJSON. ${qa.pistePisteCrossingsForReview} möjliga pistkorsningar har identifierats för manuell kontroll. Nätet är ännu inte godkänt för ruttberäkning.`;
 }catch(error){status.textContent='Det digitala pist- och liftunderlaget kunde inte läsas in.';}
}
loadNetworkInventory();
