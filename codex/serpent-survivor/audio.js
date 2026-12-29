'use strict';
/* Music is streamed independently so that the whole 10 minute score never
   needs to be decoded into RAM. The effect bank works without fetch on file:. */
(() => {
 const cues = window.SerpentFoley;
 const track = new Audio();
 track.preload = 'none';
 track.src = 'assets/music/sanctum.mp3';
 let context, bank, bus, compressor, trackGain, loading = false, wanted = false;
 let mode = 'menu', resumeAt = 0, fadeId = 0, failure = false, mutedTab = false;
 const listeners = new Map();
 const defaults = {music:74, effects:68, shake:true, painted:true,
    reduced:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, numbers:true};
 const preferences = {...defaults};
 try {
   const saved = JSON.parse(localStorage.getItem('serpent-audio-v2'));
   for (const [k,v] of Object.entries(defaults)) {
     if (typeof saved?.[k] === typeof v) preferences[k] = typeof v === 'boolean' ? saved[k] : Math.min(100,Math.max(0,saved[k]));
   }
 } catch {}
 const alertError = () => {
   if(!failure) document.dispatchEvent(new CustomEvent('music-failed'));
   failure = true;
 };
 track.addEventListener('error', alertError);
 track.addEventListener('playing', () => {failure = false;});
 track.addEventListener('loadedmetadata', () => {
   if (resumeAt > 0) track.currentTime = Math.min(track.duration, resumeAt);
   resumeAt = 0;
 });
 const master = () => Math.min(1, preferences.music / 100 * (mode==='preview'?.71:mode==='dead'?.35:1));
 function volume(value) {
   if (trackGain) trackGain.gain.setTargetAtTime(value,context.currentTime,.026);
   else track.volume=value;
 }
 function startMixer() {
   try {
     if(!context) {
       const Context = window.AudioContext || window.webkitAudioContext;
       if(!Context) return;
       context = new Context();
       compressor = context.createDynamicsCompressor();
       compressor.threshold.value = -10;
       compressor.knee.value = 6;
       compressor.ratio.value = 5;
       compressor.attack.value = .004;
       compressor.release.value = .13;
       compressor.connect(context.destination);
       bus = context.createGain();
       bus.gain.value = preferences.effects / 100;
       bus.connect(compressor);
       // Local media must stay attached to its native output on file://.
       if(location.protocol!=='file:' && context.createMediaElementSource) {
         const gain = context.createGain();
         gain.gain.value = master();
         gain.connect(compressor);
         context.createMediaElementSource(track).connect(gain);
         trackGain=gain;
         track.volume=1;
       }
     }
     if(context.state==='suspended'||context.state==='interrupted') context.resume().catch(()=>{});
     if(cues&&!loading&&!bank) {
       loading = true;
       const bytes = Uint8Array.from(atob(cues.mp3),ch=>ch.charCodeAt(0));
       context.decodeAudioData(bytes.buffer).then(buffer=>{bank=buffer;loading=false;},()=>{loading=false;});
     }
   } catch { /* Music still has a native output on older browsers. */ }
 }
 // Reuse the recorded hits at different rates for quieter UI and warning cues.
 const voices = {
   tail:['tail',.19,1.28,.21], poison:['tail',.1,1.7,.14], splash:['splash',.47,1,.15],
   curse:['curse',.42,.93,.29], legion:['legion',.31,1.2,.6], hurt:['hurt',.59,.87,.26],
   blast:['blast',.35,.94,.16], pickup:['pickup',.18,1.2,.12], level:['level',.68,1,.25],
   warning:['curse',.41,.68,.42], choose:['pickup',.45,.88,.07], click:['splash',.19,1.71,.08],
   sonic:['tail',.21,.82,.2], win:['level',.56,.74,.7], dead:['curse',.32,.55,.7],
   alert:['pickup',.28,.64,.34]
 };
 function play(kind) {
   const sound=voices[kind];
   if(!bank||!sound||!preferences.effects||document.hidden||context?.state!=='running') return;
   const [name,level,pitch,cooldown]=sound,now=context.currentTime;
   if((listeners.get(kind)??-10)+cooldown>now)return;
   listeners.set(kind,now);
   const [offset,duration]=cues.cues[name];
   const source=context.createBufferSource(),gain=context.createGain();
   source.buffer=bank;
   source.playbackRate.value=pitch*(.97+Math.random()*.06);
   gain.gain.value=level;
   source.connect(gain);gain.connect(bus);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   source.start(now,offset,duration);
 }
 function sync() {
   clearTimeout(fadeId);
   wanted = !document.hidden && !mutedTab && preferences.music>0 && ['play','preview','won'].includes(mode);
   if(!wanted) {
     if(mode==='dead'&&!track.paused&&!document.hidden&&preferences.music>0){
       const start=performance.now();
       const fade=()=>{
         const left=Math.max(0,1-(performance.now()-start)/1550);
         volume(preferences.music*.01*left);
         if(left>0)fadeId=setTimeout(fade,32);else track.pause();
       };
       fade();
     } else {track.pause();volume(0);}
     return;
   }
   volume(master());
   if(track.paused && !(mode==='won' && track.ended)) {
     if(failure) track.load();
     track.play()?.catch(err=>{if(wanted&&err.name!=='AbortError')alertError();});
   }
 }
 function setTime(time) {
   if(track.readyState>0) {
     track.currentTime=Math.min(track.duration||610,time);
     resumeAt=0;
   } else resumeAt=time;
 }
 function change(next,time=0) {
   if(next==='preview')setTime(time);
   const from=mode;mode=next;
   if (next==='menu') setTime(0);
   if(next==='play' && (from==='preview'||Math.abs((track.currentTime||0)-time)>.7)) setTime(time);
   if(next==='won' && time>=599 && Math.abs((track.currentTime||0)-600)>1.8)setTime(600);
   sync();
 }
 function set(k,value,time=0) {
   if(!(k in defaults))return;
   const prior=preferences[k];
   preferences[k]=typeof defaults[k]==='number'?Math.max(0,Math.min(100,Number(value)||0)):!!value;
   try{localStorage.setItem('serpent-audio-v2',JSON.stringify(preferences));}catch{}
   if(k==='effects'&&bus)bus.gain.setTargetAtTime(preferences.effects/100,context.currentTime,.02);
   if(k==='music'){
     if(!prior&&value&&mode!=='menu')setTime(time);
     sync();
   }
 }
 function reset(){
   startMixer();listeners.clear();mode='play';mutedTab=false;setTime(0);sync();
 }
 function background(hidden){
   clearTimeout(fadeId);
   mutedTab=hidden;
   if(hidden){track.pause();if(context?.state==='running')context.suspend().catch(()=>{});}
   else {if(mode!=='menu'&&context?.state==='suspended')context.resume().catch(()=>{});sync();}
 }
 // Correct a long decoding stall or a slow device without seeking on ordinary frames.
 let lastCheck=0;
 function follow(time){
   if(!wanted||mode!=='play'||performance.now()-lastCheck<3000||track.readyState<3)return;
   lastCheck=performance.now();
   if(Math.abs(track.currentTime-time)>1.15)setTime(time);
   if(track.paused)sync();
 }
 window.SerpentSound={preferences,startMixer,reset,change,background,follow,set,play,
   snapshot:()=>({mode,playing:!track.paused,time:Math.round(track.currentTime*100)/100,
     duration:track.duration||0,music:preferences.music,effects:preferences.effects,
     effectsLoaded:!!bank,context:context?.state||'inactive',failure})};
})();
