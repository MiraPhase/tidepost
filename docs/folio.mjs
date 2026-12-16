/** Reference editions for Five Ways of Seeing.
 * Stable card IDs: 0–3 coast, 4 the owner's photo, 5–9 folio.
 */
export const FOLIO_FIRST = 5;
export const PERSPECTIVES = [
 {name:'线条', question:'视线从哪里走？'},
 {name:'构图', question:'什么压得住画面？'},
 {name:'用色', question:'哪里最先抓住你？'},
];
export const folio = [
 {
  key:'iris', name:'鸢尾', title:'月下鸢尾', en:'Irises by Moonlight',
  style:'新艺术运动', styleEn:'Art Nouveau', seal:'花语', stamp:5, town:'月下花房',
  alt:'月照温室里女子执白鸢尾，卷曲的藤蔓与紫花编织成边框。',
  motto:'沿着花茎，读一条长线。',
  inks:['#413751','#757d57','#c2ac82'], mat:'#e6dfcf',
  lines:['想留给你一枝鸢尾，不为纪念哪天，只因为它开得好。','夜里路过一间花房，灯还亮着。看了半天，最后想起来该往哪走。','这几天没什么大事。只是我下意识把好看的东西都拍了两份。'],
  source:['大都会艺术博物馆 · Art Nouveau','https://www.metmuseum.org/essays/art-nouveau'],
  study:[
   ['沿着花茎走一圈','从左下细藤开始，沿裙摆和手臂往上。发梢、花茎与窗框的线看似来自不同物件，却在重复相近的回旋。','M10 144 C29 124 21 109 39 95 S63 78 62 61 C61 48 54 51 48 42 M9 143 Q0 112 11 94 C21 82 27 87 28 101 M67 53 Q95 35 84 18 Q72 4 57 16',[[39,95],[67,53]]],
   ['边框也是画面','四边的花藤不是一个外加相框。它们从边缘长进画面，时而遮住衣裙，时而接住头发，内外之间有来回。','M8 8 H92 Q96 8 96 13 V137 Q96 143 90 143 H10 Q4 143 4 136 V15 Z M20 105 Q45 94 35 65 M76 126 Q56 114 54 100',[[15,14],[25,108]]],
   ['暖色只留给月与脸','紫花与灰绿衣裙铺出低饱和的底色。月盘与面庞的暖亮隔着一小段，像两处互相照亮的留白。','M60 15 A19 19 0 1 1 59.9 15 Z M35 39 Q40 23 52 39 Q55 55 44 56 Q34 53 35 39',[[72,20],[46,43]]],
  ],
 },
 {
  key:'balance', name:'几何', title:'几何平衡', en:'Geometric Balance',
  style:'包豪斯', styleEn:'Bauhaus', seal:'均衡', stamp:1, town:'方圆邮局',
  alt:'浅底网格上的半圆、红色矩形和蓝色斜线互相支撑。',
  motto:'不对称，也可以平衡。',
  inks:['#15244e','#c53425','#dfb13d'], mat:'#eee2c7',
  lines:['生活不必摆得事事对称，站稳就行。今天把一个下午留给了自己。','我试着把桌面清空了。只剩一盏灯、半杯水，和一件想认真做完的小事。','本来想写很多，最后觉得三句就够了。第一句是：好久不见。'],
  source:['包豪斯档案馆 · 基础教学','https://www.bauhaus.de/en/discover/article/bauhaus-knowledge-in-a-nutshell/'],
  study:[
   ['斜线让静物动起来','方格把眼睛安在水平和垂直线上。蓝线从左下切到右侧，扫过红矩形底角，把原本各自静立的形状拖进同一个斜向。','M2 146 L99 52 M8 30 H91 M8 59 H91 M32 10 V140 M70 10 V140',[[59,95],[84,67]]],
   ['不用居中，也能站稳','左上黑半圆很重，却被边缘切走了一半。看右下的黄半圆和三根横线，它们在另一头托住了视觉重量。','M2 8 C49 8 50 68 2 79 M36 133 H91 M37 119 A30 26 0 0 1 93 121',[[15,34],[64,109],[70,134]]],
   ['同样是原色，分工不一样','红色是一整块竖面，黄色压低在纸面一角，蓝色只占一根细线。不是哪种颜色天然更重，而是颜色、面积、位置一起起作用。','M51 28 H76 V92 H51 Z M39 118 A28 25 0 0 1 92 118 Z M4 145 L97 54',[[63,49],[69,109],[85,64]]],
  ],
 },
 {
  key:'factory', name:'晨班', title:'工厂晨班', en:'The Morning Shift',
  style:'俄国构成主义', styleEn:'Russian Constructivism', seal:'清晨', stamp:4, town:'天光厂区',
  alt:'朝上斜切的红黑字块与灰阶工人和厂房照片拼接。',
  motto:'斜线把一张纸推向前。',
  inks:['#251d1b','#ae311d','#e1c7a5'], mat:'#e9dccc',
  lines:['你起得早，应该已经见过今天最干净的光了。','路上遇到一个刚下夜班的人，车窗里打了个盹。想和你说声辛苦。','事情挤成了一团。今天只挑出了一件，从早晨做到天黑，终于放下。'],
  source:['纽约现代艺术博物馆 · Rodchenko 与照片拼贴','https://www.moma.org/collection/works/16455'],
  study:[
   ['一条斜线上有不止一块东西','文字横条、建筑桁架、工人的视线，大致走同一个上扬方向。顺着它看过去，拼在一页的照片和图形就有了同一股劲。','M2 71 L97 3 M4 90 L96 28 M3 133 L48 85 M61 44 L78 30',[[21,56],[73,33],[18,111]]],
   ['先撞见人，再看见工厂','最前方的手占得很大，脸挤在右上；底部工人却缩得很小。剪贴的尺度差在告诉你，谁是这张海报的第一句话。','M10 125 Q57 123 83 98 Q91 91 97 94 M50 53 Q56 29 73 30 Q90 34 86 51 M4 137 H93',[[69,45],[69,121],[32,143]]],
   ['红色是一个方向，不是一层滤镜','亮红只占纸面斜切处，与灰阶照片边界很硬。眯眼看，红黑斜带会先跳出来，人物的细节是下一拍才读到的。','M3 57 L79 3 L98 4 L94 55 L77 64 L79 37 L65 21 L38 43 L27 60 L4 74 Z',[[46,31],[74,83]]],
  ],
 },
 {
  key:'express', name:'特快', title:'午夜特快', en:'Midnight Express',
  style:'装饰艺术', styleEn:'Art Deco', seal:'启程', stamp:1, town:'午夜总站',
  alt:'拱顶、金色放射线与左右对称的流线型列车，引向中央塔楼。',
  motto:'速度在正中间，有一条轴。',
  inks:['#163436','#9f6530','#d0a054'], mat:'#eee0c5',
  lines:['午夜那班车的车窗会倒映站台。等它开出去，黑玻璃里才慢慢看见天。','票已经买好。总算有一件值得期待的事，可以倒着数日子。','到了给我发消息，不用写太多。报一个站名，或者发片窗外的光。'],
  source:['维多利亚与艾尔伯特博物馆 · Art Deco Printmakers','https://www.vam.ac.uk/articles/art-deco-printmakers'],
  study:[
   ['线从中心向外放射','车站穹顶是一个大拱。别急着看车，先顺着金线倒走，所有扇状明暗最后都回到拱顶后面那一点。','M49 50 L15 1 M50 50 L32 1 M50 50 L68 1 M50 50 L85 1 M3 90 Q20 49 50 49 Q80 49 97 90',[[50,51],[75,15]]],
   ['沿着中轴对折','楼尖、拱顶、车灯和轨道消失点落在同一条中线上。两边阶梯形楼群逐级抬高，让正面驶来的列车显得更有气势。','M50 5 V147 M7 59 L18 59 V49 H25 V37 H33 M93 59 H82 V49 H75 V37 H67 M4 146 L50 103 L96 146',[[50,17],[50,110]]],
   ['金色不是平涂，它在发光','暖金压在墨绿与黑上，最亮的一点是车头灯。上下拱门的金边次亮；远处建筑退成褐色，层次让画面有空间。','M42 110 A8 8 0 1 1 41.99 110 Z M14 91 Q50 47 86 91 M34 40 Q50 28 66 40',[[50,111],[26,72]]],
  ],
 },
 {
  key:'ferry', name:'渡船', title:'暮色渡船', en:'Ferry at Dusk',
  style:'浮世绘', styleEn:'Ukiyo-e', seal:'暮潮', stamp:0, town:'暮潮渡口',
  alt:'暮色河面、松枝和芦苇围出一艘载着两把纸伞的小渡船。',
  motto:'让长长的水面，慢下一秒。',
  inks:['#183747','#315c66','#c56f43'], mat:'#e4dfcf',
  lines:['天色晚了，先别急着回家。要么把今天最后那点亮光也一起看完。','河面很静，走近了才听见船桨的声响。很像有些事，等你停下来才听见。','希望你也有这样一个傍晚，没什么非做不可的，只把眼睛留给水面。'],
  source:['大都会艺术博物馆 · 日本风景木版画展览导览','https://www.metmuseum.org/exhibitions/listings/2019/kyoto-capital-artistic-imagination/exhibition-guide'],
  study:[
   ['松枝往里伸，船往外划','左上的松枝带着眼睛入画，芦苇也以相同方向伸出；船桨在另一头轻轻挑开。宽阔的横向水纹让这些斜向显得不急。','M2 10 Q27 21 44 33 M2 131 Q18 103 40 99 M13 139 Q28 117 56 119 M55 104 Q81 105 96 98 M92 80 L98 104',[[31,24],[93,92]]],
   ['主体不在正中央','近景松枝从边缘截进来，远山压成一条低线。渡船小，偏右，但水面没有别的高对比细节和它抢位置。','M6 72 Q50 69 95 72 M25 103 Q64 112 98 100 M1 10 Q25 17 39 35 M1 138 Q19 116 48 108',[[8,39],[70,101],[73,69]]],
   ['暖天冷水，把傍晚留住','天空是橙和浅蓝的柔和过渡，水面突然换成深蓝。纸伞留了浅面的颜色，借一点天光，把视线带回小船上。','M16 52 Q54 51 96 54 M12 78 Q58 76 94 81 M41 88 Q54 72 68 79 M65 91 Q74 79 80 79',[[67,55],[78,79],[55,82]]],
  ],
 },
];
folio.forEach((p,i)=>{p.order=i+1;p.series='folio'});
export function isFolio(id) {
 return Number.isInteger(id) && id>=FOLIO_FIRST && id<FOLIO_FIRST+folio.length;
}
export function editionVariant(id) {
 return isFolio(id)?'folio':id===4?'photo':'coast';
}
export function artFile(plate,small=false) {
 return './art/'+(plate.series==='folio'?'folio/':'')+(small?'mini/':'')+plate.key+'.webp';
}
export function nextInSeries(index,random=Math.random) {
 const start=isFolio(index)?FOLIO_FIRST:0, count=isFolio(index)?folio.length:4;
 const current=index>=start&&index<start+count?index-start:count-1;
 return start+(current+1+Math.floor(random()*(count-1)))%count;
}
/** Uniform height fit; never crop the reference artwork. */
export function folioMount(bordered) {
 const height=bordered?1080:1260;
 return {x:bordered?91:0, y:(1260-height)/2, w:height*2/3, h:height, text:934, limit:760};
}

