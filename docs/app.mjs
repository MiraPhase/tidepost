import {W,H,plates,coast,pigments,stamps,serif,localDate,fresh,switchPlate,glyphs,clip,forShelf,stateKey as key,cardKey,printSheet} from './core.mjs';
import {sheet,decode,asBlob,face,blockFor,reverse,proofPhoto,carvedPhoto,both,sticker,layoutNote} from './art.mjs';
import {imprint,setupPen,PAD_W,PAD_H} from './hand.mjs';
import {startVault,newId,Sea} from './vault.mjs';
import {folio,FOLIO_FIRST,PERSPECTIVES,isFolio,artFile,nextInSeries} from './folio.mjs';

const $=id=>document.getElementById(id);
const front=$('frontCanvas'),back=$('backCanvas'),box=$('popup'),content=$('content'),foot=$('foot');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const sea=new Sea();
let state=fresh(),flipped=false,storage,files=[],saving,autosave,snapshot,painting,noticeTimer,finalURL;
let change=0,dialogStep=0,loadSeq=0,artReady=false,stampTimer,waitArt;
let lastCoast=0,lastFolio=FOLIO_FIRST;
function node(tag,css='',text=''){
 const el=document.createElement(tag);if(css)el.className=css;if(text)el.textContent=text;return el;
}
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), u=document.createElementNS('http://www.w3.org/2000/svg','use');
 svg.setAttribute('class','i');svg.setAttribute('aria-hidden','true');u.setAttribute('href','#'+name);svg.append(u);return svg;
}
function btn(text,ico,css,fn) {
 const b=node('button',css,text);if(ico)b.prepend(icon(ico));if(fn)b.onclick=fn;return b;
}
function active(b,on){b.setAttribute('aria-pressed',String(on));b.classList.toggle('chosen',on)}
function tell(text){
 clearTimeout(noticeTimer);
 if(box.open){
  let e=foot.querySelector('.status');if(!e){e=node('div','status');e.setAttribute('role','status');foot.prepend(e)}e.textContent=text;
 }else{
  $('notice').textContent=text;$('notice').classList.add('show');noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),3000)
 }
}
function release(){
 dialogStep++;
 if(finalURL){URL.revokeObjectURL(finalURL);finalURL=undefined}
}
function close(){
 if(box.open)box.close();
 release();content.replaceChildren();foot.replaceChildren();
}
function modal(title,theme=''){
 release();
 $('notice').classList.remove('show');
 box.className=theme;$('dialogTitle').textContent=title;
 content.replaceChildren();foot.replaceChildren();content.scrollTop=0;
 if(!box.open)box.showModal();
 $('close').focus({preventScroll:true});
 return dialogStep;
}
$('close').onclick=close;
box.addEventListener('cancel',ev=>{ev.preventDefault();close()});
box.addEventListener('click',ev=>{
 if(ev.target===box){const r=box.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close()}
});
const findCurrent=()=>{
 const wanted=cardKey(state);
 return files.find(f=>f.key===wanted);
};
function indicators(){
 $('savedCount').hidden=files.length===0;
 $('savedCount').textContent=String(files.length);
 $('shelfOpen').setAttribute('aria-label','我的印匣，'+files.length+' 张');
 const saved=!!findCurrent();
 $('keep').lastElementChild.textContent=saved?'已收藏':'收藏';
 $('keep').querySelector('use').setAttribute('href',saved?'#bookmarkDone':'#bookmark');
 $('keep').title=saved?'在印匣中查看':'收进印匣';
 $('keep').classList.toggle('isSaved',saved);
}
function syncScene(){
 const list=$('scenes');const homemade=$('original');
 if(state.photo&&!homemade){
  const own=btn('',null,'',()=>selectScene(4));own.id='original';own.dataset.plate='4';
  const img=node('img');img.alt='';ownerLabel(own,img,'我的');list.append(own);
 }else if(!state.photo&&homemade) homemade.remove();
 if(state.photo&&$('original').firstChild.dataset.key!==state.photoKey){
  $('original').firstChild.dataset.key=state.photoKey;$('original').firstChild.src=state.photo;
 }
 const folioSelected=isFolio(state.plate);
 list.hidden=folioSelected;$('styles').hidden=!folioSelected;$('folioInfo').hidden=!folioSelected;
 $('seriesToggle').dataset.folio=String(folioSelected);
 $('faceHeadline').textContent=folioSelected?'寄一幅画':'寄一片海';
 $('seriesToggle').querySelector('span').textContent=folioSelected?'海岸版画':'五种画风';
 if(folioSelected){
  lastFolio=state.plate;
  const p=plates[state.plate];
  $('styleTag').textContent=p.style+' · '+String(p.order).padStart(2,'0')+' / 05';
  $('readStyle').setAttribute('aria-label','读画：'+p.style);
 }else lastCoast=state.plate;
 [...list.children,...$('styles').children].forEach(b=>active(b,Number(b.dataset.plate)===state.plate));
 [...$('inks').children].forEach((b,i)=>active(b,state.pigment===i));
 $('ink').value=state.ink;
 $('ink').style.setProperty('--progress',state.ink+'%');
 $('inkValue').textContent=state.ink+'%';
 $('mat').setAttribute('aria-pressed',String(state.border));
 $('rename').disabled=!state.border&&!folioSelected;
 $('markLabel').textContent=[state.town,state.date.replaceAll('-','.')].filter(Boolean).join(' · ');
 [...$('stamps').children].forEach((b,i)=>active(b,state.stamp===i));
}
function popCard(){
 front.getAnimations?.().forEach(a=>a.cancel());
 if(!lowMotion.matches)front.animate([{opacity:.65,filter:'contrast(.83)'},{opacity:1,filter:'contrast(1)'}],{duration:410,easing:'ease-out'})
}
function redraw(frontChanged=true,restoreFields=false,animate=false) {
 syncScene();indicators();
 if(restoreFields)for(const id of ['sender','recipient','note'])$(id).value=state[id];
 drawBack();
 if(!frontChanged)return;
 const current=++loadSeq;artReady=false;
 const model={...state};
 clearTimeout(waitArt);
 waitArt=setTimeout(()=>{
  if(current===loadSeq&&!artReady){$('loading').textContent='正在上墨…';$('loading').style.pointerEvents='none';$('loading').hidden=false}
 },180);
 painting=blockFor(model).then(block=>{
  if(current!==loadSeq)return;
  clearTimeout(waitArt);
  face(model,block,front);artReady=true;
  front.setAttribute('aria-label',(plates[model.plate]?.alt||'你的照片木刻。')+'印色：'+pigments[model.pigment].label);
  if(animate)popCard();
  $('loading').hidden=true;
 }).catch(()=>{
  if(current!==loadSeq)return;
  clearTimeout(waitArt);
  artReady=false;
  $('loading').hidden=false;$('loading').replaceChildren(btn('画面载入失败，点此重试',null,'minor',()=>redraw(true)));$('loading').style.pointerEvents='auto';
 });
}
function noteStatus(){
 const count=glyphs(state.note).length;
 const rows=layoutNote(state.note).length;
 const invalid=count>96||rows>8;
 $('noteMeter').textContent=count+' / 96';
 $('noteInfo').textContent=count>96?'请缩短到 96 字内':rows>8?'已超出 '+(rows-8)+' 行，请减少换行':'最多 8 行';
 $('noteInfo').parentElement.classList.toggle('error',invalid);$('note').setAttribute('aria-invalid',String(invalid));
 $('sealIt').disabled=invalid;
 return !invalid;
}
let lastBack='';
function drawBack(force=false){
 const sig=JSON.stringify([state.pigment,state.stamp,state.seal,state.town,state.date,state.recipient,state.sender,state.note,state.hand]);
 if(lastBack===sig&&!force)return;
 lastBack=sig;
 syncHand();
 reverse(state,back);noteStatus();
 back.setAttribute('aria-label','背面，'+stamps[state.stamp]+'邮票。'+(state.recipient?'致 '+state.recipient+'。':'')+state.note);
}
function deferSave(){
 clearTimeout(autosave);
 const n=++change;
 autosave=setTimeout(()=>{if(n===change)saveDraft()},230);
}
function saveDraft(){
 clearTimeout(autosave);
 if(!storage||snapshot===key(state))return;
 const pending=key(state);
 storage.put({id:"draft",state:{...state}}).then(()=>snapshot=pending).catch(()=>{
  if(!sessionWarning){sessionWarning=true;tell('草稿未能写入本机，请及时导出图片。')}
 });
}
let sessionWarning=false;
function mutate(f,frontChanged=true,doPulse=false){
 f();deferSave();redraw(frontChanged,false,doPulse);
}
function showSide(reverseSide) {
 flipped=reverseSide;
 clearTimeout(stampTimer);
 document.body.classList.toggle('flip',flipped);
 $('backEditor').hidden=!flipped;$('faceEditor').hidden=flipped;
 for(const [id,hide] of [['plate',flipped],['letter',!flipped]]){
  $(id).inert=hide;$(id).tabIndex=hide?-1:0;$(id).setAttribute('aria-hidden',String(hide))
 }
 if(document.activeElement===document.body&&document.hasFocus()) {
  // A keyboard flip should not strand focus on the now-hidden button.
  $(flipped?'turnBack':'turn').focus({preventScroll:true});
 }
 if(window.innerWidth<=840&&document.querySelector('.atelier').getBoundingClientRect().top<0){
  document.querySelector('.atelier').scrollIntoView({block:'start',behavior:lowMotion.matches?'instant':'smooth'});
 }
}
function selectScene(index){
 if(state.plate!==index)mutate(()=>switchPlate(state,index),true,true);
}
function ownerLabel(b,img,text){b.append(img,node('span','',text))}
function addPlate(p,i,list) {
 const b=btn('',null,'',()=>selectScene(i)),img=node('img');img.alt='';
 b.dataset.plate=String(i);
 if(p.series==='folio'){
  b.title=p.title+' · '+p.style;
  b.setAttribute('aria-label',p.title+' · '+p.style);
  img.loading='lazy';img.width=240;img.height=360;
 }else if(i)img.fetchPriority='low';
 img.src=artFile(p,true);img.decoding='async';ownerLabel(b,img,p.name);list.append(b);
}
coast.forEach((p,i)=>addPlate(p,i,$('scenes')));
folio.forEach((p,i)=>addPlate(p,i+FOLIO_FIRST,$('styles')));
$('seriesToggle').onclick=()=>selectScene(isFolio(state.plate)?(lastCoast===4&&!state.photo?0:lastCoast):lastFolio);
$('readStyle').onclick=()=>readEdition(isFolio(state.plate)?state.plate:lastFolio);
for(const [i,p] of pigments.entries()) {
 const b=btn('',null,'',()=>mutate(()=>state.pigment=i,true,true)),swatch=node('span','inkset');
 p.colors.slice(0,3).forEach(color=>{const ink=node('i');ink.style.setProperty('--d',color);swatch.append(ink)});
 ownerLabel(b,swatch,p.label);$('inks').append(b);
}
for(const [i,label] of stamps.entries()){
 const b=btn('',null,'',()=>{
  mutate(()=>{state.stamp=i;state.customStamp=true;state.seal=false},false);
  if(!lowMotion.matches) b.animate([{transform:'translateY(-7px) rotate(-5deg)'},{transform:'translateY(0) rotate(0)'}],{duration:250});
 });
 b.setAttribute('aria-label',label);b.title=label;b.append(sticker(i));$('stamps').append(b);
}
$('ink').oninput=ev=>mutate(()=>state.ink=Number(ev.target.value));
$('reset').onclick=()=>mutate(()=>{state.pigment=0;state.ink=72},true,true);
$('shuffle').onclick=()=>mutate(()=>{
 const chosen=nextInSeries(state.plate);
 switchPlate(state,chosen);state.pigment=(state.pigment+1+Math.floor(Math.random()*4))%5;state.ink=Math.round(52+42*Math.random());
},true,true);
$('mat').onclick=()=>mutate(()=>state.border=!state.border,true,true);
$('turn').onclick=()=>showSide(true);
$('turnBack').onclick=()=>showSide(false);
for(const field of ['sender','recipient','note']) {
 const update=ev=>{
  const el=ev.currentTarget;
  if(!ev.isComposing&&field!=='note')el.value=clip(el.value,10);
  state[field]=el.value;state.seal=false;drawBack();indicators();deferSave();
 };
 $(field).oninput=update;$(field).oncompositionend=update;
}
function syncHand(){
 const signed=!!state.hand?.length;
 $('sender').hidden=signed;$('inkSign').hidden=!signed;
 $('senderLabel').htmlFor=signed?'inkSign':'sender';
 $('handOpen').querySelector('span').textContent=signed?'修改':'手写';
 if(signed){
  const canvas=$('inkSign').firstChild,c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  imprint(c,state.hand,pigments[state.pigment].colors[0],0,1,canvas.width,canvas.height-2,'center');
 }
}
$('inkSign').onclick=$('handOpen').onclick=()=>{
 modal('亲笔落款','hand');
 const strokes=state.hand?.map(s=>s.slice())||[];
 const pen=sheet(PAD_W,PAD_H);pen.setAttribute('aria-label','手写落款画板');
 const stage=node('div','handpad');
 const hint=node('span','','画一朵花，或写下名字');stage.append(hint,pen);
 const tools=node('div','penbar');
 const undo=btn('撤一笔','left','inklink',()=>controller.undo());
 const clear=btn('重写',null,'inklink',()=>controller.clear());
 tools.append(undo,clear);
 const apply=hand=>{
  mutate(()=>{state.hand=hand;state.seal=false},false);close();
 };
 const use=btn('印上去',null,'primary',()=>{if(strokes.length)apply(strokes)});
 const controller=setupPen(pen,strokes,pigments[state.pigment].colors[0],n=>{
  hint.hidden=!!n;undo.disabled=clear.disabled=use.disabled=!n;
 },()=>tell('笔画已经很多了，撤一笔或重写试试。'));
 content.append(stage,tools);
 foot.append(state.hand?.length?btn('改用文字',null,'minor',()=>apply(null)):btn('取消',null,'minor',close),use);
};
$('sound').setAttribute('aria-label','听海，海浪环境音');
$('sound').onclick=async()=>{
 try{if(sea.on)await sea.stop();else await sea.play();$('sound').setAttribute('aria-pressed',String(sea.on));$('sound').querySelector('span').textContent=sea.on?'静音':'听海'}catch{tell('当前浏览器未开启音频。')}
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){saveDraft();if(sea.on){sea.stop();$('sound').setAttribute('aria-pressed','false');$('sound').querySelector('span').textContent='听海'}}
});
window.addEventListener('pagehide',saveDraft);

function field(title,defaultValue,type='text',max=15){
 const wrap=node('label','',title),el=node('input');el.type=type;el.value=defaultValue;el.autocomplete='off';
 if(type==='text'){el.maxLength=max*3;el.oninput=ev=>{if(!ev.isComposing)el.value=clip(el.value,max)};el.oncompositionend=()=>el.value=clip(el.value,max)}
 wrap.append(el);return {wrap,el};
}
$('rename').onclick=()=>{
 modal("给版画题名","fields");
 const standard=plates[state.plate]?.title||'我的海岸';
 const {wrap,el}=field("题名",state.title,'text',16);
 const apply=()=>{
  const value=clip(el.value.trim(),16)||standard;
  mutate(()=>{state.title=value;state.customTitle=value!==standard});close()
 };
 content.append(wrap,node('p','',isFolio(state.plate)?'最多 16 个字。只改这张卡片的题名，原画与风格名保留。':'最多 16 个字。自定题名会替换原来的中英文标题。'));
 foot.append(btn("用原题名",null,"minor",()=>{el.value=standard;apply()}),btn('确定',null,'primary',apply));
 el.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)apply()};
 el.focus();el.select();
};
$('editMark').onclick=()=>{
 modal('定制邮戳','fields');
 const town=field('地点或心情',state.town,'text',6),date=field('日期',state.date,'date');
 date.el.min="0001-01-01";date.el.max="9999-12-31";date.el.required=true;
 content.append(town.wrap,date.wrap,node('p','','最多 6 个字。可以是城市，也可以写“路上”“想你的冬天”。'));
 foot.append(btn('恢复默认',null,'minor',()=>{town.el.value=plates[state.plate]?.town||'此地';date.el.value=localDate()}),btn('确定',null,'primary',()=>{
  if(!date.el.reportValidity())return;
  mutate(()=>{
   state.town=clip(town.el.value.trim(),6)||'潮汐印房';state.date=date.el.value;
   state.customMark=state.town!==(plates[state.plate]?.town||'此地');state.seal=false;
  },false);close();
 }));
};
$('suggest').onclick=()=>{
 modal('借一句开头');
 const lines=node('div','lines');
 const choices=plates[state.plate]?.lines||coast.map(p=>p.lines[0]);
 choices.forEach(text=>lines.append(btn(text,null,'',()=>{
  mutate(()=>{state.note=text;state.seal=false;$('note').value=state.note},false);
  close();$('note').focus({preventScroll:true});$('note').setSelectionRange(text.length,text.length);
 })));
 content.append(node('p','help',state.note.trim()?'点选会替换当前正文，选好后仍能修改。':'挑一句合眼缘的，接着往下写。'),lines);
};
$('guide').onclick=()=>{
 modal('关于印房');
 const p=(title,text)=>content.append(node('h3','',title),node('p','',text));
 p('一张纸的正反面','一面留给眼睛，一面留给话。印一段海岸、一幅艺术版样，或换上你手机里的窗外。');
 p('五种画风','原来的五幅画完整进入了工作台。点「读画」，用线条、构图和颜色重新看一遍，再选一张印成信。');
 p('版与墨','照片会在本机转成刻线和色块。试试调低墨量，让纸纹透出来。关掉「留白装裱」，画面就能印到纸边。');
 p('想寄出去？','翻面写信，可以用手指落款，点日期可自定邮戳。盖戳后把合图发给朋友，或下载 A4 裁折版自己动手。图章是装饰，真的寄信还要贴邮票。');
 p('留在手边','草稿和印匣只保存在当前浏览器。换设备或清理浏览数据前，请先导出想留的明信片。照片和信件不会上传。');
};
function ask(title,body,yes,onYes,onNo=close){
 modal(title);content.append(node('p','',body));
 foot.append(btn('取消',null,'minor',onNo),btn(yes,null,'primary',onYes));
}
function setExisting(s,side=false) {
 state={...fresh(),...s};
 redraw(true,true);showSide(side);deferSave();
}
async function keep(openDialog=false){
 if(saving)return;
 if(!noteStatus()){tell('请先把信缩短至 8 行、96 字以内。');return}
 if(findCurrent()){if(!openDialog)drawer();else tell('这张已经在印匣里了。');return}
 saving=true;
 try{
  await painting;
  if(!artReady){tell('版画尚未加载好。');return}
  const thumb=sheet(426,302),c=thumb.getContext('2d');c.drawImage(front,0,0,426,302);
  const f={id:newId(),created:Date.now(),state:forShelf(state),key:cardKey(state),thumb:thumb.toDataURL('image/jpeg',.89)};
  let temp=true;
  if(storage)try{await storage.put(f);temp=false}catch{}
  f.temporary=temp;files.unshift(f);indicators();
  if(openDialog&&$('collect'))$('collect').textContent='已收藏';
  tell(temp?'浏览器未能写入，暂存在本页。离开前请先导出。':'明信片已收进本机印匣。');
 }finally{saving=false}
}
$('keep').onclick=()=>keep();
$('shelfOpen').onclick=drawer;
function drawer(){
 modal('我的印匣','shelf');
 const start=btn('新印一张','plus','primary',()=>switchWork(fresh()));
 if(!files.length){
  const empty=node('div','empty');empty.append(icon('box'),node('h3','','印匣还是空的'),node('p','help','喜欢的明信片，点「收藏」就能留在这台设备上，随时取出来接着写。'));content.append(empty);
  foot.append(start,btn("收藏当前作品","bookmark","minor",async()=>{await keep(true);if(files.length)drawer()}));
  return;
 }
 content.append(node('p','help',files.some(f=>f.temporary)?'有作品只暂存在本页，请在离开前导出。':'仅在本机保存。点开任一张继续编辑，收藏原件会保留。'));
 const album=node('div','album');
 for(const f of files){
  const article=node('article','piece');
  const b=btn('',null,'thumb',()=>switchWork(f.state));
  const img=node('img');img.src=f.thumb;img.alt='';
  b.append(img,node('b','',f.state.title),node('small','',(f.temporary?'暂存 · ':'')+(f.state.recipient?'致 '+f.state.recipient+' · ':'')+f.state.date));
  const del=btn('','remove','trash',()=>ask('从印匣移除？','只移除「'+f.state.title+'」的这份收藏，当前画台和已导出的图片不受影响。','移除',async()=>{
   try{if(storage)await storage.remove(f.id)}catch{tell('移除失败，请稍后再试。');return}
   files=files.filter(x=>x.id!==f.id);indicators();drawer();
  },drawer));del.setAttribute('aria-label','移除收藏「'+f.state.title+'」');
  article.append(b,del);album.append(article);
 }
 content.append(album);foot.append(start);
}
function switchWork(next){
 const go=()=>{close();setExisting(next)};
 if(!findCurrent()&&key(state)!==key(fresh())&&key(next)!==key(state)){
  ask('换下当前明信片？','画台上有未收藏的修改。换下后，这些修改将不会保留。','换下',go,drawer);
 }else go();
}


function loupe(){
 modal('看印迹','loupe');
 const bar=node('div','bar'), pane=node('div','zoom-box'),img=node('img');
 let rev=flipped, full=false,dragging,moved=false;
 img.draggable=false;
 function update(){
  flip.textContent=rev?'看正面':'看背面';
  img.alt=rev?'明信片背面':'明信片正面';img.src=(rev?back:front).toDataURL('image/jpeg',.98);
 }
 function resize(x=.5,y=.5){
  full=!full;zoom.textContent=full?'查看整张':'放大细看';pane.classList.toggle('full',full);
  if(full){pane.scrollLeft=img.clientWidth*x-pane.clientWidth/2;pane.scrollTop=img.clientHeight*y-pane.clientHeight/2}
 }
 const flip=btn('',null,'',()=>{rev=!rev;update()}),zoom=btn('放大细看',null,'',()=>resize());
 bar.append(flip,zoom);pane.append(img);pane.tabIndex=0;pane.setAttribute('aria-label','放大后可以拖动画面，也可用方向键移动。');
 img.onclick=e=>{
  if(moved)return;
  const r=img.getBoundingClientRect();resize((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
 };
 img.onpointerdown=e=>{
  moved=false;if(!full||e.pointerType==='touch')return;
  dragging=[e.clientX,e.clientY,pane.scrollLeft,pane.scrollTop];
  img.setPointerCapture(e.pointerId);
 };
 img.onpointermove=e=>{
  if(!dragging)return;
  const [x,y,l,t]=dragging;
  if(Math.abs(x-e.clientX)+Math.abs(y-e.clientY)>3)moved=true;
  pane.scrollLeft=l+x-e.clientX;pane.scrollTop=t+y-e.clientY;
 };
 img.onpointerup=img.onpointercancel=()=>{dragging=null};
 update();content.append(bar,pane);
}
$('enlarge').onclick=$('plate').onclick=$('letter').onclick=()=>{if(artReady)loupe()};
$('import').onclick=()=>$('photoInput').click();
$('photoInput').onchange=async()=>{
 const file=$('photoInput').files?.[0];$('photoInput').value='';if(!file)return;
 if(!['image/jpeg','image/png','image/webp','image/avif','image/heic','image/heif'].includes(file.type)&&!(!file.type&&/\.(jpg|jpeg|png|webp|avif|heic|heif)$/i.test(file.name))){tell('请选择 JPG、PNG 或 WebP 照片。');return}
 if(file.size>40*1024*1024){tell('这张照片较大，请选一张 40 MB 以内的。');return}
 const url=URL.createObjectURL(file);
 try{
  const img=await decode(url);
  cropper(img);
 }catch{tell('浏览器读不了这张照片，换成 JPG 或 PNG 再试。')}
 finally{URL.revokeObjectURL(url)}
};
function cropper(img){
 const token=modal("取一框风景","photo");
 const canvas=sheet(1080,720);canvas.id='crop';canvas.tabIndex=0;canvas.setAttribute('aria-label','拖动画面或用方向键取景');
 const cx=canvas.getContext('2d'),aspect=1.5;
 const w=img.naturalWidth,h=img.naturalHeight,maxWidth=Math.min(w,h*aspect);
 let zoom=1,centerX=w/2,centerY=h/2,range,drag;
 const preview=sheet(720,480);
 let testMode=false,tid;
 const reproof=()=>{
  if(testMode&&token===dialogStep)cx.drawImage(proofPhoto(img,range,preview),0,0,1080,720);
 };
 const draw=()=>{
  const tw=maxWidth/zoom,th=tw/aspect;
  centerX=Math.min(w-tw/2,Math.max(tw/2,centerX));centerY=Math.min(h-th/2,Math.max(th/2,centerY));
  range=[centerX-tw/2,centerY-th/2,tw,th];
  cx.fillStyle='#f8f4ec';cx.fillRect(0,0,1080,720);cx.drawImage(img,...range,0,0,1080,720);
  clearTimeout(tid);if(testMode)tid=setTimeout(reproof,100);
 };
 canvas.onpointerdown=e=>{if(drag)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,centerX,centerY,e.pointerId]};
 canvas.onpointermove=e=>{
  if(!drag||drag[4]!==e.pointerId)return;
  const d=canvas.getBoundingClientRect(),unit=range[2]/Math.min(d.width,d.height*aspect);
  centerX=drag[2]+(drag[0]-e.clientX)*unit;centerY=drag[3]+(drag[1]-e.clientY)*unit;draw();
 };
 canvas.onpointerup=canvas.onpointercancel=e=>{if(drag?.[4]===e.pointerId)drag=null};
 canvas.onkeydown=e=>{
  const diff={ArrowRight:[-1,0],ArrowLeft:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(!diff)return;e.preventDefault();centerX+=range[2]*.04*diff[0];centerY+=range[3]*.04*diff[1];draw();
 };
 const row=node('div','pressure'),slider=node('input'),out=node('output','','1.0×');
 slider.type='range';slider.min=10;slider.max=35;slider.value=10;slider.setAttribute('aria-label','照片倍率');slider.style.setProperty('--progress','0%');
 slider.oninput=()=>{zoom=slider.value/10;slider.style.setProperty('--progress',(zoom-1)*40+'%');out.textContent=zoom.toFixed(1)+'×';draw()};
 row.append(node('span','','缩放'),slider,out);draw();
 const ok=btn('刻成木版',null,'primary',async()=>{
  ok.disabled=true;ok.textContent='刻版中…';
  try{
   const photo=await carvedPhoto(img,...range);
   if(token!==dialogStep)return;
   mutate(()=>{
    state.photo=photo;state.photoKey=newId();switchPlate(state,4);state.pigment=0;state.ink=72;
   },true,true);
   close();
  }catch{tell('这个尺寸暂时处理不了，请换一张较小的照片。');ok.disabled=false;ok.textContent='刻成木版'}
 });
 const cropHead=node('div','line cropbar');
 const trial=btn('试印',null,'trial',()=>{
  testMode=!testMode;active(trial,testMode);trial.textContent=testMode?'看原图':'试印';
  if(testMode)reproof();else draw();
 });
 cropHead.append(node('p','help','拖动取景，下方放大。照片不上传。'),trial);
 content.append(cropHead,canvas,row);
 foot.append(btn('重选照片',null,'minor',()=>{close();$('photoInput').click()}),ok);
}
function proofSheet(){
 const paper=sheet(840,1188),ctx=paper.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,840,1188);ctx.drawImage(back,124,594,592,420);
 ctx.save();ctx.translate(716,594);ctx.rotate(Math.PI);ctx.drawImage(front,0,0,592,420);ctx.restore();
 ctx.strokeStyle='#797971';ctx.lineWidth=1.2;
 for(const [x,dir] of [[124,-1],[716,1]]) {
  for(const [y,dy] of [[174,-1],[1014,1]]){
   ctx.beginPath();ctx.moveTo(x+3*dir,y);ctx.lineTo(x+20*dir,y);ctx.moveTo(x,y+3*dy);ctx.lineTo(x,y+20*dy);ctx.stroke();
  }
 }
 ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(92,594);ctx.lineTo(124,594);ctx.moveTo(716,594);ctx.lineTo(748,594);ctx.stroke();return paper;
}
async function outputs(initial){
 if(!noteStatus()&&initial!=='front'){tell('请先把正文缩短至 8 行、96 字以内。');return}
 await painting;if(!artReady){tell('版画尚未准备好。');return}
 const token=modal('把明信片带走','output');
 const controls=node('div','segmented'),preview=node('div'),caption=node('p','outNote');
 preview.id='preview';content.append(controls,preview,caption);
 let seq=0,light=false;
 const options=[['front','单面版画'],['pair','正反合图'],['pdf','A4 裁折']];
 async function choose(kind){
  if(kind!=='front'&&!noteStatus()){tell('请先把正文缩短至 8 行、96 字以内。');return}
  const n=++seq;
  const small=light&&kind!=='pdf';
  if(finalURL){URL.revokeObjectURL(finalURL);finalURL=undefined}
  [...controls.children].forEach((b,i)=>active(b,kind===options[i][0]));
  preview.replaceChildren(node('span','','正在制版…'));caption.replaceChildren();foot.replaceChildren();content.scrollTop=0;
  let blob,proof;
  try{
   if(kind==='pdf'){
    const pics=await Promise.all([front,back].map(async c=>new Uint8Array(await (await asBlob(c,'image/jpeg',.978)).arrayBuffer())));
    blob=printSheet(...pics);proof=proofSheet().toDataURL('image/jpeg',.94);
   }else{blob=await asBlob(kind==='front'?front:both(front,back),small?'image/jpeg':'image/png',.9)}
  }catch{if(dialogStep===token&&seq===n)preview.textContent='这次制版失败，请切到单面版画再试。';return}
  if(dialogStep!==token||seq!==n)return;
  const url=URL.createObjectURL(blob);finalURL=url;
  const image=node('img');image.alt=options.find(a=>a[0]===kind)[1]+' 预览';image.src=proof||url;
  preview.replaceChildren(image);
  const isPDF=kind==='pdf';
  caption.classList.toggle('formats',!isPDF);
  if(isPDF){
   caption.textContent='A4 纵向单面，按 100% 打印。沿虚线向背面对折，粘好后按角标裁成 148 × 105 mm。上图倒置，折好即正。';
  }else{
   const size=blob.size>=1048576?(blob.size/1048576).toFixed(1)+' MB':Math.ceil(blob.size/1024)+' KB';
   const fmt=(small?'JPG':'PNG')+' · '+size;
   const swap=btn(small?'换无损 PNG':'换轻量 JPG',null,'swap',()=>{light=!light;choose(kind)});
   const hint=node('small','', (kind==='pair'?'1,900 × 2,676 px':'1,776 × 1,260 px')+' · 手机也可长按图片保存');
   caption.append(node('span','',fmt),swap,hint);
  }
  const filename='潮汐印房-'+state.title.replace(/[\\/:*?"<>|\u0000-\u001F]/g,'')+'-'+state.date+'-'+({pdf:'A4裁折',pair:'正反合图',front:'版画'})[kind]+(isPDF?'.pdf':(small?'.jpg':'.png'));
  const collect=btn(findCurrent()?'已收藏':'收藏','bookmark','minor',()=>keep(true));collect.id='collect';
  const save=btn(isPDF?'下载 PDF':'保存图片',isPDF?'print':'output','primary',()=>{
   const a=node('a');a.href=url;a.download=filename;foot.append(a);a.click();a.remove();
   if(!isPDF)caption.querySelector('small').textContent='如未下载，可长按上图或用“图片另存为”。';
  });
  foot.append(collect);
  if(navigator.share&&navigator.canShare&&typeof File!=='undefined'){
   try{
    const data={files:[new File([blob],filename,{type:blob.type})]};
    if(navigator.canShare(data)) foot.append(btn('分享','share','minor',async()=>{
     try{await navigator.share(data)}catch(err){if(err.name!=='AbortError')tell('这台设备暂时不能直接分享，可以先保存文件。')}
    }));
   }catch{}
  }
  foot.append(save);
 }
 options.forEach(([kind,label])=>controls.append(btn(label,null,'',()=>choose(kind))));
 await choose(initial);
}
$('out').onclick=()=>{
 const written=!!(state.note||state.recipient||state.sender||state.hand?.length);
 if(flipped&&!noteStatus()){tell('请先把正文缩短至 8 行、96 字以内。');$('note').focus();return}
 outputs((flipped||written)&&noteStatus()?'pair':'front');
};
$('sealIt').onclick=()=>{
 if(!noteStatus())return;
 clearTimeout(stampTimer);state.seal=true;drawBack();deferSave();indicators();sea.thud();
 if(!lowMotion.matches)back.animate([{transform:'scale(1.018)',filter:'brightness(.89)'},{transform:'scale(.995)',offset:.35},{transform:'scale(1)'}],{duration:310,easing:'ease-out'});
 stampTimer=setTimeout(()=>{if(!box.open&&flipped&&state.seal)outputs('pair')},lowMotion.matches?0:450);
};
async function init(){
 const initial=change;
 const fonts=document.fonts.load('700 38px '+serif,'归航灯塔').catch(()=>{});
 redraw(true,true);
 try{
  storage=await startVault();
  if(storage){
   const records=await storage.list();
   files=records.filter(f=>f.id!=='draft').map(f=>({...f,key:cardKey(f.state)})).sort((a,b)=>b.created-a.created);
   const draft=records.find(f=>f.id==='draft');
   if(draft?.state&&initial===change){
    state={...fresh(),...draft.state};snapshot=key(state);redraw(true,true);
   }else indicators();
  }
 }catch{storage=null}
 await fonts;
 drawBack(true);redraw(true);
}
init();


function readEdition(start) {
 modal('读画札记','readFolio');
 let index=start-FOLIO_FIRST, focus=0, marks=true, imageNo=-1;
 const layout=node('div','reading');
 const field=node('figure','folioFigure'), visual=node('div','folioVisual');
 const img=node('img');img.decoding='async';img.width=1024;img.height=1536;
 const svgTag=(name)=>document.createElementNS('http://www.w3.org/2000/svg',name);
 const axes=svgTag('svg');axes.setAttribute('viewBox','0 0 100 150');axes.setAttribute('aria-hidden','true');
 const figcap=node('figcaption');
 const see=btn('隐藏标线',null,'inklink',()=>{
  marks=!marks;drawMarks();
 });
 const org=node('a','inklink','保存原画');
 org.title='保存完整画面（WebP，1024 × 1536）';
 visual.append(img,axes);figcap.append(see,org);field.append(visual,figcap);
 const essay=node('div','folioEssay');
 const identity=node('header','folioIdentity');
 const label=node('p','folioEyebrow'), title=node('h3','folioTitle'), sub=node('p','folioSub');
 identity.append(label,title,sub);
 const tabs=node('div','readingTabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','观察角度');
 const lenses=PERSPECTIVES.map((perspective,i)=>{
  const b=btn(perspective.name,null,'',()=>{if(i!==focus){focus=i;drawStudy()}});
  b.title=perspective.question;b.setAttribute('aria-controls','studyDetail');tabs.append(b);return b;
 });
 const detail=node('div','studyDetail');detail.id='studyDetail';detail.setAttribute('aria-live','polite');
 const insight=node('h4'), copy=node('p'), source=node('a','inklink studySource');
 source.target='_blank';source.rel='noopener noreferrer';
 detail.append(insight,copy);
 essay.append(identity,tabs,detail,source);
 layout.append(field,essay);
 content.append(layout);
 const pagination=node('div','folioPage');
 const prev=btn('上一幅','left','minor',()=>go(index-1));
 const count=node('span');count.setAttribute('aria-live','polite');
 const next=btn('下一幅','right','minor',()=>go(index+1));
 const apply=btn('用这张版画','check','primary',()=>{
  selectScene(index+FOLIO_FIRST);close();
 });
 pagination.append(prev,count,next);foot.append(pagination,apply);
 function go(n){
  index=(n+folio.length)%folio.length;drawStudy();
 }
 function drawStudy(){
  const p=folio[index], [claim,body]=p.study[focus];
  if(imageNo!==index){
   imageNo=index;
   img.src=artFile(p);img.alt=p.alt;
   org.href=artFile(p);org.download=p.title+'.webp';
  }
  layout.style.setProperty('--folio-accent',p.inks[0]);
  label.textContent='F O L I O  /  '+String(p.order).padStart(2,'0');
  title.textContent=p.title;
  sub.textContent=p.style+' · '+p.styleEn;
  count.textContent=p.order+' / '+folio.length;
  count.setAttribute('aria-label','第 '+p.order+' 幅，共 '+folio.length+' 幅');
  insight.textContent=claim;copy.textContent=body;
  source.textContent='延伸：'+p.source[0];source.href=p.source[1];
  lenses.forEach((b,i)=>active(b,i===focus));
  drawMarks();
 }
 function drawMarks(){
  see.textContent=marks?'隐藏标线':'显示标线';see.setAttribute('aria-pressed',String(marks));
  axes.replaceChildren();axes.hidden=!marks;
  if(!marks)return;
  const [,,route,points]=folio[index].study[focus];
  const add=(tag,attrs,text='')=>{
   const el=svgTag(tag);for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
   if(text)el.textContent=text;axes.append(el);return el;
  };
  for(const [color,width,dash] of [['#151824b0',1.35,''],['#fff9db',.68,'1.75 .85']]){
   add('path',{d:route,fill:'none',stroke:color,'stroke-width':width,'stroke-dasharray':dash,'stroke-linecap':'round','stroke-linejoin':'round'});
  }
  for(const [j,[x,y]] of points.entries()){
   add('circle',{cx:x,cy:y,r:2.4,fill:'#fff8dc',stroke:'#141e29c0','stroke-width':.45});
   add('text',{x,y:y+1.09,'text-anchor':'middle',fill:'#172639','font-size':2.9,'font-weight':700},String(j+1));
  }
 }
 drawStudy();
}

