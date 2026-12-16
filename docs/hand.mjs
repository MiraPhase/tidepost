// A portable pen mark: store only ink coordinates, not pressure, device or timing.
export const PAD_W=900, PAD_H=300;
export function inkBounds(strokes){
 let x1=PAD_W,x2=0,y1=PAD_H,y2=0;
 for(const stroke of strokes)for(const [x,y] of stroke){
  x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);
 }
 const gap=9;
 return [x1-gap,y1-gap,x2-x1+2*gap,y2-y1+2*gap];
}
function draw(ctx,strokes,color){
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=8;
 for(const path of strokes){
  if(!path.length)continue;
  ctx.beginPath();
  const [x,y]=path[0];ctx.moveTo(x,y);
  if(path.length===1){ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();continue}
  for(let k=1;k<path.length-1;k++){
   const [a,b]=path[k],[c,d]=path[k+1];
   ctx.quadraticCurveTo(a,b,(a+c)*.5,(b+d)*.5);
  }
  ctx.lineTo(...path.at(-1));ctx.stroke();
 }
}
export function imprint(ctx,strokes,color,x,y,w,h,align='right'){
 if(!strokes?.length)return;
 let [l,t,width,height]=inkBounds(strokes);
 const scale=Math.min(w/width,h/height,.9);
 const dx=align==='center'?(w-width*scale)/2:w-width*scale;
 ctx.save();ctx.translate(x+dx,y+(h-height*scale)/2);ctx.scale(scale,scale);
 ctx.translate(-l,-t);draw(ctx,strokes,color);ctx.restore();
}
export function setupPen(canvas,strokes,color,onChange,onLimit){
 const ctx=canvas.getContext('2d');
 let owner,points=strokes.reduce((n,s)=>n+s.length,0),raf=0;
 function show(){
  ctx.clearRect(0,0,PAD_W,PAD_H);draw(ctx,strokes,color);
  onChange(strokes.length);raf=0;
 }
 function sample(e){
  if(owner!==e.pointerId||points>=9000)return;
  const r=canvas.getBoundingClientRect(),p=strokes.at(-1);
  const x=Math.round(Math.max(0,Math.min(PAD_W,(e.clientX-r.left)*PAD_W/r.width)));
  const y=Math.round(Math.max(0,Math.min(PAD_H,(e.clientY-r.top)*PAD_H/r.height)));
  const prev=p.at(-1);
  if(prev&&Math.abs(prev[0]-x)+Math.abs(prev[1]-y)<2)return;
  p.push([x,y]);points++;
  if(!raf)raf=requestAnimationFrame(show);
  if(points===9000)onLimit();
 }
 canvas.onpointerdown=e=>{
  if(owner!=null||e.button!==0)return;
  if(points>=9000||strokes.length>=160){onLimit();return}
  e.preventDefault();canvas.setPointerCapture(e.pointerId);owner=e.pointerId;
  strokes.push([]);sample(e);
 };
 canvas.onpointermove=e=>{if(owner===e.pointerId)sample(e)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(owner!==e.pointerId)return;
  if(e.type==='pointerup')sample(e);
  owner=null;
 };
 show();
 return {
  undo(){if(owner!=null||!strokes.length)return;points-=strokes.pop().length;show()},
  clear(){owner=null;points=0;strokes.length=0;show()}
 };
}

