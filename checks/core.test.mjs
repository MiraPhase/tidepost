// Run with node --test checks/core.test.mjs. No build tool or package installation.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inkBounds} from '../docs/hand.mjs';
import {fresh,localDate,switchPlate,plates,pigments,stamps,glyphs,clip,wrap,forShelf,stateKey,cardKey,tint,gouge,printSheet,W,H} from '../docs/core.mjs';
import {folio,FOLIO_FIRST,PERSPECTIVES,artFile,isFolio,editionVariant,folioMount,nextInSeries} from '../docs/folio.mjs';

test('new cards use local civil dates, including a year change',()=>{
 assert.equal(localDate(new Date(2026,0,1,0,1)),'2026-01-01');
 assert.equal(localDate(new Date(2026,11,31,23,59)),'2026-12-31');
 assert.equal(fresh('2027-07-07').date,'2027-07-07');
});
test('changing a plate changes its defaults, not the message or manual choices',()=>{
 const s=fresh('2027-01-01');s.recipient='XX';s.sender='YY';s.note='给远方的朋友';
 for(const [i,p] of plates.entries()) {
  if(!p)continue;
  switchPlate(s,i);
  assert.equal(s.town,p.town);assert.equal(s.stamp,p.stamp);
  assert.equal(s.title,p.title);assert.ok(s.stamp<stamps.length);
  assert.equal(s.note,'给远方的朋友');
 }
 Object.assign(s,{customTitle:true,customStamp:true,customMark:true,title:'新的题名',stamp:2,town:'暮色'});
 switchPlate(s,4);switchPlate(s,0);
 assert.equal(s.stamp,2);assert.equal(s.title,'新的题名');assert.equal(s.town,'暮色');
 assert.equal(s.recipient,'XX');assert.equal(s.sender,'YY');
});
test('a printed edition does not persist an unrelated photo or duplicate itself',()=>{
 const source=fresh();const s={...source,photoKey:'owned',photo:'opaque'};
 assert.equal(forShelf(s).photo,null);assert.notEqual(stateKey(s),stateKey(source));
 assert.equal(cardKey(s),cardKey(source));assert.equal(s.photo,'opaque');
 switchPlate(s,4);assert.equal(forShelf(s).photo,s.photo);
 assert.notEqual(cardKey({...s,photoKey:'other'}),cardKey(s));
});
const width=t=>glyphs(t).length;
test('count and cut extended graphemes, not UTF-16 code units',()=>{
 const a='好🏖️👨‍👩‍👧‍👦é';
 assert.equal(width(a),4);assert.equal(clip(a,3),'好🏖️👨‍👩‍👧‍👦');
 assert.deepEqual(wrap('🐋。',width,1),['🐋','。']);
});
test('Chinese punctuation, inline Latin words, new lines and empty rows',()=>{
 assert.deepEqual(wrap('潮汐印房。你好',width,4),['潮汐印','房。你好']);
 assert.deepEqual(wrap('听说「山海」',width,3),['听说','「山','海」']);
 assert.deepEqual(wrap('给 Joy',width,4),['给','Joy']);
 assert.deepEqual(wrap('一\n\n二\n',width,7),['一','','二','']);
 assert.deepEqual(wrap('ABCDEFGHIJKLM',width,5),['ABCDE','FGHIJ','KLM']);
});
test('all 31 starter lines and a full-length letter fit within treatment',()=>{
 const lines=plates.flatMap(p=>p?.lines||[]);
 assert.equal(new Set(lines).size,31);
 for(const line of [...lines,'春'.repeat(96)]) {
  assert.ok(width(line)<=96);assert.ok(wrap(line,width,19).length<=8);
 }
 assert.equal(wrap('甲\n'.repeat(8),width,19).length,9);
});
test('five pigments retain alpha and render distinct results',()=>{
 const a=new Uint8ClampedArray([0,0,0,50, 140,140,140,175, 249,10,5,255, 255,255,255,255]);
 const results=pigments.map((p,index)=>tint(a.slice(),index));
 assert.deepEqual(results[0],a);assert.equal(new Set(results.map(x=>x.toString())).size,5);
 results.forEach(t=>assert.deepEqual(t.filter((_,i)=>i%4===3),a.filter((_,i)=>i%4===3)));
});
test('local photo carving is deterministic, reacts to image tones and preserves alpha',()=>{
 const src=Uint8ClampedArray.from({length:64*64*4},(_,i)=>i%4===3?255:(Math.floor(i/4)*4)%256);
 const carved=gouge(src.slice(),64,64);
 assert.deepEqual(carved,gouge(src.slice(),64,64));
 assert.notDeepEqual(carved,src);assert.ok(carved[0]<carved[63*4]);
 assert.equal(carved.filter((v,i)=>i%4===3&&v!==255).length,0);
 for(const tone of [0,255])assert.equal(gouge(Uint8ClampedArray.of(tone,tone,tone,255),1,1)[3],255);
});
test('handwritten marks include every stroke and a border; switching to type is reversible',()=>{
 const doodle=[[[10,20],[20,60]],[[9,21],[30,38]]];
 assert.deepEqual(inkBounds(doodle),[0,11,39,58]);
 assert.deepEqual(inkBounds([[[12,35]]]),[3,26,18,18]);
 const letter={...fresh(),sender:'明日的我'},signed={...letter,hand:doodle};
 assert.notEqual(cardKey(letter),cardKey(signed));
 assert.equal(cardKey({...signed,hand:null}),cardKey(letter));
 assert.equal(forShelf(signed).sender,'明日的我');
});
test('A4 folding PDF is a single page, correctly oriented, with valid xref byte offsets',async()=>{
 const a=Uint8Array.of(255,216,0,104,255,217),b=Uint8Array.of(255,216,12,13,128,254,255,217);
 const obj=printSheet(a,b),file=Buffer.from(await obj.arrayBuffer()),ascii=file.toString('latin1');
 assert.equal(obj.type,'application/pdf');assert.ok(ascii.startsWith('%PDF-1.4'));
 const xref=Number(ascii.match(/startxref\n(\d+)/)[1]);
 assert.equal(ascii.slice(xref,xref+4),'xref');
 const ids=ascii.slice(xref).match(/^(\d{10}) 00000 n /gm);
 assert.equal(ids.length,6);
 ids.forEach((v,i)=>assert.ok(ascii.slice(Number(v.slice(0,10))).startsWith((i+1)+' 0 obj')));
 assert.ok(file.includes(a)&&file.includes(b));
 assert.match(ascii,/\/MediaBox \[0 0 595\.2756 841\.8898\]/);
 assert.match(ascii,/\/PrintScaling \/None/);
 assert.equal([...ascii.matchAll(/\/Type \/Page\b/g)].length,1);
 const transforms=[...ascii.matchAll(/q ([-0-9.]+) 0 0 ([-0-9.]+) ([-0-9.]+) ([-0-9.]+) cm \/(A|B) Do Q/g)];
 assert.equal(transforms.length,2);
 const near=(pt,mm)=>assert.ok(Math.abs(Number(pt)*25.4/72-mm)<.0001);
 for(const [,w,h,x,y,id] of transforms){
  const top=id==='A';near(w,top?-148:148);near(h,top?-105:105);
  near(x,top?179:31);near(y,top?253.5:43.5);
 }
 assert.equal(W/148,12);assert.equal(H/105,12);
});
test('standalone production assets exist; no source-site dependency, scripts, or QA links',()=>{
 const read=p=>fs.readFileSync(new URL('../docs/'+p,import.meta.url),'utf8');
 for(const p of plates.filter(Boolean)){
  const file=fs.readFileSync(new URL(artFile(p),new URL('../docs/',import.meta.url)));
  assert.equal(file.toString('ascii',8,12),'WEBP');
  const mini=fs.readFileSync(new URL(artFile(p,true),new URL('../docs/',import.meta.url)));
  assert.equal(mini.toString('ascii',8,12),'WEBP');
  assert.ok(mini.length<50000);
 }
 const html=read('index.html'),app=read('app.mjs');
 assert.doesNotMatch(html,/layout-test|qa-nav|chatgpt\.site|<iframe/i);
 const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,target] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(target));
 for(const [,id] of app.matchAll(/\$\('([a-zA-Z]+)'\)/g))assert.ok(ids.includes(id)||['collect','original'].includes(id),id);
 for(const file of ['app.mjs','core.mjs','vault.mjs','art.mjs','hand.mjs','folio.mjs']){
  assert.doesNotMatch(read(file),/\bfetch\(|XMLHttpRequest|sendBeacon|\.innerHTML|chatgpt\.site|WebSocket/);
 }
});


test('the 5 folio plate IDs append without changing any existing photo or paper edition',()=>{
 assert.equal(FOLIO_FIRST,5);
 assert.deepEqual(plates.slice(0,5).map(p=>p?.key||null),['beacon','train','whale','coffee',null]);
 assert.deepEqual(plates.slice(5).map(p=>p.key),['iris','balance','factory','express','ferry']);
 assert.equal(editionVariant(fresh().plate),'coast');assert.equal(editionVariant(4),'photo');
 for(let i=0;i<plates.length;i++){
  const r=[0,.24,.53,.79,.999].map(f=>nextInSeries(i,()=>f));
  assert.ok(r.every(j=>j!==i&&j!==4&&isFolio(i)===isFolio(j)));
 }
 assert.equal(new Set(folio.map(p=>p.title)).size,5);
 assert.equal(PERSPECTIVES.length,3);
 for(const p of folio){
  assert.equal(p.study.length,3);
  assert.match(p.source[1],/^https:\/\/(?:www\.)?(?:metmuseum\.org|moma\.org|vam\.ac\.uk|bauhaus\.de)\//);
  for(const [claim,body,line,nodes] of p.study){
   assert.ok(claim.length&&body.length&&line.startsWith('M'));
   assert.ok(nodes.every(([x,y])=>x>=0&&x<=100&&y>=0&&y<=150));
  }
 }
});
test('the real portrait drawing fits completely in both horizontal print mats',()=>{
 const a=folioMount(true),b=folioMount(false);
 assert.deepEqual(a,{x:91,y:90,w:720,h:1080,text:934,limit:760});
 assert.deepEqual(b,{x:0,y:0,w:840,h:1260,text:934,limit:760});
 for(const k of [a,b]){
  assert.equal(k.w/k.h,2/3);
  assert.ok(k.x+k.w<k.text&&k.text+k.limit<=W);
  assert.equal(k.y*2+k.h,H);
 }
});
test('series selection preserves markings, note and locally generated photos without duplicating them',()=>{
 let s={...fresh(),plate:4,title:'我的海岸',stamp:4,note:'过往的信，留着。',sender:'昨天',date:'2026-07-07',town:'渡口',customMark:true,photo:'my-photo',photoKey:'only-local',hand:[[[6,9]]]};
 const original=cardKey(s);
 for(let n=5;n<10;n++){
  switchPlate(s,n);
  assert.equal(forShelf(s).photo,null);
  assert.equal(s.note,'过往的信，留着。');assert.equal(s.sender,'昨天');assert.equal(s.town,'渡口');assert.equal(s.date,'2026-07-07');
  assert.deepEqual(forShelf(s).hand,[[[6,9]]]);
  assert.equal(s.photo,'my-photo');assert.notEqual(cardKey(s),original);
  assert.equal(s.title,plates[n].title);
 }
 switchPlate(s,4);assert.equal(cardKey(s),original);
});

