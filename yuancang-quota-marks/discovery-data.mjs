export const arts={
 peach:{id:'peach',title:'九桃天球瓶',period:'清',order:1644,author:'',image:'assets/museum/met-53774-hd.webp',accession:'',url:'https://www.metmuseum.org/art/collection/search/53774',ratio:1501/2000},
 chicken:{id:'chicken',title:'鸡缸杯',period:'明',order:1368,author:'',image:'assets/museum/met-42515-hd.webp',accession:'',url:'https://www.metmuseum.org/art/collection/search/42515',ratio:2000/1554},
 pines:{id:'pines',title:'四松山水图',english:'Landscape with Four Pines',period:'年代待考',periodNote:'馆藏断代：明或清',order:9999,author:'仿沈周风格',image:'assets/discovery/met-51856.jpg',accession:'68.212.1',url:'https://www.metmuseum.org/art/collection/search/51856',ratio:1.32},
 enjoy:{id:'enjoy',title:'赏松图',english:'Enjoying the Pines',period:'明',order:1368,author:'佚名，仿沈周',image:'assets/discovery/met-45793.jpg',accession:'1989.363.65',url:'https://www.metmuseum.org/art/collection/search/45793',ratio:2.38},
 strange:{id:'strange',title:'天台奇松图',english:'The strange pines of Mount Tiantai',period:'清',order:1644,date:'1687',author:'戴本孝',image:'assets/discovery/met-41488.jpg',accession:'1991.256',url:'https://www.metmuseum.org/art/collection/search/41488',ratio:.49},
 poems:{id:'poems',title:'五首诗扇面',english:'Five poems',period:'清',order:1644,date:'约1700年',author:'石涛（朱若极）',image:'assets/discovery/met-49174.jpg',accession:'1989.363.152',url:'https://www.metmuseum.org/art/collection/search/49174',ratio:2.2},
};
export const themeConfigs={
 motifs:{title:'陶瓷纹饰库',short:'纹饰',intro:'从一处纹样，走近一件器物。',cover:arts.peach.image,groups:['花果纹','禽鸟纹'],filters:['朝代','纹饰主题'],keywords:['桃实','枝叶','禽鸟'],path:'陶瓷纹饰'},
 painting:{title:'画谱',short:'画谱',intro:'在山水之间，细看画面的构成。',cover:arts.pines.image,groups:['松树','山石'],filters:['朝代','画面元素'],keywords:['松树','山石'],path:'绘画元素'},
 writing:{title:'书谱',short:'书谱',intro:'从字形与行间，观察书写的节奏。',cover:arts.poems.image,groups:['扇面书写','字形局部'],filters:['朝代','书写部位'],keywords:['扇面','字形','行间'],path:'书写图像'},
};
export const fragments=[
 ['m1','motifs','peach','桃实与枝叶','花果纹',[.25,.37,.50,.34],'粉彩 · 花果'],
 ['m2','motifs','peach','枝叶的穿插','花果纹',[.33,.28,.40,.28],'粉彩 · 枝叶'],
 ['m3','motifs','peach','桃实纹饰','花果纹',[.18,.48,.50,.25],'粉彩 · 桃实'],
 ['m4','motifs','chicken','杯身禽鸟纹','禽鸟纹',[.20,.42,.60,.29],'斗彩 · 禽鸟'],
 ['m5','motifs','chicken','杯壁纹饰局部','禽鸟纹',[.30,.45,.43,.25],'斗彩 · 器壁'],
 ['p1','painting','enjoy','松树与山石','松树',[.35,.05,.60,.90],'水墨 · 松树'],
 ['p2','painting','pines','松树的姿态','松树',[.10,.12,.65,.75],'松树 · 山水'],
 ['p3','painting','strange','奇松树干','松树',[.18,.06,.70,.40],'水墨 · 树干'],
 ['p4','painting','strange','山石与坡岸','山石',[.10,.40,.80,.35],'水墨 · 山石'],
 ['p5','painting','enjoy','石与林木','山石',[.02,.15,.45,.80],'山石 · 林木'],
 ['w1','writing','poems','扇面布局','扇面书写',[.02,.02,.96,.96],'楷书 · 扇面'],
 ['w2','writing','poems','字形与行间','字形局部',[.29,.12,.42,.65],'楷书 · 字形'],
 ['w3','writing','poems','行列的疏密','字形局部',[.50,.10,.40,.60],'楷书 · 行间'],
].map(([id,theme,art,title,group,box,tags])=>({id,theme,art,title,group,box,tags}));
export const books=[
 {id:'pine',title:'松石图像选',pages:3,images:3,category:'书画',description:'在山水作品中观察松树、山石与构图。'},
 {id:'writing',title:'书写图像选',pages:2,images:2,category:'书画',description:'从扇面书写观察字形与行间布局。'},
 {id:'ceramics',title:'陶瓷纹饰图像选',pages:3,images:3,category:'陶瓷',description:'从完整器形走近花果与禽鸟纹饰。'},
 {id:'porcelain-forms',title:'陶瓷器形图像选',pages:2,images:2,category:'陶瓷',description:'从馆藏图像观察瓷器形制与比例。'},
 {id:'porcelain-details',title:'陶瓷装饰图像选',pages:2,images:2,category:'陶瓷',description:'观察瓷器上的禽鸟及装饰。'},
 {id:'painting-pines',title:'山水松林图像选',pages:2,images:2,category:'书画',description:'在山水画中观察松林与山石。'},
 {id:'calligraphy-fan',title:'扇面书写图像选',pages:2,images:2,category:'书画',description:'观察扇面书写的章法。'},

];
export const richStories=[
 {id:'reading-images',title:'图录阅读｜从整体走向局部',label:'图文',summary:'阅读图录时，先看完整器形，再将视线移向纹饰与细节。',cover:arts.peach.image,blocks:[{type:'text',text:'图录提供了观察器物的另一种路径。完整器形帮助理解比例与结构，局部图像则让枝叶、花果和笔触变得清晰。'},{type:'image',art:'peach',caption:'九桃天球瓶 · 馆藏资料图像'},{type:'text',text:'比较不同图片前，可以先核对图像来源、馆藏编号及拍摄部位；文字描述与图片应互相参照。'},{type:'image',art:'chicken',caption:'鸡缸杯 · 馆藏资料图像'}]},
 {id:'moving-images',title:'影像观察｜器形与装饰',label:'视频 · 图文',summary:'用影像切换观察视角，再回到清晰的资料图像。',cover:arts.chicken.image,blocks:[{type:'text',text:'从整体到局部，图像的切换让观察更连贯。以下影像由公开馆藏图像编排，便于对照器形与装饰。'},{type:'video',src:'assets/discovery/ceramics.webm',poster:arts.peach.image,caption:'元藏图像编选 · 馆藏图像观察'},{type:'image',art:'peach',caption:'纹饰随器身延展，需结合完整器形观察。'},{type:'text',text:'文中器物均为馆藏资料图像，藏品著录以原馆藏机构记录为准。'}]},
];
