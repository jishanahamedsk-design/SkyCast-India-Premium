
(() => {
"use strict";

const $ = id => document.getElementById(id);
const P = window.SkyCastPremium;

const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const AQ = "https://air-quality-api.open-meteo.com/v1/air-quality";
const ARCHIVE = "https://archive-api.open-meteo.com/v1/archive";

const STORE = {
  favorites:"skycast-favorites",
  history:"skycast-history",
  widgets:"skycast-widgets",
  theme:"skycast-theme",
  unit:"skycast-unit"
};

const state = {
  location:null,
  weather:null,
  air:null,
  unit:readText(STORE.unit,"C") === "F" ? "F" : "C",
  favorites:Array.isArray(read(STORE.favorites,[]))?read(STORE.favorites,[]):[],
  history:Array.isArray(read(STORE.history,[]))?read(STORE.history,[]):[],
  widgets:Array.isArray(read(STORE.widgets,[]))?read(STORE.widgets,[]):[],
  map:null,
  marker:null,
  compare:null,
  request:0
};

function read(key,fallback){
  try{
    const raw=localStorage.getItem(key);
    if(raw===null)return fallback;
    const parsed=JSON.parse(raw);
    return parsed ?? fallback;
  }catch(_){
    return fallback;
  }
}

function readText(key,fallback){
  try{
    return localStorage.getItem(key)||fallback;
  }catch(_){
    return fallback;
  }
}

function save(key,value){
  try{
    localStorage.setItem(key,JSON.stringify(value));
    return true;
  }catch(error){
    console.warn(`SkyCast could not save ${key}:`,error);
    return false;
  }
}

function esc(s){
  return String(s??"").replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

/* =========================================
   SVG ICONS — NO EMOJI CHARACTERS
========================================= */

function iconSvg(symbol,extraClass=""){
  return `<svg class="icon ${extraClass}" aria-hidden="true" focusable="false"><use href="#${symbol}"></use></svg>`;
}

function weatherKind(code,isDay=true){
  code=Number(code);
  if(code===0)return isDay?"sun":"moon";
  if(code===1||code===2)return "partly";
  if(code===3)return "cloud";
  if(code===45||code===48)return "fog";
  if([51,53,55,56,57,61,63,65,66,67,80,81].includes(code))return "rain";
  if([71,73,75,77,85,86].includes(code))return "snow";
  if([82,95,96,99].includes(code))return "storm";
  return "partly";
}

function weatherSymbol(code,isDay=true){
  const kind=weatherKind(code,isDay);
  const title=P.weather(code)[0];

  const open=`<svg class="weather-symbol symbol-${kind}" viewBox="0 0 64 64" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg">`;
  const close="</svg>";

  const cloud='<path d="M17 40h31a9 9 0 0 0 0-18 14 14 0 0 0-27-3A11 11 0 0 0 17 40Z" fill="#f8fcff" stroke="#d5e5f2" stroke-width="2.2" stroke-linejoin="round"/>';

  const rays='<g stroke="#eab84e" stroke-width="2.8" stroke-linecap="round"><path d="M28 4v5M28 39v5M6 26h5M45 26h5M12 10l4 4M40 38l4 4M44 10l-4 4M16 38l-4 4"/></g>';

  let art="";

  if(kind==="sun"){
    art=`${rays}<circle cx="28" cy="26" r="12" fill="#f7c95f" stroke="#e9ad3d" stroke-width="2"/>`;

  }else if(kind==="moon"){
    art='<path d="M42 9a22 22 0 1 0 13 36A19 19 0 0 1 42 9Z" fill="#e4edff" stroke="#a7c1e5" stroke-width="2"/><path d="M15 13v3M13.5 14.5h3" stroke="#dce9fb" stroke-width="2" stroke-linecap="round"/>';

  }else if(kind==="partly"){
    art=`<circle cx="42" cy="19" r="9" fill="#f4c65d" stroke="#e8b04b" stroke-width="1.8"/><g stroke="#eab84e" stroke-width="2.2" stroke-linecap="round"><path d="M42 5v4M42 29v4M28 19h4M52 19h4M32 9l3 3M49 26l3 3"/></g>${cloud}`;

  }else if(kind==="cloud"){
    art=cloud;

  }else if(kind==="fog"){
    art=`${cloud}<g stroke="#8da8c0" stroke-width="2.5" stroke-linecap="round"><path d="M12 47h39M18 54h30"/></g>`;

  }else if(kind==="rain"){
    art=`${cloud}<g stroke="#4598d8" stroke-width="3" stroke-linecap="round"><path d="m23 46-3 7M34 46l-3 7M45 46l-3 7"/></g>`;

  }else if(kind==="snow"){
    art=`${cloud}<g stroke="#64a9dc" stroke-width="2" stroke-linecap="round"><path d="M22 47v9m-4.5-4.5h9m-3.2-3.2-3.6 3.6m0-3.6 3.6 3.6M42 47v9m-4.5-4.5h9m-3.2-3.2-3.6 3.6m0-3.6 3.6 3.6"/></g>`;

  }else{
    art=`${cloud}<path d="m34 40-7 10h7l-3 9 12-14h-7l3-5Z" fill="#edc35c" stroke="#dca83f" stroke-width="1.5" stroke-linejoin="round"/>`;
  }

  return open+art+close;
}

function isDayAtTime(iso){
  const match=String(iso||"").match(/T(\d{2}):/);
  if(!match)return true;
  const hour=Number(match[1]);
  return hour>=6&&hour<18;
}

/* =========================================
   FORMATTING
========================================= */

function celsius(v){
  return state.unit==="C"
    ? Math.round(v)
    : Math.round(v*9/5+32);
}

function unit(){
  return state.unit==="C"?"°C":"°F";
}

function wind(v){
  return state.unit==="C"
    ? `${Math.round(v)} km/h`
    : `${Math.round(v*.621371)} mph`;
}

function status(msg=""){
  $("statusLine").textContent=msg;
}

async function json(url,{timeout=18000}={}){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);

  try{
    const r=await fetch(url,{signal:controller.signal});

    if(!r.ok){
      throw new Error(`Weather service returned ${r.status}`);
    }

    return await r.json();

  }catch(error){

    if(error.name==="AbortError"){
      throw new Error("The request timed out. Check your internet connection and try again.");
    }

    if(error instanceof TypeError){
      throw new Error("Could not connect to the weather service. Check your internet connection.");
    }

    throw error;

  }finally{
    clearTimeout(timer);
  }
}

function indian(loc){
  return String(loc.country_code||"").toUpperCase()==="IN" ||
    String(loc.country||"").toLowerCase()==="india";
}

function coordsId(l){
  return `${Number(l.latitude).toFixed(3)},${Number(l.longitude).toFixed(3)}`;
}

function normalizeLocation(l){
  return {
    name:l.name,
    admin1:l.admin1||"",
    admin2:l.admin2||"",
    admin3:l.admin3||"",
    feature_code:l.feature_code||"",
    population:Number(l.population)||0,
    country:"India",
    country_code:"IN",
    latitude:Number(l.latitude),
    longitude:Number(l.longitude),
    timezone:"Asia/Kolkata"
  };
}

/* =========================================
   INDIA LOCATION SEARCH
========================================= */

function locationScore(loc,query){
  const name=String(loc.name||"").toLowerCase();
  const q=query.trim().toLowerCase();

  let score=0;

  if(name===q) score+=1000;
  else if(name.startsWith(q)) score+=500;
  else if(name.includes(q)) score+=250;

  const full=[name,loc.admin2,loc.admin1]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if(full.includes(q)) score+=100;

  score+=Math.min(50,Math.log10((loc.population||0)+1)*5);

  if(/^PPLC|^PPLA/.test(loc.feature_code||"")) score+=15;

  return score;
}

async function searchIndia(query){
  const clean=query.trim();

  if(clean.length<2){
    return [];
  }

  const u=new URL(GEO);

  u.searchParams.set("name",clean);
  u.searchParams.set("count","100");
  u.searchParams.set("language","en");
  u.searchParams.set("format","json");
  u.searchParams.set("countryCode","IN");

  const data=await json(u);

  const results=(data.results||[])
    .filter(indian)
    .map(normalizeLocation)
    .filter(loc=>
      Number.isFinite(loc.latitude)&&
      Number.isFinite(loc.longitude)
    );

  const unique=new Map();

  results.forEach(loc=>{
    const key=[
      loc.name.toLowerCase(),
      loc.admin2.toLowerCase(),
      loc.admin1.toLowerCase(),
      coordsId(loc)
    ].join("|");

    if(!unique.has(key)){
      unique.set(key,loc);
    }
  });

  return [...unique.values()]
    .sort((a,b)=>
      locationScore(b,clean)-locationScore(a,clean)
    )
    .slice(0,15);
}

function locationDetails(loc){
  return [
    loc.admin2,
    loc.admin1,
    "India"
  ].filter(Boolean).join(", ");
}

function renderSearchResults(results){
  const box=$("searchResults");
  box.replaceChildren();

  if(!results.length){
    box.hidden=true;
    status("No matching Indian location found. Try adding a district or state name.");
    return;
  }

  results.forEach(loc=>{
    const b=document.createElement("button");

    b.type="button";
    b.className="result-option";

    const title=document.createElement("span");
    title.textContent=loc.name;

    const small=document.createElement("small");
    small.textContent=locationDetails(loc);

    b.append(title,small);

    b.addEventListener("click",()=>{
      box.hidden=true;
      $("citySearch").value=loc.name;
      loadLocation(loc);
    });

    box.append(b);
  });

  box.hidden=false;
  status(`${results.length} matching Indian locations found.`);
}

/* =========================================
   WEATHER API
========================================= */

function forecastUrl(loc){
  const u=new URL(FORECAST);

  const p={
    latitude:loc.latitude,
    longitude:loc.longitude,
    timezone:"Asia/Kolkata",
    forecast_days:"7",

    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility",

    hourly:"temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,rain,weather_code,wind_speed_10m,uv_index,visibility",

    daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_speed_10m_max"
  };

  Object.entries(p).forEach(([k,v])=>
    u.searchParams.set(k,v)
  );

  return u;
}

async function loadLocation(loc){
  const request=++state.request;

  status("Fetching the latest forecast…");
  $("searchButton").disabled=true;

  try{
    const [weather,air]=await Promise.all([
      json(forecastUrl(loc)),

      json(
        `${AQ}?latitude=${loc.latitude}&longitude=${loc.longitude}&current=us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone&hourly=grass_pollen,birch_pollen,ragweed_pollen&timezone=Asia%2FKolkata`
      ).catch(()=>null)
    ]);

    if(request!==state.request)return;

    state.location=loc;
    state.weather=weather;
    state.air=air;

    renderAll();
    status("");
    saveSnapshot();
    updateMap();
    renderHistory();
    renderFavorites();
    renderWidgets();

  }catch(e){
    if(request===state.request){
      status(`${e.message}. Check your internet connection and try again.`);
    }
  }finally{
    if(request===state.request){
      $("searchButton").disabled=false;
    }
  }
}

/* =========================================
   RENDER ALL WEATHER SECTIONS
========================================= */

function renderAll(){
  renderCurrent();
  renderHighlights();
  renderHourly();
  renderDaily();
  renderRain();
  renderSun();
  renderAir();
  renderAlerts();
  renderClothes();
  renderActivities();
  renderPhoto();
  renderFavoriteButton();
  renderWidgets();
  renderChartPlaceholder();
}

/* =========================================
   LIVING SKY — TIME + WEATHER ATMOSPHERE
========================================= */

function skyMinutes(value){
  if(!value)return null;

  const match=String(value).match(/T(\d{2}):(\d{2})/);

  if(!match)return null;

  return Number(match[1])*60+Number(match[2]);
}

function getSkyPhase(current,daily){
  const now=skyMinutes(current.time);
  const sunrise=skyMinutes(daily.sunrise?.[0]);
  const sunset=skyMinutes(daily.sunset?.[0]);

  if(now===null){
    return current.is_day===0?"phase-night":"phase-day";
  }

  if(sunrise===null||sunset===null){
    if(now>=300&&now<420)return "phase-dawn";
    if(now>=420&&now<660)return "phase-morning";
    if(now>=960&&now<1140)return "phase-sunset";
    if(now>=1140||now<300)return "phase-night";
    return "phase-day";
  }

  if(now>=sunrise-30&&now<sunrise+60){
    return "phase-dawn";
  }

  if(now>=sunrise+60&&now<sunrise+240){
    return "phase-morning";
  }

  if(now>=sunset-90&&now<sunset+30){
    return "phase-sunset";
  }

  if(now<sunrise-30||now>=sunset+30){
    return "phase-night";
  }

  return "phase-day";
}

function getSkyCondition(code){
  code=Number(code);

  if(code===0)return "clear";

  if([1,2,3].includes(code)){
    return "cloudy";
  }

  if([45,48].includes(code)){
    return "fog";
  }

  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)){
    return "rain";
  }

  if([95,96,99].includes(code)){
    return "storm";
  }

  if([71,73,75,77,85,86].includes(code)){
    return "snow";
  }

  return "cloudy";
}

function updateLivingSky(current,daily){
  const scene=$("currentScene");

  if(!scene||!current)return;

  const phase=getSkyPhase(current,daily);
  const condition=getSkyCondition(current.weather_code);

  let sky=scene.querySelector(".sky-atmosphere");

  if(!sky){
    sky=document.createElement("div");
    sky.className="sky-atmosphere";
    sky.setAttribute("aria-hidden","true");

    sky.innerHTML=`
      <div class="sky-sun"></div>
      <div class="sky-moon"></div>
      <div class="sky-stars"></div>
      <div class="sky-cloud cloud-one"></div>
      <div class="sky-cloud cloud-two"></div>
      <div class="sky-rain"></div>
      <div class="sky-mist"></div>
      <div class="sky-lightning"></div>
    `;

    scene.prepend(sky);
  }

  sky.className=`sky-atmosphere ${phase} weather-${condition}`;

  const cloudCover=Number(current.cloud_cover)||0;

  sky.style.setProperty(
    "--sky-cloud-opacity",
    Math.max(.15,Math.min(.9,cloudCover/100))
  );

  const precipitation=Number(current.precipitation)||0;

  sky.style.setProperty(
    "--sky-rain-opacity",
    Math.max(.25,Math.min(.8,.3+precipitation*.15))
  );

  sky.dataset.phase=phase;
  sky.dataset.condition=condition;
  sky.dataset.weatherCode=String(current.weather_code);

  scene.dataset.skyPhase=phase;
  scene.dataset.skyCondition=condition;
}

/* =========================================
   CURRENT WEATHER
========================================= */

function renderCurrent(){
  const c=state.weather.current;
  const d=state.weather.daily;
  const info=P.weather(c.weather_code);

  $("placeTitle").textContent=state.location.name;

  $("placeSubtitle").textContent=[
    state.location.admin2,
    state.location.admin1,
    "India"
  ].filter(Boolean).join(", ");

  $("currentTemp").textContent=`${celsius(c.temperature_2m)}°`;
  $("currentCondition").textContent=info[0];
  $("currentIcon").innerHTML=weatherSymbol(c.weather_code,c.is_day!==0);

  $("feelsLike").textContent=
    `Feels like ${celsius(c.apparent_temperature)}${unit()}`;

  $("highLow").textContent=
    `${celsius(d.temperature_2m_max[0])}° / ${celsius(d.temperature_2m_min[0])}°`;

  $("localTime").textContent=P.time(c.time);

  $("liveClock").textContent=
    `LIVE · ${P.time(new Date().toISOString())} IST`;

  $("todayDate").textContent=
    new Intl.DateTimeFormat("en-IN",{
      weekday:"long",
      day:"numeric",
      month:"long",
      year:"numeric",
      timeZone:"Asia/Kolkata"
    }).format(new Date());

  $("currentScene").className=
    `current-weather weather-scene ${c.is_day===0?"night":info[2]}`;

  updateLivingSky(c,d);
}

/* =========================================
   WEATHER HIGHLIGHTS
========================================= */

function renderHighlights(){
  const c=state.weather.current;
  const h=state.weather.hourly;

  const now=new Date(c.time).getTime();

  const i=Math.max(
    0,
    h.time.findIndex(t=>new Date(t).getTime()>=now)
  );

  const rain=Math.max(
    0,
    ...h.precipitation_probability.slice(i,i+3).filter(Number.isFinite)
  );

  $("humidity").textContent=`${c.relative_humidity_2m}%`;
  $("wind").textContent=wind(c.wind_speed_10m);
  $("windDirection").textContent=P.windDirection(c.wind_direction_10m);

  $("uv").textContent=P.safe(c.uv_index,1);
  $("uvLabel").textContent=P.uvLabel(c.uv_index);

  $("pressure").textContent=`${Math.round(c.pressure_msl)} hPa`;
  $("cloud").textContent=`${c.cloud_cover}%`;

  $("visibility").textContent=
    Number.isFinite(c.visibility)
      ? `${(c.visibility/1000).toFixed(1)} km`
      : "—";

  $("rainChance").textContent=`${Math.round(rain)}%`;
  $("gusts").textContent=wind(c.wind_gusts_10m);
}

function nextHourIndex(){
  const t=new Date(state.weather.current.time).getTime();

  let i=state.weather.hourly.time.findIndex(
    x=>new Date(x).getTime()>=t
  );

  return Math.max(0,i);
}

/* =========================================
   HOURLY FORECAST
========================================= */

function renderHourly(){
  const h=state.weather.hourly;
  const i=nextHourIndex();

  $("hourlyForecast").replaceChildren();

  h.time.slice(i,i+24).forEach((t,j)=>{
    const n=i+j;
    const el=document.createElement("div");

    el.className="hour-item";

    el.innerHTML=`
      <div class="hour-time">${j===0?"Now":P.time(t)}</div>
      <span class="hour-icon">${weatherSymbol(h.weather_code[n],isDayAtTime(t))}</span>
      <div class="hour-temp">${celsius(h.temperature_2m[n])}°</div>
      <div class="hour-rain">${iconSvg("i-droplet","inline-icon")} ${h.precipitation_probability[n]??0}%</div>
    `;

    $("hourlyForecast").append(el);
  });
}

/* =========================================
   7-DAY FORECAST
========================================= */

function renderDaily(){
  const d=state.weather.daily;

  const lo=Math.min(...d.temperature_2m_min);
  const hi=Math.max(...d.temperature_2m_max);

  $("dailyForecast").replaceChildren();

  d.time.forEach((t,i)=>{
    const info=P.weather(d.weather_code[i]);
    const el=document.createElement("article");

    el.className="day-card";

    const width=Math.max(
      8,
      Math.min(
        100,
        (d.temperature_2m_max[i]-lo)/(hi-lo||1)*100
      )
    );

    el.innerHTML=`
      <div class="day-name">${i===0?"Today":P.date(t)}</div>
      <span class="day-icon">${weatherSymbol(d.weather_code[i],true)}</span>
      <div class="day-condition">${info[0]}</div>
      <div class="day-temps">
        <span>${celsius(d.temperature_2m_max[i])}°</span>
        <span>${celsius(d.temperature_2m_min[i])}°</span>
      </div>
      <div class="temp-bar"><i style="width:${width}%"></i></div>
      <div class="day-rain">${iconSvg("i-droplet","inline-icon")} ${d.precipitation_probability_max[i]??0}% rain</div>
    `;

    $("dailyForecast").append(el);
  });
}

/* =========================================
   RAIN TIMELINE
========================================= */

function renderRain(){
  const h=state.weather.hourly;
  const i=nextHourIndex();
  const host=$("rainTimeline");

  host.replaceChildren();

  const vals=h.precipitation_probability.slice(i,i+12);

  const max=Math.max(
    10,
    ...vals.filter(Number.isFinite)
  );

  vals.forEach((v,j)=>{
    const el=document.createElement("div");
    el.className="rain-column";

    const value=Number(v)||0;

    el.innerHTML=`
      <span class="rain-prob">${Math.round(value)}%</span>
      <div class="rain-bar-wrap">
        <i class="rain-bar" style="height:${value/max*100}%"></i>
      </div>
      <span class="rain-hour">${j===0?"Now":P.time(h.time[i+j])}</span>
    `;

    host.append(el);
  });

  const maxProb=Math.max(0,...vals.filter(Number.isFinite));

  $("rainSummary").textContent=
    `Peak chance ${Math.round(maxProb)}%`;
}

/* =========================================
   SUNRISE AND SUNSET ANIMATION
========================================= */

let sunArcAnimationFrame=null;

function getIndiaMinutes(){
  const parts=new Intl.DateTimeFormat("en-GB",{
    timeZone:"Asia/Kolkata",
    hour:"2-digit",
    minute:"2-digit",
    second:"2-digit",
    hourCycle:"h23"
  }).formatToParts(new Date());

  const get=type=>Number(parts.find(p=>p.type===type)?.value||0);

  return get("hour")*60+get("minute")+get("second")/60;
}

function updateSunArc(){
  const path=$("sunArcPath");
  const sun=$("sunArcSun");

  if(!path||!sun||!state.weather)return;

  const daily=state.weather.daily;

  const sunrise=skyMinutes(daily.sunrise?.[0]);
  const sunset=skyMinutes(daily.sunset?.[0]);

  if(!Number.isFinite(sunrise)||!Number.isFinite(sunset)||sunset<=sunrise){
    sun.style.opacity="0";
    return;
  }

  const now=getIndiaMinutes();
  const daylight=now>=sunrise&&now<=sunset;

  if(!daylight){
    sun.style.opacity="0";
    return;
  }

  const progress=Math.max(0,Math.min(1,(now-sunrise)/(sunset-sunrise)));

  try{
    const point=path.getPointAtLength(path.getTotalLength()*progress);

    sun.setAttribute("cx",point.x.toFixed(2));
    sun.setAttribute("cy",point.y.toFixed(2));
    sun.style.opacity="1";

    sun.setAttribute(
      "aria-label",
      `Sun position: ${Math.round(progress*100)} percent from sunrise to sunset`
    );

  }catch(error){
    console.warn("SkyCast sun arc could not be updated:",error);
  }
}

function animateSunArc(){
  updateSunArc();
  sunArcAnimationFrame=requestAnimationFrame(animateSunArc);
}

function startSunArcAnimation(){
  if(sunArcAnimationFrame!==null)return;
  sunArcAnimationFrame=requestAnimationFrame(animateSunArc);
}

function renderSun(){
  const d=state.weather.daily;

  const rise=d.sunrise[0];
  const set=d.sunset[0];

  $("sunrise").textContent=P.time(rise);
  $("sunset").textContent=P.time(set);

  const r=new Date(rise);
  const s=new Date(set);

  const morningStart=new Date(r.getTime()-30*60000);
  const morningEnd=new Date(r.getTime()+30*60000);

  const eveningStart=new Date(s.getTime()-45*60000);
  const eveningEnd=new Date(s.getTime()+15*60000);

  $("goldenHours").textContent=
    `Estimated golden-hour windows: morning ${P.time(morningStart.toISOString())}–${P.time(morningEnd.toISOString())}; evening ${P.time(eveningStart.toISOString())}–${P.time(eveningEnd.toISOString())}. Actual light varies with terrain and cloud cover.`;

  updateSunArc();
  startSunArcAnimation();
}

/* =========================================
   AIR QUALITY
========================================= */

async function renderAir(){
  const c=state.air?.current;

  if(!c||c.us_aqi==null){
    $("aqiValue").textContent="—";
    $("aqiLabel").textContent="Data unavailable";
    $("aqiDescription").textContent=
      "The provider did not return air-quality data for this location.";

    ["pm25","pm10","co","no2","ozone"].forEach(
      id=>$(id).textContent="—"
    );

    $("pollenInfo").textContent=
      "Pollen measurements are not available from the provider for this location.";

    return;
  }

  const v=Math.round(c.us_aqi);
  const desc=P.aqiLabel(v);

  $("aqiValue").textContent=v;
  $("aqiLabel").textContent=desc[0];
  $("aqiDescription").textContent=desc[1];

  $("pm25").textContent=P.safe(c.pm2_5,1);
  $("pm10").textContent=P.safe(c.pm10,1);
  $("co").textContent=P.safe(c.carbon_monoxide,0);
  $("no2").textContent=P.safe(c.nitrogen_dioxide,1);
  $("ozone").textContent=P.safe(c.ozone,1);

  const pollen=state.air.hourly;

  const hasPollen=pollen&&[
    "grass_pollen",
    "birch_pollen",
    "ragweed_pollen"
  ].some(k=>
    Array.isArray(pollen[k])&&pollen[k].some(v=>v!=null)
  );

  $("pollenInfo").textContent=hasPollen
    ? "Pollen values are shown only when the provider returns them. AQI is US AQI, not India's CPCB AQI."
    : "Pollen measurements are not available for this location. AQI uses the provider's US AQI scale, not India's CPCB AQI.";
}

/* =========================================
   WEATHER ALERTS — SVG ICONS
========================================= */

function renderAlerts(){
  const c=state.weather.current;
  const h=state.weather.hourly;
  const alerts=[];

  const rain=Math.max(
    0,
    ...h.precipitation_probability.slice(nextHourIndex(),nextHourIndex()+12).filter(Number.isFinite)
  );

  if(rain>=70)
    alerts.push(["i-droplet","Rain likely","A high rain probability is in the next 12 hours. Carry rain protection.","Moderate"]);

  if(c.temperature_2m>=38)
    alerts.push(["i-sun","High temperature","It is very warm. Drink water and take breaks in shade.","High"]);

  if(c.temperature_2m<=8)
    alerts.push(["i-cloud","Cool conditions","Consider an extra layer, especially in the early morning.","Low"]);

  if(c.wind_speed_10m>=35)
    alerts.push(["i-wind","Strong wind","Secure loose items and take care while cycling or riding.","Moderate"]);

  if(c.uv_index>=8)
    alerts.push(["i-sun","High UV index","Seek shade around midday and use sun protection.","High"]);

  if([95,96,99].includes(c.weather_code))
    alerts.push(["i-alert","Thunderstorm conditions","Postpone exposed outdoor activity and move indoors if thunder is heard.","High"]);

  if(!alerts.length)
    alerts.push(["i-eye","No notable threshold alerts","No selected alert thresholds are currently met. Keep checking the forecast as conditions change.","Info"]);

  $("alertsList").innerHTML=alerts.map(a=>`
    <div class="alert-item">
      <span class="alert-icon">${iconSvg(a[0])}</span>
      <div>
        <span class="severity">${a[3]} · Forecast threshold</span>
        <strong>${a[1]}</strong>
        <p>${a[2]}</p>
      </div>
    </div>
  `).join("");
}

/* =========================================
   CLOTHING SUGGESTIONS
========================================= */

function renderClothes(){
  const c=state.weather.current;
  const h=state.weather.hourly;
  const i=nextHourIndex();

  const rain=Math.max(
    0,
    ...h.precipitation_probability.slice(i,i+6).filter(Number.isFinite)
  );

  const temp=c.temperature_2m;

  let clothes=temp>=31
    ?"Choose breathable, light-coloured clothing."
    :temp>=23
    ?"Light everyday clothing should feel comfortable."
    :temp>=15
    ?"A light layer or long sleeves may be useful."
    :"Wear warm layers, especially outdoors.";

  if(rain>=50)
    clothes+=" Keep a compact umbrella or rain jacket handy.";

  if(c.wind_speed_10m>=25)
    clothes+=" A wind-resistant outer layer may help.";

  if(c.uv_index>=6)
    clothes+=" Add sunglasses, a hat and sun protection.";

  $("clothingResult").innerHTML=`
    <strong>${temp>=31?"Keep it light":temp<15?"Layer up":"Comfort first"}</strong><br>
    ${esc(clothes)}<br>
    <small>Based on temperature, rain chance, wind and UV at the selected location.</small>
  `;
}

/* =========================================
   ACTIVITY SUGGESTIONS
========================================= */

function renderActivities(){
  const c=state.weather.current;
  const h=state.weather.hourly;
  const i=nextHourIndex();

  const rain=Math.max(
    0,
    ...h.precipitation_probability.slice(i,i+8).filter(Number.isFinite)
  );

  const temp=c.temperature_2m;
  const windSpeed=c.wind_speed_10m;

  const items=[
    ["Walking",rain<45&&temp<36?"Good window":"Consider a sheltered route",rain<45&&temp<36?"Rain chance and temperature look manageable.":"Rain or heat may make a walk less comfortable."],
    ["Cycling",rain<25&&windSpeed<28&&temp<34?"Potentially suitable":"Use caution",rain<25&&windSpeed<28?"No strong rain or wind threshold is showing.":"Rain, wind or heat may affect riding conditions."],
    ["Photography","Check golden hour","The sunrise and sunset panel shows estimated light windows."],
    ["Picnic",rain<30&&temp<34?"Worth considering":"Maybe reschedule",rain<30&&temp<34?"Forecast thresholds look fairly comfortable.":"Rain or heat may interrupt a long outdoor stay."]
  ];

  $("activityList").innerHTML=items.map(x=>`
    <div class="activity-item">
      <strong>${x[0]} · ${x[1]}</strong>
      <small>${x[2]}</small>
    </div>
  `).join("");
}

/* =========================================
   PHOTO PLANNER
========================================= */

function renderPhoto(){
  const d=state.weather.daily;
  const c=state.weather.current;
  const cloud=c.cloud_cover;

  $("photoPlanner").innerHTML=`
    <div class="photo-slot">
      <strong>Morning golden hour</strong>
      <span>${P.time(d.sunrise[0])} · Estimated</span>
    </div>
    <div class="photo-slot">
      <strong>Evening golden hour</strong>
      <span>${P.time(d.sunset[0])} · Begin 45 min before</span>
    </div>
    <div class="photo-slot">
      <strong>Sky conditions</strong>
      <span>${cloud<25?"Mostly clear sky":cloud<70?"Some cloud texture":"Cloud-rich sky"} · ${cloud}% cover</span>
    </div>
    <div class="photo-slot">
      <strong>Tip</strong>
      <span>${cloud>65?"Look for layered cloud patterns.":"Try side-light near sunrise or sunset."}</span>
    </div>
  `;
}

/* =========================================
   SEARCH HISTORY
========================================= */

function saveSnapshot(){
  const snap={
    id:Date.now(),
    name:state.location.name,
    admin1:state.location.admin1,
    temp:state.weather.current.temperature_2m,
    code:state.weather.current.weather_code,
    time:state.weather.current.time
  };

  state.history.unshift(snap);
  state.history=state.history.slice(0,12);

  save(STORE.history,state.history);
}

function renderHistory(){
  const host=$("historyList");

  host.innerHTML=state.history.slice(0,4).map(x=>`
    <div class="history-row">
      <span>${esc(x.name)} <small>${esc(x.admin1||"India")}</small></span>
      <span>${Math.round(x.temp)}°C · ${new Date(x.time).toLocaleDateString("en-IN")}</span>
    </div>
  `).join("")||'<p class="empty-copy">No recent searches yet.</p>';

  $("snapshotSummary").innerHTML=state.history.length
    ? `<p class="empty-copy">You have ${state.history.length} locally saved weather snapshots. These are saved observations from your visits, not a historical weather dataset.</p>`
    : '<p class="empty-copy">Snapshots are saved when you view a location. They are not a historical climate dataset.</p>';
}

/* =========================================
   FAVORITES
========================================= */

function renderFavoriteButton(){
  const yes=state.favorites.some(
    x=>coordsId(x)===coordsId(state.location)
  );

  $("favoriteCurrent").classList.toggle("saved",yes);
  $("favoriteCurrent").innerHTML=iconSvg("i-heart");
  $("favoriteCurrent").setAttribute("aria-pressed",String(yes));
}

function renderFavorites(){
  $("favoriteCount").textContent=`${state.favorites.length} saved`;

  const host=$("favoritesList");
  host.replaceChildren();

  if(!state.favorites.length){
    host.innerHTML='<p class="empty-copy">Tap the heart on a city to save it here.</p>';
    return;
  }

  state.favorites.forEach((loc,i)=>{
    const row=document.createElement("div");
    row.className="saved-row";

    const label=document.createElement("span");
    label.innerHTML=`${esc(loc.name)} <small>${esc(loc.admin1||"India")}</small>`;

    const actions=document.createElement("span");
    const open=document.createElement("button");
    const remove=document.createElement("button");

    open.textContent="Open";
    remove.textContent="Remove";

    open.onclick=()=>loadLocation(loc);

    remove.onclick=()=>{
      state.favorites.splice(i,1);
      save(STORE.favorites,state.favorites);
      renderFavorites();

      if(state.location)renderFavoriteButton();
    };

    actions.append(open,remove);
    row.append(label,actions);
    host.append(row);
  });
}

function saveFavorite(){
  if(!state.location)return;

  const id=coordsId(state.location);

  const i=state.favorites.findIndex(
    x=>coordsId(x)===id
  );

  if(i>=0)
    state.favorites.splice(i,1);
  else
    state.favorites.unshift(state.location);

  save(STORE.favorites,state.favorites);

  renderFavoriteButton();
  renderFavorites();
}

/* =========================================
   WEATHER WIDGETS
========================================= */

function renderWidgets(){
  const host=$("widgetList");
  host.replaceChildren();

  state.widgets.forEach((loc,i)=>{
    const card=document.createElement("div");
    card.className="weather-widget";

    card.innerHTML=`
      <button class="widget-remove" aria-label="Remove widget">×</button>
      <strong>${esc(loc.name)}</strong>
      <span class="widget-temp">—°</span>
      <small>${esc(loc.admin1||"India")} · Loading when selected</small>
    `;

    card.querySelector("button").onclick=()=>{
      state.widgets.splice(i,1);
      save(STORE.widgets,state.widgets);
      renderWidgets();
    };

    card.onclick=e=>{
      if(e.target.tagName!=="BUTTON")loadLocation(loc);
    };

    host.append(card);
  });
}

/* =========================================
   MAP — LEAFLET WITH FALLBACK
========================================= */

let mapResizeObserver=null;
let mapResizeFrame=0;
let leafletRetryPromise=null;
let mapFallbackActive=false;
let mapPrimaryLayer=null;

function showMapMessage(message,visible=true){
  const host=$("weatherMap");
  if(!host)return;

  let notice=host.querySelector(".map-message");

  if(!notice){
    notice=document.createElement("div");
    notice.className="map-message";
    notice.setAttribute("role","status");
    notice.setAttribute("aria-live","polite");
    host.append(notice);
  }

  notice.textContent=message;
  notice.hidden=!visible;
}

function refreshMapLayout(){
  if(!state.map)return;

  if(mapResizeFrame){
    cancelAnimationFrame(mapResizeFrame);
  }

  mapResizeFrame=requestAnimationFrame(()=>{
    if(state.map){
      state.map.invalidateSize({pan:false,animate:false});
    }
  });
}

function loadLeafletFallback(){
  if(window.L)return Promise.resolve(true);
  if(leafletRetryPromise)return leafletRetryPromise;

  leafletRetryPromise=new Promise(resolve=>{
    const script=document.createElement("script");
    script.src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";
    script.async=true;
    script.crossOrigin="anonymous";

    script.onload=()=>resolve(Boolean(window.L));
    script.onerror=()=>resolve(false);

    document.head.append(script);
  });

  return leafletRetryPromise;
}

function activateFallbackTiles(){
  if(!state.map||mapFallbackActive)return;

  mapFallbackActive=true;
  showMapMessage("Switching to the backup map service…");

  if(mapPrimaryLayer&&state.map.hasLayer(mapPrimaryLayer)){
    state.map.removeLayer(mapPrimaryLayer);
  }

  let errors=0;

  const backup=L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    {
      subdomains:"abcd",
      maxZoom:20,
      attribution:'&copy; OpenStreetMap contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
    }
  );

  backup.on("load",()=>{
    errors=0;
    showMapMessage("",false);
  });

  backup.on("tileerror",()=>{
    errors++;

    if(errors>=4){
      showMapMessage("Map tiles are unavailable. Check your connection and reload the page.");
    }
  });

  backup.addTo(state.map);
  refreshMapLayout();
}

async function initMap(){
  const host=$("weatherMap");
  if(!host)return;

  if(state.map){
    refreshMapLayout();
    return;
  }

  if(!window.L){
    showMapMessage("Loading map library…");

    const loaded=await loadLeafletFallback();

    if(!loaded||!window.L){
      showMapMessage("The map library could not load. Check your connection and refresh the page.");
      $("mapCaption").textContent="Map unavailable · Weather information can still load";
      return;
    }
  }

  try{
    state.map=L.map(host,{
      scrollWheelZoom:false,
      preferCanvas:true,
      zoomControl:true,
      zoomSnap:.5,
      minZoom:3,
      maxZoom:19
    }).setView([22.9734,78.6569],4.5);

    state.map.attributionControl.setPrefix(false);

    let primaryLoaded=false;
    let primaryErrors=0;

    mapPrimaryLayer=L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        subdomains:["a","b","c"],
        maxZoom:19,
        attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }
    );

    showMapMessage("Loading map tiles…");

    mapPrimaryLayer.on("load",()=>{
      primaryLoaded=true;
      showMapMessage("",false);
    });

    mapPrimaryLayer.on("tileerror",()=>{
      primaryErrors++;
      if(primaryErrors>=4)activateFallbackTiles();
    });

    mapPrimaryLayer.addTo(state.map);

    setTimeout(()=>{
      if(!primaryLoaded&&!mapFallbackActive){
        activateFallbackTiles();
      }
    },9000);

    if("ResizeObserver" in window){
      if(mapResizeObserver){
        mapResizeObserver.disconnect();
      }

      mapResizeObserver=new ResizeObserver(refreshMapLayout);
      mapResizeObserver.observe(host);
    }

    window.addEventListener("resize",refreshMapLayout,{passive:true});
    window.addEventListener("orientationchange",refreshMapLayout,{passive:true});

    document.addEventListener("visibilitychange",()=>{
      if(!document.hidden)refreshMapLayout();
    });

    state.map.whenReady(()=>{
      refreshMapLayout();
      setTimeout(refreshMapLayout,250);
      setTimeout(refreshMapLayout,800);
    });

  }catch(error){
    console.error("SkyCast map initialization failed:",error);

    showMapMessage("The map could not start. Refresh the page or check the browser console.");

    $("mapCaption").textContent=
      "Map unavailable · Weather information can still load";
  }
}

function updateMap(){
  if(!state.location)return;

  if(!state.map){
    $("mapCaption").textContent=
      "Map unavailable · Selected weather location is still active";
    return;
  }

  const loc=state.location;
  const point=[loc.latitude,loc.longitude];

  state.map.setView(point,11,{
    animate:true,
    duration:.6
  });

  if(state.marker){
    state.map.removeLayer(state.marker);
  }

  state.marker=L.marker(point,{
    title:`${loc.name}, India`,
    alt:`Selected weather location: ${loc.name}`,
    riseOnHover:true
  })
    .addTo(state.map)
    .bindPopup(
      `<strong>${esc(loc.name)}</strong><br>${esc(locationDetails(loc))}`
    );

  state.marker.openPopup();

  $("mapCaption").textContent=
    `${loc.name}${loc.admin2?", "+loc.admin2:""}${loc.admin1?", "+loc.admin1:""}, India · Selected location`;

  refreshMapLayout();
}

/* =========================================
   REVERSE GEOCODING
========================================= */

async function reverseIndia(lat,lon){
  const u=new URL("https://nominatim.openstreetmap.org/reverse");

  u.searchParams.set("format","jsonv2");
  u.searchParams.set("lat",lat);
  u.searchParams.set("lon",lon);
  u.searchParams.set("zoom","10");

  const data=await json(u);
  const a=data.address||{};

  const country=a.country_code?.toUpperCase();

  if(country!=="IN"){
    throw new Error(
      "Your detected location is outside India. SkyCast currently supports Indian locations only."
    );
  }

  const name=
    a.city||
    a.town||
    a.village||
    a.suburb||
    a.county||
    a.state_district||
    "Your location";

  return normalizeLocation({
    name,
    admin1:a.state||"",
    admin2:a.state_district||a.county||"",
    latitude:lat,
    longitude:lon,
    country:"India",
    country_code:"IN"
  });
}

/* =========================================
   CITY COMPARISON
========================================= */

async function compareCity(){
  const query=$("compareCity").value.trim();

  if(!query){
    $("compareResults").textContent="Enter a city name first.";
    return;
  }

  $("compareResults").textContent="Finding the Indian location…";

  try{
    const matches=await searchIndia(query);

    if(!matches.length){
      throw new Error("No Indian location found.");
    }

    const loc=matches[0];
    const w=await json(forecastUrl(loc));

    const a=state.weather.current;
    const b=w.current;

    const rows=[
      ["Temperature",`${celsius(a.temperature_2m)}°`,`${celsius(b.temperature_2m)}°`],
      ["Feels like",`${celsius(a.apparent_temperature)}°`,`${celsius(b.apparent_temperature)}°`],
      ["Humidity",`${a.relative_humidity_2m}%`,`${b.relative_humidity_2m}%`],
      ["Wind",wind(a.wind_speed_10m),wind(b.wind_speed_10m)],
      ["UV index",P.safe(a.uv_index,1),P.safe(b.uv_index,1)]
    ];

    $("compareResults").innerHTML=`
      <div class="compare-card">
        <div>
          <strong>${esc(state.location.name)}</strong><br>
          <span>Current location</span>
        </div>
        <div>
          <strong>${esc(loc.name)}</strong><br>
          <span>${esc(locationDetails(loc))}</span>
        </div>
      </div>
    `+
    rows.map(r=>`
      <div class="history-row">
        <span>${r[0]}</span>
        <strong>${r[1]} <span style="color:#9aa7b5">vs</span> ${r[2]}</strong>
      </div>
    `).join("")+
    `<p class="compare-diff">Comparison uses the same units. Air quality is not included because it may not be available for both locations.</p>`;

  }catch(e){
    $("compareResults").textContent=e.message;
  }
}

/* =========================================
   SKYBOT
========================================= */

function botAnswer(q){
  if(!state.weather||!state.location){
    return "Weather data is still loading. Please try again in a moment.";
  }

  const s=q.toLowerCase();
  const c=state.weather.current;
  const d=state.weather.daily;
  const h=state.weather.hourly;
  const i=nextHourIndex();

  const rain=Math.max(
    0,
    ...h.precipitation_probability.slice(i,i+12).filter(Number.isFinite)
  );

  const tomorrow=d.temperature_2m_max[1];

  if(/rain|umbrella/.test(s))
    return rain>=50
      ? `Rain is possible: the highest precipitation probability in the next 12 hours is ${Math.round(rain)}%. Carry an umbrella or rain layer.`
      : `Rain does not look especially likely in the next 12 hours; the peak probability is ${Math.round(rain)}%. Forecasts can change.`;

  if(/wear|cloth|dress/.test(s))
    return $("clothingResult").innerText;

  if(/travel|drive|trip/.test(s))
    return rain>=60||c.wind_speed_10m>=35
      ? `Conditions may disrupt travel: rain probability peaks at ${Math.round(rain)}% and wind is ${wind(c.wind_speed_10m)}. Check local road and official advisories before leaving.`
      : `No strong rain or wind threshold is showing right now. Check your route and local advisories before travelling.`;

  if(/tomorrow|hotter/.test(s))
    return `Tomorrow's forecast high is ${celsius(tomorrow)}${unit()}, compared with today's high of ${celsius(d.temperature_2m_max[0])}${unit()}.`;

  if(/photo|photograph/.test(s))
    return $("photoPlanner").innerText;

  if(/outdoor|activity|picnic|walk|cycle|sport/.test(s))
    return $("activityList").innerText;

  if(/temperature|hot|cold|weather|condition/.test(s))
    return `In ${state.location.name}, it is ${celsius(c.temperature_2m)}${unit()} and ${P.weather(c.weather_code)[0].toLowerCase()}. It feels like ${celsius(c.apparent_temperature)}${unit()}, with ${c.relative_humidity_2m}% humidity and wind at ${wind(c.wind_speed_10m)}.`;

  return `I can help with rain, temperature, travel, clothing, outdoor activities and photography using the latest loaded forecast for ${state.location.name}. Try asking one of those.`;
}

function askBot(q){
  const log=$("chatLog");

  const u=document.createElement("div");
  const a=document.createElement("div");

  u.className="user-message";
  u.textContent=q;

  a.className="bot-message";
  a.textContent=botAnswer(q);

  log.append(u,a);
  log.scrollTop=log.scrollHeight;
}

function voiceInput(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;

  if(!SR){
    status("Voice input is not supported in this browser. You can type your question instead.");
    return;
  }

  const rec=new SR();

  rec.lang="en-IN";

  rec.onresult=e=>{
    $("chatInput").value=e.results[0][0].transcript;
    askBot($("chatInput").value);
    $("chatInput").value="";
  };

  rec.onerror=()=>{
    status("Voice recognition could not hear that. Please try typing.");
  };

  rec.start();
}

/* =========================================
   HISTORICAL WEATHER
========================================= */

async function loadArchive(){
  if(!state.location){
    $("historicalResult").textContent="Select a location first.";
    return;
  }

  const end=new Date();
  end.setDate(end.getDate()-1);

  const start=new Date(end);
  start.setDate(start.getDate()-6);

  const fmt=d=>d.toISOString().slice(0,10);
  const u=new URL(ARCHIVE);

  Object.entries({
    latitude:state.location.latitude,
    longitude:state.location.longitude,
    start_date:fmt(start),
    end_date:fmt(end),
    daily:"temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone:"Asia/Kolkata"
  }).forEach(([k,v])=>u.searchParams.set(k,v));

  $("historicalResult").textContent=
    "Loading the provider's available past weather data…";

  try{
    const data=await json(u);
    const d=data.daily;

    $("historicalResult").innerHTML=
      "<strong>Provider historical daily data</strong>"+
      d.time.map((t,i)=>`
        <div class="history-row">
          <span>${P.date(t)}</span>
          <strong>${celsius(d.temperature_2m_max[i])}° / ${celsius(d.temperature_2m_min[i])}° · ${P.safe(d.precipitation_sum[i],1)} mm rain</strong>
        </div>
      `).join("")+
      `<p class="fine-print">Historical provider data for ${esc(state.location.name)}. This is separate from locally stored snapshots.</p>`;

  }catch(e){
    $("historicalResult").textContent=
      `Historical data could not be loaded: ${e.message}`;
  }
}

/* =========================================
   NOTIFICATIONS
========================================= */

async function enableNotifications(){
  if(!("Notification" in window)){
    $("notificationStatus").textContent=
      "This browser does not support notifications.";
    return;
  }

  if(!state.weather||!state.location){
    $("notificationStatus").textContent=
      "Weather data is still loading. Try again shortly.";
    return;
  }

  const permission=await Notification.requestPermission();

  if(permission!=="granted"){
    $("notificationStatus").textContent=
      "Notification permission was not granted.";
    return;
  }

  $("notificationStatus").textContent=
    "Notifications enabled for this page session. Alerts are app-generated, not official warnings.";

  const c=state.weather.current;
  const h=state.weather.hourly;
  const i=nextHourIndex();

  const rain=Math.max(
    0,
    ...h.precipitation_probability.slice(i,i+6).filter(Number.isFinite)
  );

  if(rain>=60)
    new Notification("SkyCast: Rain may be on the way",{
      body:`Rain probability may reach ${Math.round(rain)}% in ${state.location.name}.`
    });

  if(c.uv_index>=8)
    new Notification("SkyCast: High UV index",{
      body:"Consider shade and sun protection during the strongest sunlight."
    });

  if(c.wind_speed_10m>=35)
    new Notification("SkyCast: Strong wind",{
      body:"Take care with exposed outdoor activities."
    });
}

/* =========================================
   SETTINGS
========================================= */

function initUnit(){
  const render=()=>{
    $("unitToggle").innerHTML=state.unit==="C"
      ? '<span class="chosen">°C</span><span>°F</span>'
      : '<span>°C</span><span class="chosen">°F</span>';
  };

  render();

  $("unitToggle").addEventListener("click",()=>{
    state.unit=state.unit==="C"?"F":"C";

    try{
      localStorage.setItem(STORE.unit,state.unit);
    }catch(error){
      console.warn("SkyCast could not save the temperature unit:",error);
    }

    render();

    if(state.weather)renderAll();
  });
}

function initTheme(){
  if(readText(STORE.theme,"light")==="dark"){
    document.body.classList.add("dark");
  }

  const render=()=>{
    const dark=document.body.classList.contains("dark");

    $("themeToggle").innerHTML=iconSvg(dark?"i-sun-small":"i-moon");

    $("themeToggle").setAttribute(
      "aria-label",
      dark?"Switch to light mode":"Switch to dark mode"
    );
  };

  render();

  $("themeToggle").onclick=()=>{
    document.body.classList.toggle("dark");

    const dark=document.body.classList.contains("dark");

    try{
      localStorage.setItem(STORE.theme,dark?"dark":"light");
    }catch(error){
      console.warn("SkyCast could not save the theme preference:",error);
    }

    render();
  };
}

function renderChartPlaceholder(){}

/* =========================================
   EVENT BINDINGS
========================================= */

function bind(){

  /* City search */

  $("searchForm").addEventListener("submit",async e=>{
    e.preventDefault();

    const q=$("citySearch").value.trim();

    if(!q)return;

    if(q.length<2){
      status("Please enter at least two characters.");
      return;
    }

    status("Searching Indian locations…");

    try{
      const matches=await searchIndia(q);
      renderSearchResults(matches);
    }catch(err){
      status(err.message);
    }
  });

  document.addEventListener("click",e=>{
    if(
      !$("searchResults").contains(e.target)&&
      e.target!==$("citySearch")
    ){
      $("searchResults").hidden=true;
    }
  });

  $("citySearch").addEventListener("input",()=>{
    if(!$("citySearch").value.trim()){
      $("searchResults").hidden=true;
    }
  });

  /* Browser geolocation */

  $("useLocation").onclick=()=>{
    if(!navigator.geolocation){
      status("Geolocation is not supported by this browser.");
      return;
    }

    status("Waiting for your location permission…");

    navigator.geolocation.getCurrentPosition(
      async p=>{
        try{
          const loc=await reverseIndia(
            p.coords.latitude,
            p.coords.longitude
          );

          await loadLocation(loc);
        }catch(e){
          status(e.message);
        }
      },
      e=>{
        status(
          e.code===1
            ?"Location permission was denied. Search for an Indian location instead."
            :"Could not determine your location."
        );
      },
      {
        timeout:12000,
        maximumAge:300000
      }
    );
  };

  /* Weather actions */

  $("refreshWeather").onclick=()=>{
    if(state.location)loadLocation(state.location);
  };

  $("favoriteCurrent").onclick=saveFavorite;

  $("compareButton").onclick=compareCity;

  $("compareCity").addEventListener("keydown",e=>{
    if(e.key==="Enter")compareCity();
  });

  /* SkyBot chat */

  $("chatForm").onsubmit=e=>{
    e.preventDefault();

    const q=$("chatInput").value.trim();

    if(q){
      askBot(q);
      $("chatInput").value="";
    }
  };

  document.querySelectorAll(".suggestion").forEach(b=>{
    b.onclick=()=>askBot(b.dataset.question);
  });

  $("voiceButton").onclick=voiceInput;

  /* Floating SkyBot controls */

  const botToggle=$("skybotToggle");
  const botPanel=$("skybotPanel");
  const botClose=$("skybotClose");

  if(botToggle&&botPanel&&botClose){

    function setSkyBotOpen(open){
      botPanel.hidden=!open;

      botToggle.setAttribute(
        "aria-expanded",
        String(open)
      );

      botToggle.setAttribute(
        "aria-label",
        open?"Close SkyBot assistant":"Open SkyBot assistant"
      );

      if(open){
        setTimeout(()=>$("chatInput").focus(),120);
      }
    }

    botToggle.addEventListener("click",()=>{
      setSkyBotOpen(botPanel.hidden);
    });

    botClose.addEventListener("click",()=>{
      setSkyBotOpen(false);
    });

    document.addEventListener("keydown",e=>{
      if(e.key==="Escape"&&!botPanel.hidden){
        setSkyBotOpen(false);
      }
    });

    document.addEventListener("click",e=>{
      if(
        !botPanel.hidden&&
        !botPanel.contains(e.target)&&
        !botToggle.contains(e.target)
      ){
        setSkyBotOpen(false);
      }
    });
  }

  /* Add weather widget */

  $("addWidget").onclick=async()=>{
    const q=$("widgetCity").value.trim();

    if(!q)return;

    try{
      const r=await searchIndia(q);

      if(!r.length){
        throw new Error("No Indian location found.");
      }

      if(!state.widgets.some(x=>coordsId(x)===coordsId(r[0]))){
        state.widgets.push(r[0]);

        save(STORE.widgets,state.widgets);
        renderWidgets();
      }

      $("widgetCity").value="";

    }catch(e){
      status(e.message);
    }
  };

  /* History and notifications */

  $("clearHistory").onclick=()=>{
    state.history=[];
    save(STORE.history,[]);
    renderHistory();
  };

  $("loadHistorical").onclick=loadArchive;
  $("enableNotifications").onclick=enableNotifications;

  /* Smart top navigation */

  const navLinks=[...document.querySelectorAll(".main-nav a")];

  const navSections=navLinks
    .map(link=>document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setActiveNav(id){
    navLinks.forEach(link=>{
      const active=link.getAttribute("href")===`#${id}`;

      link.classList.toggle("active",active);

      if(active){
        link.setAttribute("aria-current","location");
      }else{
        link.removeAttribute("aria-current");
      }
    });
  }

  navLinks.forEach(link=>{
    link.addEventListener("click",()=>{
      const id=link.getAttribute("href").slice(1);
      setActiveNav(id);
    });
  });

  if("IntersectionObserver" in window&&navSections.length){

    const navObserver=new IntersectionObserver(entries=>{

      const visible=entries
        .filter(entry=>entry.isIntersecting)
        .sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];

      if(visible){
        setActiveNav(visible.target.id);
      }

    },{
      rootMargin:"-20% 0px -65% 0px",
      threshold:[0,.15,.3,.5]
    });

    navSections.forEach(section=>{
      navObserver.observe(section);
    });
  }
}

/* =========================================
   APPLICATION START
========================================= */

async function init(){
  initUnit();
  initTheme();
  bind();

  renderFavorites();
  renderHistory();
  renderWidgets();

  await initMap();

  try{
    const locs=await searchIndia("Kolkata");

    if(locs.length){
      await loadLocation(locs[0]);
    }else{
      status("Could not resolve the default Indian location. Search to begin.");
    }

  }catch(e){
    status(`Unable to load initial weather: ${e.message}`);
  }
}

document.addEventListener("DOMContentLoaded",init);

})();
