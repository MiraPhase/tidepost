// Private, per-browser print drawer. No cookies, remote writes or analytics.
export function startVault() {
 return new Promise(resolve=>{
  let req;
  try { req=indexedDB.open("tidepost-v1",1) } catch {resolve(null);return}
  req.onupgradeneeded=()=>req.result.createObjectStore("works",{keyPath:"id"});
  req.onblocked=()=>resolve(null);
  req.onerror=()=>resolve(null);
  req.onsuccess=()=>{
   const db=req.result;
   db.onversionchange=()=>db.close();
   function work(method,value,mode='readonly'){
    return new Promise((ok,fail)=>{
     const tr=db.transaction('works',mode);
     const r=tr.objectStore('works')[method](value);
     tr.oncomplete=()=>ok(r.result);
     tr.onerror=tr.onabort=()=>fail(new Error("浏览器的可用储存空间不够了。"));
    })
   }
   resolve({
    get:(id)=>work('get',id),
    list:()=>work('getAll',null),
    put:(value)=>work('put',value,'readwrite'),
    remove:(id)=>work('delete',id,'readwrite')
   });
  }
 });
}
export function newId() {
 const bytes=crypto.getRandomValues(new Uint8Array(8));
 return Date.now().toString(36)+'-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
// Optional generated soundscape. Only plays after a deliberate user tap.
export class Sea {
 #ctx; #noise; #volume;
 async play(){
  if(!this.#ctx){
   const ctx=new (window.AudioContext||window.webkitAudioContext)();
   this.#ctx=ctx;
   const waves=ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate);
   for(let j=0;j<2;j++){
    const channel=waves.getChannelData(j);let phase=0;
    for(let k=0;k<channel.length;k++) {
     phase=phase*.81+.19*(Math.random()*2-1);
     channel[k]=phase;
    }
   }
   this.#noise=waves;
   const vol=ctx.createGain();this.#volume=vol;
   vol.gain.value=0;vol.connect(ctx.destination);
   for(const [hz,period,q,amplitude,delay] of [[310,7.7,.67,.55,0],[1200,11.2,.52,.18,.3],[3350,8.3,.34,.05,.85]]) {
    const source=ctx.createBufferSource();source.buffer=waves;source.loop=true;
    const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=hz;band.Q.value=q;
    const gain=ctx.createGain();gain.gain.value=amplitude*.6;
    const lfo=ctx.createOscillator(),amount=ctx.createGain();lfo.frequency.value=1/period;amount.gain.value=amplitude*.56;
    lfo.connect(amount).connect(gain.gain);lfo.start(ctx.currentTime+delay);
    source.connect(band).connect(gain).connect(vol);source.start(0,delay*4);
   }
  }
  await this.#ctx.resume();
  this.#volume.gain.cancelScheduledValues(this.#ctx.currentTime);
  this.#volume.gain.setTargetAtTime(.62,this.#ctx.currentTime,.22);
  this.on=true;
 }
 async stop(){
  if(!this.#ctx)return;this.on=false;
  this.#volume.gain.setTargetAtTime(0,this.#ctx.currentTime,.05);
  setTimeout(()=>{if(!this.on)this.#ctx.suspend().catch(()=>{})},350);
 }
 thud(){
  const ctx=this.#ctx;if(!ctx||!this.on)return;
  const q=ctx.createBufferSource();q.buffer=this.#noise;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=460;
  const g=ctx.createGain();g.gain.value=2.3;g.gain.exponentialRampToValueAtTime(.01,ctx.currentTime+.18);
  q.connect(filter).connect(g).connect(this.#volume);q.start();q.stop(ctx.currentTime+.22);
 }
}

