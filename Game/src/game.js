'use strict';
/* Bangladesh Bus Simulator — Update 2.2 (Three.js).
   v2.2: Kuril/Banani/Mohakhali stops, 2 new buses + garage showroom,
   route selection (3 routes, stars, level locks), parking missions,
   fuel/repair/wash services + dirt, daily reward + profile card,
   suspension roll/pitch, traffic lane changes, D/N/R + hazard/indicators,
   cockpit arms + GPS phone mount, optional neon dash accent.
   v2.1: touch steering wheel UI, Khilkhet stop (Airport -> Khilkhet ->
   Farmgate), passenger queue + group fare popup polish.
   v2.0 ports the uploaded Unity prototype scripts (update-2.0-source/):
   BusGearbox (AUTO/MANUAL 5 gears, ratios 1/.82/.68/.56/.46, reverse .45,
   auto-shift 10/23/36/48 km/h), BusController physics (max ~85 km/h,
   reverse 18 km/h, strong brakes, handbrake, lateral grip, downforce),
   BusInput (Space handbrake, E doors, M transmission, [ ] shift),
   BusCameraRig smoothing, BusDoorController .7s doors,
   BusAudioController engine pitch .75 -> 1.65, BusDashboardUI.
   Dhaka-inspired ring-road district, traffic AI, passengers, career, weather.
   Fictional bus branding only. Multiplayer honestly deferred (needs server). */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const choice=a=>a[Math.floor(Math.random()*a.length)];
const fmtTk=n=>'৳'+Math.round(n).toLocaleString('en-IN');
const TAU=Math.PI*2;
function angLerp(a,b,t){let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*t;}

/* ---------- Save / career ---------- */
const SAVE_KEY='bdBusSimV1';
const BUSES=[
 {id:'local', name:'City Local Bus', desc:'Classic Dhaka city bus — tough, roomy, easy to drive.', price:0,
  color:0x1e9e57, accent:0xffd23f, len:10.5, wid:2.6, hgt:3.1, decks:1, cap:45,
  topSpeed:24, accel:5.2, brake:9, handling:.72, fuelCap:120, stats:[55,70,65,80]},
 {id:'coach', name:'Green City Coach', desc:'Luxury intercity coach — fast, smooth, high fares.', price:0,
  color:0x12b76a, accent:0xffffff, len:12, wid:2.6, hgt:3.4, decks:1, cap:40,
  topSpeed:33, accel:6.4, brake:10, handling:.62, fuelCap:180, stats:[88,62,72,70]},
 {id:'double', name:'Dhaka Metro Double-Decker', desc:'Iconic red double-decker — huge capacity, slow and proud.', price:0,
  color:0xd32f2f, accent:0xffffff, len:11, wid:2.6, hgt:4.5, decks:2, cap:80,
  topSpeed:22, accel:4.4, brake:8.5, handling:.55, fuelCap:160, stats:[48,55,60,95]},
 {id:'sleeper', name:'Night Sleeper Coach', desc:'Premium sleeper coach — unlock with your earnings.', price:40000,
  color:0x283593, accent:0xffd23f, len:12.5, wid:2.6, hgt:3.8, decks:1, cap:36, acPod:true,
  topSpeed:36, accel:7.0, brake:11, handling:.66, fuelCap:220, stats:[95,68,80,64]},
 {id:'minibus', name:'City Mini Bus', desc:'Nimble mini bus — quick in traffic, small capacity, easy parking.', price:12000,
  color:0xf9a825, accent:0x1565c0, livery:'flame', len:8.2, wid:2.35, hgt:2.9, decks:1, cap:28,
  topSpeed:27, accel:6.0, brake:10.5, handling:.85, fuelCap:90, stats:[68,88,82,42]},
 {id:'nagar', name:'Dhaka Nagar Double-Decker', desc:'Green city double-decker — huge capacity for the full loop.', price:60000,
  color:0x0a7a4d, accent:0xffd23f, livery:'wave', len:11.4, wid:2.6, hgt:4.5, decks:2, cap:88, acPod:true,
  topSpeed:24, accel:4.8, brake:9.2, handling:.58, fuelCap:190, stats:[55,58,66,98]},
];
const PAINTS=[0x1e9e57,0xd32f2f,0x1565c0,0xf9a825,0x6a1b9a,0x00838f,0xef6c00,0x37474f,0xec407a,0xf5f5f5];
const MISSIONS=[
 {id:'pax20', txt:'Transport 20 passengers', key:'paxTotal', goal:20, reward:2000},
 {id:'km5', txt:'Drive 5 km', key:'kmTotal', goal:5, reward:1500},
 {id:'earn', txt:'Earn ৳3,000 in fares', key:'fareTotal', goal:3000, reward:2500},
 {id:'route1', txt:'Complete a full route', key:'routesDone', goal:1, reward:5000},
 {id:'pax100', txt:'Transport 100 passengers', key:'paxTotal', goal:100, reward:8000},
 {id:'km25', txt:'Drive 25 km', key:'kmTotal', goal:25, reward:6000},
 {id:'park', txt:'Park at the depot (stop inside the depot zone)', key:'parked', goal:1, reward:1000},
 {id:'park2', txt:'Complete a parking mission', key:'parkMissions', goal:1, reward:2000},
 {id:'wash1', txt:'Wash your bus at the bus wash', key:'washes', goal:1, reward:800},
 {id:'route3', txt:'Complete 3 routes', key:'routesDone', goal:3, reward:9000},
];
function defaultSave(){return{money:20000,xp:0,level:1,bus:'local',owned:['local','coach','double'],
 paints:{},fuel:100,condition:100,upgrades:{engine:0,brake:0,tank:0},
 stats:{paxTotal:0,kmTotal:0,fareTotal:0,routesDone:0,parked:0,crashes:0,bestRating:0,parkMissions:0,washes:0},
 missionsDone:[],whatsNew20:false,whatsNew21:false,whatsNew22:false,
 driverName:'Kabir',lastDaily:'',routeStars:{},selectedRoute:'full',dirt:0,
 settings:{quality:1,traffic:1,weather:'sunny',sens:100,sound:true,amb:true,shake:true,autoGear:true,musicOn:true,musicVol:55,wheel:true,neon:false},
 started:false};}
let S=defaultSave();
try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const p=JSON.parse(raw);
 S=Object.assign(defaultSave(),p);S.settings=Object.assign(defaultSave().settings,p.settings||{});
 S.stats=Object.assign(defaultSave().stats,p.stats||{});
 S.routeStars=Object.assign({},p.routeStars||{}); // 2.2 migration: new fields default
 if(!S.driverName)S.driverName='Kabir';if(S.dirt===undefined)S.dirt=0;}}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function busDef(id){return BUSES.find(b=>b.id===(id||S.bus))||BUSES[0];}
function addMoney(n){S.money=Math.max(0,S.money+n);refreshMoney();}
function addXP(n){S.xp+=n;const need=S.level*300;if(S.xp>=need){S.xp-=need;S.level++;
 toast('⭐ Level up! You are now Level '+S.level+' — bonus '+fmtTk(1000*S.level));addMoney(1000*S.level);sfx.chime();}refreshMoney();}
function rankName(){return S.level>=8?'Transport Company Owner':S.level>=5?'Bus Owner':S.level>=3?'Professional Driver':'Beginner Driver';}
function refreshMoney(){$('menuMoney').textContent=fmtTk(S.money);$('hudMoney').textContent=fmtTk(S.money);
 $('menuLevel').textContent=S.level;$('hudLevel').textContent='Lv '+S.level;
 $('menuBus').textContent=busDef().name.replace(' Bus','');
 const pn=$('profileName');if(pn)pn.textContent=S.driverName||'Kabir';
 const pr=$('profileRank');if(pr)pr.textContent=rankName()+' • Lv '+S.level+' • '+busDef().name;
 refreshDailyBtn();}
function todayStr(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function dailyRewardAmt(){return 1000+S.level*250;}
function refreshDailyBtn(){const b=$('btnDaily');if(!b)return;
 const claimed=S.lastDaily===todayStr();
 b.disabled=claimed;
 b.textContent=claimed?'🎁 DAILY REWARD — claimed ✔ (come back tomorrow)':'🎁 DAILY REWARD +'+fmtTk(dailyRewardAmt());}
function claimDailyReward(){
 if(S.lastDaily===todayStr()){toast('🎁 Daily reward already claimed today');return false;}
 S.lastDaily=todayStr();addMoney(dailyRewardAmt());addXP(30);save();sfx.chime();
 toast('🎁 Daily reward claimed: <b>+'+fmtTk(dailyRewardAmt())+'</b> — see you tomorrow!',3600);
 refreshDailyBtn();return true;}
let toastTimer=null;
function toast(msg,ms){const t=$('toast');t.innerHTML=msg;t.style.display='block';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',ms||3200);}
function farePop(txt){const f=$('farePop');f.textContent=txt;f.style.transition='none';f.style.opacity=1;
 f.style.transform='translateY(0)';requestAnimationFrame(()=>{f.style.transition='all 1.4s';f.style.opacity=0;
 f.style.transform='translateY(-46px)';});}
function checkMissions(){for(const m of MISSIONS){if(S.missionsDone.includes(m.id))continue;
 if((S.stats[m.key]||0)>=m.goal){S.missionsDone.push(m.id);addMoney(m.reward);addXP(60);
 toast('🎯 Mission complete: '+m.txt+'<br>Reward '+fmtTk(m.reward),4200);sfx.chime();save();}}}

/* ---------- Audio (all synthesized, no files) ---------- */
const sfx={ctx:null,engineOsc:null,engineGain:null,ambGain:null,rainGain:null,
 init(){if(this.ctx)return;try{const C=new(window.AudioContext||window.webkitAudioContext)();this.ctx=C;
  this.master=C.createGain();this.master.gain.value=S.settings.sound?0.9:0;this.master.connect(C.destination);
  // engine: saw + sub sine through lowpass
  this.engineOsc=C.createOscillator();this.engineOsc.type='sawtooth';this.engineOsc.frequency.value=55;
  this.engineSub=C.createOscillator();this.engineSub.type='sine';this.engineSub.frequency.value=28;
  const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;
  this.engineGain=C.createGain();this.engineGain.gain.value=0;
  this.engineOsc.connect(lp);this.engineSub.connect(lp);lp.connect(this.engineGain);this.engineGain.connect(this.master);
  this.engineOsc.start();this.engineSub.start();
  // noise buffer for hiss / rain / ambience
  const len=C.sampleRate*2,buf=C.createBuffer(1,len,C.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noiseBuf=buf;
  const mkNoise=(freq,type)=>{const src=C.createBufferSource();src.buffer=buf;src.loop=true;
   const f=C.createBiquadFilter();f.type=type;f.frequency.value=freq;
   const g=C.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(this.master);src.start();return g;};
  this.rainGain=mkNoise(1400,'lowpass');this.ambGain=mkNoise(500,'lowpass');
 }catch(e){}},
 enginePitch:.75,
 setEngine(rpm,on,throttle){const norm=clamp((rpm-650)/2950,0,1);
  this.enginePitch=lerp(.75,1.65,norm); // BusAudioController idlePitch -> maxPitch
  if(!this.ctx)return;const t=this.ctx.currentTime;
  this.engineOsc.frequency.setTargetAtTime(72*this.enginePitch+(throttle||0)*9,t,.05);
  this.engineSub.frequency.setTargetAtTime(36*this.enginePitch,t,.05);
  this.engineGain.gain.setTargetAtTime(on?0.04+(throttle||0)*.07+norm*.035:0,t,.09);},
 tone(f,dur,type,vol,slideTo){if(!this.ctx||!S.settings.sound)return;const C=this.ctx,t=C.currentTime;
  const o=C.createOscillator(),g=C.createGain();o.type=type||'sine';o.frequency.value=f;
  if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(this.master);o.start(t);o.stop(t+dur+.02);},
 horn(){this.init();this.tone(370,.55,'square',.10);this.tone(466,.55,'square',.10);duckMusic();},
 click(){this.tone(660,.07,'sine',.08);},
 chime(){this.tone(880,.18,'sine',.12);setTimeout(()=>this.tone(1320,.25,'sine',.12),110);},
 door(){if(!this.ctx||!S.settings.sound)return;const C=this.ctx,t=C.currentTime;
  const src=C.createBufferSource();src.buffer=this.noiseBuf;
  const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=3200;
  const g=C.createGain();g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.55);
  src.connect(f);f.connect(g);g.connect(this.master);src.start(t);src.stop(t+.6);},
 thud(v){this.tone(70,.25,'sine',Math.min(.4,.1+v),38);},
 brakeSqueal(){this.tone(2100,.3,'sine',.03,1500);},
};
document.addEventListener('pointerdown',()=>{sfx.init();if(sfx.ctx&&sfx.ctx.state==='suspended')sfx.ctx.resume();},{once:false});

/* ---------- Music player: বাস ড্রাইভার ভাই (user-supplied song, embedded) ---------- */
const MUSIC_TITLE='বাস ড্রাইভার ভাই';
const MUSIC_SRC='/*__MUSIC_DATA__*/'; // replaced with data URI by build_standalone.py
const musicAudio=new Audio();
musicAudio.loop=true;musicAudio.preload='auto';
if(MUSIC_SRC.indexOf('data:')===0)musicAudio.src=MUSIC_SRC;
let musicWanted=false; // user/session intent to hear the song
function musicVolume(){return clamp((S.settings.musicVol??55)/100,0,1);}
function applyMusicVolume(){musicAudio.volume=musicVolume();}
function refreshMusicUI(){
 const playing=!musicAudio.paused&&!musicAudio.ended;
 const menu=$('btnMusicMenu');
 if(menu)menu.textContent='🎵 '+MUSIC_TITLE+' '+(playing?'⏸':'▶');
 const hud=$('btnMusicHud');
 if(hud){hud.textContent=playing?'🎶':'🎵';hud.classList.toggle('active',playing);}
 const tgl=$('tglMusic');if(tgl)tgl.classList.toggle('on',!!S.settings.musicOn);
 const vol=$('setMusicVol');if(vol)vol.value=S.settings.musicVol??55;
 const vv=$('musicVolVal');if(vv)vv.textContent='('+(S.settings.musicVol??55)+'%)';
}
function playMusic(){
 if(!musicAudio.src)return Promise.resolve(false);
 musicWanted=true;applyMusicVolume();
 const pr=musicAudio.play();
 if(pr&&pr.catch)pr.catch(()=>{});
 refreshMusicUI();
 return pr?pr.then(()=>true).catch(()=>false):Promise.resolve(true);
}
function pauseMusic(){musicWanted=false;musicAudio.pause();refreshMusicUI();}
function toggleMusic(){
 if(musicAudio.paused){
  S.settings.musicOn=true;save();playMusic();
  toast('🎵 '+MUSIC_TITLE+' — গান বাজছে',2200);
 }else{
  S.settings.musicOn=false;save();pauseMusic();
  toast('🎵 গান বন্ধ',1600);
 }
 refreshMusicUI();
}
let musicDuckTimer=null;
function duckMusic(){ // dip the song briefly under the horn
 if(musicAudio.paused)return;
 musicAudio.volume=musicVolume()*.3;
 clearTimeout(musicDuckTimer);
 musicDuckTimer=setTimeout(applyMusicVolume,650);
}
musicAudio.addEventListener('play',refreshMusicUI);
musicAudio.addEventListener('pause',refreshMusicUI);
// No autoplay before interaction: if music was ON in save, first tap starts it
document.addEventListener('pointerdown',()=>{
 if(S.settings.musicOn&&musicAudio.paused&&!musicWanted)playMusic();
},{once:false});

/* ---------- World layout: rounded-rectangle ring road ---------- */
const RX=230,RZ=165,CR=55,ROAD_W=21; // half extents, corner radius, road width
const STRAIGHT_X=2*(RX-CR),STRAIGHT_Z=2*(RZ-CR),ARC=Math.PI/2*CR;
const LOOP_LEN=2*STRAIGHT_X+2*STRAIGHT_Z+4*ARC;
/* s measured clockwise (left-hand traffic = outer lane). Start at NW corner area heading east along north road. */
function loopPoint(s){
 s=((s%LOOP_LEN)+LOOP_LEN)%LOOP_LEN;
 const segs=[
  {len:STRAIGHT_X,f:t=>({x:-(RX-CR)+t,z:-RZ,tx:1,tz:0})},                       // north, eastward
  {len:ARC,f:t=>{const a=-Math.PI/2+t/CR;return{x:(RX-CR)+Math.cos(a)*CR,z:-(RZ-CR)+Math.sin(a)*CR,tx:-Math.sin(a),tz:Math.cos(a)};}},
  {len:STRAIGHT_Z,f:t=>({x:RX,z:-(RZ-CR)+t,tx:0,tz:1})},                        // east, southward
  {len:ARC,f:t=>{const a=t/CR;return{x:(RX-CR)+Math.cos(a)*CR,z:(RZ-CR)+Math.sin(a)*CR,tx:-Math.sin(a),tz:Math.cos(a)};}},
  {len:STRAIGHT_X,f:t=>({x:(RX-CR)-t,z:RZ,tx:-1,tz:0})},                        // south, westward
  {len:ARC,f:t=>{const a=Math.PI/2+t/CR;return{x:-(RX-CR)+Math.cos(a)*CR,z:(RZ-CR)+Math.sin(a)*CR,tx:-Math.sin(a),tz:Math.cos(a)};}},
  {len:STRAIGHT_Z,f:t=>({x:-RX,z:(RZ-CR)-t,tx:0,tz:-1})},                       // west, northward
  {len:ARC,f:t=>{const a=Math.PI+t/CR;return{x:-(RX-CR)+Math.cos(a)*CR,z:-(RZ-CR)+Math.sin(a)*CR,tx:-Math.sin(a),tz:Math.cos(a)};}},
 ];
 for(const g of segs){if(s<=g.len){const p=g.f(s);p.ox=-p.tz;p.oz=p.tx; /* outward = left of clockwise travel? verify: eastward tx=1,tz=0 -> ox=0,oz=1 (south=inward) */ 
   p.ox=p.tz;p.oz=-p.tx; /* eastward -> (0,-1) north = outward. southward tx=0,tz=1 -> (1,0) east = outward. correct */
   return p;}s-=g.len;}
 const p=segs[0].f(0);p.ox=0;p.oz=-1;return p;
}
function lanePos(s,offset){const p=loopPoint(s);return{x:p.x+p.ox*offset,z:p.z+p.oz*offset,tx:p.tx,tz:p.tz,ox:p.ox,oz:p.oz};}
const STOPS=[
 {name:'Uttara', bn:'উত্তরা', s:40},
 {name:'Airport', bn:'বিমানবন্দর', s:STRAIGHT_X-30},
 {name:'Khilkhet', bn:'খিলক্ষেত', s:STRAIGHT_X+ARC+STRAIGHT_Z*0.05},
 {name:'Kuril', bn:'কুড়িল', s:STRAIGHT_X+ARC+STRAIGHT_Z*0.24},
 {name:'Banani', bn:'বনানী', s:STRAIGHT_X+ARC+STRAIGHT_Z*0.44},
 {name:'Mohakhali', bn:'মহাখালী', s:STRAIGHT_X+ARC+STRAIGHT_Z*0.64},
 {name:'Farmgate', bn:'ফার্মগেট', s:STRAIGHT_X+ARC+STRAIGHT_Z*0.84},
 {name:'Gulistan', bn:'গুলিস্তান', s:STRAIGHT_X+ARC+STRAIGHT_Z+ARC+STRAIGHT_X*0.55},
 {name:'Mirpur', bn:'মিরপুর', s:STRAIGHT_X+ARC+STRAIGHT_Z+ARC+STRAIGHT_X+ARC+STRAIGHT_Z*0.5},
];
/* Route selection (Update 2.2): stop indices into STOPS, level locks, stars saved per route */
const ROUTES=[
 {id:'city',name:'City Short — Uttara ⇌ Kuril',bn:'ছোট রুট',stops:[0,1,2,3],unlock:1,
  difficulty:'Easy',time:'~3 min',grad:'linear-gradient(160deg,#00a651,#0a5a7a)',
  desc:'Uttara → Airport → Khilkhet → Kuril. Short hops, quick fares — perfect for beginners.'},
 {id:'express',name:'Airport Express — Uttara ⇌ Farmgate',bn:'এয়ারপোর্ট এক্সপ্রেস',stops:[0,1,3,4,5,6],unlock:2,
  difficulty:'Medium',time:'~5 min',grad:'linear-gradient(160deg,#1565c0,#5b2a86)',
  desc:'Uttara → Airport → Kuril → Banani → Mohakhali → Farmgate. Busy Banani traffic!'},
 {id:'full',name:'Full Dhaka Loop',bn:'পুরো ঢাকা লুপ',stops:[0,1,2,3,4,5,6,7,8,0],unlock:1,
  difficulty:'Hard',time:'~9 min',grad:'linear-gradient(160deg,#ef6c00,#a11c5e)',
  desc:'All 9 stops around the ring and back to Uttara. Biggest fares + completion reward.'},
];
function routeDef(id){return ROUTES.find(r=>r.id===(id||S.selectedRoute))||ROUTES[2];}
function routeDistanceKm(r){let d=0;for(let i=1;i<r.stops.length;i++){
 let ds=STOPS[r.stops[i]].s-STOPS[r.stops[i-1]].s;if(ds<0)ds+=LOOP_LEN;d+=ds;}return d/1000;}
const DEPOT={x:-RX+38,z:-RZ+42,r:26,name:'Uttara Depot'};
const PUMP={x:RX-42,z:-RZ+40,r:22,name:'Airport Filling Station'};
const REPAIR={x:-RX+42,z:64,r:24,name:'Mirpur Repair Garage'};
const WASH={x:RX-44,z:RZ-42,r:24,name:'Gulistan Bus Wash'};
const PARK_BAY={x:DEPOT.x+2,z:DEPOT.z+10,hx:5.5,hz:9}; // parking mission bay at depot
const colliders=[]; // {x,z,r} or {x,z,hx,hz}
function addCollider(x,z,r){colliders.push({x,z,r});}
function addBoxCollider(x,z,hx,hz){colliders.push({x,z,hx,hz});}
function onRoad(x,z){
 // ring road: distance to loop centreline approx via rounded-rect SDF
 const qx=Math.abs(x)-(RX-CR),qz=Math.abs(z)-(RZ-CR);
 const dOut=Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-CR;
 if(Math.abs(dOut)<ROAD_W/2+1)return true;
 if(Math.abs(x)<ROAD_W/2&&Math.abs(z)<RZ)return true;   // vertical cross road
 if(Math.abs(z)<ROAD_W/2&&Math.abs(x)<RX)return true;   // horizontal cross road
 if(Math.hypot(x-DEPOT.x,z-DEPOT.z)<DEPOT.r)return true;
 if(Math.hypot(x-PUMP.x,z-PUMP.z)<PUMP.r)return true;
 if(Math.hypot(x-REPAIR.x,z-REPAIR.z)<REPAIR.r)return true;
 if(Math.hypot(x-WASH.x,z-WASH.z)<WASH.r)return true;
 return false;
}

/* ---------- Renderer / scene ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x87c5e8);
scene.fog=new THREE.Fog(0xa8cfe8,180,900);
const camera=new THREE.PerspectiveCamera(62,1,.1,1600);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);
const hemi=new THREE.HemisphereLight(0xcfe8ff,0x4a6b4a,.85);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2d8,1.25);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;
sun.shadow.camera.far=500;sun.shadow.bias=-0.0006;scene.add(sun);scene.add(sun.target);
const MAT={
 std:(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r===undefined?.85:r,metalness:m||0}),
};
function canvasTex(w,h,draw,repX,repY){const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);
 t.encoding=THREE.sRGBEncoding;if(repX){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repX,repY||1);}
 t.anisotropy=4;return t;}
function signTex(main,sub,bg,fg){return canvasTex(512,160,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);g.fillStyle=fg;g.textAlign='center';
 g.font='bold 58px Arial';g.fillText(main,w/2,sub?72:100);
 if(sub){g.font='bold 44px Arial';g.fillText(sub,w/2,130);}});}
const roadTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#33373c';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle='rgba(255,255,255,'+(Math.random()*.06)+')';
  g.fillRect(Math.random()*w,Math.random()*h,2,2);}
 g.fillStyle='#e8e8e8';g.fillRect(0,6,w,5);g.fillRect(0,h-11,w,5);       // edge lines
 g.fillStyle='#f7c948';for(let x=0;x<w;x+=64)g.fillRect(x,h/2-3,36,6);   // centre dashes
 g.fillStyle='rgba(255,255,255,.75)';for(let x=0;x<w;x+=64){g.fillRect(x,h/4-2,30,4);g.fillRect(x,3*h/4-2,30,4);}
},1,1);
roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;
const grassTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#4e8f3f';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle='rgba('+(30+Math.random()*60|0)+','+(110+Math.random()*70|0)+',40,.5)';
  g.fillRect(Math.random()*w,Math.random()*h,3,5);}},60,60);
function buildingTex(base,win){return canvasTex(256,384,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let y=18;y<h-30;y+=42)for(let x=16;x<w-30;x+=44){
  g.fillStyle=Math.random()<.18?'#ffe9a8':win;g.fillRect(x,y,28,30);
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x,y,28,6);}
 g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,h-26,w,26);});}
const BUILDING_MATS=['#c9b8a3','#a8bfd4','#d4a8a8','#b5c9a8','#e0d6c2','#9fb4c7','#cbb7d9','#d9c39a']
 .map(c=>new THREE.MeshStandardMaterial({map:buildingTex(c,'#2c4256'),roughness:.9}));

/* ---------- Environment ---------- */
const world=new THREE.Group();scene.add(world);
let roadMat;
function buildGround(){
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(1500,1200),
  new THREE.MeshStandardMaterial({map:grassTex,roughness:1,side:THREE.DoubleSide}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.05;ground.receiveShadow=true;world.add(ground);
 // inner city blocks ground (concrete tint patches)
 const conc=MAT.std(0x9aa08f,1);
 [[-120,-85],[120,-85],[-120,85],[120,85]].forEach(([x,z])=>{
  const p=new THREE.Mesh(new THREE.PlaneGeometry(190,120),conc);
  p.rotation.x=-Math.PI/2;p.position.set(x,.01,z);p.receiveShadow=true;world.add(p);});
}
function ribbonRoad(width,y,mat,offset){
 const step=6,n=Math.ceil(LOOP_LEN/step),pos=[],uv=[],idx=[];
 for(let i=0;i<=n;i++){const p=lanePos(i*step,offset||0);
  pos.push(p.x-p.ox*width/2,y,p.z-p.oz*width/2, p.x+p.ox*width/2,y,p.z+p.oz*width/2);
  uv.push(i*step/14,0, i*step/14,1);
  if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setIndex(idx);geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;world.add(m);return m;
}
function flatRoad(w,l,x,z,rotY){
 const t=roadTex.clone();t.needsUpdate=true;t.repeat.set(l/14,1);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(l,w),
  new THREE.MeshStandardMaterial({map:t,roughness:.95,side:THREE.DoubleSide}));
 m.rotation.x=-Math.PI/2;m.rotation.z=rotY;m.position.set(x,.03,z);m.receiveShadow=true;world.add(m);return m;
}
function buildRoads(){
 roadMat=new THREE.MeshStandardMaterial({map:roadTex,roughness:.95,side:THREE.DoubleSide});
 ribbonRoad(ROAD_W+7,.015,new THREE.MeshStandardMaterial({color:0xb9bcb4,roughness:1,side:THREE.DoubleSide}));       // sidewalk apron
 ribbonRoad(ROAD_W,.04,roadMat);                      // ring road
 flatRoad(ROAD_W,2*RZ,0,0,Math.PI/2);                 // vertical cross road
 flatRoad(ROAD_W,2*RX,0,0,0);                         // horizontal cross road
 // depot + pump aprons
 [[DEPOT,0x8f978c],[PUMP,0xa8a29a],[REPAIR,0x9a938a],[WASH,0x7fb3c8]].forEach(([z,c])=>{
  const m=new THREE.Mesh(new THREE.CircleGeometry(z.r,28),MAT.std(c,1));
  m.rotation.x=-Math.PI/2;m.position.set(z.x,.035,z.z);m.receiveShadow=true;world.add(m);});
 // zebra crossings at the 4 cross intersections
 const zebra=MAT.std(0xf2f2f2,.9);
 [[0,-RZ],[0,RZ],[-RX,0],[RX,0]].forEach(([x,z])=>{
  for(let i=-3;i<=3;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,ROAD_W*.8),zebra);
   s.rotation.x=-Math.PI/2;s.rotation.z=(x===0?0:Math.PI/2);
   s.position.set(x+(x===0?i*2.8:0),.06,z+(z===0?i*2.8:0));s.receiveShadow=true;world.add(s);}});
}
const SHOP_SIGNS=[['চা স্টল','Tea Stall','#0a6b3a'],['হোটেল','Hotel','#8a2b12'],['বাজার','Bazaar','#14548a'],
 ['ফার্মেসি','Pharmacy','#0a7a6b'],['মোবাইল','Mobile','#5b2a86'],['কাপড়','Fashion','#a11c5e'],
 ['বই ঘর','Book House','#6d4c00'],['মিষ্টি','Sweets','#b03a2e'],['রেস্টুরেন্ট','Restaurant','#7a3b00'],
 ['সেলুন','Saloon','#234'],['ইলেকট্রনিক','Electronics','#123a6d'],['ফল','Fruit','#2e6b12']];
function buildBuildings(){
 const roofMat=MAT.std(0x6b6f72,1);
 let placed=0,tries=0;
 while(placed<150&&tries<900){tries++;
  const x=rand(-RX-95,RX+95),z=rand(-RZ-85,RZ+85);
  if(onRoad(x,z))continue;
  // keep clear of road edges
  let clear=true;
  for(const[dx,dz]of[[16,0],[-16,0],[0,16],[0,-16]])if(onRoad(x+dx,z+dz)){clear=false;break;}
  if(!clear)continue;
  if(Math.hypot(x-DEPOT.x,z-DEPOT.z)<DEPOT.r+16||Math.hypot(x-PUMP.x,z-PUMP.z)<PUMP.r+14||
     Math.hypot(x-REPAIR.x,z-REPAIR.z)<REPAIR.r+14||Math.hypot(x-WASH.x,z-WASH.z)<WASH.r+14)continue;
  const w=rand(13,26),d=rand(13,26),h=rand(12,52)*(Math.abs(x)<150&&Math.abs(z)<110?1.25:.8);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),choice(BUILDING_MATS));
  b.position.set(x,h/2,z);b.castShadow=true;b.receiveShadow=true;world.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.6,.7,d+.6),roofMat);
  roof.position.set(x,h+.35,z);world.add(roof);
  addBoxCollider(x,z,w/2+1.2,d/2+1.2);placed++;
  // shopfront on some ground floors facing nearest road
  if(Math.random()<.42){const s=choice(SHOP_SIGNS);
   const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.92,15),3.1),
    new THREE.MeshBasicMaterial({map:signTex(s[0],s[1],s[2],'#ffffff')}));
   const dirx=x>0?-1:1;
   sign.position.set(x+dirx*(w/2+.15),3.4,z);sign.rotation.y=dirx>0?Math.PI/2:-Math.PI/2;
   world.add(sign);
   const awn=new THREE.Mesh(new THREE.BoxGeometry(2.4,.18,Math.min(w*.9,14)),MAT.std(choice([0xc62828,0x1565c0,0x2e7d32,0xef6c00]),.9));
   awn.position.set(x+dirx*(w/2+1.1),2.5,z);awn.rotation.z=dirx*.28;world.add(awn);}
 }
}
function buildTreesAndLights(){
 const trunkG=new THREE.CylinderGeometry(.22,.32,2.6,6),trunkM=MAT.std(0x5d4037,1);
 const canG=new THREE.SphereGeometry(2.1,8,7),canM=MAT.std(0x2e7d32,1);
 const spots=[];
 for(let s=10;s<LOOP_LEN;s+=rand(16,30)){const side=Math.random()<.5?1:-1;
  const p=lanePos(s,side*(ROAD_W/2+rand(4,8)));
  if(Math.abs(p.x)<ROAD_W||Math.abs(p.z)<ROAD_W)continue;spots.push(p);}
 for(let i=0;i<70;i++){const x=rand(-RX-70,RX+70),z=rand(-RZ-60,RZ+60);
  if(!onRoad(x,z))spots.push({x,z});}
 const trunks=new THREE.InstancedMesh(trunkG,trunkM,spots.length);
 const cans=new THREE.InstancedMesh(canG,canM,spots.length);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
 spots.forEach((p,i)=>{const s=rand(.8,1.5);
  m4.compose(new THREE.Vector3(p.x,1.3*s,p.z),q,sc.set(s,s,s));trunks.setMatrixAt(i,m4);
  m4.compose(new THREE.Vector3(p.x,(2.6+1.7)*s,p.z),q,sc.set(s,s*rand(.85,1.2),s));cans.setMatrixAt(i,m4);
  addCollider(p.x,p.z,.7);});
 trunks.castShadow=cans.castShadow=true;world.add(trunks);world.add(cans);
 // street lights
 window._lampHeads=[];
 const poleM=MAT.std(0x37474f,.6,.4),headM=new THREE.MeshStandardMaterial({color:0xfff6c9,emissive:0x000000});
 const lampSpots=[];
 for(let s=0;s<LOOP_LEN;s+=52){lampSpots.push(lanePos(s,ROAD_W/2+2.2));lampSpots.push(lanePos(s+26,-(ROAD_W/2+2.2)));}
 const poles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.18,7.5,6),poleM,lampSpots.length);
 const heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,8,7),headM,lampSpots.length);
 lampSpots.forEach((p,i)=>{m4.compose(new THREE.Vector3(p.x,3.75,p.z),q,sc.set(1,1,1));poles.setMatrixAt(i,m4);
  m4.compose(new THREE.Vector3(p.x,7.6,p.z),q,sc.set(1,1,1));heads.setMatrixAt(i,m4);addCollider(p.x,p.z,.5);});
 world.add(poles);world.add(heads);window._lampHeadMat=headM;
}
function buildLandmarks(){
 // Jatiyo Sriti Soudho-inspired monument (stylised fins) NW outside the loop
 const mon=new THREE.Group();const concM=MAT.std(0xd8d2c4,.95);
 const mound=new THREE.Mesh(new THREE.CylinderGeometry(46,58,4,24),MAT.std(0x558b3f,1));
 mound.position.y=2;mon.add(mound);
 for(let i=0;i<7;i++){const h=16+i*6.5,fin=new THREE.Mesh(new THREE.ConeGeometry(3.2,h,4),concM);
  fin.scale.z=.32;fin.position.set(-24+i*8,h/2+3,0);fin.rotation.y=Math.PI/4;fin.castShadow=true;mon.add(fin);}
 const lake=new THREE.Mesh(new THREE.CircleGeometry(34,24),
  new THREE.MeshStandardMaterial({color:0x2e7fb8,roughness:.25,metalness:.3}));
 lake.rotation.x=-Math.PI/2;lake.position.set(0,.3,52);mon.add(lake);
 mon.position.set(-RX-95,0,-RZ-95);mon.rotation.y=.6;world.add(mon);
 // Airport terminal + control tower NE
 const term=new THREE.Group();
 const tBody=new THREE.Mesh(new THREE.BoxGeometry(90,16,26),BUILDING_MATS[1]);
 tBody.position.y=8;tBody.castShadow=true;term.add(tBody);
 const tRoof=new THREE.Mesh(new THREE.BoxGeometry(96,2,32),MAT.std(0x546e7a,.8));
 tRoof.position.y=17;term.add(tRoof);
 const tSign=new THREE.Mesh(new THREE.PlaneGeometry(56,7),
  new THREE.MeshBasicMaterial({map:signTex('✈ DHAKA AIRPORT','বিমানবন্দর','#0a3a5c','#ffffff')}));
 tSign.position.set(0,12,13.2);term.add(tSign);
 const tower=new THREE.Mesh(new THREE.CylinderGeometry(2.4,3.4,34,10),concM);
 tower.position.set(58,17,0);tower.castShadow=true;term.add(tower);
 const cab=new THREE.Mesh(new THREE.CylinderGeometry(5,4,5,10),MAT.std(0x1c3a4d,.4,.3));
 cab.position.set(58,36,0);term.add(cab);
 // parked plane silhouette
 const plane=new THREE.Group();const pMat=MAT.std(0xeef2f5,.5,.2);
 const fus=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,34,12),pMat);
 fus.rotation.z=Math.PI/2;fus.position.y=4;plane.add(fus);
 const wing=new THREE.Mesh(new THREE.BoxGeometry(7,.4,30),pMat);wing.position.y=4;plane.add(wing);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(4,7,.4),MAT.std(0x006a4e,.6));
 tail.position.set(-16,7.5,0);plane.add(tail);
 plane.position.set(-10,0,34);plane.rotation.y=.4;term.add(plane);
 term.position.set(RX-40,0,-RZ-72);world.add(term);
 addBoxCollider(RX-40,-RZ-72,48,16);
 // Flyover crossing over the east road near Farmgate
 const fly=new THREE.Group();const deckM=MAT.std(0x9aa0a4,.9);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(150,1.6,13),deckM);
 deck.position.y=9;deck.castShadow=true;fly.add(deck);
 const railM=MAT.std(0xf7c948,.7);
 [-6.2,6.2].forEach(z=>{const r=new THREE.Mesh(new THREE.BoxGeometry(150,1,.4),railM);
  r.position.set(0,10.2,z);fly.add(r);});
 for(let x=-66;x<=66;x+=22){if(Math.abs(x)<16)continue;
  const pil=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.9,9,10),deckM);
  pil.position.set(x,4.5,0);pil.castShadow=true;fly.add(pil);
  addCollider(RX+x,18,2.2);}
 const fSign=new THREE.Mesh(new THREE.PlaneGeometry(30,4.6),
  new THREE.MeshBasicMaterial({map:signTex('FARMGATE FLYOVER','ফার্মগেট','#0a5c2e','#ffffff')}));
 fSign.position.set(0,7.2,6.7);fly.add(fSign);
 fly.position.set(RX,0,18);world.add(fly);
 // Footbridge over west road (Mirpur)
 const fb=new THREE.Group();const fbM=MAT.std(0x78909c,.7,.3);
 const fbDeck=new THREE.Mesh(new THREE.BoxGeometry(34,.7,3.4),fbM);fbDeck.position.y=6.4;fb.add(fbDeck);
 [-15,15].forEach(x=>{for(let i=0;i<6;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(1.6,.5,3.2),fbM);
   st.position.set(x+Math.sign(x)*i*1.3,5.6-i*1.0,0);fb.add(st);}});
 fb.position.set(-RX,0,-30);world.add(fb);
 // Zone name boards on the ring
 STOPS.forEach(st=>{const p=lanePos(st.s,ROAD_W/2+7);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(17,5.3),
   new THREE.MeshBasicMaterial({map:signTex(st.name.toUpperCase(),st.bn,'#064e2b','#ffffff'),side:THREE.DoubleSide}));
  board.position.set(p.x,6.4,p.z);board.rotation.y=Math.atan2(-p.ox,-p.oz);world.add(board);
  [-6,6].forEach(off=>{const pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,6.4,6),MAT.std(0x455a64,.6,.4));
   pole.position.set(p.x+p.tx*off,3.2,p.z+p.tz*off);world.add(pole);addCollider(pole.position.x,pole.position.z,.5);});});
 // Depot + pump structures
 const depotShed=new THREE.Group();
 const shedRoof=new THREE.Mesh(new THREE.BoxGeometry(34,1,20),MAT.std(0x1565c0,.8));
 shedRoof.position.y=8;depotShed.add(shedRoof);
 [[-15,-8],[15,-8],[-15,8],[15,8]].forEach(([x,z])=>{
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,8,8),MAT.std(0x607d8b,.6,.4));
  p.position.set(x,4,z);depotShed.add(p);});
 const dSign=new THREE.Mesh(new THREE.PlaneGeometry(24,4.4),
  new THREE.MeshBasicMaterial({map:signTex('BUS DEPOT','বাস ডিপো','#0a3a5c','#ffd23f')}));
 dSign.position.set(0,6,10.2);depotShed.add(dSign);
 depotShed.position.set(DEPOT.x,0,DEPOT.z-14);world.add(depotShed);
 const pumpG=new THREE.Group();
 const canopy=new THREE.Mesh(new THREE.BoxGeometry(22,1,14),MAT.std(0x2e7d32,.8));
 canopy.position.y=7;canopy.castShadow=true;pumpG.add(canopy);
 const pSign=new THREE.Mesh(new THREE.PlaneGeometry(18,4),
  new THREE.MeshBasicMaterial({map:signTex('⛽ FILLING STATION','পেট্রোল পাম্প','#14532d','#ffffff')}));
 pSign.position.set(0,5.6,7.2);pumpG.add(pSign);
 [-6,0,6].forEach(x=>{const pump=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.9,.8),MAT.std(0xd32f2f,.6));
  pump.position.set(x,.95,0);pumpG.add(pump);addCollider(PUMP.x+x,PUMP.z,1);});
 pumpG.position.set(PUMP.x,0,PUMP.z);world.add(pumpG);
 /* --- Update 2.2 zones: Kuril flyover, Banani towers, Mohakhali terminal --- */
 const kuril=STOPS[3],kp=lanePos(kuril.s,0);
 const kFly=new THREE.Group();
 const kDeck=new THREE.Mesh(new THREE.BoxGeometry(13,1.5,120),deckM);
 kDeck.position.y=10;kDeck.castShadow=true;kFly.add(kDeck);
 [-6.2,6.2].forEach(x=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.4,1,120),railM);
  r.position.set(x,11.2,0);kFly.add(r);});
 for(let z=-52;z<=52;z+=26){if(Math.abs(z)<15)continue;
  const pil=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.8,10,10),deckM);
  pil.position.set(0,5,z);pil.castShadow=true;kFly.add(pil);
  addCollider(kp.x+22,kp.z+z,2.1);}
 const kSign=new THREE.Mesh(new THREE.PlaneGeometry(26,4.4),
  new THREE.MeshBasicMaterial({map:signTex('KURIL FLYOVER','কুড়িল ফ্লাইওভার','#0a5c2e','#ffffff'),side:THREE.DoubleSide}));
 kSign.position.set(0,8,0);kSign.rotation.y=Math.PI/2;kFly.add(kSign);
 kFly.position.set(kp.x+22,0,kp.z);world.add(kFly);
 // Banani: glass office towers just inside the east road
 const banani=STOPS[4],bp=lanePos(banani.s,-(ROAD_W/2+30));
 [[0,0,58],[26,-16,44],[-24,14,50],[8,30,38]].forEach(([dx,dz,h],i)=>{
  const tower=new THREE.Mesh(new THREE.BoxGeometry(18,h,18),
   new THREE.MeshStandardMaterial({map:buildingTex('#9fc6dd','#16324a'),roughness:.35,metalness:.35}));
  tower.position.set(bp.x+dx,h/2,bp.z+dz);tower.castShadow=true;world.add(tower);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(19,1.2,19),MAT.std(0x0a6b4f,.7));
  cap.position.set(bp.x+dx,h+.6,bp.z+dz);world.add(cap);
  addBoxCollider(bp.x+dx,bp.z+dz,10.2,10.2);});
 const bSign=new THREE.Mesh(new THREE.PlaneGeometry(24,4.6),
  new THREE.MeshBasicMaterial({map:signTex('BANANI','বনানী','#0a3a5c','#ffd23f'),side:THREE.DoubleSide}));
 const bsp=lanePos(banani.s,-(ROAD_W/2+9));
 bSign.position.set(bsp.x,7,bsp.z);bSign.rotation.y=Math.PI/2;world.add(bSign);
 // Mohakhali: bus terminal shed + parked buses vibe
 const moha=STOPS[5],mp=lanePos(moha.s,ROAD_W/2+26);
 const term2=new THREE.Group();
 const tRoof2=new THREE.Mesh(new THREE.BoxGeometry(52,1.2,20),MAT.std(0xef6c00,.8));
 tRoof2.position.y=9;tRoof2.castShadow=true;term2.add(tRoof2);
 [[-24,-8],[24,-8],[-24,8],[24,8],[0,-8],[0,8]].forEach(([x,z])=>{
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,9,8),MAT.std(0x607d8b,.6,.4));
  p.position.set(x,4.5,z);term2.add(p);});
 const mSign=new THREE.Mesh(new THREE.PlaneGeometry(36,5),
  new THREE.MeshBasicMaterial({map:signTex('MOHAKHALI BUS TERMINAL','মহাখালী বাস টার্মিনাল','#7a2b00','#ffffff')}));
 mSign.position.set(0,6.8,-10.2);mSign.rotation.y=Math.PI;term2.add(mSign);
 term2.position.set(mp.x,0,mp.z);world.add(term2);
 addBoxCollider(mp.x,mp.z,27,11);
 // Repair garage structure
 const repG=new THREE.Group();
 const repBody=new THREE.Mesh(new THREE.BoxGeometry(30,9,18),BUILDING_MATS[6]);
 repBody.position.y=4.5;repBody.castShadow=true;repG.add(repBody);
 const repDoor=new THREE.Mesh(new THREE.BoxGeometry(12,6.5,.4),MAT.std(0x37474f,.6,.4));
 repDoor.position.set(0,3.25,9.2);repG.add(repDoor);
 const repSign=new THREE.Mesh(new THREE.PlaneGeometry(26,4.6),
  new THREE.MeshBasicMaterial({map:signTex('🔧 REPAIR GARAGE','মেরামত গ্যারেজ','#4a3200','#ffd23f')}));
 repSign.position.set(0,7.6,9.3);repG.add(repSign);
 repG.position.set(REPAIR.x,0,REPAIR.z-16);world.add(repG);
 addBoxCollider(REPAIR.x,REPAIR.z-16,16,10);
 // Bus wash: arch + brushes + water sign
 const washG=new THREE.Group();
 const archM=MAT.std(0x0288d1,.5,.3);
 [-5.5,5.5].forEach(x=>{const post=new THREE.Mesh(new THREE.BoxGeometry(1.1,6.4,1.1),archM);
  post.position.set(x,3.2,0);washG.add(post);addCollider(WASH.x+x,WASH.z,1);});
 const archTop=new THREE.Mesh(new THREE.BoxGeometry(12.2,1.4,2.2),archM);
 archTop.position.y=6.6;washG.add(archTop);
 const washSign=new THREE.Mesh(new THREE.PlaneGeometry(11,2.6),
  new THREE.MeshBasicMaterial({map:signTex('🧼 BUS WASH','বাস ধোয়া','#01579b','#ffffff'),side:THREE.DoubleSide}));
 washSign.position.set(0,6.6,1.2);washG.add(washSign);
 [-3.4,3.4].forEach(x=>{const brush=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,4.6,10),
   MAT.std(0x26c6da,.95));brush.position.set(x,2.6,0);washG.add(brush);
  window._washBrushes=window._washBrushes||[];window._washBrushes.push(brush);});
 washG.position.set(WASH.x,0,WASH.z);world.add(washG);
 // Parking mission bay paint at depot
 const bay=new THREE.Mesh(new THREE.PlaneGeometry(PARK_BAY.hx*2,PARK_BAY.hz*2),
  new THREE.MeshBasicMaterial({color:0x2eff8f,transparent:true,opacity:.22}));
 bay.rotation.x=-Math.PI/2;bay.position.set(PARK_BAY.x,.08,PARK_BAY.z);world.add(bay);
 const bayEdge=new THREE.Mesh(new THREE.RingGeometry(1,1.06,4),
  new THREE.MeshBasicMaterial({color:0x2eff8f,side:THREE.DoubleSide}));
 bayEdge.rotation.x=-Math.PI/2;bayEdge.rotation.z=Math.PI/4;
 bayEdge.scale.set(PARK_BAY.hx*1.42,PARK_BAY.hz*1.42,1);
 bayEdge.position.set(PARK_BAY.x,.09,PARK_BAY.z);world.add(bayEdge);
 window._parkBayMesh=bay;
}

/* ---------- Traffic signals ---------- */
const SIGNALS=[]; // {s, group, lamps:{r,y,g}, phase offset}
function buildSignals(){
 const spots=[STRAIGHT_X/2, STRAIGHT_X+ARC+STRAIGHT_Z/2,
  STRAIGHT_X+ARC+STRAIGHT_Z+ARC+STRAIGHT_X/2,
  STRAIGHT_X+ARC+STRAIGHT_Z+ARC+STRAIGHT_X+ARC+STRAIGHT_Z/2];
 spots.forEach((s,i)=>{
  const p=lanePos(s-16,ROAD_W/2+2.6);
  const g=new THREE.Group();
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,6.4,8),MAT.std(0x263238,.6,.4));
  pole.position.y=3.2;g.add(pole);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.85,2.3,.6),MAT.std(0x14181c,.7));
  box.position.y=6.6;g.add(box);
  const lamps={};
  [['r',0xff2222,7.35],['y',0xffbb00,6.6],['g',0x22ff66,5.85]].forEach(([k,c,y])=>{
   const lamp=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),
    new THREE.MeshStandardMaterial({color:0x222222,emissive:0x000000}));
   lamp.position.set(0,y,.36);g.add(lamp);lamps[k]={mesh:lamp,color:c};});
  g.position.set(p.x,0,p.z);
  g.rotation.y=Math.atan2(-p.tx,-p.tz);
  world.add(g);addCollider(p.x,p.z,.55);
  SIGNALS.push({s:s,lamps:lamps,offset:i*7,state:'g'});
 });
}
function updateSignals(t){
 for(const sg of SIGNALS){
  const cyc=(t+sg.offset)%30;
  sg.state=cyc<16?'g':(cyc<19?'y':'r');
  for(const k of['r','y','g']){const on=sg.state===k;
   sg.lamps[k].mesh.material.emissive.setHex(on?sg.lamps[k].color:0x000000);
   sg.lamps[k].mesh.material.color.setHex(on?sg.lamps[k].color:0x222222);}
 }
}
function signalAhead(s,dir){ // dir +1 clockwise, -1 counter
 for(const sg of SIGNALS){
  let d=dir>0?(sg.s-s):(s-sg.s);
  d=((d%LOOP_LEN)+LOOP_LEN)%LOOP_LEN;
  if(d>4&&d<34)return{dist:d,state:sg.state};
 }
 return null;
}

/* ---------- People ---------- */
const SKIN=[0x8d5524,0xa0662c,0x6b4423,0xc68642],CLOTH=[0xd32f2f,0x1565c0,0x2e7d32,0xf9a825,0x6a1b9a,0xef6c00,0x00838f,0xec407a,0xf5f5f5,0x37474f];
function makePerson(){
 const g=new THREE.Group();
 const cloth=choice(CLOTH);
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.26,.34,.95,8),MAT.std(cloth,.95));
 body.position.y=.95;body.castShadow=true;g.add(body);
 const legs=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.55,8),MAT.std(choice([0x263238,0x4e342e,0x1a237e,0x616161]),.95));
 legs.position.y=.28;g.add(legs);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),MAT.std(choice(SKIN),.8));
 head.position.y=1.68;head.castShadow=true;g.add(head);
 if(Math.random()<.45){const cap=new THREE.Mesh(new THREE.SphereGeometry(.26,10,6,0,TAU,0,Math.PI/2),MAT.std(choice(CLOTH),.95));
  cap.position.y=1.72;g.add(cap);}
 if(Math.random()<.4){const bag=new THREE.Mesh(new THREE.BoxGeometry(.34,.44,.16),MAT.std(choice(CLOTH),.9));
  bag.position.set(.42,.85,0);g.add(bag);}
 g.userData.phase=rand(0,TAU);
 return g;
}
/* ---------- Bus stops + waiting passengers ---------- */
const stopObjs=[];
function buildStops(){
 STOPS.forEach((st,idx)=>{
  const p=lanePos(st.s,ROAD_W/2+3.4);
  const g=new THREE.Group();
  const shelterM=MAT.std(0x0a6b4f,.7,.2);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(11,.35,3.4),shelterM);
  roof.position.y=3.3;roof.castShadow=true;g.add(roof);
  [[-5,-1.4],[5,-1.4],[-5,1.4],[5,1.4]].forEach(([x,z])=>{
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,3.3,6),MAT.std(0x455a64,.6,.4));
   pole.position.set(x,1.65,z);g.add(pole);});
  const bench=new THREE.Mesh(new THREE.BoxGeometry(9,.18,1),MAT.std(0x8d6e63,.9));
  bench.position.set(0,.75,1);g.add(bench);
  // waiting passengers' luggage by the bench (2.2 reference polish)
  for(let li=0;li<3;li++){const suit=new THREE.Mesh(new THREE.BoxGeometry(.55,.75,.3),
    MAT.std(choice([0xc62828,0x1565c0,0x6a1b9a,0x37474f]),.85));
   suit.position.set(-3.4+li*3.1,.38,.2);suit.castShadow=true;g.add(suit);
   const handle=new THREE.Mesh(new THREE.BoxGeometry(.3,.08,.06),MAT.std(0x222222,.7));
   handle.position.set(-3.4+li*3.1,.8,.2);g.add(handle);}
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(8.6,2.4),
   new THREE.MeshBasicMaterial({map:signTex(st.name+' Bus Stop',st.bn+' বাস স্টপ','#064e2b','#ffffff'),side:THREE.DoubleSide}));
  sign.position.set(0,4.6,0);g.add(sign);
  // stop zone paint on road
  const zone=new THREE.Mesh(new THREE.PlaneGeometry(20,5.4),
   new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.20}));
  zone.rotation.x=-Math.PI/2;
  const zp=lanePos(st.s,ROAD_W/2-2.8);
  zone.position.set(zp.x,.07,zp.z);zone.rotation.z=-Math.atan2(zp.tz,zp.tx);
  world.add(zone);
  g.position.set(p.x,0,p.z);
  g.rotation.y=Math.atan2(-p.ox,-p.oz);
  world.add(g);
  const waiting=[];
  const n=randi(4,8);
  for(let i=0;i<n;i++){const person=makePerson();
   const q=lanePos(st.s-6+i*1.5,ROAD_W/2+2.2);
   person.position.set(q.x,0,q.z);person.rotation.y=Math.atan2(-q.ox,-q.oz);
   world.add(person);waiting.push(person);}
  stopObjs.push({def:st,idx:idx,waiting:waiting,zoneMesh:zone,cooldown:0});
 });
}
function queueSlot(so,i){return lanePos(so.def.s-6+i*1.5,ROAD_W/2+2.2);}
function refillStop(so){
 while(so.waiting.length<randi(4,8)){
  const person=makePerson();const i=so.waiting.length;
  const q=queueSlot(so,i);
  person.position.set(q.x,0,q.z);person.rotation.y=Math.atan2(-q.ox,-q.oz);
  world.add(person);so.waiting.push(person);}
}

/* ---------- Vehicle builders (all procedural, fictional branding) ---------- */
function wheelMesh(r,w){const g=new THREE.Group();
 const tyre=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,18),MAT.std(0x15181a,.95));
 tyre.rotation.z=Math.PI/2;tyre.castShadow=true;g.add(tyre);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*.52,r*.52,w+.04,12),MAT.std(0xb0bec5,.4,.6));
 hub.rotation.z=Math.PI/2;g.add(hub);
 return g;}
function windowBand(len,hgt,color){ // canvas with windows
 const tex=canvasTex(512,96,(g,w,h)=>{g.fillStyle=color;g.fillRect(0,0,w,h);
  g.fillStyle='#16262f';const n=Math.max(4,Math.floor(len/1.5));
  for(let i=0;i<n;i++){const x=14+i*(w-28)/n;g.fillRect(x,12,(w-28)/n-10,h-24);
   g.fillStyle='rgba(160,220,255,.35)';g.fillRect(x,12,(w-28)/n-10,14);g.fillStyle='#16262f';}});
 return new THREE.MeshStandardMaterial({map:tex,roughness:.35,metalness:.25});}
function buildBusMesh(def,paintHex){
 const g=new THREE.Group();
 const paint=new THREE.MeshStandardMaterial({color:paintHex,roughness:.32,metalness:.35});
 const accent=MAT.std(def.accent,.4,.2);
 const glass=new THREE.MeshStandardMaterial({color:0x2a4a5a,roughness:.15,metalness:.5,transparent:true,opacity:.45});
 const L=def.len,W=def.wid,H=def.hgt;
 const bodyH=H-.55;
 const body=new THREE.Mesh(new THREE.BoxGeometry(W,bodyH,L),paint);
 body.position.y=.55+bodyH/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
 // rounded roof cap
 const roof=new THREE.Mesh(new THREE.CylinderGeometry(W/2,W/2,L-.4,16),paint);
 roof.rotation.x=Math.PI/2;roof.scale.z=.30;
 roof.position.y=.55+bodyH-.05;roof.castShadow=true;g.add(roof);
 // window bands both sides (per deck)
 const decks=def.decks;
 for(let d=0;d<decks;d++){
  const bandY=decks===2?(d===0?1.95:3.55):H-.95;
  const bandH=decks===2?1.05:1.15;
  [-1,1].forEach(side=>{
   const band=new THREE.Mesh(new THREE.BoxGeometry(.06,bandH,L*.9),
    windowBand(L,bandH,'#'+new THREE.Color(paintHex).getHexString()));
   band.position.set(side*(W/2+.02),bandY,-.2);g.add(band);});
 }
 // side stripe + brand text
 [-1,1].forEach(side=>{
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(.05,.34,L*.96),accent);
  stripe.position.set(side*(W/2+.02),1.05,0);g.add(stripe);
  const brand=new THREE.Mesh(new THREE.PlaneGeometry(L*.62,.62),
   new THREE.MeshBasicMaterial({map:canvasTex(512,56,(c,w,h)=>{c.clearRect(0,0,w,h);
    c.fillStyle='#ffffff';c.font='900 40px Arial';c.textAlign='center';
    c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=4;
    c.fillText(def.name.toUpperCase(),w/2,42);}),transparent:true}));
  brand.position.set(side*(W/2+.06),decks===2?2.85:1.55,-.3);
  brand.rotation.y=side>0?Math.PI/2:-Math.PI/2;g.add(brand);});
 // front: windshield(s), route board, grille, lights, bumper
 const frontZ=L/2;
 for(let d=0;d<decks;d++){
  const wy=decks===2?(d===0?2.0:3.6):H-.95;
  const shield=new THREE.Mesh(new THREE.BoxGeometry(W*.86,1.15,.08),glass);
  shield.position.set(0,wy,frontZ+.02);shield.rotation.x=-.07;g.add(shield);}
 const destCanvas=document.createElement('canvas');destCanvas.width=512;destCanvas.height=128;
 const destTex=new THREE.CanvasTexture(destCanvas);destTex.encoding=THREE.sRGBEncoding;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(W*.8,.5),
  new THREE.MeshBasicMaterial({map:destTex}));
 board.position.set(0,H-.28,frontZ+.06);g.add(board);
 // flame / wave livery decals on the new buses (fictional, canvas-drawn)
 if(def.livery){
  const livTex=canvasTex(1024,160,(c,w,h)=>{c.clearRect(0,0,w,h);
   if(def.livery==='flame'){
    const cols=['#ff5722','#ff9800','#ffd23f'];
    cols.forEach((col,ci)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);
     for(let x=0;x<=w;x+=32){const y=h-18-ci*22-Math.abs(Math.sin(x*.011+ci*1.7))*(86-ci*20);
      c.lineTo(x,y);}
     c.lineTo(w,h);c.closePath();c.globalAlpha=.92;c.fill();c.globalAlpha=1;});
   }else{
    const cols=['#ffd23f','#ffffff','#00e5ff'];
    cols.forEach((col,ci)=>{c.strokeStyle=col;c.lineWidth=17-ci*3;c.beginPath();
     for(let x=0;x<=w;x+=16){const y=h*.58+Math.sin(x*.012+ci*1.1)*30+ci*20;
      if(x===0)c.moveTo(x,y);else c.lineTo(x,y);}
     c.stroke();});
   }});
  [-1,1].forEach(side=>{
   const liv=new THREE.Mesh(new THREE.PlaneGeometry(L*.94,1.05),
    new THREE.MeshBasicMaterial({map:livTex,transparent:true}));
   liv.position.set(side*(W/2+.055),1.28,-.2);
   liv.rotation.y=side>0?Math.PI/2:-Math.PI/2;g.add(liv);});
 }
 const grille=new THREE.Mesh(new THREE.BoxGeometry(W*.55,.5,.08),MAT.std(0x263238,.6,.4));
 grille.position.set(0,.95,frontZ+.03);g.add(grille);
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(W+.1,.42,.3),MAT.std(0x37474f,.7));
 bumper.position.set(0,.45,frontZ+.08);g.add(bumper);
 const rearBumper=bumper.clone();rearBumper.position.z=-frontZ-.08;g.add(rearBumper);
 const headMat=new THREE.MeshStandardMaterial({color:0xfff8d6,emissive:0x222211});
 const tailMat=new THREE.MeshStandardMaterial({color:0x7a1010,emissive:0x330000});
 [-1,1].forEach(side=>{
  const hl=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.1,12),headMat);
  hl.rotation.x=Math.PI/2;hl.position.set(side*W*.36,1.15,frontZ+.05);g.add(hl);
  const tl=new THREE.Mesh(new THREE.BoxGeometry(.34,.5,.08),tailMat);
  tl.position.set(side*W*.38,1.25,-frontZ-.04);g.add(tl);
  // mirrors
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.06),MAT.std(0x263238,.6));
  arm.position.set(side*(W/2+.22),H-.75,frontZ-.25);g.add(arm);
  const mir=new THREE.Mesh(new THREE.BoxGeometry(.08,.55,.3),glass);
  mir.position.set(side*(W/2+.45),H-1.0,frontZ-.25);g.add(mir);
  // indicators
  const ind=new THREE.Mesh(new THREE.BoxGeometry(.1,.22,.3),
   new THREE.MeshStandardMaterial({color:0xcc7700,emissive:0x000000}));
  ind.position.set(side*(W/2+.03),1.15,frontZ-.5);g.add(ind);
  (g.userData.indicators=g.userData.indicators||[]).push(ind);
 });
 if(def.acPod){const pod=new THREE.Mesh(new THREE.BoxGeometry(W*.62,.42,L*.42),MAT.std(0xe8ecee,.6,.2));
  pod.position.set(0,H+.18,-.4);pod.castShadow=true;g.add(pod);}
 // rear window
 const rearWin=new THREE.Mesh(new THREE.BoxGeometry(W*.8,1.0,.07),glass);
 rearWin.position.set(0,H-.95,-frontZ-.02);g.add(rearWin);
 // doors (left side = passenger side in BD; model left is -x when facing +z? driver right, door left = +x facing +z with y-up right-handed: left hand side is +x)
 const doorMat=new THREE.MeshStandardMaterial({color:paintHex,roughness:.35,metalness:.3});
 const doorGlass=glass;
 const door=new THREE.Group();
 const dPanel=new THREE.Mesh(new THREE.BoxGeometry(.08,2.15,1.25),doorMat);
 dPanel.castShadow=true;door.add(dPanel);
 const dWin=new THREE.Mesh(new THREE.BoxGeometry(.1,.95,1.05),doorGlass);
 dWin.position.y=.45;door.add(dWin);
 door.position.set(W/2+.03,1.55,frontZ-1.7);
 g.add(door);
 const rearDoor=new THREE.Group();
 const rdPanel=new THREE.Mesh(new THREE.BoxGeometry(.08,2.15,1.25),doorMat);
 rdPanel.castShadow=true;rearDoor.add(rdPanel);
 const rdWin=new THREE.Mesh(new THREE.BoxGeometry(.1,.95,1.05),doorGlass);
 rdWin.position.y=.45;rearDoor.add(rdWin);
 const rearDoorClosedZ=-1.2;
 rearDoor.position.set(W/2+.03,1.55,rearDoorClosedZ);
 g.add(rearDoor);
 // wheels
 const wr=def.id==='double'?.52:.55;
 const wheels=[];
 [[-W/2+.1,frontZ-1.9],[W/2-.1,frontZ-1.9],[-W/2+.1,-frontZ+2.1],[W/2-.1,-frontZ+2.1]].forEach(([x,z],i)=>{
  const w=wheelMesh(wr,.42);w.position.set(x,wr,z);g.add(w);wheels.push(w);
  const arch=new THREE.Mesh(new THREE.TorusGeometry(wr+.16,.13,8,14,Math.PI),MAT.std(0x263238,.9));
  arch.position.set(Math.sign(x)*(W/2+.01),wr,z);arch.rotation.y=Math.PI/2;g.add(arch);});
 // wipers on front shield
 const wipers=[];
 [-0.55,0.55].forEach(x=>{const pivot=new THREE.Group();
  const blade=new THREE.Mesh(new THREE.BoxGeometry(.05,1.0,.04),MAT.std(0x111111,.8));
  blade.position.y=.5;pivot.add(blade);
  pivot.position.set(x,(decks===2?1.5:H-1.5),frontZ+.1);pivot.rotation.z=.5;
  g.add(pivot);wipers.push(pivot);});
 // interior hint for cockpit: dash + wheel + seats (visible in cockpit cam)
 const cabin=new THREE.Group();
 const dash=new THREE.Mesh(new THREE.BoxGeometry(W*.9,.5,.7),MAT.std(0x2b343a,.9));
 dash.position.set(0,1.75,frontZ-1.05);cabin.add(dash);
 const dashTop=new THREE.Mesh(new THREE.BoxGeometry(W*.9,.08,.85),MAT.std(0x1c2329,.9));
 dashTop.position.set(0,2.02,frontZ-1.05);cabin.add(dashTop);
 const cluster=new THREE.Mesh(new THREE.PlaneGeometry(.85,.34),
  new THREE.MeshBasicMaterial({map:canvasTex(256,96,(c,w,h)=>{c.fillStyle='#0a141c';c.fillRect(0,0,w,h);
   c.strokeStyle='#2eff8f';c.lineWidth=5;c.beginPath();c.arc(64,72,44,Math.PI,2*Math.PI);c.stroke();
   c.strokeStyle='#ffd23f';c.beginPath();c.arc(192,72,44,Math.PI,2*Math.PI);c.stroke();
   c.fillStyle='#fff';c.font='bold 20px Arial';c.textAlign='center';
   c.fillText('km/h',64,88);c.fillText('RPM',192,88);})}));
 cluster.position.set(.62,1.92,frontZ-1.42);cluster.rotation.y=Math.PI;cabin.add(cluster);
 const swheel=new THREE.Group();
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,10,28),MAT.std(0x1a1f24,.7));
 swheel.add(rim);
 [-.9,0,.9].forEach(a=>{const spoke=new THREE.Mesh(new THREE.BoxGeometry(.62,.07,.05),MAT.std(0x2b343a,.7));
  spoke.rotation.z=a;swheel.add(spoke);});
 const hubC=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.09,12),MAT.std(0x37474f,.6));
 hubC.rotation.x=Math.PI/2;swheel.add(hubC);
 swheel.position.set(.62,1.78,frontZ-1.62);swheel.rotation.x=-.42;cabin.add(swheel);
 // stylised driver arms + hands on the wheel (turn with steering)
 const arms=new THREE.Group();
 const skinM=MAT.std(0xa0662c,.85),sleeveM=MAT.std(0x1565c0,.95);
 [-1,1].forEach(side=>{
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),skinM);
  hand.position.set(side*.335,.06,0);arms.add(hand);
  const fore=new THREE.Mesh(new THREE.CylinderGeometry(.062,.075,.62,8),skinM);
  fore.position.set(side*.40,-.24,.10);fore.rotation.z=side*.32;fore.rotation.x=.5;arms.add(fore);
  const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.085,.10,.42,8),sleeveM);
  sleeve.position.set(side*.47,-.52,.30);sleeve.rotation.z=side*.30;sleeve.rotation.x=.65;arms.add(sleeve);});
 arms.position.copy(swheel.position);arms.rotation.x=-.42;cabin.add(arms);
 // GPS phone mount on the dash (route + next stop, redrawn by updateGps)
 const gpsCanvas=document.createElement('canvas');gpsCanvas.width=160;gpsCanvas.height=200;
 const gpsTex=new THREE.CanvasTexture(gpsCanvas);gpsTex.encoding=THREE.sRGBEncoding;
 const phone=new THREE.Group();
 const phoneBody=new THREE.Mesh(new THREE.BoxGeometry(.23,.31,.03),MAT.std(0x111418,.5,.4));
 phone.add(phoneBody);
 const gpsScreen=new THREE.Mesh(new THREE.PlaneGeometry(.20,.28),
  new THREE.MeshBasicMaterial({map:gpsTex}));
 gpsScreen.position.z=-.021;gpsScreen.rotation.y=Math.PI;phone.add(gpsScreen);
 phone.position.set(-.42,2.08,frontZ-1.22);phone.rotation.x=-.18;phone.rotation.y=.25;cabin.add(phone);
 // neon dashboard accent strip (settings toggle)
 const neon=new THREE.Mesh(new THREE.BoxGeometry(W*.84,.045,.045),
  new THREE.MeshStandardMaterial({color:0x221133,emissive:0x00e5ff,emissiveIntensity:2.2}));
 neon.position.set(0,2.07,frontZ-1.44);neon.visible=!!S.settings.neon;cabin.add(neon);
 // passenger seats rows
 const seatM=MAT.std(0x27567d,.95);
 for(let r=0;r<6;r++)[-0.72,0.72].forEach(x=>{
  const seat=new THREE.Mesh(new THREE.BoxGeometry(1.0,.95,.55),seatM);
  seat.position.set(x,1.15,frontZ-3.2-r*1.35);cabin.add(seat);});
 g.add(cabin);
 // driver figure in the seat (visible through windshield in chase view;
 // hidden in cockpit cam via hideInCockpit)
 const driver=new THREE.Group();
 const dTorso=new THREE.Mesh(new THREE.CylinderGeometry(.27,.36,.78,10),MAT.std(0x1565c0,.95));
 dTorso.position.y=.42;driver.add(dTorso);
 const dHead=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),MAT.std(0xa0662c,.85));
 dHead.position.y=1.06;driver.add(dHead);
 const dCap=new THREE.Mesh(new THREE.SphereGeometry(.26,12,7,0,TAU,0,Math.PI/2),MAT.std(0x0a6b4f,.9));
 dCap.position.y=1.10;driver.add(dCap);
 const dBrim=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.04,12),MAT.std(0x0a6b4f,.9));
 dBrim.position.set(0,1.12,.16);dBrim.scale.z=.7;driver.add(dBrim);
 driver.position.set(.62,1.28,frontZ-2.25);g.add(driver);
 // headlight beams (spotlights toggled)
 const beams=[];
 [-1,1].forEach(side=>{const sp=new THREE.SpotLight(0xfff2c0,0,85,.46,.55,1.2);
  sp.position.set(side*W*.36,1.15,frontZ+.2);
  sp.target.position.set(side*W*.5,0,frontZ+42);
  g.add(sp);g.add(sp.target);beams.push(sp);});
 g.userData={hideInCockpit:g.children.filter(c=>c!==cabin&&c!==door&&c!==rearDoor&&!c.isLight&&c.type!=='Object3D'),wheels:wheels,door:door,doorClosedZ:frontZ-1.7,rearDoor:rearDoor,rearDoorClosedZ:rearDoorClosedZ,swheel:swheel,arms:arms,neon:neon,gpsCanvas:gpsCanvas,gpsTex:gpsTex,destCanvas:destCanvas,destTex:destTex,wipers:wipers,basePaint:new THREE.Color(paintHex),
  headMat:headMat,tailMat:tailMat,beams:beams,paintMat:paint,doorMat:doorMat,
  indicators:g.userData.indicators||[],def:def};
 return g;
}
function buildTrafficMesh(kind){
 const g=new THREE.Group();
 const colors=[0xd32f2f,0x1565c0,0xf5f5f5,0x37474f,0xf9a825,0x6a1b9a,0x00838f,0xef6c00];
 const paint=MAT.std(choice(colors),.4,.3);
 const glass=MAT.std(0x16262f,.2,.4);
 const wheels=[];
 const addWheel=(x,z,r)=>{const w=wheelMesh(r||.34,.26);w.position.set(x,r||.34,z);g.add(w);wheels.push(w);};
 let len=4.4,wid=1.9;
 if(kind==='car'){
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,.62,4.4),paint);
  body.position.y=.62;body.castShadow=true;g.add(body);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(1.65,.6,2.2),glass);
  cab.position.set(0,1.2,-.15);cab.castShadow=true;g.add(cab);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(1.7,.09,2.0),paint);
  roof.position.set(0,1.53,-.15);g.add(roof);
  [[-.82,1.45],[.82,1.45],[-.82,-1.45],[.82,-1.45]].forEach(([x,z])=>addWheel(x,z,.34));
 }else if(kind==='cng'){ // green CNG auto-rickshaw
  len=2.7;wid=1.45;
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.15,2.5),MAT.std(0x1b8a3c,.6));
  body.position.y=1.0;body.castShadow=true;g.add(body);
  const shield=new THREE.Mesh(new THREE.BoxGeometry(1.25,.8,.07),glass);
  shield.position.set(0,1.35,1.28);shield.rotation.x=-.18;g.add(shield);
  const cage=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,1.7),MAT.std(0x14532d,.8));
  cage.position.set(0,1.72,-.3);g.add(cage);
  const driver=makePerson();driver.scale.setScalar(.92);driver.position.set(0,.35,.55);g.add(driver);
  addWheel(0,1.25,.3);addWheel(-.68,-.95,.3);addWheel(.68,-.95,.3);
 }else if(kind==='rickshaw'){ // cycle rickshaw
  len=2.9;wid=1.5;
  const seat=new THREE.Mesh(new THREE.BoxGeometry(1.35,.55,1.1),MAT.std(choice([0xd32f2f,0x1565c0,0xef6c00]),.8));
  seat.position.set(0,.95,-.55);seat.castShadow=true;g.add(seat);
  const canopy=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,1.4,10,1,false,0,Math.PI),
   MAT.std(choice([0xf9a825,0x2e7d32,0xec407a]),.9));
  canopy.rotation.z=Math.PI/2;canopy.position.set(0,1.35,-.55);g.add(canopy);
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,1.7),MAT.std(0x455a64,.6,.4));
  frame.position.set(0,.62,.75);g.add(frame);
  const rider=makePerson();rider.scale.setScalar(.95);rider.position.set(0,.45,.55);g.add(rider);
  const pax=makePerson();pax.scale.setScalar(.92);pax.position.set(-.3,.62,-.55);g.add(pax);
  addWheel(0,1.45,.42);addWheel(-.72,-.85,.42);addWheel(.72,-.85,.42);
 }else if(kind==='truck'){
  len=7.6;wid=2.4;
  const cab=new THREE.Mesh(new THREE.BoxGeometry(2.35,1.9,2.0),paint);
  cab.position.set(0,1.45,2.7);cab.castShadow=true;g.add(cab);
  const shield=new THREE.Mesh(new THREE.BoxGeometry(2.1,.85,.08),glass);
  shield.position.set(0,1.85,3.72);g.add(shield);
  const cargo=new THREE.Mesh(new THREE.BoxGeometry(2.45,2.5,4.9),
   new THREE.MeshStandardMaterial({map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#e8e0cc';c.fillRect(0,0,w,h);
    c.fillStyle='#b03a2e';c.font='900 44px Arial';c.textAlign='center';c.fillText('ঢাকা',w/2,110);
    c.fillStyle='#14532d';c.font='bold 30px Arial';c.fillText('TRANSPORT',w/2,160);}),roughness:.85}));
  cargo.position.set(0,1.85,-1.1);cargo.castShadow=true;g.add(cargo);
  [[-1.05,2.6],[1.05,2.6],[-1.05,-2.4],[1.05,-2.4]].forEach(([x,z])=>addWheel(x,z,.5));
 }else if(kind==='moto'){
  len=2.1;wid=.7;
  const body=new THREE.Mesh(new THREE.BoxGeometry(.42,.55,1.9),paint);
  body.position.y=.72;body.castShadow=true;g.add(body);
  const rider=makePerson();rider.position.set(0,.62,-.1);g.add(rider);
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.27,10,8),MAT.std(choice(colors),.4));
  helmet.position.set(0,2.32,-.1);g.add(helmet);
  addWheel(0,.95,.36);addWheel(0,-.85,.36);
 }else{ // other bus (simplified, fictional)
  const def=choice(BUSES.slice(0,3));
  const bus=buildBusMesh(def,choice(PAINTS));
  bus.userData.beams.forEach(b=>b.intensity=0);
  g.add(bus);len=def.len;wid=def.wid;
  g.userData.inner=bus;
 }
 // head/tail lights for simple kinds
 if(kind!=='bus'){
  const hm=new THREE.MeshStandardMaterial({color:0xfff8d6,emissive:0x111111});
  const tm=new THREE.MeshStandardMaterial({color:0x7a1010,emissive:0x220000});
  [-1,1].forEach(side=>{
   const hl=new THREE.Mesh(new THREE.SphereGeometry(.13,8,7),hm);
   hl.position.set(side*wid*.34,.78,len/2+.02);g.add(hl);
   const tl=new THREE.Mesh(new THREE.BoxGeometry(.24,.18,.07),tm);
   tl.position.set(side*wid*.36,.82,-len/2-.02);g.add(tl);});
  g.userData.headMat=hm;g.userData.tailMat=tm;
 }else{
  g.userData.headMat=g.userData.inner.userData.headMat;
  g.userData.tailMat=g.userData.inner.userData.tailMat;
  wheels.push(...g.userData.inner.userData.wheels);
 }
 g.userData.wheels=wheels;g.userData.len=len;g.userData.wid=wid;g.userData.kind=kind;
 return g;
}

/* ---------- Player ---------- */
const GEAR_RATIOS=[0,1,.82,.68,.56,.46]; // BusGearbox ratios, index = gear 1-5
const REVERSE_RATIO=.45, MAX_SPEED_KMH=85, REVERSE_MAX_KMH=18;
const AUTO_SHIFT_KMH=[0,10,23,36,48]; // shift up to gear i+1 above these
function busTopKmh(def){return MAX_SPEED_KMH*(.82+(def.stats[0]/500));} // ~85, per-bus modifier
const player={mesh:null,def:busDef(),x:0,z:0,yaw:0,speed:0,steer:0,gear:'N',
 gearNum:1,gearDir:1,autoGear:S.settings.autoGear!==false,rpm:650,latVel:0,handbrake:false,
 fuel:S.fuel,condition:S.condition,doorsOpen:false,doorAnim:0,lights:false,
 pax:[], // {dest:stopIdx, fare}
 mode:'menu',routeNext:1,routeStart:0,routeFare:0,routeDamage:0,distAcc:0,crashCooldown:0,
 dirt:S.dirt||0,neutral:false,indicator:0,hazard:false,pitch:0,roll:0,prevSpeed:0,accelEst:0,
 routeId:S.selectedRoute||'full',routeStops:routeDef().stops.slice(),routePos:1,routeServed:0,
 parkTimer:0,parkHold:0,parkDone:false};
function spawnPlayerAtStop(idx){
 const st=STOPS[idx];const p=lanePos(st.s,ROAD_W/2-2.8);
 player.x=p.x;player.z=p.z;player.yaw=Math.atan2(p.tx,p.tz);player.speed=0;player.steer=0;player.latVel=0;
}
function rebuildPlayerBus(){
 if(player.mesh)scene.remove(player.mesh);
 player.def=busDef();
 const paint=S.paints[S.bus]!==undefined?S.paints[S.bus]:player.def.color;
 player.mesh=buildBusMesh(player.def,paint);
 scene.add(player.mesh);
 syncPlayerMesh(0);
 if(typeof updateDestBoard==='function')updateDestBoard();
}
function syncPlayerMesh(dt){
 if(!player.mesh)return;
 const speedFrac=clamp(Math.abs(player.speed)*3.6/MAX_SPEED_KMH,0,1);
 // suspension: pitch under accel/brake, roll in corners, gentle bounce (2.2)
 const bounce=dt?Math.sin(performance.now()*.011)*.012*speedFrac:0;
 player.mesh.position.set(player.x,-.035*speedFrac*speedFrac+bounce,player.z); // downforce squat
 player.mesh.rotation.y=player.yaw;
 const rollT=clamp(-player.steer*player.speed*.009-player.latVel*.012,-.085,.085)*(1-speedFrac*.35);
 player.roll=lerp(player.roll,rollT,dt?Math.min(1,dt*5.5):1);
 player.mesh.rotation.z=player.roll;
 const pitchT=clamp(-player.accelEst*.0075,-.06,.06); // nose up on accel, dive on brake
 player.pitch=lerp(player.pitch,pitchT,dt?Math.min(1,dt*5):1);
 player.mesh.rotation.x=player.pitch;
 const u=player.mesh.userData;
 if(u.arms)u.arms.rotation.z=-player.steer*2.4;
 if(u.neon)u.neon.visible=!!S.settings.neon;
 // dirt tint on paint (wash resets it)
 if(u.paintMat&&u.basePaint){
  const d=clamp(player.dirt,0,100)/100;
  u.paintMat.color.copy(u.basePaint).lerp(new THREE.Color(0x5d4a33),d*.55);
  u.paintMat.roughness=.32+d*.5;
  if(u.doorMat)u.doorMat.color.copy(u.paintMat.color);}
 u.wheels.forEach((w,i)=>{w.rotation.x+=player.speed*dt/.55;
  if(i<2)w.rotation.y=player.steer*.9;});
 u.swheel.rotation.z=-player.steer*2.4;
 // doors slide back, .7s smoothstep (BusDoorController duration=.7)
 if(dt)player.doorAnim=clamp(player.doorAnim+(player.doorsOpen?dt:-dt)/.7,0,1);
 else player.doorAnim=player.doorsOpen?1:0;
 const de=player.doorAnim*player.doorAnim*(3-2*player.doorAnim);
 u.door.position.z=u.doorClosedZ-de*1.15;
 u.door.position.x=player.def.wid/2+.03+de*.12;
 if(u.rearDoor){u.rearDoor.position.z=u.rearDoorClosedZ-de*1.15;
  u.rearDoor.position.x=player.def.wid/2+.03+de*.12;}
 // wipers
 if(weather.current==='rain'){const a=Math.sin(performance.now()*.006)*.85;
  u.wipers.forEach(w=>w.rotation.z=a);}
 // lights
 const li=player.lights?2.6:0;
 u.beams.forEach(b=>b.intensity=li);
 u.headMat.emissive.setHex(player.lights?0xffedb5:0x222211);
 u.tailMat.emissive.setHex((input.brake||input.handbrake)?0xff2222:0x440000);
 // indicators: hazard = both, indicator = one side, doors open = both (2.2)
 const blink=(performance.now()%900)<450;
 u.indicators.forEach((m,i)=>{ // i=0 left(-x), i=1 right(+x)
  const side=i===0?-1:1;
  const on=blink&&(player.hazard||player.doorsOpen||player.indicator===side||
   (Math.abs(player.steer)>.55&&Math.sign(player.steer)===side));
  m.material.emissive.setHex(on?0xff9500:0x000000);});
}

/* ---------- Traffic AI ---------- */
const traffic=[];
const TRAFFIC_KINDS=['car','car','car','cng','cng','rickshaw','moto','moto','truck','bus'];
function trafficCount(){return[10,18,28][S.settings.traffic]||18;}
function spawnTrafficVehicle(far){
 const kind=choice(TRAFFIC_KINDS);
 const mesh=buildTrafficMesh(kind);
 const dir=Math.random()<.62?1:-1; // clockwise majority (same way as route)
 const slow=(kind==='rickshaw'||kind==='cng');
 const lane=dir>0?(slow?ROAD_W/2-2.0:ROAD_W/2-5.6):-(slow?ROAD_W/2-2.0:ROAD_W/2-5.6);
 let s=rand(0,LOOP_LEN);
 // spawn away from player
 for(let i=0;i<12;i++){const p=lanePos(s,lane);
  if(Math.hypot(p.x-player.x,p.z-player.z)>(far?90:55))break;s=rand(0,LOOP_LEN);}
 const baseSpeed=kind==='rickshaw'?rand(3.2,4.6):kind==='cng'?rand(7,10):
  kind==='truck'?rand(8,11):kind==='bus'?rand(8,11.5):kind==='moto'?rand(10,15):rand(9,14);
 const v={mesh:mesh,kind:kind,s:s,lane:lane,laneTarget:lane,dir:dir,speed:baseSpeed*.7,baseSpeed:baseSpeed,
  len:mesh.userData.len,braking:false,honked:0,laneTimer:rand(2,7)};
 scene.add(mesh);traffic.push(v);placeTraffic(v);return v;
}
function placeTraffic(v){
 const p=lanePos(v.s,v.lane);
 v.mesh.position.set(p.x,0,p.z);
 // smooth heading incl. lane-change angle (2.2)
 const laneVel=(v.laneTarget-v.lane);
 v.mesh.rotation.y=Math.atan2(p.tx*v.dir,p.tz*v.dir)+clamp(laneVel*.06,-.22,.22)*v.dir;
 v.x=p.x;v.z=p.z;
}
function clearTraffic(){traffic.forEach(v=>scene.remove(v.mesh));traffic.length=0;}
function ensureTraffic(){
 const want=trafficCount();
 while(traffic.length<want)spawnTrafficVehicle(false);
 while(traffic.length>want){const v=traffic.pop();scene.remove(v.mesh);}
}
function updateTraffic(dt){
 ensureTraffic();
 for(const v of traffic){
  let target=v.baseSpeed*(weather.current==='rain'?.72:1);
  // follow vehicle ahead in same lane/dir
  for(const o of traffic){if(o===v||o.dir!==v.dir)continue;
   let d=v.dir>0?(o.s-v.s):(v.s-o.s);d=((d%LOOP_LEN)+LOOP_LEN)%LOOP_LEN;
   const gap=d-(o.len+v.len)/2;
   if(Math.abs(o.lane-v.lane)<2.6&&gap<16){
    target=Math.min(target,gap<6?0:Math.max(0,o.speed*(gap-4)/10));}}
  // brake for player if player ahead in path
  const p=lanePos(v.s,v.lane);
  const aheadX=p.x+p.tx*v.dir*14,aheadZ=p.z+p.tz*v.dir*14;
  const dPlayer=Math.hypot(player.x-p.x,player.z-p.z);
  if(dPlayer<26){
   const toPx=player.x-p.x,toPz=player.z-p.z;
   const along=(toPx*p.tx+toPz*p.tz)*v.dir;
   const side=Math.abs(toPx*p.ox+toPz*p.oz);
   if(along>0&&along<24&&side<3.4){
    target=Math.min(target,along<9?0:player.speed>0?Math.abs(player.speed)*.9:2.5);
    if(along<12&&performance.now()-v.honked>6000&&Math.abs(player.speed)<1&&player.mode!=='menu'){
     v.honked=performance.now();sfx.tone(440,.28,'square',.045);sfx.tone(554,.28,'square',.04);}}
  }
  // signals
  const sig=signalAhead(v.s,v.dir);
  if(sig&&(sig.state==='r'||(sig.state==='y'&&sig.dist>12))){
   target=Math.min(target,sig.dist<10?0:Math.max(0,(sig.dist-8)*.55));}
  // lane changing (2.2): overtake slow vehicles / shift away from player
  v.laneTimer-=dt;
  const inner=v.dir>0?ROAD_W/2-5.6:-(ROAD_W/2-5.6);
  const outer=v.dir>0?ROAD_W/2-2.0:-(ROAD_W/2-2.0);
  if(v.laneTimer<=0){v.laneTimer=rand(2.5,6);
   const blocked=target<v.baseSpeed*.55&&v.speed>2;
   const canOvertake=v.kind!=='rickshaw'&&Math.abs(v.laneTarget-outer)<.5;
   if(blocked&&canOvertake)v.laneTarget=inner;
   else if(!blocked&&Math.random()<.4)v.laneTarget=outer;}
  if(dPlayer<20&&Math.abs(player.speed)<2){ // player stopped nearby: give room
   const pHere=lanePos(v.s,v.lane);
   const side=(player.x-pHere.x)*pHere.ox+(player.z-pHere.z)*pHere.oz;
   if(Math.abs(side)<4)v.laneTarget=side>0?inner:outer;}
  v.lane=lerp(v.lane,v.laneTarget,Math.min(1,dt*1.1)); // smooth lane follow
  v.braking=target<v.speed-.4;
  const accel=v.braking?-7:2.2;
  v.speed=clamp(v.speed+clamp(target-v.speed,accel*dt,2.2*dt),0,v.baseSpeed*1.15);
  v.s=((v.s+v.dir*v.speed*dt)%LOOP_LEN+LOOP_LEN)%LOOP_LEN;
  placeTraffic(v);
  v.mesh.userData.wheels.forEach(w=>w.rotation.x+=v.speed*dt/.4);
  if(v.mesh.userData.tailMat)v.mesh.userData.tailMat.emissive.setHex(v.braking?0xff2222:0x330000);
  if(v.mesh.userData.headMat)v.mesh.userData.headMat.emissive.setHex(
   weather.current==='night'?0xffedb5:0x111111);
  // recycle if very far behind/ahead cluster — respawn far from player
  if(dPlayer>430){v.s=rand(0,LOOP_LEN);const np=lanePos(v.s,v.lane);
   if(Math.hypot(np.x-player.x,np.z-player.z)<120)v.s=(v.s+LOOP_LEN/2)%LOOP_LEN;placeTraffic(v);}
 }
}

/* ---------- Weather / time ---------- */
const weather={current:'sunny',autoTimer:0,rainPts:null};
function buildRain(){
 const N=2600,pos=new Float32Array(N*3);
 for(let i=0;i<N;i++){pos[i*3]=rand(-60,60);pos[i*3+1]=rand(0,42);pos[i*3+2]=rand(-60,60);}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const mat=new THREE.PointsMaterial({color:0xbcd8ff,size:.32,transparent:true,opacity:.75});
 weather.rainPts=new THREE.Points(geo,mat);weather.rainPts.visible=false;scene.add(weather.rainPts);
}
const WEATHER_PRESETS={
 sunny:{bg:0x87c5e8,fog:0xa8cfe8,near:200,far:950,sun:1.25,sunCol:0xfff2d8,hemi:.85,exp:1.05,road:0xffffff,lamp:0x000000},
 rain:{bg:0x5d6d7a,fog:0x71808c,near:60,far:420,sun:.45,sunCol:0xbcc8d4,hemi:.55,exp:.92,road:0x8a939c,lamp:0xffe9a8},
 fog:{bg:0xc3ccd1,fog:0xc3ccd1,near:18,far:190,sun:.55,sunCol:0xe8e2d4,hemi:.7,exp:.98,road:0xd8dde0,lamp:0xffe9a8},
 night:{bg:0x0a1626,fog:0x0d1c30,near:70,far:520,sun:.16,sunCol:0x8fb4e8,hemi:.30,exp:.9,road:0xb9c4cf,lamp:0xffd98a},
};
function setWeather(name){
 weather.current=name;
 const p=WEATHER_PRESETS[name]||WEATHER_PRESETS.sunny;
 scene.background.setHex(p.bg);scene.fog.color.setHex(p.fog);
 scene.fog.near=p.near;scene.fog.far=p.far;
 sun.intensity=p.sun;sun.color.setHex(p.sunCol);hemi.intensity=p.hemi;
 renderer.toneMappingExposure=p.exp;
 if(roadMat){roadMat.color.setHex(p.road);roadMat.roughness=name==='rain'?.35:.95;}
 if(window._lampHeadMat)window._lampHeadMat.emissive.setHex(p.lamp);
 if(weather.rainPts)weather.rainPts.visible=(name==='rain');
 if(name==='night'||name==='rain'||name==='fog')player.lights=true;
 if(sfx.rainGain)sfx.rainGain.gain.value=(name==='rain'&&S.settings.sound)?.05:0;
 $('btnWeather').textContent={sunny:'☀️',rain:'🌧️',fog:'🌫️',night:'🌙'}[name]||'🌦️';
}
function updateWeather(dt){
 if(S.settings.weather==='auto'&&player.mode!=='menu'){
  weather.autoTimer+=dt;
  if(weather.autoTimer>95){weather.autoTimer=0;
   const order=['sunny','rain','fog','night'];
   const next=order[(order.indexOf(weather.current)+1)%order.length];
   setWeather(next);toast('🌦️ Weather changed: '+next.toUpperCase());}}
 if(weather.current==='rain'&&weather.rainPts){
  const pos=weather.rainPts.geometry.attributes.position;
  weather.rainPts.position.set(player.x,0,player.z);
  for(let i=0;i<pos.count;i++){let y=pos.getY(i)-dt*34;
   if(y<0)y=42;pos.setY(i,y);}
  pos.needsUpdate=true;}
}

/* ---------- Input ---------- */
function isDriving(){return player.mode==='route'||player.mode==='free'||player.mode==='parking';}
const input={gas:false,brake:false,left:false,right:false,handbrake:false,wheelSteer:0,wheelActive:false};
const keyMap={KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',
 KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'handbrake'};
addEventListener('keydown',e=>{
 if(keyMap[e.code]){input[keyMap[e.code]]=true;e.preventDefault();}
 if(e.repeat)return;
 if(isDriving()){
  if(e.code==='KeyC')cycleCamera();
  if(e.code==='KeyH')sfx.horn();
  if(e.code==='KeyL')toggleLights();
  if(e.code==='KeyO'||e.code==='KeyE')toggleDoors();
  if(e.code==='KeyM')toggleTransmission();
  if(e.code==='KeyF')doService();
  if(e.code==='BracketLeft')shiftDown();
  if(e.code==='BracketRight')shiftUp();
  if(e.code==='KeyP'||e.code==='Escape')pauseGame();
 }else if(e.code==='Escape'){showScreen('scrMenu');}
});
addEventListener('keyup',e=>{if(keyMap[e.code])input[keyMap[e.code]]=false;});
function bindHold(id,prop){
 const el=$(id);
 const on=e=>{e.preventDefault();input[prop]=true;el.setPointerCapture&&e.pointerId!==undefined&&el.setPointerCapture(e.pointerId);};
 const off=e=>{e.preventDefault();input[prop]=false;};
 el.addEventListener('pointerdown',on);
 el.addEventListener('pointerup',off);
 el.addEventListener('pointercancel',off);
 el.addEventListener('contextmenu',e=>e.preventDefault());
}
bindHold('btnGas','gas');bindHold('btnBrake','brake');bindHold('btnHandbrake','handbrake');
bindHold('btnLeft','left');bindHold('btnRight','right');
/* ---------- Touch steering wheel (Update 2.1) ---------- */
const WHEEL_MAX_DEG=135;
let wheelAngleDeg=0,wheelLastPointerAng=null;
function setWheelSteer(v){ // +1 = full right, -1 = full left
 input.wheelSteer=clamp(v,-1,1);wheelAngleDeg=input.wheelSteer*WHEEL_MAX_DEG;drawSteerWheel();}
function drawSteerWheel(){
 const w=$('steerWheel');if(!w)return;
 const deg=input.wheelActive?wheelAngleDeg:clamp(-player.steer*230,-WHEEL_MAX_DEG,WHEEL_MAX_DEG);
 w.style.transform='rotate('+deg+'deg)';
}
function applyWheelVisibility(){
 const wrap=$('steerWheelWrap');if(wrap)wrap.style.display=S.settings.wheel===false?'none':'flex';
}
(function bindSteerWheel(){
 const wrap=$('steerWheelWrap');if(!wrap)return;
 const angOf=e=>{const r=wrap.getBoundingClientRect();
  return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;};
 wrap.addEventListener('pointerdown',e=>{e.preventDefault();sfx.init();
  input.wheelActive=true;wheelLastPointerAng=angOf(e);
  wrap.setPointerCapture&&e.pointerId!==undefined&&wrap.setPointerCapture(e.pointerId);});
 wrap.addEventListener('pointermove',e=>{
  if(!input.wheelActive||wheelLastPointerAng===null)return;
  e.preventDefault();
  const a=angOf(e);let d=a-wheelLastPointerAng;
  if(d>180)d-=360;if(d<-180)d+=360;
  wheelLastPointerAng=a;
  const sens=.75+.45*(S.settings.sens/100); // steering sensitivity setting applies
  wheelAngleDeg=clamp(wheelAngleDeg+d*sens,-WHEEL_MAX_DEG,WHEEL_MAX_DEG);
  input.wheelSteer=wheelAngleDeg/WHEEL_MAX_DEG;
  drawSteerWheel();});
 const release=e=>{input.wheelActive=false;wheelLastPointerAng=null;};
 wrap.addEventListener('pointerup',release);
 wrap.addEventListener('pointercancel',release);
 wrap.addEventListener('contextmenu',e=>e.preventDefault());
})();

/* ---------- Driving ---------- */
let camMode=0; // 0 chase, 1 cockpit, 2 front, 3 top
const CAM_NAMES=['Chase camera','Cockpit camera','Front camera','Top camera'];
function applyCockpitVisibility(){
 if(!player.mesh)return;
 const hide=(isDriving()&&camMode===1);
 player.mesh.userData.hideInCockpit.forEach(m=>{m.visible=!hide;});
}
/* ---------- Gearbox (port of BusGearbox.cs) ---------- */
function gearLabel(){
 if(player.neutral)return 'N';
 if(player.gearDir<0)return 'R';
 if(player.autoGear&&Math.abs(player.speed)<.3&&!input.gas)return 'N';
 return String(player.gearNum);
}
function gearRatio(){return player.gearDir<0?REVERSE_RATIO:GEAR_RATIOS[player.gearNum];}
function refreshTransUI(){
 const t=$('btnTrans');if(t)t.textContent=player.autoGear?'AUTO':'MANUAL';
 const d=$('btnGearDown'),u=$('btnGearUp');
 if(d)d.disabled=player.autoGear; if(u)u.disabled=player.autoGear;
 const sel=$('setTrans');if(sel)sel.value=player.autoGear?'auto':'manual';
}
function setTransmission(auto,silent){
 player.autoGear=!!auto;S.settings.autoGear=player.autoGear;save();refreshTransUI();
 if(player.autoGear&&player.speed>=-.1)player.gearDir=1;
 if(!silent){toast('⚙️ Transmission: <b>'+(player.autoGear?'AUTOMATIC':'MANUAL — shift with [ ] or −/+')+'</b>',2000);sfx.click();}
}
function toggleTransmission(){setTransmission(!player.autoGear);}
function shiftUp(){
 if(player.autoGear){toast('⚙️ AUTO mode — press M for MANUAL shifting',1800);return;}
 if(player.gearDir<0){
  if(player.speed<-1.4){toast('⚙️ Stop before shifting R → 1',1800);return;}
  player.gearDir=1;player.gearNum=1;
 }else player.gearNum=Math.min(5,player.gearNum+1);
 sfx.click();
}
function shiftDown(){
 if(player.autoGear){toast('⚙️ AUTO mode — press M for MANUAL shifting',1800);return;}
 if(player.gearDir<0)return; // already in R
 if(player.gearNum>1)player.gearNum--;
 else{ // 1 -> R, only when (nearly) stopped
  if(player.speed>1.4){toast('⚙️ Stop before shifting 1 → R',1800);return;}
  player.gearDir=-1;
 }
 sfx.click();
}
function updateGearbox(){
 if(!player.autoGear)return;
 if(player.gearDir<0){if(player.speed>=-.1&&!input.brake)player.gearDir=1;else return;}
 const kmh=Math.abs(player.speed)*3.6;
 // Unity thresholds 10/23/36/48, small hysteresis on downshift to avoid flutter
 while(player.gearNum<5&&kmh>AUTO_SHIFT_KMH[player.gearNum])player.gearNum++;
 while(player.gearNum>1&&kmh<AUTO_SHIFT_KMH[player.gearNum-1]-3)player.gearNum--;
}
function cycleCamera(){camMode=(camMode+1)%4;applyCockpitVisibility();toast('📷 '+CAM_NAMES[camMode],1400);sfx.click();}
function toggleLights(){player.lights=!player.lights;
 $('btnLights').classList.toggle('active',player.lights);sfx.click();}
let boarding=null; // {stop, phase, queue:[], timer}
let lastBoardingStats=null; // {stop,boarded,alighted,groupFare} for QA/HUD
function toggleDoors(){
 if(Math.abs(player.speed)>1.2){toast('🚪 Doors blocked — stop the bus first ('+Math.round(Math.abs(player.speed)*3.6)+' km/h)');return;}
 if(boarding){toast('🧑‍🤝‍🧑 Passengers are boarding…');return;}
 player.doorsOpen=!player.doorsOpen;sfx.door();
 $('btnDoors').classList.toggle('active',player.doorsOpen);
 if(player.doorsOpen)tryBoarding();
}
function nearestStop(maxDist){
 let best=null,bd=1e9;
 for(const so of stopObjs){const p=lanePos(so.def.s,ROAD_W/2-2.8);
  const d=Math.hypot(player.x-p.x,player.z-p.z);
  if(d<bd){bd=d;best=so;}}
 return bd<=(maxDist||26)?{stop:best,dist:bd}:null;
}
function fareFor(fromIdx,toIdx){let hops=(toIdx-fromIdx+STOPS.length)%STOPS.length;
 if(hops===0)hops=1;return 10+hops*10;}
function tryBoarding(){
 const near=nearestStop(30);
 if(!near){toast('🚏 No bus stop here — stop inside a yellow stop zone');return;}
 const so=near.stop;
 if(performance.now()<so.cooldown){toast('🚏 '+so.def.name+': next passengers are arriving…');return;}
 const alighting=player.pax.filter(p=>p.dest===so.idx);
 const space=player.def.cap-player.pax.length+alighting.length;
 const boardingCount=Math.min(so.waiting.length,space,randi(3,9));
 if(alighting.length===0&&boardingCount===0){
  toast('🚏 '+so.def.name+' — nobody to pick up right now');return;}
 boarding={stop:so,phase:'alight',alight:alighting.slice(),boardN:boardingCount,timer:0,walkers:[],groupFare:0,groupBoarded:0,groupAlighted:0};
 toast('🚏 '+so.def.name+' ('+so.def.bn+') — doors open',2200);
}
function doorWorldPos(){
 const fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);
 const rx=Math.cos(player.yaw),rz=-Math.sin(player.yaw); // right vector? door on +x local
 // local +x maps to (cos yaw, -sin yaw)
 return{x:player.x+rx*(player.def.wid/2+1.1)+fx*(player.def.len/2-1.7),
        z:player.z+rz*(player.def.wid/2+1.1)+fz*(player.def.len/2-1.7)};
}
function updateBoarding(dt){
 if(!boarding)return;
 boarding.timer-=dt;
 // waiting queue shuffles forward toward the door as people board
 boarding.stop.waiting.forEach((person,i)=>{
  const q=queueSlot(boarding.stop,i);
  person.position.x=lerp(person.position.x,q.x,Math.min(1,dt*2.4));
  person.position.z=lerp(person.position.z,q.z,Math.min(1,dt*2.4));});
 // move walkers
 for(const w of boarding.walkers){
  const dx=w.tx-w.mesh.position.x,dz=w.tz-w.mesh.position.z;
  const d=Math.hypot(dx,dz);
  if(d>.25){const sp=2.6*dt;w.mesh.position.x+=dx/d*sp;w.mesh.position.z+=dz/d*sp;
   w.mesh.position.y=Math.abs(Math.sin(performance.now()*.012+w.mesh.userData.phase))*.09;
   w.mesh.rotation.y=Math.atan2(dx,dz);}
  else if(!w.done){w.done=true;w.mesh.position.y=0;
   if(w.remove){scene.remove(w.mesh);}}
 }
 boarding.walkers=boarding.walkers.filter(w=>!(w.done&&w.remove));
 if(boarding.timer>0)return;
 const so=boarding.stop,door=doorWorldPos();
 if(boarding.phase==='alight'){
  if(boarding.alight.length){
   const p=boarding.alight.pop();
   player.pax.splice(player.pax.indexOf(p),1);
   const person=makePerson();person.position.set(door.x,0,door.z);scene.add(person);
   const q=lanePos(so.def.s+rand(-4,6),ROAD_W/2+4.5);
   boarding.walkers.push({mesh:person,tx:q.x,tz:q.z,remove:true});
   boarding.groupAlighted++;
   boarding.timer=.55;updatePaxHud();return;
  }
  boarding.phase='board';boarding.timer=.2;return;
 }
 if(boarding.phase==='board'){
  if(boarding.boardN>0&&so.waiting.length){
   const person=so.waiting.shift();boarding.boardN--;
   // destination: a later stop (route direction), sometimes full loop
   let dest=(so.idx+randi(1,STOPS.length-1))%STOPS.length;
   const fare=fareFor(so.idx,dest);
   player.pax.push({dest:dest,fare:fare});
   addMoney(fare);S.stats.fareTotal+=fare;S.stats.paxTotal++;
   if(player.mode==='route')player.routeFare+=fare;
   boarding.groupFare+=fare;boarding.groupBoarded++;
   farePop('+'+fmtTk(fare)+'  (মোট +'+fmtTk(boarding.groupFare)+')');sfx.chime();addXP(4);
   boarding.walkers.push({mesh:person,tx:door.x,tz:door.z,remove:true});
   boarding.timer=.6;updatePaxHud();checkMissions();return;
  }
  // done
  const wasRouteStop=player.mode==='route'&&so.idx===player.routeNext;
  lastBoardingStats={stop:so.def.name,boarded:boarding.groupBoarded,
   alighted:boarding.groupAlighted,groupFare:boarding.groupFare};
  if(boarding.groupBoarded>0)
   farePop('🧑‍🤝‍🧑 '+boarding.groupBoarded+' জন উঠেছে • +'+fmtTk(boarding.groupFare));
  boarding=null;so.cooldown=performance.now()+45000;
  setTimeout(()=>refillStop(so),6000);
  toast('✔ '+so.def.name+' done'+(lastBoardingStats.groupFare?' — fares +'+fmtTk(lastBoardingStats.groupFare):'')+' — close doors (🚪/E) and drive on. Passengers: '+player.pax.length,3000);
  if(wasRouteStop)advanceRoute(so.idx);
  save();return;
 }
}
function updatePaxHud(){$('hudPax').textContent=player.pax.length+'/'+player.def.cap;}
function advanceRoute(servedIdx){
 player.routeServed++;
 // routeStops sequence (2.2 route selection); last stop served = complete
 if(player.routePos>=player.routeStops.length-1){
  setTimeout(()=>{if(player.mode==='route')routeComplete();},900);
  return;
 }
 player.routePos++;
 player.routeNext=player.routeStops[player.routePos];
 updateRouteHud();
 toast('➡ Next stop: <b>'+STOPS[player.routeNext].name+'</b> '+STOPS[player.routeNext].bn,2600);
}
function routeComplete(){
 const r=routeDef(player.routeId);
 const mins=(performance.now()-player.routeStart)/60000;
 let stars=5;
 if(player.routeDamage>18)stars-=2;else if(player.routeDamage>7)stars-=1;
 if(mins>12)stars-=1;
 if(player.dirt>70)stars-=1; // passengers notice a filthy bus
 stars=clamp(stars,1,5);
 const reward=Math.round((700+routeDistanceKm(r)*450)+stars*300);
 addMoney(reward);addXP(120);S.stats.routesDone++;
 S.stats.bestRating=Math.max(S.stats.bestRating,stars);
 S.routeStars[r.id]=Math.max(S.routeStars[r.id]||0,stars);
 checkMissions();save();
 showDialog('🏁 Route Complete! '+r.bn,
  '<b>'+r.name+'</b><br>'+r.stops.map(i=>STOPS[i].name).join(' → ')+'<br>'+
  '⭐ Rating: '+'★'.repeat(stars)+'☆'.repeat(5-stars)+'<br>'+
  '🎟️ Fares earned: <b>'+fmtTk(player.routeFare)+'</b><br>'+
  '🏆 Completion reward: <b>'+fmtTk(reward)+'</b><br>'+
  '🔧 Damage: '+Math.round(player.routeDamage)+'% &nbsp; 🧼 Dirt: '+Math.round(player.dirt)+'% &nbsp; ⏱ '+mins.toFixed(1)+' min',
  [{label:'▶ Drive this route again',primary:true,fn:()=>startDrive('route')},
   {label:'🗂️ Choose another route',fn:()=>{toMenu();showScreen('scrRoutes');refreshRouteList();}},
   {label:'🏠 Main Menu',fn:()=>toMenu()}]);
}
function routeServedUttara(){routeComplete();} // back-compat alias
function updateDestBoard(){
 const u=player.mesh&&player.mesh.userData;
 if(!u||!u.destCanvas)return;
 const g=u.destCanvas.getContext('2d');
 g.fillStyle='#111111';g.fillRect(0,0,512,128);
 g.strokeStyle='#ffd23f';g.lineWidth=6;g.strokeRect(6,6,500,116);
 g.fillStyle='#ffd23f';g.textAlign='center';
 const next=player.mode==='route'?STOPS[player.routeNext]:null;
 g.font='900 52px Arial';
 g.fillText(next?('➡ '+next.name.toUpperCase()):'DHAKA CITY',256,58);
 g.font='bold 40px Arial';g.fillStyle='#ffffff';
 g.fillText(next?next.bn:'ঢাকা সিটি সার্ভিস',256,108);
 u.destTex.needsUpdate=true;
}
function updateRouteHud(){
 if(player.mode==='route'){
  const st=STOPS[player.routeNext];
  const dropHere=player.pax.some(p=>p.dest===player.routeNext);
  $('routeTitle').textContent='পরের স্টপ: '+st.bn+' ('+st.name+') — '+(dropHere?'যাত্রী নামাও + তোলো':'যাত্রী তোলো');
  $('routeSub').textContent=routeDef(player.routeId).name+' • স্টপ '+player.routeServed+'/'+(player.routeStops.length-1)+' served';
 }else if(player.mode==='parking'){
  $('routeTitle').textContent='🅿️ Parking Mission';
  $('routeSub').textContent='Park inside the green bay at Uttara Depot';
 }else if(player.mode==='free'){
  $('routeTitle').textContent='Free Drive — Dhaka';
  $('routeSub').textContent='Pick up passengers at any yellow stop zone';
 }
 // route progress bar + pins
 const rp=$('routeProgress');
 if(rp){
  if(player.mode==='route'){
   const r=routeDef(player.routeId);
   const frac=clamp(player.routePos/(player.routeStops.length-1),0,1);
   $('rpStart').textContent='📍 '+STOPS[r.stops[0]].name;
   $('rpEnd').textContent='🏁 '+STOPS[r.stops[r.stops.length-1]].name;
   $('rpMid').textContent=player.routeServed+'/'+(player.routeStops.length-1);
   $('rpFill').style.width=(frac*100)+'%';
   $('rpBus').style.left=(frac*100)+'%';
  }else if(player.mode==='parking'){
   $('rpStart').textContent='📍 Uttara';$('rpEnd').textContent='🅿️ Depot bay';
   $('rpMid').textContent='⏱ '+Math.max(0,Math.ceil(player.parkTimer))+'s';
   const frac=clamp(1-player.parkTimer/120,0,1);
   $('rpFill').style.width=(frac*100)+'%';$('rpBus').style.left=(frac*100)+'%';
  }else{
   $('rpStart').textContent='📍 Dhaka';$('rpEnd').textContent='🛣️ Free';
   $('rpMid').textContent='';$('rpFill').style.width='0%';$('rpBus').style.left='0%';
  }
 }
 updateGps();updateDestBoard();
}
let gpsTimer=0;
function updateGps(){ // redraw cockpit GPS phone (2.2)
 const u=player.mesh&&player.mesh.userData;
 if(!u||!u.gpsCanvas)return;
 const g=u.gpsCanvas.getContext('2d'),w=160,h=200;
 g.fillStyle='#14532d';g.fillRect(0,0,w,h);
 g.strokeStyle='#f7c948';g.lineWidth=15;g.lineJoin='round';g.beginPath();
 for(let s=0;s<=LOOP_LEN;s+=22){const p=loopPoint(s);
  const mx=(p.x+RX+40)/(2*(RX+40))*w,my=(p.z+RZ+30)/(2*(RZ+30))*(h-52);
  if(s===0)g.moveTo(mx,my);else g.lineTo(mx,my);}
 g.closePath();g.stroke();
 STOPS.forEach((st,i)=>{const p=lanePos(st.s,ROAD_W/2+4);
  const mx=(p.x+RX+40)/(2*(RX+40))*w,my=(p.z+RZ+30)/(2*(RZ+30))*(h-52);
  g.fillStyle=(player.mode==='route'&&player.routeNext===i)?'#ffd23f':'#2eff8f';
  g.beginPath();g.arc(mx,my,4,0,TAU);g.fill();});
 const px=(player.x+RX+40)/(2*(RX+40))*w,py=(player.z+RZ+30)/(2*(RZ+30))*(h-52);
 g.fillStyle='#ffffff';g.beginPath();g.arc(px,py,5,0,TAU);g.fill();
 g.fillStyle='#06281a';g.fillRect(0,h-50,w,50);
 g.fillStyle='#2eff8f';g.font='bold 15px Arial';g.textAlign='center';
 const label=player.mode==='route'?('➡ '+STOPS[player.routeNext].name):
  player.mode==='parking'?'🅿️ Depot bay':'Free Drive';
 g.fillText(label,w/2,h-28);
 g.fillStyle='#ffffff';g.font='12px Arial';
 g.fillText(routeDef(player.routeId).bn+' • GPS',w/2,h-10);
 u.gpsTex.needsUpdate=true;
}
function updateDriving(dt){
 const def=player.def;
 const engMul=1+S.upgrades.engine*.12, brakeMul=1+S.upgrades.brake*.15;
 const grip=weather.current==='rain'?.72:1;
 // steering
 const sens=S.settings.sens/100;
 if(!input.wheelActive&&input.wheelSteer!==0){ // wheel auto-centers on release
  input.wheelSteer=lerp(input.wheelSteer,0,Math.min(1,dt*6));
  if(Math.abs(input.wheelSteer)<.01)input.wheelSteer=0;
  wheelAngleDeg=input.wheelSteer*WHEEL_MAX_DEG;}
 const steerTarget=clamp((input.left?1:0)+(input.right?-1:0)-input.wheelSteer,-1,1);
 const maxSteer=lerp(.62,.16,clamp(Math.abs(player.speed)*3.6/MAX_SPEED_KMH,0,1))*sens;
 // steering return-to-center is faster than turn-in (2.2 handling)
 const steerRate=steerTarget===0?10:7;
 player.steer=lerp(player.steer,steerTarget*maxSteer,Math.min(1,dt*steerRate));
 // throttle / brake / reverse
 const fuelOk=player.fuel>0;
 updateGearbox();
 const topKmh=busTopKmh(def)*(1+S.upgrades.engine*.04);
 const gearTopKmh=topKmh*[0,.24,.40,.58,.78,1][player.gearNum];
 const kmh=player.speed*3.6;
 const canDrive=fuelOk&&!player.doorsOpen;
 let accel=0;
 if(input.gas&&canDrive&&!player.neutral){
  if(player.autoGear&&player.speed<-.4){
   accel=def.brake*1.35*brakeMul; // gas while reversing = brake to a stop first
  }else if(player.gearDir<0){ // reverse gear (manual R, or auto brake-pedal reverse)
   accel=-def.accel*engMul*REVERSE_RATIO*(1-clamp(-kmh/REVERSE_MAX_KMH,0,1)*.8);
  }else{ // forward: gear ratio scales pull, gear caps speed
   accel=def.accel*engMul*gearRatio()*(1-clamp(kmh/gearTopKmh,0,1)*.82);
   if(kmh>=gearTopKmh)accel=Math.min(accel,0);
  }
  if(player.condition<25)accel*=.55;
 }
 // braking curve (2.2): firm bite at low speed, progressive at high speed
 const brakeCurve=def.brake*1.35*brakeMul*(1+clamp(1-Math.abs(kmh)/45,0,1)*.30);
 if(input.brake){
  if(player.autoGear&&!player.neutral){
   if(player.speed>.4)accel=-brakeCurve;
   else if(canDrive){player.gearDir=-1;
    accel=-def.accel*engMul*REVERSE_RATIO*(1-clamp(-kmh/REVERSE_MAX_KMH,0,1)*.8);}
  }else if(Math.abs(player.speed)>.05){ // manual/neutral: brake pedal only brakes
   accel=-Math.sign(player.speed)*brakeCurve;
   if(Math.abs(accel*dt)>Math.abs(player.speed))accel=-player.speed/dt;
  }
 }
 // engine braking when over the gear's cap (e.g. after a downshift)
 if(player.gearDir>0&&kmh>gearTopKmh+2&&!input.brake)
  accel-=Math.min(3.2,(kmh-gearTopKmh)*.09);
 // drag + rolling resistance + offroad
 const off=onRoad(player.x,player.z)?1:2.6;
 accel-=player.speed*.028*off;
 if(!input.gas&&!input.brake)accel-=Math.sign(player.speed)*Math.min(Math.abs(player.speed),.7)*dt*8;
 player.speed+=accel*dt;
 // handbrake (Space / HAND): locks rear wheels, strong stop + drift
 player.handbrake=!!input.handbrake;
 if(player.handbrake&&Math.abs(player.speed)>.01){
  const hb=11*dt;
  player.speed=Math.abs(player.speed)<=hb?0:player.speed-Math.sign(player.speed)*hb;
  if(Math.abs(player.speed)>3&&Math.abs(player.steer)>.12)
   player.latVel+=player.steer*player.speed*dt*1.5; // rear steps out
 }
 $('btnHandbrake').classList.toggle('active',player.handbrake);
 player.speed=clamp(player.speed,-REVERSE_MAX_KMH/3.6,topKmh/3.6);
 if(Math.abs(player.speed)<.06&&!input.gas&&!input.brake)player.speed=0;
 // yaw (bicycle-ish); downforce adds grip at speed, handbrake loosens the rear
 const speedFrac=clamp(Math.abs(player.speed)*3.6/MAX_SPEED_KMH,0,1);
 if(Math.abs(player.speed)>.05){
  const wheelbase=def.len*.62;
  const yawGrip=grip*(1+speedFrac*.35)*(player.handbrake?1.45:1);
  player.yaw+=player.speed/wheelbase*Math.tan(player.steer)*yawGrip*dt;
 }
 // lateral grip: sideways velocity is killed fast unless handbrake drifting
 const latGrip=(player.handbrake?1.6:7.5)*grip*(1+speedFrac*1.2);
 player.latVel*=Math.exp(-latGrip*dt);
 if(Math.abs(player.latVel)<.01)player.latVel=0;
 const fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);
 const rxv=Math.cos(player.yaw),rzv=-Math.sin(player.yaw);
 let nx=player.x+(fx*player.speed+rxv*player.latVel)*dt;
 let nz=player.z+(fz*player.speed+rzv*player.latVel)*dt;
 // world bounds
 nx=clamp(nx,-RX-150,RX+150);nz=clamp(nz,-RZ-135,RZ+135);
 // collisions: buildings/poles (circle approx with bus radius) + traffic
 const busR=def.wid*.85;
 let hit=false;
 for(const c of colliders){
  const dx=nx-c.x,dz=nz-c.z;
  if(c.r!==undefined){const d=Math.hypot(dx,dz),min=busR+c.r;
   if(d<min&&d>.001){nx=c.x+dx/d*min;nz=c.z+dz/d*min;hit=true;}}
  else{const px=clamp(nx,c.x-c.hx,c.x+c.hx),pz=clamp(nz,c.z-c.hz,c.z+c.hz);
   const d=Math.hypot(nx-px,nz-pz);
   if(d<busR){if(d>.001){nx=px+(nx-px)/d*busR;nz=pz+(nz-pz)/d*busR;}
    else{nx=c.x+(nx>c.x?c.hx+busR:-(c.hx+busR));}hit=true;}}
 }
 for(const v of traffic){
  const dx=nx-v.x,dz=nz-v.z,d=Math.hypot(dx,dz),min=busR+v.len*.42;
  if(d<min&&d>.001){nx=v.x+dx/d*min;nz=v.z+dz/d*min;hit=true;
   v.speed=Math.min(v.speed,Math.abs(player.speed)*.5);}}
 if(hit&&Math.abs(player.speed)>2.2&&performance.now()>player.crashCooldown){
  player.crashCooldown=performance.now()+900;
  const dmg=clamp(Math.abs(player.speed)*.85,2,16);
  player.condition=clamp(player.condition-dmg,0,100);
  if(player.mode==='route')player.routeDamage+=dmg;
  S.stats.crashes++;sfx.thud(Math.abs(player.speed)/18);
  shake=.55;toast('💥 Crash! Condition '+Math.round(player.condition)+'% — repair at the depot/garage',2600);
  player.speed*=.32;player.latVel*=.3;save();
 }else if(hit){player.speed*=.55;player.latVel*=.4;}
 player.x=nx;player.z=nz;
 player.accelEst=dt>0?lerp(player.accelEst,(player.speed-player.prevSpeed)/dt,Math.min(1,dt*6)):0;
 player.prevSpeed=player.speed;
 // distance / fuel / dirt (2.2: dirt builds while driving, rain rinses a little)
 const dist=Math.abs(player.speed)*dt;
 if(dist>0)player.dirt=clamp(player.dirt+dist*.006*(onRoad(player.x,player.z)?1:3)
   -(weather.current==='rain'?dist*.004:0),0,100);
 player.distAcc+=dist;S.stats.kmTotal+=dist/1000;
 if(player.distAcc>500){player.distAcc=0;checkMissions();save();}
 const tankCap=def.fuelCap*(1+S.upgrades.tank*.3);
 if(Math.abs(player.speed)>.3||input.gas)
  player.fuel=clamp(player.fuel-dt*(.16+Math.abs(player.speed)*.012+(input.gas?.14:0))*100/tankCap*0.16,0,100);
 player.gear=gearLabel();
 // depot / pump prompts + services
 updateServiceZones(dt);
 syncPlayerMesh(dt);
 // RPM rises within the gear, drops on upshift (dashboard + engine pitch)
 const gearLowKmh=player.gearDir<0?0:[0,0,10,23,36,48][player.gearNum];
 const gearHighKmh=player.gearDir<0?REVERSE_MAX_KMH:Math.max(gearLowKmh+8,gearTopKmh);
 const rpmFrac=clamp((Math.abs(player.speed)*3.6-gearLowKmh)/(gearHighKmh-gearLowKmh),0,1);
 const rpmTarget=650+rpmFrac*2450+(input.gas&&canDrive?380:0);
 player.rpm=lerp(player.rpm,rpmTarget,Math.min(1,dt*7));
 const rpm=player.rpm;
 sfx.setEngine(rpm,true,input.gas&&canDrive?1:0);
 if(sfx.ambGain)sfx.ambGain.gain.value=(S.settings.amb&&S.settings.sound)?.016:0;
 updateHud(rpm);
}
let shake=0,serviceCooldown=0;
function serviceZoneAt(){
 if(Math.hypot(player.x-PUMP.x,player.z-PUMP.z)<PUMP.r)return'fuel';
 if(Math.hypot(player.x-REPAIR.x,player.z-REPAIR.z)<REPAIR.r)return'repair';
 if(Math.hypot(player.x-WASH.x,player.z-WASH.z)<WASH.r)return'wash';
 if(Math.hypot(player.x-DEPOT.x,player.z-DEPOT.z)<DEPOT.r)return'depot';
 return null;}
function washCost(){return Math.round(120+player.dirt*2.2);}
function doWash(){
 const cost=washCost();
 if(player.dirt<4){toast('🧼 Bus is already clean ✨');return false;}
 if(S.money<cost){toast('💰 Not enough money — wash costs '+fmtTk(cost));return false;}
 addMoney(-cost);player.dirt=0;S.dirt=0;S.stats.washes++;save();sfx.chime();
 toast('🧼 Bus washed — shining like new! (−'+fmtTk(cost)+')');return true;}
function doService(){ // 🧰 button / F key: context service at current zone (2.2)
 const zone=serviceZoneAt();
 if(!zone){toast('🧰 No service here — drive to ⛽ fuel, 🔧 repair or 🧼 wash (marked on minimap)');return null;}
 if(Math.abs(player.speed)>.6){toast('🧰 Stop the bus first, then use the service');return zone;}
 if(zone==='fuel')doRefuel();
 else if(zone==='repair'||zone==='depot')doRepair();
 else if(zone==='wash')doWash();
 return zone;}
function updateServiceZones(dt){
 const prompt=$('prompt');let msg='';
 const zone=serviceZoneAt();
 const stopped=Math.abs(player.speed)<.4;
 if(zone==='depot'){
  if(stopped&&!S.stats.parked){S.stats.parked=1;checkMissions();}
  if(player.mode==='parking')msg=''; // parking HUD handles its own prompt below
  else if(player.condition<99)msg='🔧 Depot — press 🧰 (F) to REPAIR ('+fmtTk(repairCost())+')';
  else msg='🚌 Uttara Depot — bus is in good condition ✔';
 }else if(zone==='fuel'){
  msg=player.fuel<97?'⛽ Filling station — press 🧰 (F) to REFUEL ('+fmtTk(fuelCost())+')':'⛽ Tank is full ✔';
 }else if(zone==='repair'){
  msg=player.condition<99?'🔧 Repair garage — press 🧰 (F) to REPAIR ('+fmtTk(repairCost())+')':'🔧 Condition 100% ✔';
 }else if(zone==='wash'){
  msg=player.dirt>=4?'🧼 Bus wash — press 🧰 (F) to WASH ('+fmtTk(washCost())+', dirt '+Math.round(player.dirt)+'%)':'🧼 Bus is clean ✨';
 }else{
  const near=nearestStop(24);
  if(near&&stopped&&!player.doorsOpen&&!boarding)
   msg='🚏 '+near.stop.def.name+' — press 🚪 (E) to open doors';
  else if(player.fuel<=0)msg='⛽ Out of fuel! Pause ⏸ → Emergency fuel';
  else if(player.doorsOpen&&!boarding)msg='🚪 Doors open — close them to drive';
 }
 if(msg){prompt.textContent=msg;prompt.style.display='block';}
 else prompt.style.display='none';
}
function repairCost(){return Math.round((100-player.condition)*22);}
function fuelCost(){return Math.round((100-player.fuel)*1.6);}
function doRepair(fromGarage){
 const cost=repairCost();
 if(cost<=0){toast('🔧 Bus condition is already 100%');return;}
 if(S.money<cost){toast('💰 Not enough money — need '+fmtTk(cost));return;}
 addMoney(-cost);player.condition=100;S.condition=100;save();sfx.chime();
 toast('🔧 Repaired! Condition 100% (−'+fmtTk(cost)+')');refreshGarage();
}
function doRefuel(){
 const cost=fuelCost();
 if(cost<=0){toast('⛽ Tank already full');return;}
 if(S.money<cost){toast('💰 Not enough money — need '+fmtTk(cost));return;}
 addMoney(-cost);player.fuel=100;S.fuel=100;save();sfx.chime();
 toast('⛽ Refuelled! (−'+fmtTk(cost)+')');refreshGarage();
}

/* ---------- Camera ---------- */
const camPos=new THREE.Vector3(0,8,-18);
const camLook=new THREE.Vector3(0,2,0);
function updateCamera(dt,t){
 if(player.mode==='garage'){
  // showroom view: selected bus centre/front, lineup behind it (2.2)
  const fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);
  const lx=fz,lz=-fx; // left/door side = showroom side
  const sway=Math.sin(t*.25)*2.2;
  camera.position.lerp(new THREE.Vector3(
   player.x-lx*17+fx*(7+sway),5.6,player.z-lz*17+fz*(7+sway)),Math.min(1,dt*3));
  camera.lookAt(player.x+lx*5,2.0,player.z+lz*5);
  camLook.set(player.x,2.1,player.z);
  return;
 }
 if(player.mode==='menu'){
  const a=t*.14;
  const cx=player.x+Math.sin(a)*17,cz=player.z+Math.cos(a)*17;
  camera.position.lerp(new THREE.Vector3(cx,5.2,cz),Math.min(1,dt*2.5));
  camera.lookAt(player.x,2.1,player.z);
  camLook.set(player.x,2.1,player.z);
  return;
 }
 const fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);
 let target,look;
 if(camMode===0){ // chase
  const back=15+Math.abs(player.speed)*.22;
  target=new THREE.Vector3(player.x-fx*back,6.4+Math.abs(player.speed)*.05,player.z-fz*back);
  look=new THREE.Vector3(player.x+fx*9,2.2,player.z+fz*9);
  camera.position.lerp(target,1-Math.exp(-5*dt));
 }else if(camMode===1){ // cockpit (right-hand drive)
  const rx=Math.cos(player.yaw),rz=-Math.sin(player.yaw);
  camera.position.set(player.x+rx*.62+fx*(player.def.len/2-2.75),2.38,
                      player.z+rz*.62+fz*(player.def.len/2-2.75));
  look=new THREE.Vector3(player.x+fx*40,1.9,player.z+fz*40);
 }else if(camMode===2){ // front / bonnet
  camera.position.set(player.x+fx*(player.def.len/2+1.2),2.5,player.z+fz*(player.def.len/2+1.2));
  look=new THREE.Vector3(player.x+fx*50,1.6,player.z+fz*50);
 }else{ // top
  target=new THREE.Vector3(player.x-fx*4,58,player.z-fz*4);
  look=new THREE.Vector3(player.x+fx*6,0,player.z+fz*6);
  camera.position.lerp(target,1-Math.exp(-5*dt));
 }
 if(shake>0&&S.settings.shake){shake-=dt;
  camera.position.x+=rand(-1,1)*shake*.5;camera.position.y+=rand(-1,1)*shake*.4;}
 if(camMode===0||camMode===3)camLook.lerp(look,1-Math.exp(-6*dt));
 else camLook.copy(look);
 camera.lookAt(camLook);
 // sun shadow follows player
 sun.position.set(player.x+120,170,player.z+70);
 sun.target.position.set(player.x,0,player.z);
}

/* ---------- HUD + minimap ---------- */
function updateHud(rpm){
 $('speedNum').innerHTML=Math.round(Math.abs(player.speed)*3.6)+' <small>km/h</small>';
 $('gearBox').innerHTML=player.gear+' <small>'+(player.autoGear?'AUTO':'MANUAL')+'</small>';
 $('rpmNum').textContent=Math.round(rpm);
 $('rpmFill').style.width=clamp((rpm-600)/28,4,100)+'%';
 $('fuelFill').style.width=player.fuel+'%';
 $('fuelFill').style.background=player.fuel<18?'#ff5252':'';
 $('dmgFill').style.width=player.condition+'%';
 $('dmgFill').style.background=player.condition<35?'#ff5252':'';
 const dirtEl=$('dirtFill');if(dirtEl)dirtEl.style.width=player.dirt+'%';
 const tf=$('topFuelFill');if(tf){tf.style.width=player.fuel+'%';
  tf.style.background=player.fuel<18?'#ff5252':'';}
 const hs=$('hShifter');
 if(hs){hs.classList.toggle('on',!player.autoGear);
  if(!player.autoGear)hs.querySelectorAll('.hcell').forEach(c=>
   c.classList.toggle('cur',c.dataset.gear===gearLabel()));}
 document.querySelectorAll('.dnrBtn').forEach(b=>{
  const k=b.dataset.dnr;
  b.classList.toggle('active',k==='N'?player.neutral:k==='R'?(!player.neutral&&player.gearDir<0):(!player.neutral&&player.gearDir>0));});
 // nav arrow to next stop / nearest stop
 let tx,tz;
 if(player.mode==='route'){const p=lanePos(STOPS[player.routeNext].s,ROAD_W/2-2.8);tx=p.x;tz=p.z;
  const d=Math.hypot(tx-player.x,tz-player.z);
  const elapsedS=Math.floor((performance.now()-player.routeStart)/1000);
  $('routeSub').textContent=Math.round(d)+' m • যাত্রী '+player.pax.length+'/'+player.def.cap+
   ' • স্টপ '+player.routeServed+'/'+(player.routeStops.length-1)+
   ' • ⏱ '+Math.floor(elapsedS/60)+':'+String(elapsedS%60).padStart(2,'0')+
   ' • Fares '+fmtTk(player.routeFare);
 }else if(player.mode==='parking'){tx=PARK_BAY.x;tz=PARK_BAY.z;
  $('routeSub').textContent='⏱ '+Math.max(0,Math.ceil(player.parkTimer))+'s left • '+
   Math.round(Math.hypot(tx-player.x,tz-player.z))+' m to the bay'+
   (player.parkHold>0?' • holding… '+player.parkHold.toFixed(1)+'/2s':'');
 }else{const near=nearestStop(9999);const p=lanePos(near.stop.def.s,ROAD_W/2-2.8);tx=p.x;tz=p.z;}
 const targetAng=Math.atan2(tx-player.x,tz-player.z);
 let rel=targetAng-player.yaw;
 $('navArrow').style.transform='rotate('+(-rel*180/Math.PI)+'deg)';
 drawSteerWheel();
 if((updateHud._f=(updateHud._f||0)+1)%5===0)drawMinimap(); // throttle (2.2 perf)
 if(performance.now()-gpsTimer>2000){gpsTimer=performance.now();updateGps();}
}
function mapXY(x,z,w,h){return[(x+(RX+70))/(2*(RX+70))*w,(z+(RZ+60))/(2*(RZ+60))*h];}
function drawMapBase(g,w,h){
 g.fillStyle='#0d3524';g.fillRect(0,0,w,h);
 g.strokeStyle='#3d454d';g.lineWidth=Math.max(7,w*.028);g.lineJoin='round';
 g.beginPath();
 for(let s=0;s<=LOOP_LEN;s+=14){const p=loopPoint(s);const[mx,my]=mapXY(p.x,p.z,w,h);
  if(s===0)g.moveTo(mx,my);else g.lineTo(mx,my);}
 g.closePath();g.stroke();
 g.lineWidth=Math.max(5,w*.02);
 let[a,b]=mapXY(0,-RZ,w,h),[c,d]=mapXY(0,RZ,w,h);
 g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();
 [a,b]=mapXY(-RX,0,w,h);[c,d]=mapXY(RX,0,w,h);
 g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();
 g.font='bold '+Math.max(10,w*.026)+'px Arial';g.textAlign='center';
 STOPS.forEach((st,i)=>{const p=lanePos(st.s,ROAD_W/2+4);const[mx,my]=mapXY(p.x,p.z,w,h);
  const isNext=player.mode==='route'&&player.routeNext===i;
  g.fillStyle=isNext?'#ffd23f':'#2eff8f';
  g.beginPath();g.arc(mx,my,isNext?8:6,0,TAU);g.fill();
  if(w>=300||isNext){g.fillStyle='#ffffff';g.fillText(st.name,mx,my-11);}});
 const[dx,dy]=mapXY(DEPOT.x,DEPOT.z,w,h);
 g.fillStyle='#4fc3f7';g.fillRect(dx-6,dy-6,12,12);
 g.fillStyle='#fff';g.fillText('Depot',dx,dy-10);
 const[px,py]=mapXY(PUMP.x,PUMP.z,w,h);
 g.fillStyle='#ffb74d';g.fillRect(px-6,py-6,12,12);
 g.fillStyle='#fff';g.fillText('⛽',px,py-10);
 const[rx2,ry2]=mapXY(REPAIR.x,REPAIR.z,w,h);
 g.fillStyle='#ffd23f';g.fillRect(rx2-6,ry2-6,12,12);
 g.fillStyle='#fff';g.fillText('🔧',rx2,ry2-10);
 const[wx,wy]=mapXY(WASH.x,WASH.z,w,h);
 g.fillStyle='#4fc3f7';g.fillRect(wx-6,wy-6,12,12);
 g.fillStyle='#fff';g.fillText('🧼',wx,wy-10);
}
function drawMinimap(){
 const c=$('minimap'),g=c.getContext('2d');
 drawMapBase(g,c.width,c.height);
 const[mx,my]=mapXY(player.x,player.z,c.width,c.height);
 g.save();g.translate(mx,my);g.rotate(Math.atan2(Math.sin(player.yaw),-Math.cos(player.yaw))+Math.PI);
 g.fillStyle='#ffd23f';g.strokeStyle='#000';g.lineWidth=1.5;
 g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(-6,7);g.closePath();g.fill();g.stroke();
 g.restore();
}

/* ---------- Screens / UI ---------- */
let paused=false;
function showScreen(id){
 document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
 if(id==='scrMenu'){player.mode='menu';$('hud').classList.remove('on');refreshMoney();}
 if(id==='scrGarage'){player.mode='garage';refreshGarage();}
 if(id==='scrRoutes')refreshRouteList();
 if(window._showroom)window._showroom.visible=(id==='scrGarage');
 if(id==='scrMap'){const c=$('bigMap');drawMapBase(c.getContext('2d'),c.width,c.height);
  const g=c.getContext('2d');const[mx,my]=mapXY(player.x,player.z,c.width,c.height);
  g.fillStyle='#ffd23f';g.beginPath();g.arc(mx,my,9,0,TAU);g.fill();
  g.fillStyle='#000';g.font='bold 13px Arial';g.textAlign='center';g.fillText('YOU',mx,my+24);}
 if(id==='scrMissions')refreshMissions();
 if(id==='scrProfile')refreshProfile();
}
function hideScreens(){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{
 sfx.click();
 if(isDriving()){hideScreens();paused=false;}
 else showScreen('scrMenu');
}));
function showDialog(title,body,buttons){
 $('dlgTitle').innerHTML=title;$('dlgBody').innerHTML=body;
 const wrap=$('dlgBtns');wrap.innerHTML='';
 buttons.forEach(b=>{const btn=document.createElement('button');
  btn.className='btn'+(b.primary?' primary':'');btn.innerHTML=b.label;
  btn.onclick=()=>{sfx.click();b.fn();};wrap.appendChild(btn);});
 document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id==='scrDialog'));
}
function routeUnlocked(r){return S.level>=(r.unlock||1);}
function startDrive(mode,routeId){
 sfx.init();hideScreens();paused=false;
 if(window._showroom)window._showroom.visible=false;
 if(S.settings.musicOn)playMusic();
 player.mode=mode;S.started=true;
 player.fuel=S.fuel;player.condition=S.condition;player.dirt=S.dirt||0;
 player.pax=[];player.doorsOpen=false;boarding=null;
 player.gearNum=1;player.gearDir=1;player.neutral=false;player.indicator=0;player.hazard=false;
 player.rpm=650;player.latVel=0;player.handbrake=false;player.prevSpeed=0;player.accelEst=0;
 input.gas=input.brake=input.handbrake=false;input.wheelSteer=0;input.wheelActive=false;wheelAngleDeg=0;refreshTransUI();
 $('btnDoors').classList.remove('active');
 if(mode==='route'){
  const r=routeDef(routeId);
  if(!routeUnlocked(r)){toast('🔒 '+r.name+' unlocks at Level '+r.unlock);showScreen('scrRoutes');return;}
  player.routeId=r.id;S.selectedRoute=r.id;
  player.routeStops=r.stops.slice();player.routePos=1;player.routeNext=r.stops[1];player.routeServed=0;
  spawnPlayerAtStop(r.stops[0]);
 }else spawnPlayerAtStop(0);
 camLook.set(player.x,2.2,player.z); // snap smoothed look to the bus
 if(mode==='route'){player.routeStart=performance.now();
  player.routeFare=0;player.routeDamage=0;
  toast('🎟️ '+routeDef(player.routeId).name+'<br>First stop: <b>'+STOPS[player.routeNext].name+'</b> — open doors here first to pick up passengers!',4600);
 }else if(mode==='parking'){
  player.parkTimer=120;player.parkHold=0;player.parkDone=false;player.routeDamage=0;
  toast('🅿️ Parking Mission — drive to the <b>green bay</b> at Uttara Depot (follow the arrow) and stop inside it for 2 seconds!',5200);
 }else toast('🛣️ Free Drive — explore Dhaka! Yellow zones are bus stops.',3600);
 $('hud').classList.add('on');applyCockpitVisibility();
 updateRouteHud();updatePaxHud();refreshMoney();save();drawMinimap();
}
function toMenu(){paused=false;player.mode='menu';applyCockpitVisibility();sfx.setEngine(0,false);
 S.fuel=player.fuel;S.condition=player.condition;S.dirt=player.dirt;save();
 spawnPlayerAtStop(0);showScreen('scrMenu');}
function updateParking(dt){
 if(player.mode!=='parking'||player.parkDone)return;
 player.parkTimer-=dt;
 const inside=Math.abs(player.x-PARK_BAY.x)<PARK_BAY.hx&&Math.abs(player.z-PARK_BAY.z)<PARK_BAY.hz;
 if(inside&&Math.abs(player.speed)<.4)player.parkHold+=dt;
 else player.parkHold=Math.max(0,player.parkHold-dt*1.5);
 if(window._parkBayMesh)window._parkBayMesh.material.opacity=inside?.45:.22;
 if(player.parkHold>=2){
  player.parkDone=true;
  const reward=800+Math.round(Math.max(0,player.parkTimer))*10;
  addMoney(reward);addXP(80);S.stats.parkMissions++;S.stats.parked=1;
  checkMissions();save();sfx.chime();
  showDialog('🅿️ Parking Complete!',
   'Perfect parking, '+S.driverName+'!<br>⏱ Time left: '+Math.max(0,Math.round(player.parkTimer))+'s<br>'+
   '🏆 Reward: <b>'+fmtTk(reward)+'</b>',
   [{label:'🅿️ Park again',primary:true,fn:()=>startDrive('parking')},
    {label:'🎟️ Drive a route',fn:()=>{toMenu();showScreen('scrRoutes');}},
    {label:'🏠 Main Menu',fn:()=>toMenu()}]);
 }else if(player.parkTimer<=0){
  player.parkDone=true;
  showDialog('⏱ Time Up!','The parking timer ran out. No reward this time — try again, driver!',
   [{label:'🅿️ Try again',primary:true,fn:()=>startDrive('parking')},
    {label:'🏠 Main Menu',fn:()=>toMenu()}]);
 }
}
function refreshRouteList(){
 $('routeSelSub').innerHTML='⭐ Level '+S.level+' • 💰 '+fmtTk(S.money)+' • '+(S.driverName||'Kabir')+' — stars are saved per route.';
 const wrap=$('routeList');wrap.innerHTML='';
 ROUTES.forEach(r=>{
  const unlocked=routeUnlocked(r),stars=S.routeStars[r.id]||0;
  const card=document.createElement('div');
  card.className='routeCard'+(unlocked?'':' locked');
  card.innerHTML='<div class="thumb" style="background:'+r.grad+'">🚌 '+r.bn+'</div>'+
   '<div style="flex:1"><h3>'+(unlocked?'':'🔒 ')+r.name+'</h3>'+
   '<div class="meta">'+r.desc+'<br>📍 '+r.stops.map(i=>STOPS[i].name).join(' → ')+
   '<br>🛣️ '+routeDistanceKm(r).toFixed(1)+' km • ⏱ '+r.time+' • ⚡ '+r.difficulty+
   (unlocked?'':' • 🔒 Unlocks at Level '+r.unlock)+'</div>'+
   '<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(5-stars)+'</div></div>';
  const btn=document.createElement('button');
  btn.className='btn primary';btn.style.width='150px';btn.style.alignSelf='center';
  btn.textContent=unlocked?'▶ START':'🔒 Lv '+r.unlock;
  btn.disabled=!unlocked;
  btn.onclick=()=>startDrive('route',r.id);
  card.appendChild(btn);wrap.appendChild(card);
 });
}
function pauseGame(){
 if(!isDriving())return;
 paused=true;sfx.setEngine(0,false);
 showDialog('⏸ Paused',
  '💰 '+fmtTk(S.money)+' &nbsp; 🧑‍🤝‍🧑 '+player.pax.length+' passengers &nbsp; ⛽ '+Math.round(player.fuel)+'% &nbsp; 🔧 '+Math.round(player.condition)+'%',
  [{label:'▶ Resume driving',primary:true,fn:()=>{hideScreens();paused=false;}},
   {label:'⛽ Refuel ('+fmtTk(fuelCost())+')',fn:()=>{doRefuel();pauseGame();}},
   {label:'🔧 Repair ('+fmtTk(repairCost())+')',fn:()=>{doRepair();pauseGame();}},
   {label:'🧼 Wash bus ('+fmtTk(washCost())+', dirt '+Math.round(player.dirt)+'%)',fn:()=>{doWash();pauseGame();}},
   {label:'🆘 Emergency fuel ৳500',fn:()=>{if(S.money>=500){addMoney(-500);player.fuel=Math.max(player.fuel,35);toast('⛽ Emergency fuel added');}else toast('💰 Not enough money');pauseGame();}},
   {label:'🔄 Restart at Uttara',fn:()=>{hideScreens();paused=false;spawnPlayerAtStop(0);player.speed=0;player.gearNum=1;player.gearDir=1;}},
   {label:'🏠 Main Menu (progress saved)',fn:()=>toMenu()}]);
}
/* menu buttons */
$('btnContinue').onclick=()=>{sfx.click();
 if(S.started)startDrive('route');
 else showScreen('scrSingle');};
$('btnNewGame').onclick=()=>{sfx.click();
 showDialog('🆕 New Game','Start a fresh career? Your money, buses, XP and missions will be reset.',
  [{label:'✔ Yes, start fresh',primary:true,fn:()=>{const keepSettings=S.settings,keepWhats=S.whatsNew22,keepName=S.driverName;
     S=defaultSave();S.settings=keepSettings;S.whatsNew22=keepWhats;S.whatsNew21=true;S.driverName=keepName;save();
     player.autoGear=S.settings.autoGear!==false;refreshTransUI();player.fuel=100;player.condition=100;
     rebuildPlayerBus();refreshMoney();showScreen('scrSingle');
     toast('🆕 New career started — good luck, driver!');}},
   {label:'✕ Cancel',fn:()=>showScreen('scrMenu')}]);};
$('btnSingle').onclick=()=>{sfx.click();showScreen('scrSingle');};
$('btnGarage').onclick=()=>{sfx.click();garageIdx=BUSES.findIndex(b=>b.id===S.bus);showScreen('scrGarage');};
$('btnMap').onclick=()=>{sfx.click();showScreen('scrMap');};
$('btnMissions').onclick=()=>{sfx.click();showScreen('scrMissions');};
$('btnMulti').onclick=()=>{sfx.click();showScreen('scrMulti');};
$('btnSettings').onclick=()=>{sfx.click();syncSettingsUI();showScreen('scrSettings');};
$('btnProfile').onclick=()=>{sfx.click();showScreen('scrProfile');};
$('btnExit').onclick=()=>{sfx.click();save();
 showDialog('🚪 Exit','Thanks for playing <b>Bangladesh Bus Simulator</b>!<br>Progress is saved. On Android, press the Back button or close the app to exit.',
  [{label:'▶ Keep playing',primary:true,fn:()=>showScreen('scrMenu')}]);};
$('btnStartRoute').onclick=()=>{sfx.click();showScreen('scrRoutes');};
$('btnStartFree').onclick=()=>startDrive('free');
$('btnStartParking').onclick=()=>startDrive('parking');
$('btnStartBig').onclick=()=>{sfx.click();showScreen('scrSingle');};
$('btnDaily').onclick=()=>{sfx.init();claimDailyReward();};
$('btnEditName').onclick=()=>{sfx.click();
 showDialog('✏️ Driver Name',
  'Your name shows on the profile card and parking results.<br><br>'+
  '<input id="nameInput" maxlength="24" value="'+(S.driverName||'Kabir').replace(/"/g,'')+
  '" style="width:100%;padding:11px;border-radius:9px;border:1px solid rgba(255,255,255,.4);background:#0a2a3f;color:#fff;font-size:17px">',
  [{label:'✔ Save name',primary:true,fn:()=>{
     const v=($('nameInput').value||'').trim();
     if(v){S.driverName=v;save();refreshMoney();toast('🪪 Driver name: <b>'+v+'</b>');}
     showScreen('scrMenu');}},
   {label:'✕ Cancel',fn:()=>showScreen('scrMenu')}]);};
$('btnService').onclick=()=>doService();
document.querySelectorAll('.dnrBtn').forEach(b=>b.onclick=()=>{
 const k=b.dataset.dnr;sfx.click();
 if(k==='N'){player.neutral=true;toast('⚙️ Neutral — engine disconnected',1500);}
 else if(k==='D'){player.neutral=false;player.gearDir=1;if(player.gearNum<1)player.gearNum=1;toast('⚙️ Drive',1200);}
 else if(k==='R'){
  if(player.speed>1.4){toast('⚙️ Stop before selecting R',1800);return;}
  player.neutral=false;player.gearDir=-1;toast('⚙️ Reverse',1200);}
});
$('btnHazard').onclick=()=>{player.hazard=!player.hazard;sfx.click();
 $('btnHazard').classList.toggle('active',player.hazard);};
$('btnIndL').onclick=()=>{player.indicator=player.indicator>0?0:1;sfx.click();
 $('btnIndL').classList.toggle('active',player.indicator>0);$('btnIndR').classList.remove('active');};
$('btnIndR').onclick=()=>{player.indicator=player.indicator<0?0:-1;sfx.click();
 $('btnIndR').classList.toggle('active',player.indicator<0);$('btnIndL').classList.remove('active');};
$('selWeather').onchange=e=>{S.settings.weather=e.target.value;save();
 if(e.target.value!=='auto')setWeather(e.target.value);else setWeather('sunny');};
$('selTraffic').onchange=e=>{S.settings.traffic=+e.target.value;save();ensureTraffic();};
$('btnPause').onclick=()=>pauseGame();
$('btnCam').onclick=()=>cycleCamera();
$('btnHorn').onclick=()=>{sfx.init();sfx.horn();};
$('btnLights').onclick=()=>toggleLights();
$('btnDoors').onclick=()=>toggleDoors();
$('btnTrans').onclick=()=>toggleTransmission();
$('btnMusicMenu').onclick=()=>toggleMusic();
$('btnMusicHud').onclick=()=>toggleMusic();
$('btnGearUp').onclick=()=>shiftUp();
$('btnGearDown').onclick=()=>shiftDown();
$('btnWhatsNewOk').onclick=()=>{S.whatsNew22=true;S.whatsNew21=true;S.whatsNew20=true;save();sfx.click();
 $('whatsNew').classList.remove('on');};
$('btnWeather').onclick=()=>{const order=['sunny','rain','fog','night'];
 const next=order[(order.indexOf(weather.current)+1)%order.length];
 S.settings.weather=next;save();setWeather(next);
 toast('🌦️ Weather: '+next.toUpperCase(),1600);};
/* garage */
let garageIdx=0;
function refreshGarage(){
 const def=BUSES[garageIdx];
 const owned=S.owned.includes(def.id);
 $('busName').textContent=def.name+(S.bus===def.id?' ✔ (selected)':'');
 $('busDesc').textContent=def.desc+' • Capacity '+def.cap+' • Top speed '+Math.round(busTopKmh(def))+' km/h • 5 gears';
 $('garageSub').innerHTML='💰 Your money: <b>'+fmtTk(S.money)+'</b> • Paint applies in game instantly.';
 const labels=['Speed','Handling','Braking','Capacity'];
 $('busStats').innerHTML=def.stats.map((v,i)=>
  '<div class="statbar"><span class="lab">'+labels[i]+'</span><div class="track"><div class="fill" style="width:'+v+'%"></div></div><span>'+v+'</span></div>').join('');
 const curPaint=S.paints[def.id]!==undefined?S.paints[def.id]:def.color;
 $('paintRow').innerHTML='';
 PAINTS.forEach(c=>{const sw=document.createElement('span');sw.className='swatch'+(c===curPaint?' sel':'');
  sw.style.background='#'+new THREE.Color(c).getHexString();
  sw.onclick=()=>{S.paints[def.id]=c;save();sfx.click();
   if(S.bus===def.id)rebuildPlayerBus();else previewGarageBus();
   refreshGarage();};
  $('paintRow').appendChild(sw);});
 const sel=$('btnSelectBus');
 if(!owned){sel.textContent='🔒 Buy for '+fmtTk(def.price);sel.disabled=S.money<def.price;}
 else{sel.textContent=S.bus===def.id?'✔ Selected':'✔ Select This Bus';sel.disabled=S.bus===def.id;}
 $('btnRepairGarage').textContent='🔧 Repair ('+fmtTk(repairCost())+')';
 $('btnFuelGarage').textContent='⛽ Refuel ('+fmtTk(fuelCost())+')';
 // upgrades
 const ups=[['engine','⚙️ Engine'],['brake','🛑 Brakes'],['tank','⛽ Fuel Tank']];
 $('upgradeRow').innerHTML='';
 ups.forEach(([key,label])=>{const lvl=S.upgrades[key];
  const cost=lvl>=3?null:6000*(lvl+1);
  const b=document.createElement('button');b.className='btn col';
  b.innerHTML=label+' Lv '+lvl+'/3'+(cost?'<br>Upgrade '+fmtTk(cost):'<br>MAX');
  b.disabled=!cost||S.money<cost;
  b.onclick=()=>{if(S.money<cost)return;addMoney(-cost);S.upgrades[key]++;save();
   sfx.chime();toast(label+' upgraded to Lv '+S.upgrades[key]);refreshGarage();};
  $('upgradeRow').appendChild(b);});
 previewGarageBus();
}
let garagePreview=null;
function previewGarageBus(){
 const def=BUSES[garageIdx];
 if(garageIdx===BUSES.findIndex(b=>b.id===S.bus)){
  if(garagePreview){scene.remove(garagePreview);garagePreview=null;}
  player.mesh.visible=true;return;
 }
 player.mesh.visible=false;
 if(garagePreview)scene.remove(garagePreview);
 const paint=S.paints[def.id]!==undefined?S.paints[def.id]:def.color;
 garagePreview=buildBusMesh(def,paint);
 garagePreview.position.set(player.x,0,player.z);
 garagePreview.rotation.y=player.yaw;
 scene.add(garagePreview);
}
$('busPrev').onclick=()=>{garageIdx=(garageIdx+BUSES.length-1)%BUSES.length;sfx.click();refreshGarage();};
$('busNext').onclick=()=>{garageIdx=(garageIdx+1)%BUSES.length;sfx.click();refreshGarage();};
$('btnSelectBus').onclick=()=>{
 const def=BUSES[garageIdx];
 if(!S.owned.includes(def.id)){
  if(S.money<def.price){toast('💰 Not enough money');return;}
  addMoney(-def.price);S.owned.push(def.id);
  toast('🎉 You bought the '+def.name+'!');sfx.chime();
 }
 S.bus=def.id;save();
 if(garagePreview){scene.remove(garagePreview);garagePreview=null;}
 rebuildPlayerBus();player.mesh.visible=true;
 refreshMoney();refreshGarage();
 toast('🚌 Now driving: '+def.name);
};
$('btnRepairGarage').onclick=()=>doRepair(true);
$('btnFuelGarage').onclick=()=>doRefuel();
/* missions + profile */
function refreshMissions(){
 $('missionSub').innerHTML='⭐ Level '+S.level+' • XP '+Math.floor(S.xp)+'/'+(S.level*300)+
  ' • 💰 '+fmtTk(S.money)+' — rewards are paid automatically.';
 $('missionList').innerHTML=MISSIONS.map(m=>{
  const cur=Math.min(S.stats[m.key]||0,m.goal),done=S.missionsDone.includes(m.id);
  const curTxt=m.key==='kmTotal'?cur.toFixed(1):Math.floor(cur);
  return '<div class="mission"><span>'+(done?'✅':'🎯')+' '+m.txt+
   ' <span style="color:#bfe9d6">('+curTxt+'/'+m.goal+')</span></span>'+
   '<span class="'+(done?'done':'')+'">'+(done?'Done':fmtTk(m.reward))+'</span></div>';}).join('');
}
function refreshProfile(){
 $('profileSub').innerHTML='🧑‍✈️ <b>'+(S.driverName||'Kabir')+'</b> • 🏅 Rank: <b>'+rankName()+'</b> • ⭐ Level '+S.level;
 const rows=[['💰 Money',fmtTk(S.money)],['🚌 Current bus',busDef().name],
  ['🧑‍🤝‍🧑 Passengers transported',S.stats.paxTotal],
  ['🎟️ Fare earnings',fmtTk(S.stats.fareTotal)],
  ['🛣️ Distance driven',S.stats.kmTotal.toFixed(1)+' km'],
  ['🏁 Routes completed',S.stats.routesDone],
  ['⭐ Best route rating',S.stats.bestRating?('★'.repeat(S.stats.bestRating)):'—'],
  ['💥 Crashes',S.stats.crashes],
  ['🎯 Missions done',S.missionsDone.length+'/'+MISSIONS.length],
  ['🅿️ Parking missions',S.stats.parkMissions||0],
  ['🧼 Bus washes',S.stats.washes||0],
  ['🎟️ Route stars',ROUTES.map(r=>r.bn+' '+'★'.repeat(S.routeStars[r.id]||0)).join(' • ')]];
 $('profileStats').innerHTML=rows.map(r=>'<div class="mission"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('');
}
/* settings */
function applyQuality(){
 const q=S.settings.quality;
 renderer.setPixelRatio(q===0?1:q===1?Math.min(devicePixelRatio,1.6):Math.min(devicePixelRatio,2.2));
 renderer.shadowMap.enabled=q>0;
 sun.castShadow=q>0;
 sun.shadow.mapSize.set(q===2?2048:1024,q===2?2048:1024);
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
 scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});
 resize();
}
function syncSettingsUI(){
 $('setQuality').value=S.settings.quality;
 $('setTraffic').value=S.settings.traffic;
 $('setWeather').value=S.settings.weather;
 $('selWeather').value=S.settings.weather;
 $('selTraffic').value=S.settings.traffic;
 $('setSens').value=S.settings.sens;
 $('sensVal').textContent='('+S.settings.sens+'%)';
 $('tglSound').classList.toggle('on',S.settings.sound);
 $('tglAmb').classList.toggle('on',S.settings.amb);
 $('tglShake').classList.toggle('on',S.settings.shake);
 $('tglWheel').classList.toggle('on',S.settings.wheel!==false);
 const tn=$('tglNeon');if(tn)tn.classList.toggle('on',!!S.settings.neon);
 $('setTrans').value=player.autoGear?'auto':'manual';
 refreshMusicUI();
}
$('setQuality').onchange=e=>{S.settings.quality=+e.target.value;save();applyQuality();};
$('setTraffic').onchange=e=>{S.settings.traffic=+e.target.value;save();ensureTraffic();syncSettingsUI();};
$('setWeather').onchange=e=>{S.settings.weather=e.target.value;save();
 setWeather(e.target.value==='auto'?'sunny':e.target.value);syncSettingsUI();};
$('tglMusic').onclick=()=>{toggleMusic();};
$('setMusicVol').oninput=e=>{S.settings.musicVol=+e.target.value;save();
 applyMusicVolume();$('musicVolVal').textContent='('+S.settings.musicVol+'%)';};
$('setTrans').onchange=e=>setTransmission(e.target.value==='auto',true);
$('setSens').oninput=e=>{S.settings.sens=+e.target.value;$('sensVal').textContent='('+S.settings.sens+'%)';save();};
function bindToggle(id,key,fn){$(id).onclick=()=>{S.settings[key]=!S.settings[key];save();
 $(id).classList.toggle('on',S.settings[key]);sfx.click();if(fn)fn();};}
bindToggle('tglSound','sound',()=>{if(sfx.master)sfx.master.gain.value=S.settings.sound?.9:0;});
bindToggle('tglAmb','amb');
bindToggle('tglShake','shake');
bindToggle('tglWheel','wheel',()=>applyWheelVisibility());
bindToggle('tglNeon','neon',()=>{if(player.mesh&&player.mesh.userData.neon)
 player.mesh.userData.neon.visible=!!S.settings.neon;});

/* ---------- Build world & main loop ---------- */
buildGround();buildRoads();buildBuildings();buildTreesAndLights();
buildLandmarks();buildSignals();buildStops();buildRain();
(function buildShowroom(){ // garage showroom lineup (2.2, reference-inspired)
 const grp=new THREE.Group();
 const base=lanePos(STOPS[0].s,ROAD_W/2-2.8);
 const yaw=Math.atan2(base.tx,base.tz);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,34),
  new THREE.MeshStandardMaterial({color:0xdfe6ea,roughness:.35,metalness:.15}));
 floor.rotation.x=-Math.PI/2;floor.rotation.z=-Math.atan2(base.tz,base.tx);
 floor.position.set(base.x+base.ox*17,.06,base.z+base.oz*17);floor.receiveShadow=true;grp.add(floor);
 const wall=new THREE.Mesh(new THREE.BoxGeometry(120,15,.6),
  new THREE.MeshStandardMaterial({color:0xbfd9e8,roughness:.6,transparent:true,opacity:.55}));
 wall.position.set(base.x+base.ox*33,7.5,base.z+base.oz*33);
 wall.rotation.y=yaw+Math.PI/2;grp.add(wall);
 BUSES.forEach((def,i)=>{
  const paint=S.paints[def.id]!==undefined?S.paints[def.id]:def.color;
  const m=buildBusMesh(def,paint);
  const off=(i-(BUSES.length-1)/2)*15;
  m.position.set(base.x+base.tx*off+base.ox*19,0,base.z+base.tz*off+base.oz*19);
  m.rotation.y=yaw;grp.add(m);});
 grp.visible=false;scene.add(grp);window._showroom=grp;
})();
rebuildPlayerBus();spawnPlayerAtStop(0);
camera.position.set(player.x+13,5.4,player.z+13);camera.lookAt(player.x,2,player.z);
ensureTraffic();
applyQuality();syncSettingsUI();refreshMoney();refreshTransUI();
if(!S.whatsNew22)$('whatsNew').classList.add('on');
applyWheelVisibility();
applyMusicVolume();refreshMusicUI();
setWeather(S.settings.weather==='auto'?'sunny':S.settings.weather);
player.lights=(weather.current!=='sunny');
$('btnLights').classList.toggle('active',player.lights);
resize();
let lastT=performance.now(),elapsed=0;
function loop(now){
 requestAnimationFrame(loop);
 let dt=Math.min(.05,(now-lastT)/1000);lastT=now;elapsed+=dt;
 updateSignals(elapsed);
 if(!paused){
  if(isDriving()){updateDriving(dt);updateBoarding(dt);updateParking(dt);
   if(window._washBrushes)window._washBrushes.forEach(b=>b.rotation.y+=dt*3);}
  else{syncPlayerMesh(dt);sfx.setEngine(0,false);
   if(garagePreview)garagePreview.rotation.y+=dt*.25;}
  updateTraffic(dt);
  updateWeather(dt);
  // waiting passengers idle bob
  for(const so of stopObjs)for(const p of so.waiting)
   p.position.y=Math.abs(Math.sin(elapsed*2.2+p.userData.phase))*.05;
 }
 updateCamera(dt,elapsed);
 renderer.render(scene,camera);
}
requestAnimationFrame(loop);
setInterval(()=>{if(isDriving()){S.fuel=player.fuel;S.condition=player.condition;S.dirt=player.dirt;save();}},8000);

/* QA / screenshot hooks via URL params, e.g. ?screen=garage ?screen=drive&weather=night */
const params=new URLSearchParams(location.search);
if(params.get('weather')){S.settings.weather=params.get('weather');setWeather(params.get('weather'));}
if(params.get('screen')==='garage'){garageIdx=params.get('bus')?clamp(+params.get('bus'),0,BUSES.length-1):1;showScreen('scrGarage');}
if(params.get('screen')==='routes')showScreen('scrRoutes');
if(params.get('nonew'))$('whatsNew').classList.remove('on');
if(params.get('screen')==='drive'){startDrive(params.get('mode')||'route');
 if(params.get('stop')){const si=clamp(+params.get('stop'),0,STOPS.length-1);
  spawnPlayerAtStop(si);player.routeNext=(si+1)%STOPS.length;updateRouteHud();
  camPos.set(player.x-Math.sin(player.yaw)*15,6.4,player.z-Math.cos(player.yaw)*15);
  camera.position.copy(camPos);
  camLook.set(player.x+Math.sin(player.yaw)*9,2.2,player.z+Math.cos(player.yaw)*9);
  camera.lookAt(camLook);syncPlayerMesh(0);}
 if(params.get('cam')){camMode=+params.get('cam');applyCockpitVisibility();}
 if(params.get('speed'))player.speed=+params.get('speed');
 if(params.get('wheel')){input.wheelActive=true;setWheelSteer(clamp(+params.get('wheel'),-1,1));}
 if(params.get('doors'))toggleDoors();}
if(params.get('screen')==='single')showScreen('scrSingle');
window.__errors=[];addEventListener('error',e=>window.__errors.push(String(e.message)));
window.__game={player:player,traffic:traffic,S:S,startDrive:startDrive,input:input,
 setWeather:setWeather,toggleDoors:toggleDoors,STOPS:STOPS,scene:scene,
 boarding:()=>boarding,showScreen:showScreen,shiftUp:shiftUp,shiftDown:shiftDown,
 toggleTransmission:toggleTransmission,setTransmission:setTransmission,
 GEAR_RATIOS:GEAR_RATIOS,gearLabel:gearLabel,updateDriving:updateDriving,
 updateBoarding:updateBoarding,sfx:sfx,isDriving:isDriving,version:'2.2',
 ROUTES:ROUTES,routeDef:routeDef,routeUnlocked:routeUnlocked,refreshRouteList:refreshRouteList,
 doService:doService,doWash:doWash,washCost:washCost,serviceZoneAt:serviceZoneAt,
 updateParking:updateParking,claimDailyReward:claimDailyReward,BUSES:BUSES,
 rebuildPlayerBus:rebuildPlayerBus,save:save,defaultSave:defaultSave,
 setWheelSteer:setWheelSteer,lastBoardingStats:()=>lastBoardingStats,stopObjs:stopObjs,
 musicAudio:musicAudio,toggleMusic:toggleMusic,playMusic:playMusic,pauseMusic:pauseMusic};

/* Automated self-test: ?test=1 writes JSON results into the page */
window.__game.test=function(){
 const out={errors:window.__errors};
 try{
  startDrive('route');
  out.spawn={x:Math.round(player.x),z:Math.round(player.z)};
  const money0=S.money;
  toggleDoors();out.doorsOpen=player.doorsOpen;
  for(let i=0;i<60&&boarding;i++)updateBoarding(.5);
  out.paxAfterBoarding=player.pax.length;
  out.boardingGroup=lastBoardingStats;
  out.fareEarned=S.money-money0;
  toggleDoors();out.doorsClosed=!player.doorsOpen;
  input.gas=true;
  const x0=player.x,z0=player.z;
  let maxKmh=0,maxGear=1;
  for(let i=0;i<900;i++){updateDriving(1/30);updateTraffic(1/30);
   maxKmh=Math.max(maxKmh,Math.abs(player.speed)*3.6);
   maxGear=Math.max(maxGear,player.gearNum);}
  out.maxSpeedKmh=Math.round(maxKmh);out.maxAutoGear=maxGear;
  input.gas=false;
  out.droveMeters=Math.round(Math.hypot(player.x-x0,player.z-z0));
  out.speedKmh=Math.round(Math.abs(player.speed)*3.6);
  out.fuelUsed=+(100-player.fuel).toFixed(2);
  out.trafficCount=traffic.length;
  out.trafficKinds=[...new Set(traffic.map(v=>v.kind))];
  out.signals=SIGNALS.map(s=>s.state);
  cycleCamera();out.camMode=camMode;camMode=0;
  /* --- Update 2.0 gearbox / physics tests --- */
  out.version=window.__game.version;
  out.gearRatios=GEAR_RATIOS.slice(1);
  out.autoGearAfterDrive=player.gearNum; // auto-shifted up while driving
  // doors blocked at speed
  spawnPlayerAtStop(0);player.speed=8;player.doorsOpen=false;
  toggleDoors();out.doorsBlockedAtSpeed=!player.doorsOpen;
  player.speed=0;
  // manual shifting 1->2->3->2->1->R->1
  setTransmission(false,true);player.gearNum=1;player.gearDir=1;
  shiftUp();out.manualShiftUp=player.gearNum;
  shiftUp();shiftDown();out.manualShiftDown=player.gearNum;
  shiftDown();shiftDown();
  out.manualReverse=player.gearDir<0&&gearLabel()==='R';
  // manual reverse drive capped at 18 km/h
  input.gas=true;
  for(let i=0;i<240;i++)updateDriving(1/30);
  input.gas=false;
  out.reverseKmh=Math.round(player.speed*3.6);
  player.speed=0; // stop, then R -> 1 (shift is blocked while rolling)
  shiftUp();out.backToFirst=player.gearDir===1&&player.gearNum===1;
  // RPM drops on upshift at same speed
  spawnPlayerAtStop(0);player.gearNum=2;player.gearDir=1;player.speed=8;
  for(let i=0;i<30;i++){player.speed=8;updateDriving(1/30);}
  out.rpmGear2=Math.round(player.rpm);
  shiftUp();
  for(let i=0;i<30;i++){player.speed=8;updateDriving(1/30);}
  out.rpmGear3=Math.round(player.rpm);
  out.rpmDropsOnShift=out.rpmGear3<out.rpmGear2;
  // handbrake stops the bus
  spawnPlayerAtStop(0);setTransmission(true,true);
  player.gearNum=1;player.gearDir=1;player.speed=15;
  const hbX=player.x,hbZ=player.z;
  input.handbrake=true;
  for(let i=0;i<150;i++)updateDriving(1/30);
  input.handbrake=false;
  out.handbrakeStopped=Math.abs(player.speed)<.05;
  out.handbrakeMeters=Math.round(Math.hypot(player.x-hbX,player.z-hbZ));
  // auto shift thresholds: 50 km/h -> gear 5, 5 km/h -> gear 1
  player.speed=14;updateDriving(1/30);out.autoGear50kmh=player.gearNum;
  player.speed=1.5;updateDriving(1/30);out.autoGear5kmh=player.gearNum;
  out.gearLabelAuto=gearLabel();
  out.enginePitch=+sfx.enginePitch.toFixed(2);
  out.music={title:MUSIC_TITLE,embedded:musicAudio.src.indexOf('data:audio')===0,
   readyState:musicAudio.readyState,
   duration:isFinite(musicAudio.duration)?Math.round(musicAudio.duration):null,
   loop:musicAudio.loop,volume:+musicAudio.volume.toFixed(2)};
  playMusic();out.music.playingAfterPlay=!musicAudio.paused;
  pauseMusic();out.music.pausedAfterPause=musicAudio.paused;
  player.speed=0;player.gearNum=1;player.gearDir=1;
  input.gas=input.brake=input.handbrake=false;
  ['rain','fog','night','sunny'].forEach(w=>setWeather(w));
  out.weather=weather.current;
  /* --- Update 2.1: Khilkhet stop + steering wheel --- */
  out.stopNames=STOPS.map(s=>s.name);
  out.khilkhetIndex=STOPS.findIndex(s=>s.name==='Khilkhet');
  out.fareAirportToKhilkhet=fareFor(1,out.khilkhetIndex);
  out.fareKhilkhetToFarmgate=fareFor(out.khilkhetIndex,out.khilkhetIndex+1);
  // steering wheel input actually steers (right = negative steer, left = positive)
  spawnPlayerAtStop(0);player.speed=5;player.doorsOpen=false;setTransmission(true,true);
  input.wheelActive=true;setWheelSteer(1);
  for(let i=0;i<30;i++){player.speed=5;updateDriving(1/30);}
  out.wheelRightSteer=+player.steer.toFixed(3);
  setWheelSteer(-1);
  for(let i=0;i<30;i++){player.speed=5;updateDriving(1/30);}
  out.wheelLeftSteer=+player.steer.toFixed(3);
  input.wheelActive=false; // release: wheel auto-centers
  for(let i=0;i<60;i++){player.speed=5;updateDriving(1/30);}
  out.wheelAutoCenterSteer=+player.steer.toFixed(3);
  out.wheelWorks=out.wheelRightSteer<-.1&&out.wheelLeftSteer>.1&&Math.abs(out.wheelAutoCenterSteer)<.05;
  player.speed=0;
  // teleport to Airport stop, serve it, route should advance to Khilkhet
  spawnPlayerAtStop(1);player.speed=0;player.routeNext=1;player.mode='route';
  toggleDoors();
  for(let i=0;i<80&&boarding;i++)updateBoarding(.5);
  out.routeNextAfterAirport=STOPS[player.routeNext].name;
  out.airportBoardingGroup=lastBoardingStats;
  toggleDoors();
  // serve Khilkhet itself: real stop with queue, boarding and fares
  spawnPlayerAtStop(out.khilkhetIndex);player.speed=0;player.routeNext=out.khilkhetIndex;
  const khilMoney0=S.money;
  toggleDoors();
  out.khilkhetBoardingStarted=!!boarding;
  for(let i=0;i<80&&boarding;i++)updateBoarding(.5);
  out.khilkhetBoardingGroup=lastBoardingStats;
  out.khilkhetFareEarned=S.money-khilMoney0;
  out.routeNextAfterKhilkhet=STOPS[player.routeNext].name;
  toggleDoors();
  /* --- Update 2.2 tests --- */
  out.stops22=STOPS.map(s=>s.name);
  out.newStops=['Kuril','Banani','Mohakhali'].map(n=>STOPS.findIndex(s=>s.name===n));
  // serve Banani (new zone): queue, boarding, fares, route advances to Mohakhali
  const bananiIdx=STOPS.findIndex(s=>s.name==='Banani');
  spawnPlayerAtStop(bananiIdx);player.speed=0;player.mode='route';
  player.routeId='full';player.routeStops=routeDef('full').stops.slice();
  player.routePos=player.routeStops.indexOf(bananiIdx);player.routeNext=bananiIdx;
  const banMoney0=S.money;
  toggleDoors();out.bananiBoardingStarted=!!boarding;
  for(let i=0;i<80&&boarding;i++)updateBoarding(.5);
  out.bananiBoardingGroup=lastBoardingStats;
  out.bananiFareEarned=S.money-banMoney0;
  out.routeNextAfterBanani=STOPS[player.routeNext].name;
  toggleDoors();
  // new buses selectable + drive
  out.busCount=BUSES.length;
  S.bus='minibus';rebuildPlayerBus();
  out.minibus={name:player.def.name,cap:player.def.cap,len:player.def.len};
  spawnPlayerAtStop(0);player.speed=0;player.doorsOpen=false;setTransmission(true,true);
  input.gas=true;for(let i=0;i<120;i++)updateDriving(1/30);input.gas=false;
  out.minibusDroveKmh=Math.round(Math.abs(player.speed)*3.6);
  player.speed=0;S.bus='nagar';rebuildPlayerBus();
  out.nagar={name:player.def.name,decks:player.def.decks,cap:player.def.cap};
  S.bus='local';rebuildPlayerBus();spawnPlayerAtStop(0);player.speed=0;
  // services: refuel / repair / wash transactions
  S.money=Math.max(S.money,20000);
  player.x=PUMP.x;player.z=PUMP.z;player.speed=0;player.fuel=20;
  let m0=S.money;out.serviceFuelZone=doService();
  out.refuel={fuel:player.fuel,paid:m0-S.money};
  player.x=REPAIR.x;player.z=REPAIR.z;player.condition=40;
  m0=S.money;out.serviceRepairZone=doService();
  out.repair={condition:player.condition,paid:m0-S.money};
  player.x=WASH.x;player.z=WASH.z;player.dirt=80;
  m0=S.money;out.serviceWashZone=doService();
  out.wash={dirt:player.dirt,paid:m0-S.money,washes:S.stats.washes};
  out.dirtTintReset=player.dirt===0;
  // parking mission completes inside the bay
  startDrive('parking');
  player.x=PARK_BAY.x;player.z=PARK_BAY.z;player.speed=0;
  m0=S.money;
  for(let i=0;i<10&&!player.parkDone;i++)updateParking(.5);
  out.parking={done:player.parkDone,reward:S.money-m0,missions:S.stats.parkMissions};
  hideScreens();paused=false;
  // route selection + lock logic + stars
  const lvlKeep=S.level;S.level=1;
  out.routeLocks=ROUTES.map(r=>({id:r.id,unlock:r.unlock,unlocked:routeUnlocked(r)}));
  S.level=lvlKeep;
  out.routeDistances=ROUTES.map(r=>({id:r.id,km:+routeDistanceKm(r).toFixed(2),stops:r.stops.length}));
  S.routeStars.city=4;save();
  out.routeStarsSaved=JSON.parse(localStorage.getItem(SAVE_KEY)).routeStars.city===4;
  // daily reward once per day
  S.lastDaily='';m0=S.money;
  out.dailyFirst=claimDailyReward();out.dailyPaid=S.money-m0;
  out.dailySecondSameDay=claimDailyReward();
  // old-save migration: 2.1-shaped save gains 2.2 fields
  const oldSave={money:12345,level:3,bus:'coach',settings:{quality:2},stats:{paxTotal:9}};
  const merged=Object.assign(defaultSave(),oldSave);
  merged.settings=Object.assign(defaultSave().settings,oldSave.settings);
  merged.stats=Object.assign(defaultSave().stats,oldSave.stats);
  out.migration={money:merged.money,driverName:merged.driverName,dirt:merged.dirt,
   routeStars:merged.routeStars,neon:merged.settings.neon,quality:merged.settings.quality,
   paxTotal:merged.stats.paxTotal,parkMissions:merged.stats.parkMissions};
  // D/N/R neutral + hazard/indicator state
  startDrive('free');player.neutral=true;
  input.gas=true;for(let i=0;i<60;i++)updateDriving(1/30);input.gas=false;
  out.neutralNoDrive=Math.abs(player.speed)<.2&&gearLabel()==='N';
  player.neutral=false;player.hazard=true;player.indicator=1;
  out.hazardIndicator={hazard:player.hazard,indicator:player.indicator};
  player.hazard=false;player.indicator=0;player.speed=0;
  // suspension pitch/roll react
  spawnPlayerAtStop(0);player.speed=10;player.steer=.4;player.accelEst=-6;
  syncPlayerMesh(1/30);
  out.suspension={roll:+player.roll.toFixed(3),pitch:+player.pitch.toFixed(3)};
  out.missions=MISSIONS.length;out.buses=BUSES.map(b=>b.name);
  out.saveMoney=S.money;out.level=S.level;
 }catch(e){out.exception=String(e&&e.stack||e);}
 out.errors=window.__errors;
 return out;
};
if(params.get('test')){
 let testDone=false;
 const runTest=()=>{if(testDone)return;testDone=true;
  const res=window.__game.test();
  const div=document.createElement('div');div.id='testout';
  div.style.cssText='position:fixed;inset:0;z-index:999;background:#fff;color:#000;font:14px monospace;padding:20px;white-space:pre-wrap';
  div.textContent='TESTRESULT '+JSON.stringify(res,null,1);
  document.body.appendChild(div);};
 if(musicAudio.readyState>=2)runTest();
 else{musicAudio.addEventListener('canplay',runTest,{once:true});
  setTimeout(runTest,5000);}
}
