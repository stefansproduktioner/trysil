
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


// Liftspel – allt innehåll ligger lokalt i appen och fungerar offline.
const riddles = [
  {q:"Ju mer du tar bort från mig, desto större blir jag. Vad är jag?",a:"Ett hål."},
  {q:"Vad blir blötare ju mer det torkar?",a:"En handduk."},
  {q:"Jag har en hals men inget huvud. Jag har två armar men inga händer. Vad är jag?",a:"En skjorta."},
  {q:"Vad kan resa jorden runt men ändå stanna i ett hörn?",a:"Ett frimärke."},
  {q:"Jag har städer men inga hus. Jag har skogar men inga träd. Jag har vatten men inga fiskar. Vad är jag?",a:"En karta."},
  {q:"Vad har ett öga men kan inte se?",a:"En nål."},
  {q:"Jag följer dig överallt i solskenet, men försvinner när mörkret kommer. Vad är jag?",a:"En skugga."},
  {q:"Vad kan du hålla utan att någonsin röra vid det?",a:"Ditt löfte."},
  {q:"Jag har blad men är inget träd. Jag har rygg men inga ben. Vad är jag?",a:"En bok."},
  {q:"Vilken månad har 28 dagar?",a:"Alla månader."},
  {q:"Vad går upp och ner utan att själv flytta sig?",a:"En trappa."},
  {q:"Ju mer det finns av mig, desto mindre kan du se. Vad är jag?",a:"Mörker eller dimma."}
];
let riddleIndex = 0, riddleShown = false;
function showRiddle() {
  const item = riddles[riddleIndex];
  document.getElementById('riddlePrompt').textContent = item.q;
  document.getElementById('riddleProgress').textContent = `Gåta ${riddleIndex + 1} av ${riddles.length}`;
  document.getElementById('riddleAnswer').textContent = 'Svaret visas här när ni är redo.';
  document.getElementById('riddleAnswer').className = 'quiz-feedback';
  riddleShown = false;
}
document.getElementById('showRiddleAnswer')?.addEventListener('click', () => {
  if (riddleShown) return;
  document.getElementById('riddleAnswer').textContent = `Svar: ${riddles[riddleIndex].a}`;
  riddleShown = true;
});
document.getElementById('nextRiddle')?.addEventListener('click', () => {
  riddleIndex = (riddleIndex + 1) % riddles.length;
  showRiddle();
});
showRiddle();
const yesNoQuestions = [
  {q:"Kan en isbjörn och en pingvin mötas naturligt ute i det vilda?",a:false,why:"Nej. Isbjörnar lever i Arktis och pingviner naturligt på södra halvklotet."},
  {q:"Är en liter lös nysnö normalt lättare än en liter vatten?",a:true,why:"Ja. Lös nysnö innehåller mycket luft och väger normalt mindre än samma volym vatten."},
  {q:"Kan blixten slå ner på samma plats två gånger?",a:true,why:"Ja! Höga byggnader och master kan träffas många gånger."},
  {q:"Har alla snöflingor exakt sex armar?",a:false,why:"Nej. Iskristaller kan ha flera olika former, även om sexsidig symmetri är vanlig."},
  {q:"Ligger Trysil i Sverige?",a:false,why:"Nej, Trysil ligger i Norge – nära svenska gränsen."},
  {q:"Kan ljud färdas genom vakuum?",a:false,why:"Nej. Ljud behöver ett material, till exempel luft, vatten eller metall, att färdas genom."},
  {q:"Är en kilometer längre än en engelsk mile?",a:false,why:"Nej. En engelsk mile är cirka 1,61 kilometer."},
  {q:"Kan en bläckfisk smaka med sina armar?",a:true,why:"Ja! Bläckfiskens sugkoppar har känsel- och smakreceptorer."},
  {q:"Är solen en stjärna?",a:true,why:"Ja. Solen är stjärnan i centrum av vårt solsystem."},
  {q:"Kan pingviner flyga?",a:false,why:"Nej, de är fåglar men deras vingar är anpassade för att simma."},
  {q:"Är Mount Everest världens högsta berg mätt från havsnivån?",a:true,why:"Ja, toppen ligger högst över havsnivån."},
  {q:"Har en vuxen människa fler än 200 ben?",a:true,why:"Ja! En vuxen människa har vanligtvis 206 ben."},
  {q:"Kan man se norrsken från rymden?",a:true,why:"Ja. Norrsken kan observeras från rymden, bland annat av astronauter på den internationella rymdstationen."},
  {q:"Är Norge medlem i EU?",a:false,why:"Nej. Norge är med i EES och Schengen, men inte i EU."},
  {q:"Är lax på sushi en norsk export?",a:true,why:"Ja! Norrmännen hjälpte till att introducera lax som sushiråvara och göra laxsushi populärt i Japan."},
  {q:"Har en kamel tre ögonlock?",a:true,why:"Ja. Det tredje, genomskinliga ögonlocket hjälper till att skydda ögat mot sand."}
];
const whoQuestions = [
  "Vem i gänget skulle kunna somna i liften?",
  "Vem skulle mest sannolikt ta fel lift – och ändå låtsas att det var meningen?",
  "Vem packar alldeles för mycket inför en skidresa?",
  "Vem skulle klara sig längst utan mobil?",
  "Vem tar den längsta pausen i värmestugan?",
  "Vem säger ”sista åket” och åker fem gånger till?",
  "Vem skulle bli kompis med hela liftkön?",
  "Vem är mest tävlingsinriktad i backen?",
  "Vem skulle råka beställa mat åt hela bordet?",
  "Vem tar flest bilder men syns aldrig själv på dem?",
  "Vem skulle kunna bli skidlärare efter en enda dag?",
  "Vem har störst chans att glömma var bilen står?",
  "Vem skulle först föreslå afterski?",
  "Vem skulle prata mest om vädret?",
  "Vem skulle överleva bäst en natt i en snödriva?",
  "Vem skulle köpa dyrast souvenir i fjällbutiken?",
  "Vem är bäst på att hitta genvägar – även när de inte finns?",
  "Vem skulle börja sjunga högst i liften?"
];
function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function makeCycler(items) {
  let deck = shuffled(items), index = 0;
  return () => {
    if (index >= deck.length) { deck = shuffled(items); index = 0; }
    return deck[index++];
  };
}
let quizDeck = shuffled(yesNoQuestions), quizIndex = 0, quizAnswered = false, quizCorrect = 0, quizTotal = 0;
const quizPrompt = document.getElementById('quizPrompt');
const quizFeedback = document.getElementById('quizFeedback');
const quizScore = document.getElementById('quizScore');
const quizProgress = document.getElementById('quizProgress');
const yesButton = document.getElementById('answerYes');
const noButton = document.getElementById('answerNo');
function showQuestion() {
  if (quizIndex >= quizDeck.length) { quizDeck = shuffled(yesNoQuestions); quizIndex = 0; }
  quizAnswered = false;
  quizPrompt.textContent = quizDeck[quizIndex].q;
  quizProgress.textContent = `Fråga ${quizIndex + 1} av ${quizDeck.length}`;
  quizFeedback.textContent = 'Vad tror du?';
  quizFeedback.className = 'quiz-feedback';
  yesButton.disabled = false; noButton.disabled = false;
}
function answerQuestion(answer) {
  if (quizAnswered) return;
  quizAnswered = true;
  const item = quizDeck[quizIndex];
  const correct = answer === item.a;
  quizTotal++;
  if (correct) quizCorrect++;
  quizFeedback.textContent = `${correct ? '✓ Rätt!' : '✗ Inte riktigt!'} ${item.why}`;
  quizFeedback.className = `quiz-feedback ${correct ? 'correct' : 'incorrect'}`;
  quizScore.textContent = `Rätt: ${quizCorrect} av ${quizTotal}`;
  yesButton.disabled = true; noButton.disabled = true;
}
yesButton?.addEventListener('click', () => answerQuestion(true));
noButton?.addEventListener('click', () => answerQuestion(false));
document.getElementById('nextQuestion')?.addEventListener('click', () => {
  quizIndex++;
  showQuestion();
});
showQuestion();

const nextWho = makeCycler(whoQuestions);
document.getElementById('nextWho')?.addEventListener('click', () => {
  document.getElementById('whoPrompt').textContent = nextWho();
});


// Norska ord – översättningar, helt lokalt och tillgängligt offline.
const norwegianWords = [
  {word:"dugnad",answer:"Gemensamt frivilligt arbete",options:["Gemensamt frivilligt arbete","En liten stuga","En pratkvarn"]},
  {word:"skravlebøtte",answer:"Pratkvarn",options:["Pratkvarn","En latmask","En dammråtta"]},
  {word:"tørrpinn",answer:"Torrboll eller tråkmåns",options:["Torrboll eller tråkmåns","En slarver","En soffpotatis"]},
  {word:"rar",answer:"Konstig eller underlig",options:["Konstig eller underlig","Snäll och omtänksam","Kissnödig"]},
  {word:"slaraffenliv",answer:"Ett bekymmerslöst och behagligt liv",options:["Ett bekymmerslöst och behagligt liv","Gemensamt frivilligt arbete","En pratig person"]},
  {word:"kjip",answer:"Tråkig, trist eller dålig",options:["Tråkig, trist eller dålig","Rolig och festlig","Väldigt hungrig"]},
  {word:"fjompenisse",answer:"En fånig eller löjlig person",options:["En fånig eller löjlig person","En liten teknisk pryl","En grodyngel"]},
  {word:"lømmel",answer:"En slyngel eller odåga",options:["En slyngel eller odåga","En snäll granne","En farthinder"]},
  {word:"hytte",answer:"Stuga",options:["Stuga","Dammråtta","Snabel-a"]},
  {word:"rumpetroll",answer:"Grodyngel",options:["Grodyngel","Soffpotatis","En slarver"]},
  {word:"fartsdump",answer:"Farthinder",options:["Farthinder","En pratkvarn","Ett bekymmerslöst liv"]},
  {word:"sofagris",answer:"Soffpotatis",options:["Soffpotatis","En slyngel","En torrboll"]},
  {word:"latsabb",answer:"Latmask",options:["Latmask","Dammråtta","Snabel-a"]},
  {word:"tissetrengt",answer:"Kissnödig",options:["Kissnödig","Tråkig eller trist","En liten stuga"]},
  {word:"alfakrøll",answer:"Snabel-a (@)",options:["Snabel-a (@)","En grodyngel","En farthinder"]},
  {word:"slabbedask",answer:"Slarver eller slusk",options:["Slarver eller slusk","En pratkvarn","Ett bekymmerslöst liv"]}
];
let wordDeck = shuffled(norwegianWords), wordIndex = 0, wordAnswered = false, wordCorrect = 0, wordTotal = 0;
const wordPrompt = document.getElementById('wordPrompt');
const wordOptions = document.getElementById('wordOptions');
const wordFeedback = document.getElementById('wordFeedback');
const wordScore = document.getElementById('wordScore');
const wordProgress = document.getElementById('wordProgress');
function showWordQuestion() {
  if (!wordPrompt || !wordOptions) return;
  if (wordIndex >= wordDeck.length) { wordDeck = shuffled(norwegianWords); wordIndex = 0; }
  wordAnswered = false;
  const item = wordDeck[wordIndex];
  wordPrompt.textContent = `Vad betyder «${item.word}»?`;
  wordProgress.textContent = `Ord ${wordIndex + 1} av ${wordDeck.length}`;
  wordFeedback.textContent = 'Välj ett svar!';
  wordFeedback.className = 'quiz-feedback';
  wordOptions.replaceChildren();
  shuffled(item.options).forEach(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-button answer-no';
    button.textContent = option;
    button.addEventListener('click', () => answerWord(option, button));
    wordOptions.appendChild(button);
  });
}
function answerWord(answer, selectedButton) {
  if (wordAnswered) return;
  wordAnswered = true;
  const item = wordDeck[wordIndex];
  const correct = answer === item.answer;
  wordTotal++;
  if (correct) wordCorrect++;
  [...wordOptions.querySelectorAll('button')].forEach(button => {
    button.disabled = true;
    if (button.textContent === item.answer) button.classList.add('correct-choice');
  });
  if (!correct) selectedButton.classList.add('incorrect-choice');
  wordFeedback.textContent = correct ? `✓ Rätt! ${item.word} betyder ${item.answer.toLowerCase()}.` : `✗ Inte riktigt! ${item.word} betyder ${item.answer.toLowerCase()}.`;
  wordFeedback.className = `quiz-feedback ${correct ? 'correct' : 'incorrect'}`;
  wordScore.textContent = `Rätt: ${wordCorrect} av ${wordTotal}`;
}
document.getElementById('nextWord')?.addEventListener('click', () => {
  wordIndex++;
  showWordQuestion();
});
showWordQuestion();
