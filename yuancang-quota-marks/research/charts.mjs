import {chapters} from './manual-data.mjs'
// Coordinates in the report's original 595 × 842 point page space.
const captions=[
 "按收藏或编目机构汇总 659 件弘治本朝六字款瓷器，借展藏品计入出借机构。",
 "横轴为口径，纵轴为器高，单位均为厘米。实心圆代表台北故宫藏品，空心菱形代表其他馆藏品。图中共计 641 件。",
 "按器高和口径分为五组，列出各组的样本量和尺寸中位数。另有 18 件未参与分组。",
 "对照文献列出的十六个品种与馆藏器物。部分器物可供多个品种参照，各行件数不累加。",
 "按行查看同一釉彩下的器型构成，按列比较同一器型的釉彩差异。",
 "将 13 件小碗与 4 件茶钟按釉彩、纹饰分列，比较器高与口径的重合范围。",
 "四件黄釉盘的尺寸以厘米计，横线表示原始记录未列出该项尺寸。",
 "将六字款整体的高度和宽度分别除以内圈直径，再按尺寸组比较中位数。",
 "对照馆号、器名与馆方断代。器物所署年款与馆方判断的制作年代可能不同。",
 "依制作年代排列后仿款器物，列出编目机构、馆号与款识。",
 "以 7 件明弘治龙纹碗的尺寸范围为参照，逐件比较清代龙纹碗的器高、口径与足径。",
 "两件弗利尔藏盘与台北故宫藏盘器高均为 4.4 厘米，口径相差 0.5 厘米。",
 "按器类和纹饰列出九组器物的数量，末列为台北故宫以外的馆藏件数。",
 "在 2 至 9 组的方案中，分为 5 组时平均轮廓系数最高，为 0.7434。",
 "改变参与计算的样本范围，比较最优组数、平均轮廓系数和调整兰德指数。"
]
const manualNotes=[
 "从字数、字体、排列和边框等七个维度观察年号款，末列说明各项特征的鉴定意义。",
 "按款识查找字数、字体、排列、边框、呈色材料和常见款位。",
 "将永乐款歌诀逐句拆开，结合右栏解说辨认款字特征。",
 "按寄托对象查找主要仿写朝代、常见形态和识别要点。",
 "逐字比较宣德本朝写法与后仿款常见偏差。",
 "对照歌诀与解说，观察宣德款各字的结构和笔画。",
 "按仿写时期查找宣德款的典型形态及辨识线索。",
 "汇总成化六字款的形式特征，各项可查原始出处。",
 "将不同传本的歌诀并列，便于查找措辞差异及出处。",
 "逐字列出本朝写法，结合末栏区分鉴定依据和容易误判的细节。",
 "按鉴定要素比较郎窑仿品和成化本朝鸡缸杯。",
 "结合逐句解说，观察成化“天”字款的运笔和字形。",
 "并列两个传本的歌诀全文，便于核对原句及来源。",
 "从字数、字体和布局等方面归纳弘治六字款，附各项出处。",
 "对照吕成龙与叶佩兰对“弘”“治”二字笔画特征的描述。",
 "按分类维度比较正德款的常见形式与著录依据。",
 "并列三种传本的歌诀全文，便于核对异文。",
 "逐字观察正德本朝写法，并核对相应的误判风险。",
 "汇总嘉靖年款的书写形式和文献出处。",
 "将单字写法与整体布局分开观察，末栏列出后期变化。",
 "以同一布局要素为参照，横向比较成化与嘉靖款。",
 "按图号查找器名和尺寸，结合款识了解各件器物的鉴定用途。",
 "按分类维度整理万历六字款的特征及出处。",
 "按时期比较款识变化，结合出处核对分期依据。",
 "从各字写法读到整体布局，末栏列出出处和误判风险。",
 "梳理康熙六字款的常见形式，附相关出处。",
 "逐字列出康熙六字楷书款的本朝写法与辨识依据。",
 "依早、中、晚三期整理康熙款识及相关特征。",
 "汇总“康熙御制”四字款的书写形式及其出处。",
 "按器类查阅款识形态和可供对照的标准器线索。",
 "按维度列出雍正六字楷书款的特征和出处。",
 "逐项对照康熙、雍正两朝的楷书写法。",
 "按维度查阅雍正篆书款的写法和文献依据。",
 "比较雍正四字款的不同形态及其常见品种、款位。",
 "汇总乾隆六字篆书款的常见形式及文献出处。",
 "逐字观察乾隆本朝篆书款，结合末栏核对辨别要点。",
 "以标准器为参照，比较七种规矩年款的写法。",
 "按类型查找乾隆四字楷书款与器物品种、款位的关系。",
 "按类型查找乾隆四字篆书款与器物品种、款位的关系。",
 "按被仿对象查阅明代寄托款的仿写时期、形态和识别要点。",
 "对照清代及民国后仿款的被仿对象与仿写时期。",
 "按常见问题查找断代依据，结合章节原文核对不同观点。"
]
const original=[
 [2,167,542,'各收藏机构的器型统计'],
 [5,165,456,'器高与口径散点图'],
 [5,482,645,'五组器物的尺寸中位数'],
 [6,166,605,'弘治御窑文献品种与馆藏对照'],
 [7,167,577,'釉彩与器型交叉统计'],
 [10,380,516,'小碗与茶钟的尺寸范围'],
 [12,536,690,'黄釉盘的器高、口径与足径'],
 [15,412,600,'六字款在双圈内的高宽占比'],
 [16,419,582,'弘治年款与器物断代'],
 [17,190,435,'后仿弘治款器物编年'],
 [19,370,534,'明清龙纹碗尺寸对照'],
 [20,496,608,'后仿款盘的尺寸对照'],
 [21,241,505,'器型与纹饰分组统计'],
 [22,166,230,'各分组方案的轮廓系数'],
 [22,284,522,'尺寸聚类复算结果']
].map(([no,top,end,title],i)=>({id:'hz'+i,description:captions[i],no,top,end,title}))
const manual=[]
chapters.forEach(([,parts],c)=>parts.forEach(([type,rows],j)=>{
 const label=parts[j-1]?.[1]
 if(type!=='table'||typeof label!=='string'||!/^(表 |附表)/.test(label))return
 const [code,...title]=label.split('　')
 manual.push({description:manualNotes[manual.length],id:'t'+c+'-'+j,no:c+1,code,title:title.join('　')||code,rows,part:j})
}))
const chartKey=topic=>'yuancang.charts.v1.'+topic
export const chartAddress=(topic,r)=>r.src||'./?topic='+topic+'&chart='+r.id+(r.hidden?'&preview=1':'')
export const chartSource=(topic,r)=>!r.no?'专题图表':'第 '+r.no+(topic==='MK'?' 章':' 页')+(r.code?' · '+r.code:'')
export function chartList(topic,all=false){
 const defaults=topic==='HZ'?original:topic==='MK'?manual:[]
 let edits={}
 try{edits=JSON.parse(localStorage.getItem(chartKey(topic))||'{}')}catch{}
 const items=new Map(defaults.map(r=>[r.id,r]))
 for(const r of Object.values(edits))items.set(r.id,{...items.get(r.id),...r})
 return [...items.values()].map(r=>r.src?{...r,rows:null}:r).filter(r=>!r.deleted&&(all||!r.hidden)).sort((a,b)=>(a.no||0)-(b.no||0))
}
export function updateChart(topic,id,patch){
 const key=chartKey(topic),edits=JSON.parse(localStorage.getItem(key)||'{}')
 edits[id]={...edits[id],...patch,id}
 try{localStorage.setItem(key,JSON.stringify(edits))}catch{throw Error('本地存储空间不足，请选择较小的图片。')}
}
export function chartArt(r,e){
 if(r.src)return '<img style="display:block;width:100%;height:auto" alt="'+e(r.title)+'" src="'+e(r.src)+'">'
 if(r.rows)return '<span class="chart-paper">'+r.rows.slice(0,4).map(row=>'<span>'+row.slice(0,3).map(([s])=>'<i>'+e(s.slice(0,9))+'</i>').join('')+'</span>').join('')+'</span>'
 return '<span style="display:block;overflow:hidden;position:relative;aspect-ratio:536 / '+(r.end-r.top)+'"><img alt="'+e(r.title)+'" style="display:block;position:absolute;max-width:none;width:111.01%;left:-5.5%;height:auto;top:'+(-100*r.top/(r.end-r.top))+'%" src="research/pages/'+r.no+'.jpg"></span>'
}
