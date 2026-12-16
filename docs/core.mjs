import {folio} from './folio.mjs';
export const W = 1776, H = 1260, SW = 1536, SH = 1024;
export const coast = [
  { key:"beacon", name:"灯塔", title:"归航灯塔", en:"The Way Home", seal:"潮归", stamp:0, town:"灯塔湾", alt:"朱红的夕阳悬在归航灯塔旁，白浪扑向玄武岩。",
    lines:["给你留了一盏灯。不是催你快点，是想让你慢点走。","今天下班时，太阳在两栋楼中间停了一会儿。像信封里露出的一角橘子。","下次见面去海边吧。没什么安排，就把口袋里装满捡来的石头。","那天你在电话里说「到家了」。很平常的三个字，我竟然记了很久。"] },
  { key:"train", name:"山海线", title:"开往夏天", en:"The Summer Line", seal:"远行", stamp:1, town:"青屿站", alt:"一列朱红小火车，穿过开满野花的海湾石桥。",
    lines:["有一趟车从山里出来，突然就看见了海。真想把那一秒留给你。","靠窗的位置给你。我负责在快到海边的时候，把睡着的你叫醒。","记得第一次坐过站吗？要不是那回，我们永远不知道那条小路通到哪里。","上次出门带了两本书，一页也没翻。路上的云实在太好看了。"] },
  { key:"whale", name:"夜航", title:"鲸跃月海", en:"The Sea at Night", seal:"望月", stamp:2, town:"月见岛", alt:"稀疏星光下，一头座头鲸跃出蓝黑海面，远处有一叶红帆。",
    lines:["有些话当时没说出口，隔了这么久，还是想好好说一遍：谢谢你。","月亮一出来，海面就有了一条小路。看起来可以一直走到你那边去。","写这张卡片时，整条街都睡了。只有楼下一扇窗，和我一样还亮着。","等到再见面，我想跟你讲一件特别小的事。"] },
  { key:"coffee", name:"雪窗", title:"窗边的冬天", en:"A Winter Window", seal:"煮雪", stamp:3, town:"泊雪港", alt:"蓝杯冒着热气，黑猫蜷在窗边，玻璃外的渔港正在下雪。",
    lines:["杯子烫手，我用左手换了右手。就在那一刻，忽然很想知道你那边冷不冷。","窗外的雪下了半天，杯子里的热气却只留了几分钟。还好我看见了。","如果你也在，我们大概谁都不说话。猫在脚边睡，两个人各捧一杯热的。","今天给自己放了半天假。回来的路上，买到了你喜欢的面包。"] },
];
// IDs 0–4 are unchanged from the first release. 4 is the personal photograph.
export const plates = [...coast, null, ...folio];
export const pigments = [
  {label:"原色", colors:["#142d4b","#19878b","#f1c594","#e95126"]},
  {label:"蓝晒", colors:["#0d2457","#194b93","#79b2cf","#fbf5df"], curve:["#061b40","#0f3572","#1958a0","#5394c9","#9bc6da","#f4f5dc"]},
  {label:"朱砂", colors:["#39233b","#b4362a","#f48044","#ffdfab"], curve:["#241930","#632638","#b43b29","#e7743f","#feb86e","#fff2d2"]},
  {label:"松石", colors:["#092d31","#1c6960","#97c29c","#f4e5b8"], curve:["#09222b","#074544","#197062","#5b9d84","#b8d1a2","#fff3cc"]},
  {label:"藤紫", colors:["#30264f","#6f589a","#c9add3","#f8b275"], curve:["#1d1641","#45346e","#70589d","#a388bd","#d6b8d4","#fff1d2"]},
];
export const stamps = ["海岬灯塔","海风渔帽","紫罗兰星徽","热巧蓝杯","珊瑚龙虾","岛上小花"];
export const letterFace='"Songti SC", "STSong", "Noto Serif CJK SC", "Noto Serif SC", SimSun, serif';
export const serif='TideSong, '+letterFace;
export const fresh = (date = localDate()) => ({
  plate: 0, pigment: 0, ink: 72, border: true, title: plates[0].title,
  date, town: plates[0].town, stamp: 0, recipient: "", sender: "", note: "",
  seal: false, customTitle: false, customMark: false, customStamp: false,
  photo: null, photoKey: "", hand: null, 
});
export function localDate(d=new Date()){
 return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
export function switchPlate(s,n) {
 const p=plates[n];
 s.plate=n;
 if(!s.customTitle) s.title=p?.title||'我的海岸';
 if(!s.customMark) s.town=p?.town||'此地';
 if(!s.customStamp) s.stamp=p?.stamp??4;
}
const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter('zh',{granularity:'grapheme'}) : null;
export function glyphs(text) {return seg ? Array.from(seg.segment(text), x=>x.segment) : Array.from(text);}
export function clip(text,n){return glyphs(text).slice(0,n).join('');}
export function wrap(text, measure, width) {
 const rows=[], orphan=/^[，。、；：！？）」』】》）’”\])}.,;:!?%]/u, hanging=/[（「『【《“‘\[({]$/u;
 for (let line of text.replace(/\r/g,'').split('\n')) {
  let row='';
  for (const c of glyphs(line)) {
   if (!row || measure(row+c)<=width) {row+=c;continue;}
   let cut=row.length;
   const last=row.match(/[a-zA-Z0-9'’_.-]+$/)?.[0];
   if(last && last.length<row.length && /^[a-zA-Z0-9]/.test(c) && measure(last+c)<=width) cut-=last.length;
   else if(orphan.test(c) || hanging.test(row)) {
    const tail=glyphs(row).at(-1);
    if(row.length>tail.length && measure(tail+c)<=width)cut-=tail.length;
   }
   rows.push(row.slice(0,cut).trimEnd());row=(row.slice(cut)+c).trimStart();
  }
  rows.push(row);
 }
 return rows;
}
// A native plate never needs to retain a different, unused photograph in the drawer.
export const forShelf = s => s.plate===4?{...s}:{...s,photo:null,photoKey:''};
export const stateKey = s => JSON.stringify({...s,photo:null});
export const cardKey = s => stateKey(forShelf(s));
const clamp=(x,a=0,b=255)=>Math.min(b,Math.max(a,x));
const parse=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const luts=pigments.map(({curve})=>{
 if (!curve) return null;
 const points=curve.map(parse);const out=new Float32Array(768);
 for(let t=0;t<256;t++){
  const u=t/51,a=Math.min(4,Math.floor(u)),f=u-a;
  for(let j=0;j<3;j++) out[t*3+j]=points[a][j]*(1-f)+points[a+1][j]*f;
 }
 return out;
});
// Make a print plate from original colors. Preserve separately inked red territories.
export function tint(data,index) {
 const lut=luts[index];
 if(!lut)return data;
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2],y=(r*60+g*156+b*40)>>8;
  const o=y*3;
  const accent=clamp((r-Math.max(g,b)-43)/85,0,1);
  data[i]=lut[o]+accent*([0,173,51,170,125][index]);
  data[i+1]=lut[o+1]+accent*([0,71,8,37,48][index]);
  data[i+2]=lut[o+2]-accent*([0,41,4,47,75][index]);
 }
 return data;
}
// Tonal bands, a carved edge map, and narrow, slightly wandering engraved hatching.
// All photo processing stays in the user's browser.
export function gouge(data,w,h) {
 const y=new Float32Array(w*h);
 const hist=new Uint32Array(256);
 for(let k=0,i=0;i<data.length;i+=4,k++){
  let v=(data[i]*62+data[i+1]*158+data[i+2]*36)>>8;
  y[k]=v;hist[v]++;
 }
 let lo=0,hi=255,limit=w*h*.012;
 for(let n=hist[0];n<limit&&lo<80;n+=hist[++lo]){}
 for(let n=hist[255];n<limit&&hi>175;n+=hist[--hi]){}
 const span=235/(hi-lo),tone=[0,1,2,3,4,5,6,7].map((x)=>parse(["#101d31","#15384b","#1a555f","#286e74","#468d88","#86afa3","#d7cfac","#fff0cf"][x]));
 const sum=new Float32Array((w+1)*(h+1));
 for(let j=0;j<h;j++) {
  let run=0;
  for(let x=0;x<w;x++){run+=y[j*w+x];sum[(j+1)*(w+1)+x+1]=run+sum[j*(w+1)+x+1];}
 }
 for(let j=0;j<h;j++)for(let x=0;x<w;x++){
  const k=j*w+x, i=k*4;
  const x0=Math.max(0,x-7), x1=Math.min(w,x+8),y0=Math.max(0,j-7),y1=Math.min(h,j+8);
  const mean=(sum[y1*(w+1)+x1]+sum[y0*(w+1)+x0]-sum[y1*(w+1)+x0]-sum[y0*(w+1)+x1])/((x1-x0)*(y1-y0));
  const local=y[k]-mean;
  const val=(y[k]-lo)*span+10 + clamp(local*.57,-38,32);
  const hatching=Math.sin(j*.99+x*.4+1.3*Math.cos(.026*x-.01*j)+.75*Math.cos(.067*x+.07*j));
  const n=clamp(Math.round((val+(hatching>.6?13:0)+(hatching<-.9?-13:0))/35),0,7);
  const base=tone[n];
  const grain=(((Math.imul((k+788)*3677,2173973)^(x<<3))>>>9)&63)*.24-7;
  const warm=clamp((data[i]-Math.max(data[i+1],data[i+2])-16)/56,0,1);
  data[i]=base[0]*(1-warm)+Math.min(255,82+val*1.04)*warm+grain;
  data[i+1]=base[1]*(1-warm)+val*.56*warm+grain;
  data[i+2]=base[2]*(1-warm)+val*.31*warm+grain;
 }
 return data;
}
// ISO A4 portrait; two true A6 faces, top printed upside down to fold away from the ink.
export function printSheet(jpegFront,jpegBack) {
 const offsets=[0], parts=[], utf8=new TextEncoder();
 let bytes=0;
 const add=(p)=>{let arr=typeof p==='string'?utf8.encode(p):p;parts.push(arr);bytes+=arr.length};
 const obj=(n,raw,stream)=>{offsets[n]=bytes;add(n+' 0 obj\n'+raw+'\n');if(stream){add('stream\n');add(stream);add('\nendstream\n');}add('endobj\n')};
 add('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
 obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 const mm=v=>(v*72/25.4).toFixed(4);
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+mm(210)+' '+mm(297)+'] /Resources << /XObject << /A 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>');
 for(const [n,jpeg] of [[4,jpegFront],[5,jpegBack]]) obj(n,'<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.byteLength+' >>', jpeg);
 let stream='q -'+mm(148)+' 0 0 -'+mm(105)+' '+mm(179)+' '+mm(253.5)+' cm /A Do Q\nq '+mm(148)+' 0 0 '+mm(105)+' '+mm(31)+' '+mm(43.5)+' cm /B Do Q\n0.42 G 0.4 w\n';
 const line=(a,b,c,d)=>{stream+=mm(a)+' '+mm(b)+' m '+mm(c)+' '+mm(d)+' l S\n'};
 for(const [x,sx] of [[31,-1],[179,1]]) {
  for(const [yy,sy] of [[43.5,-1],[253.5,1]]) {line(x+.6*sx,yy,x+5*sx,yy);line(x,yy+.6*sy,x,yy+5*sy)}
 }
 stream+='[2.0 2.0] 0 d\n';
 line(23,148.5,31,148.5);line(179,148.5,187,148.5);
 const ops=utf8.encode(stream);
 obj(6,'<< /Length '+ops.byteLength+' >>',ops);
 const pos=bytes;
 add('xref\n0 7\n0000000000 65535 f \n');
 offsets.slice(1).forEach(v=>add(String(v).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}

