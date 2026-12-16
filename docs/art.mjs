import {W,H,SW,SH,plates,pigments,serif,letterFace,wrap,tint,gouge} from './core.mjs';
import {imprint} from './hand.mjs';
import {artFile,folioMount} from './folio.mjs';
export const sheet = (w=W,h=H) => { const c=document.createElement('canvas');c.width=w;c.height=h;return c };
export function decode(src) {
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('图像没有载入，请稍后重试。'));
  img.src=src;
 });
}
export function asBlob(c,type='image/png',q=.97) {
 return new Promise((ok,fail)=>c.toBlob(x=>x?ok(x):fail(new Error('这张图片暂时无法编码。')),type,q));
}
function line(ctx,x1,y1,x2,y2,w=2,color='#1f4054') {
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
}
function oval(ctx,x,y,rx,ry,color,stroke,w=1) {
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function path(ctx,d,fill=null,stroke=null,width=1){
 let p=new Path2D(d);
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p)}
}
function txt(ctx,text,x,y,font,color,align='left',max=Infinity){
 ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';
 if(Number.isFinite(max)) ctx.fillText(text,x,y,max);else ctx.fillText(text,x,y);
}
function hash(seed=97311){
 let s=seed; return ()=> {s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}
}
const cream='#fff5d6', blue='#17364b', ruby='#c33e27', cold='#32655f';
let paper;
function tooth(){
 if(paper)return paper;
 paper=sheet(420,420);
 const c=paper.getContext('2d'),r=hash(),pix=c.createImageData(420,420);
 for(let i=0;i<pix.data.length;i+=4){
  const delta=(r()-.5)*17-(r()<.003?22:0);
  pix.data[i]=250+delta;pix.data[i+1]=247+delta;pix.data[i+2]=234+delta;pix.data[i+3]=255;
 }
 c.putImageData(pix,0,0);
 for(let i=0;i<145;i++){
  const x=r()*420,y=r()*420;line(c,x,y,x+(r()-.5)*21,y+(r()-.5)*9,r()*.9,r()>.4?'#75563630':'#fffbedab');
 }
 return paper;
}
function fillPaper(c,w=W,h=H){
 c.fillStyle=c.createPattern(tooth(),'repeat');c.fillRect(0,0,w,h);
}
function mark(c,x,y,size,color=ruby,inside='#fbf5e4'){
 c.save();c.translate(x,y);c.scale(size/64,size/64);
 path(c,'M4 2Q28 0 60 2L62 4Q64 24 62 59L59 62Q25 63 4 62L2 60Q0 29 2 4Z',color);
 oval(c,43.6,17,8,8,inside);
 path(c,'M6 41c9 1 15-8 20-14q6-7 13-3-7 0-5 6c1 4 13 6 23 1Q46 43 32 38c-8-4-4-9-1-11-7 3-11 19-25 14M7 47c17 4 19-6 29-4q11 2 21-2c-6 9-18 7-23 6C18 52 9 50 7 47M10 56c16 2 26-9 42-4-12 0-21 8-42 4M8 18q4-5 9 0 2-5 8-3-6 1-7 6-4-4-10-3',inside);
 c.restore();
}
export function stamp(index,scale=2) {
 const card=sheet(180*scale,220*scale),c=card.getContext('2d'),r=hash(3233+index);
 c.scale(scale,scale);
 const dark=['#143955','#123a43','#3c285c','#152e52','#942924','#18464b'][index],light=['#64a7ae','#4f9282','#9e82c2','#4681a6','#e16848','#5c9f8c'][index];
 const ink='#fbefd0', gold='#ebba65';
 fillPaper(c,180,220);
 c.lineJoin='round';c.lineCap='round';
 c.fillStyle=dark;c.fillRect(11,11,158,198);
 c.strokeStyle=ink;c.lineWidth=1.2;c.strokeRect(15,15,150,190);
 c.fillStyle=light;c.fillRect(20,20,140,153);
 for(let y=23;y<173;y+=3.4){line(c,21,y,159,y,.7,dark+'6b')}
 c.save();c.beginPath();c.rect(20,20,140,153);c.clip();
 const rays=(x,y)=>{
  for(let i=0;i<26;i++) {
   const a=i*Math.PI/13;
   line(c,x+59*Math.cos(a),y+59*Math.sin(a),x+98*Math.cos(a),y+98*Math.sin(a),.85,ink);
  }
  oval(c,x,y,54,54,null,ink,1);oval(c,x,y,50,50,dark);
 };
 const star=(x,y,s,color)=>{c.save();c.translate(x,y);c.scale(s,s);path(c,'M0-18Q2-3 14 0Q2 1 0 18Q-2 1-14 0Q-2-3 0-18',color);c.restore()};
 if(index===0) {
  oval(c,58,65,27,27,'#f14e2c');
  path(c,'M10 124Q39 107 63 126L94 112 132 99 177 114V177H10',dark);
  path(c,'M76 128L86 66 109 66 119 124 107 128 94 126Z',ink);
  path(c,'M83 82L111 82 114 101 80 101Z',ruby);
  path(c,'M89 66V48L105 48V66',gold,dark,2);
  path(c,'M80 50 97 38 114 50 109 53 86 53Z',ruby,dark,2);
  line(c,97,38,97,30,2,dark);line(c,79,66,115,66,4,dark);line(c,103,122,103,113,6,dark);
  for(let i=0;i<5;i++) line(c,101+i*1.7,70,108+i*1.7,121,.8,dark+'80');
  for(let i=0;i<5;i++)path(c,'M16 '+(133+i*8)+'q22 -13 44 0t44 0 50 1t24 1',null,i%2?ink:light,2.2);
  path(c,'M122 47q5-3 10 4 4-7 9-6M133 66q4-4 9 1 4-6 8-6',null,dark,2);
 } else if(index===1){
  rays(90,99);
  path(c,'M52 84Q54 62 64 61C74 57 108 59 120 63L131 106Q152 129 146 136Q80 153 33 129Q29 124 48 106Z',ink,gold,2.4);
  path(c,'M49 100Q85 111 128 98L133 111Q81 123 45 110Z',ruby);
  path(c,'M71 64 65 92M112 65l4 32M42 118Q76 132 136 120M38 123Q76 139 140 126M36 128Q76 144 142 132M56 69Q85 76 120 69',null,dark,1.6);
  for(const x of [72,108])oval(c,x,83,3,3,dark,gold);
  oval(c,109,107,11,11,light,gold,2);star(109,107,.48,ink);
 } else if(index===2){
  rays(90,99);
  path(c,'M89 41Q65 55 46 56L48 101Q50 139 90 158Q131 135 133 98L133 56Q111 56 89 41Z',gold,dark,3);
  path(c,'M90 51Q70 62 55 63L56 97Q62 134 90 147Q123 126 125 99L125 63Q103 61 90 51Z',dark,ink,2);
  path(c,'M90 58V138Q118 120 118 71Z',light);star(90,98,2.05,gold);star(90,98,1.3,ink);
  for(const a of [[68,75],[114,75],[66,116],[111,115]])star(a[0],a[1],.34,ink);
 } else if(index===3){
  rays(90,99);
  oval(c,84,138,53,9,ink);path(c,'M117 101C152 80 147 136 113 123',null,ink,8);
  path(c,'M43 90H123C123 112 115 132 100 137H65Q43 124 43 90', '#2255a2',ink,2.5);
  oval(c,83,90,40,9,'#6e341d',ink,3);
  path(c,'M46 111Q65 118 91 110T120 110M51 119Q67 127 86 119T117 120',null,ink,2);
  for(let k=0;k<3;k++)path(c,'M'+(68+k*15)+' 80q10-8 1-16t1-19q-4 11 4 18t-6 17',ink);
 } else if(index===4) {
  rays(90,99);
  const red='#e84d32';
  for (const mirror of [-1,1]){
   c.save();c.translate(90,0);c.scale(mirror,1);
   for(let k=0;k<4;k++)path(c,'M8 '+(96+k*8)+'q30 2 26 '+(16+k*2),null,ink,2.5);
   path(c,'M8 100Q39 99 32 82C16 84 15 60 26 54L32 72 36 47C58 62 56 79 40 84Q44 104 8 107',red,ink,2);
   path(c,'M5 78Q16 41 6 34',null,ink,2);
   path(c,'M0 135Q29 134 20 153Q12 156 0 144',red,ink,2);
   c.restore();
  }
  path(c,'M74 93Q74 72 90 69Q106 72 106 93Q105 127 90 146Q76 127 74 93',red,ink,2.6);
  for(let y=102;y<140;y+=9) {
   const k=15-(y-102)*.24;path(c,'M'+(90-k)+' '+y+'q'+k+' 5 '+(2*k)+' 0',null,ink,1.6)
  }
  for(const x of [81,99])oval(c,x,80,3.4,3.4,dark,ink,.9);
 } else {
  rays(90,99);
  path(c,'M90 99Q71 138 98 177M88 139Q38 134 46 111Q76 110 88 139M92 155Q101 122 136 122Q131 155 92 155',light,ink,2);
  c.save();c.translate(90,87);
  for(let i=0;i<8;i++){c.rotate(Math.PI*.25);oval(c,0,-26,10,21,ink,dark,1.2);line(c,0,-16,0,-35,1,gold)}
  oval(c,0,0,16,16,'#e65430',gold,2.5);
  for(let i=0;i<8;i++)oval(c,r()*16-8,r()*16-8,1.2,1.2,ink);
  c.restore();
 }
 c.restore();
 txt(c,'T I D E P O S T',90,195,'bold 13px Georgia, serif',ink,'center');
 for(let i=0;i<2900;i++){c.fillStyle=r()>.15?'#fffde520':'#13111520';c.fillRect(11+r()*158,11+r()*198,.5+r(),r()*1.1);}
 c.globalCompositeOperation='destination-out';
 for(let x=5;x<=180;x+=10)for(let y of [0,220])oval(c,x,y,3,3,ink);
 for(let y=5;y<=220;y+=10)for(let x of [0,180])oval(c,x,y,3,3,ink);
 c.globalCompositeOperation='source-over';return card;
}
const stampCache=new Map();
export function sticker(i){if(!stampCache.has(i))stampCache.set(i,stamp(i));return stampCache.get(i)}
const pool=new Map();
export function plateImage(n){ if(!pool.has(n))pool.set(n,decode(artFile(plates[n])).catch(e=>{pool.delete(n);throw e}));return pool.get(n) }
export function proofPhoto(source,range,block=sheet(SW,SH)){
 const ctx=block.getContext('2d',{willReadFrequently:true});
 const {width:w,height:h}=block;
 fillPaper(ctx,w,h);ctx.imageSmoothingQuality='high';ctx.drawImage(source,...range,0,0,w,h);
 const px=ctx.getImageData(0,0,w,h);
 gouge(px.data,w,h);
 ctx.putImageData(px,0,0);
 return block;
}
export async function carvedPhoto(source,...range){
 return proofPhoto(source,range).toDataURL('image/jpeg',.94);
}
let active,inked;
export async function blockFor(s) {
 const key=(s.plate===4?s.photoKey:s.plate)+'~'+s.pigment;
 if (active===key && inked) return inked;
 const image=s.plate===4?await decode(s.photo):await plateImage(s.plate);
 const mounted=plates[s.plate]?.series==='folio';
 const w=mounted?SH:SW,h=mounted?SW:SH;
 const b=sheet(w,h),ctx=b.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0,w,h);
 if(s.pigment){
  const pixels=ctx.getImageData(0,0,w,h);
  tint(pixels.data,s.pigment);ctx.putImageData(pixels,0,0);
 }
 active=key;inked=b;return b;
}
export function face(s,block,c) {
 const p=plates[s.plate];const ctx=c.getContext('2d');
 if(p?.series==='folio'){folioFace(s,block,ctx,p);return}
 ctx.save();ctx.imageSmoothingQuality='high';
 fillPaper(ctx);
 if(s.border){ctx.translate(48,48);ctx.beginPath();ctx.rect(0,0,1680,1120);ctx.clip()}
 const ratio=s.border?1680/SW:Math.max(W/SW,H/SH),cw=SW*ratio,ch=SH*ratio;
 const x=s.border?0:(W-cw)/2,y=s.border?0:(H-ch)/2;
 ctx.globalAlpha=.51+.49*Math.min(s.ink,72)/72;ctx.drawImage(block,x,y,cw,ch);
 if(s.ink>72){
  ctx.globalCompositeOperation='multiply';
  ctx.globalAlpha=(s.ink-72)/28*.68;ctx.drawImage(block,x+.6,y+.45,cw,ch);
 }
 ctx.restore();
 if(!s.border)return;
 const ink= s.pigment?pigments[s.pigment].colors[0]:blue;
 ctx.save();
 mark(ctx,50,1190,45);txt(ctx,s.title||p?.title||'此刻',116,1227,'700 38px '+(s.customTitle?letterFace:serif),ink,'left',900);
 let pos=116+Math.min(900,ctx.measureText(s.title||p?.title||'此刻').width)+40;
 if(!s.customTitle&&p){
  line(ctx,pos,1198,pos,1229,1.6,ink+'aa');
  txt(ctx,p.en,pos+30,1227,'italic 37px Georgia, serif',ink,'left',460);
 }
 txt(ctx,'T I D E P O S T   P R E S S',1726,1222,'600 25px Georgia, serif',ink,'right');
 ctx.restore();
}
const markStroke='#223f4e';
function cancellation(ctx,state,x,y,angle){
 const seal=sheet(580,340),c=seal.getContext('2d');
 c.translate(172,170);
 for(const radius of [140,129])oval(c,0,0,radius,radius,null,markStroke,radius===140?5:2);
 path(c,'M-110 -38Q0 -102 110 -38M-109 38Q0 102 109 38',null,markStroke,2.3);
 txt(c,state.town||'潮汐印房',0,-74,'700 34px '+letterFace,markStroke,'center',172);
 txt(c,state.date.replaceAll('-','.'),0,13,'bold 42px Georgia,serif',markStroke,'center',241);
 txt(c,'T I D E P O S T',0,94,'bold 20px Georgia,serif',markStroke,'center',162);
 for(let j=0;j<5;j++)path(c,'M154 '+(-55+j*25)+'q39-26 78 0t77 0t84 0',null,markStroke,4);
 const rn=hash(682);
 c.globalCompositeOperation='destination-out';
 for(let i=0;i<4700;i++){c.fillStyle='rgba(0,0,0,'+rn()+')';c.fillRect(rn()*580-170,rn()*340-170,rn()*4,rn()*4)}
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=.82;ctx.drawImage(seal,-172,-170);ctx.restore();
}
export function layoutNote(text) {
 const ctx=layoutNote.ctx ||= sheet(12,12).getContext('2d');
 ctx.font='400 52px '+letterFace;
 return wrap(text,t=>ctx.measureText(t).width,1019);
}
export function reverse(s,c,postmark=s.seal) {
 const ctx=c.getContext('2d'), accent=pigments[s.pigment].colors[0];
 fillPaper(ctx);ctx.save();
 mark(ctx,99,90,65);txt(ctx,'潮 汐 印 房',191,141,'700 47px '+serif,accent);
 txt(ctx,'P O S T    C A R D',514,137,'28px Georgia, serif',accent);
 const tone=accent+'74';
 line(ctx,97,206,1120,206,2.1,tone);
 line(ctx,1193,91,1193,1168,2,tone);
 ctx.save();ctx.translate(1533,246);ctx.rotate(.052);
 ctx.shadowColor='#362e2744';ctx.shadowOffsetX=1;ctx.shadowOffsetY=4;ctx.shadowBlur=9;
 ctx.drawImage(sticker(s.stamp),-136,-166,272,333);ctx.restore();
 if(postmark) cancellation(ctx,s,1355,489,-.146);
 const note=layoutNote(s.note);
 for(let i=0;i<8;i++){
  const y=305+i*92;
  line(ctx,101,y+23,1115,y+23,1.65,tone);
  if(note[i])txt(ctx,note[i],101,y,'400 52px '+letterFace,accent,'left',1015)
 }
 if(s.hand?.length)imprint(ctx,s.hand,accent,442,1015,667,130);
 else txt(ctx,s.sender||'',1112,1128,'700 53px '+letterFace,accent,'right',720);
 txt(ctx,'致',1267,697,'700 38px '+serif,ruby);
 txt(ctx,s.recipient||'',1267,789,'700 65px '+letterFace,accent,'left',406);
 line(ctx,1266,821,1675,821,1.7,tone);
 txt(ctx,s.town||'潮汐印房',1266,1069,'400 37px '+letterFace,accent,'left',400);
 txt(ctx,s.date.replaceAll('-',' . '),1266,1133,'35px Georgia, serif',accent);
 ctx.restore();
 return note.length;
}
export function both(front,back) {
 const canvas=sheet(W+124,H*2+156), c=canvas.getContext('2d');
 c.fillStyle='#e0dbcc';c.fillRect(0,0,canvas.width,canvas.height);
 c.shadowColor='#32251935';c.shadowBlur=17;c.shadowOffsetY=8;
 c.drawImage(front,62,60);c.drawImage(back,62,H+96);return canvas;
}


// The folio page stays a 148 × 105 mm card. The tall original is mounted whole.
function folioFace(s, art, ctx, p) {
 const {x,y,w,h,text,limit}=folioMount(s.border);
 const main = s.pigment?pigments[s.pigment].colors[0]:p.inks[0];
 const middle = s.pigment?pigments[s.pigment].colors[1]:p.inks[1];
 const accent = s.pigment?pigments[s.pigment].colors[2]:p.inks[2];
 ctx.save();ctx.imageSmoothingQuality='high';fillPaper(ctx);
 ctx.fillStyle = s.pigment?accent+'11':p.mat+(s.border?'49':'8c');
 ctx.fillRect(s.border?x+w+53:w,0,W,1260);
 if(s.border){
  ctx.fillStyle='#453c2930';ctx.fillRect(x-5,y-5,w+10,h+10);
  ctx.fillStyle='#f9f4e78f';ctx.fillRect(x-2,y-2,w+4,h+4);
  line(ctx, x+w+53, y, x+w+53, y+h, 1.4, main+'45');
 }
 drawInk(ctx,art,x,y,w,h,s.ink);
 const ord=String(p.order).padStart(2,'0');
 mark(ctx,text,151,55,middle);
 txt(ctx,'潮汐印房',text+77,181,'700 37px '+serif,main);
 txt(ctx,'F O L I O   /   '+ord,text+77,218,'600 23px Georgia,serif',main);
 line(ctx,text,269,text+limit,269,2,main+'53');
 const title=s.title||p.title;
 const titleSize=Math.max(54,Math.min(115,714/Math.max(3,Math.min(title.length,10))));
 txt(ctx,title,text,459,'700 '+titleSize+'px '+(s.customTitle?letterFace:serif),main,'left',limit);
 txt(ctx,p.style,text,552,'700 60px '+serif,main,'left',limit);
 txt(ctx,p.styleEn,text,616,'italic 41px Georgia, serif',main,'left',limit);
 drawImpression(ctx,p.order,text+131,827,main,middle,accent);
 txt(ctx,p.motto,text,1099,'38px '+letterFace,main,'left',limit);
 line(ctx,text,1143,text+limit,1143,2,main+'53');
 ctx.restore();
}
function drawInk(ctx,art,x,y,w,h,ink){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.globalAlpha=.51+.49*Math.min(ink,72)/72;ctx.drawImage(art,x,y,w,h);
 if(ink>72){ctx.globalCompositeOperation='multiply';ctx.globalAlpha=(ink-72)/28*.68;ctx.drawImage(art,x+.6,y+.45,w,h)}
 ctx.restore();
}
function drawImpression(ctx,order,x,y,main,middle,light) {
 ctx.save();
 ctx.translate(x,y);ctx.scale(1.54,1.54);ctx.lineCap='round';ctx.lineJoin='round';
 if(order===1){
  // Two folded petals and a rising stem, based on the bends of the iris panel.
  path(ctx,'M-81 64 Q-46 65 -21 40 C-2 21 24 40 18 60 C2 84 -27 50 1 23 Q39 -11 66 -55',null,middle,7);
  path(ctx,'M-.5 24 C-14 -9 3 -37 30 -39 C45 -30 25 -6 15 4 C36 -13 53 -36 70 -29 C81 -6 37 22 0 24Z',null,main,6);
  path(ctx,'M-39 53 Q-73 32 -50 8 Q-21 19 -39 53Z',light,main,3);
 }else if(order===2){
  // A miniature balance test with only a circle, a rectangle and an axis.
  path(ctx,'M-80 -67 A44 44 0 0 1 -80 21 Z',main);
  ctx.fillStyle=middle;ctx.fillRect(-19,-39,42,86);
  path(ctx,'M9 55 A36 36 0 0 1 81 55Z',light);
  line(ctx,-77,68,76,-48,8,main);
  line(ctx,9,68,83,68,3,main);
 }else if(order===3){
  path(ctx,'M-80 45 L77 -66 L84 -29 L-73 79 Z',middle);
  path(ctx,'M-65 -37 L78 -67 L80 -47 L-62 -19Z',main);
  path(ctx,'M-79 37 L76 -62 M-59 70 L74 -31 M8 54 L80 4',null,main,4);
  oval(ctx,52,-15,17,17,light,main,3);
 }else if(order===4){
  for(const angle of [-72,-50,-27,0,27,50,72]){
   const a=angle*Math.PI/180;
   line(ctx,Math.sin(a)*35,22-Math.cos(a)*35,Math.sin(a)*81,22-Math.cos(a)*81,3,light);
  }
  path(ctx,'M-85 44 L-66 44 L-66 24 L-50 24 L-50 10 L-32 10 L-32 27 L-20 27 L-20 44 L20 44 L20 27 L32 27 L32 10 L50 10 L50 24 L66 24 L66 44 L85 44 M-76 57 H76 M-60 68 H60',null,middle,6);
  path(ctx,'M-22 40 L-15 18 Q0 2 15 18 L22 40Z',main,null);
 }else{
  path(ctx,'M-68 -43 Q-34 -70 5 -42 T68 -41 M-72 -27 Q-34 -53 5 -30 T70 -29',null,middle,5);
  path(ctx,'M-88 16 Q-45 58 53 14 Q41 45 9 50 Q-64 59 -88 16 Z',light,main,4);
  path(ctx,'M16 -2 L54 57 M-82 61 Q-52 47 -15 62 T62 57 M-60 77 Q-28 63 6 78 T72 76',null,middle,4);
 }
 ctx.restore();
}
