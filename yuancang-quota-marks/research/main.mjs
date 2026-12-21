import {manualPDF} from './reader-index.mjs'
import {catalogCategories,readCatalogCategories} from './catalog-categories.mjs'
import {chartList,chartArt,chartSource} from './charts.mjs'
import {chapters} from './manual-data.mjs'
import {sizes} from './media-sizes.mjs'
import {books} from '../discovery-data.mjs?v=20261205'
export function installResearch({collectionCard,openCollection,pages,actions,titles,navigate,render,toast,ui,btn,icon,esc:e,ensureLogin,accessWall,sheet,openModal,closeModal,account}){
const {groups,objects:O,records:R,pages:P}=window.YZAtlas
const G=Object.fromEntries(groups.map(g=>[g.g,g])),A=Object.fromEntries(R.map(a=>[a.key,a])),screen=document.querySelector('#screen')
const title='大明弘治年制款瓷器',plate='imO1392361.jpg'
const oldReview=actions['review-page']
const t=()=>ui.rr, fresh=x=>({tab:'',q:'',f:{},limit:20,...x})
const member=()=>account().logged&&account().member
const pageCap=10, itemCap=20
const go=(name,x={})=>{
 const resume=()=>go(name,x)
 if(!ensureLogin({kind:'research',label:['catalog','volume'].includes(name)?'收藏图录':'收藏研报',resume}))return
 if(!member()){
  if(name==='chart')return accessWall('chart',resume)
  if(name==='parallel')return accessWall('study',resume)
  if(name==='excerpt'&&(x.manual?guideThemes:themes)[x.topicIndex][3]>pageCap)return accessWall('report',resume)
 }
 return navigate(name,false,fresh(x))
}
const paint=(top=false)=>{let y=screen.scrollTop;render();screen.scrollTop=top?0:y}
const img=(name,alt='',c='')=>`<img alt="${e(alt)}" class="${c}" loading="lazy" src="research/${/^(pages|manual|guide-pages)\//.test(name)?'':'media/'}${e(name)}">`
const b=(txt,cmd,value='',c='')=>btn(txt,'rr',c,`data-cmd="${cmd}" data-v="${e(value)}"`)
const svg=(path,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`
const arrow=svg('M8 5l7 7-7 7',15), bookmark=svg('M6 3h12v18l-6-4-6 4z'), filter=svg('M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m5 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0'), zoom=svg('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6M7 10h6m-3-3v6')
const fmt=n=>n.toLocaleString('zh-CN'),num=n=>('0'+n).slice(-2)
const saved=()=>account().researchSaved||[]
const saveItem=id=>{if(!ensureLogin({kind:'rrsave',id}))return
let s=saved(),has=s.includes(id);account().researchSaved=has?s.filter(v=>v!==id):[id,...s];paint();toast(has?'已取消收藏':'已加入我的收藏')}
const heart=id=>b(bookmark+(saved().includes(id)?'已收藏':'收藏'),'save',id,'rr-heart '+(saved().includes(id)?'is':''))
const section=(label,tail='')=>`<div class="rr-head"><h3>${label}</h3>${tail}</div>`
const block=(k,v)=>v&&v!=='—'?`<div class="rr-kv ${String(v).length>19?'long':''}"><small>${e(k)}</small><div>${e(v)}</div></div>`:''
const box=x=>`<div class="rr-box">${x}</div>`
const wrap=x=>`<div class="rr">${x}</div>`
const uniq=arr=>[...new Set(arr.filter(Boolean))]
const match=(values,q=t().q)=>{const text=values.join(' ').toLowerCase().replaceAll('製','制');return q.toLowerCase().trim().replaceAll('製','制').split(/\s+/).every(word=>text.includes(word))}
const qualify=g=>uniq(g.q.split(' · ')).join(' · ')
const searches=hint=>`<form class="rr-search" id="rrForm">${icon('search')}<input type="search" name="keyword" aria-label="${hint}" placeholder="${hint}" value="${e(t().q)}" autocomplete="off"><button type="submit">搜索</button></form>`
const tabs=arr=>`<div class="rr-tabs">${arr.map(([k,v])=>b(v,'tab',k,t().tab===k?'on':'')).join('')}</div>`
const filters=(txt,extra='')=>`<div class="rr-bar"><small>${txt}</small>${extra}${b(filter+'筛选'+(Object.keys(t().f).length||''),'filters','','rr-filter')}</div>`+chips()
const chips=()=>`<div class="rr-chips">${[...(t().q?[['q',t().q]]:[]),...Object.entries(t().f)].map(([k,v])=>b(e(v)+' ×','remove',k)).join('')}</div>`
const more=n=>!n?`<div class="empty">${icon('search')}<h3>没有匹配的内容</h3>${b('清空搜索与筛选','clear','','secondary gap')}</div>`:n>t().limit?b('加载更多 · 还有 '+fmt(n-t().limit)+' 项','more','','rr-more'):'<p class="rr-end">已显示全部</p>'
const previewLimit=n=>member()?n:Math.min(n,itemCap)
const previewSet=rows=>member()?rows:rows.slice(0,itemCap)
const previewNotice=(shown,total)=>shown===total?'':'<section class="access-end"><strong>'+(shown?'当前仅显示预览范围内的藏品':'预览范围内未找到匹配藏品')+'</strong><p>共匹配 '+fmt(total)+' 件，订阅会员可查看全部结果</p>'+btn('订阅会员','access-subscribe','primary small')+'</section>'
const listFooter=n=>{
 if(member()||n<itemCap)return more(n)
 const text=n>itemCap?'订阅会员，浏览全部 '+fmt(n)+' 件藏品及详情':'订阅会员，查看藏品详情'
 return '<section class="access-end"><strong>已预览 '+itemCap+' 件藏品</strong><p>'+text+'</p>'+btn('订阅会员','access-subscribe','primary small')+'</section>'
}
const groupRow=(g,mini=false)=>b(`${g.cover?img(g.cover,g.title):`<span class="rr-book k${g.kind}"><i>${g.kind}</i></span>`}<div><small>${g.kind}　·　${fmt(g.n)} 件</small><strong>${e(g.title)}</strong><p>${e(g.m)}</p><p>${e(qualify(g))}</p></div>${arrow}`,'group',g.g,'rr-group'+(mini?' mini':''))
actions['review-page']=el=>['catalog','exclusive'].includes(el.dataset.page)?go(el.dataset.page):oldReview(el)
actions.catalog=()=>go('catalog')
actions.exclusive=()=>go('exclusive')
Object.assign(titles,{catalog:'收藏图录',volume:'图录详情',exclusive:'AI收藏研报',issue:'研报详情',guide:'研报详情',chapter:'款识鉴定手册',lookup:'款识速查表',study:'逐件图录',reading:'阅读报告',parallel:'器物对读',magnify:'大图浏览'})
titles.breakdown='样本分布'
titles.charts='专题图表'
titles.excerpt='专题选读'
titles.chart='图表详情'
const featuredOrder=['005789','016398','004641','015692','003772','005039','014368','008413','016897','009453','011457']
for(let g of groups){if(g.ids.filter(i=>O[i][5]).length<6)continue;let first=g.ids.shift()
let score=i=>featuredOrder.includes(O[i][6])?featuredOrder.indexOf(O[i][6]):100
g.ids.sort((a,b)=>score(a)-score(b));g.ids.unshift(first)}
const groupTypes=['书籍','展览','旧藏']
const picks=[
 ['ea9cdc09395a503e54355305','无限蓝','220 235 240'],
 ['3e15e7ed0e0ac495d40e0775','故宫瓷器录','226 232 235','第二辑 · 明（乙）上编'],
 ['a2231647860542a96a0c269c','布伦戴奇收藏','229 235 223'],
 ['88fdabf1866bf1db81564ad2','吴彬的绘画世界','243 235 215'],
 ['0183367c6b6751451cc39371','成化瓷器特展图录','244 236 212']
].map(([id,name,tint,edition])=>({g:G[id],name,tint,edition}))
function lead(){
 const cards=picks.map(({g,name,tint,edition},i)=>btn(
  `<img src="research/media/${e(g.cover)}" alt="" draggable="false"><span><em>策展选读　/　${g.kind}</em><strong>${name}</strong><small>${edition||e(g.m)} · ${fmt(g.n)} 件</small><i>查看图录 ${svg('M3 12h17m-6-6 6 6-6 6',16)}</i></span>`,
  'rr','rr-lead',`style="--tint:${tint}" data-cmd="group" data-v="${g.g}" aria-label="${i+1} / 5，${e(g.title)}，查看图录"`)).join('')
 const dots=picks.map(({g},i)=>`<button type="button" aria-label="切换至${e(g.title)}" aria-current="${i===(t().slide||0)}" data-slide="${i}"></button>`).join('')
 return `<section class="rr-carousel" aria-label="策展选读" aria-roledescription="轮播图"><div class="rr-track">${cards}</div><div class="rr-dots">${dots}</div></section>`
}
let rotation
function mountCatalog(){
 clearTimeout(rotation)
 const root=screen.querySelector('.rr-carousel')
 if(!root)return
 const track=root.querySelector('.rr-track'),dots=[...root.querySelectorAll('[data-slide]')],state=t()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const move=(i,instant=false)=>track.scrollTo({left:i*track.clientWidth,behavior:instant||reduced?'instant':'smooth'})
 const update=()=>{
  const active=Math.max(0,Math.min(dots.length-1,Math.round(track.scrollLeft/track.clientWidth)))
  state.slide=active
  dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===active)))
 }
 move(state.slide||0,true)
 track.addEventListener('scroll',update,{passive:true})
 const stop=()=>clearTimeout(rotation)
 const rotate=()=>{
  if(!root.isConnected)return
  if(!document.hidden&&!ui.modal&&!screen.scrollTop&&!root.matches(':hover,:focus-within')&&!screen.querySelector('input:focus')){
   const next=((state.slide||0)+1)%dots.length
   move(next,next===0)
  }
  rotation=setTimeout(rotate,6000)
 }
 if(!reduced)rotation=setTimeout(rotate,6000)
 root.addEventListener('pointerdown',stop)
 root.addEventListener('keydown',ev=>{
  if(!['ArrowLeft','ArrowRight'].includes(ev.key))return
  ev.preventDefault();stop()
  const i=((state.slide||0)+(ev.key==='ArrowRight'?1:-1)+dots.length)%dots.length
  move(i);dots[i].focus({preventScroll:true})
 })
 dots.forEach((d,i)=>d.addEventListener('click',()=>{stop();move(i)}))
 let start,drag=false
 track.addEventListener('pointerdown',ev=>{
  if(ev.pointerType!=='mouse'||ev.button!==0)return
  start={x:ev.clientX,left:track.scrollLeft}
 })
 track.addEventListener('pointermove',ev=>{
  if(!start||!ev.buttons)return
  const dx=ev.clientX-start.x
  if(!drag&&Math.abs(dx)>6){drag=true;track.setPointerCapture(ev.pointerId);track.classList.add('dragging')}
  if(drag)track.scrollLeft=start.left-dx
 })
 const finish=ev=>{
  if(!start)return
  if(drag){
   const delta=start.x-ev.clientX
   const dest=Math.round(start.left/track.clientWidth)+(Math.abs(delta)>34?Math.sign(delta):0)
   track.classList.remove('dragging');move(Math.max(0,Math.min(dest,dots.length-1)))
  }
  start=null;drag=false
 }
 track.addEventListener('pointerup',finish)
 track.addEventListener('pointercancel',finish)
}
const bookById=Object.fromEntries(books.map(k=>[k.id,k]))
function related(g){
 if(g.kind!=='书籍')return ''
 const name=g.title
 const id=/纹饰|彩瓷|彩釉|成化瓷|明（乙）|陶磁/.test(name)?'ceramics':
  /茶器|瓷器录|[陶瓷]|[Cc][ée]rami|[Pp]orcelain/.test(name)?'porcelain-forms':
  /山水|吴彬|绘画|画家/.test(name)?'painting-pines':
  /书法|法书|书写|书迹/.test(name)?'writing':''
 const book=bookById[id]
 return book?btn(icon('book')+'<span>相关书籍</span><strong>'+e(book.title)+'</strong>'+arrow,'book-open','rr-related',`data-id="${book.id}"`):''
}
pages.catalog=()=>{
 const {q,tab,f,limit}=t()
 const primary=readCatalogCategories()
 const list=groups.filter(g=>(!tab||g.kind===tab)&&(!f.category||primary[g.g]===f.category)&&(!f.m||g.m===f.m)&&(!q||match([g.title,g.m,g.q])||g.ids.some(i=>match(O[i].slice(0,2)))))
 list.sort((a,b)=>Number(!!b.cover)-Number(!!a.cover))
 const featured=!tab&&!q&&!f.m&&!f.category
 if(featured&&list[0]===picks[0].g)list.splice(3,0,list.shift())
 return wrap(searches('搜图录、机构、藏品或馆号')+tabs([['','全部'],...groupTypes.map(v=>[v,v])])+(featured?lead():'')+filters('共 '+list.length+' 组图录')+list.slice(0,limit).map(g=>groupRow(g)).join('')+more(list.length))
}

const rrTile=(src,name,sub,info,cmd,v)=>b(`${src?img(src,name):''}<div><strong>${e(name)}</strong><p>${e(sub)}</p><small>${e(info)}</small></div>${src?'':arrow}`,cmd,v,'rr-tile '+(!src?'rr-text':''))
function objTile(i,g){return collectionCard(catalogItem('o'+i,g),'o'+i,g)}
function volume(){
const {g,q,f,limit}=t(),v=G[g],matches=i=>{let o=O[i];return (!q||match(o.slice(0,5)))&&(!f.cat||o[2]===f.cat)}
const list=v.ids.filter(matches),shown=previewSet(v.ids).filter(matches)
const tail=shown.length<itemCap&&shown.length<list.length?previewNotice(shown.length,list.length):listFooter(list.length)
return wrap(`<div class="rr-paper"><div class="rr-head"><em>${v.kind}　/　${fmt(v.n)} 件</em>${heart('g'+g)}</div><h1>${e(v.title)}</h1><p>${e(v.m)}</p><small>${e(qualify(v))}</small>${sameTitleGroups(v)}${related(v)}</div>`+searches('在本图录中搜藏品或馆号')+filters('收录藏品 '+fmt(list.length)+' 件')+`<div class="card-grid">${shown.slice(0,previewLimit(limit)).map(i=>objTile(i,g)).join('')}</div>`+tail)
}
pages.volume=volume
function catalogLinks(ids,current){
 const links=uniq([current,...ids]).filter(id=>G[id])
 if(!links.length)return ''
 return section(current?'收藏图录':'相关收藏图录')+links.map(id=>groupRow(G[id],true)).join('')
}
function original(i,g){
const n=i%32,rows=window['YZSource'+n],host=document.getElementById('source'+i)
if(!host)return
if(!rows){
let script=document.createElement('script')
script.src='research/Source'+n+'.js';script.onload=()=>{script.remove();if(ui.page==='detail'&&t()?.g===g&&t().i===i)original(i,g)}
script.onerror=()=>{script.remove();host.innerHTML=b('未能读取原文 · 点击重试','source','','rr-link')}
host.innerText='正在读取原文…';document.head.append(script);return}
let proof=window['YZProof'+n][i].filter(x=>x[0]===g)
let chunks=rows[i].map(([v,k,txt])=>{
let refs=proof.filter(x=>x[1]===v&&x[2]===k).map(x=>x[3])
if(!refs.length)return ''
return '<div class="rr-original"><em>'+e(k)+'</em><p>'+txt.split(/\r?\n/).map(s=>{let v=e(s);for(let ref of uniq(refs))v=v.replaceAll(e(ref),'<mark>'+e(ref)+'</mark>');return v}).join('<br>')+'</p></div>'}).join('')
host.innerHTML=b('收起原文','collapse','','rr-link')+chunks}
const selector=()=>`<div id="source${t().i}">${b('查看完整著录','source','','rr-link')}</div>`
const guideRows=['007626','010258','016398','016889','002655','002657'].map(k=>A[k])
const themes=[
 ['005789','花果与填彩','同一题材的三种做法',8,P[7][2]],
 ['016398','双圈六字款','从器底观察布局',15,['016398',...P[14][2]]],
 ['002654','后仿与断代','康熙五彩碗六件',18,P[17][2]]
]
const guideThemes=[
 ['010258','弘治朝款识','黄釉碗上的六字款',45,['010258','007626','016398','016889']],
 ['016398','双圈与年款','青花团花龙纹盘',46,['016398','010258','016889']],
 ['002657','寄托款与仿款','清康熙浅青地花卉纹碗',170,['002657','002655']]
]
const topicKeys=ids=>uniq(ids).filter(key=>A[key])
function focusCards(manual){
 const topics=manual?guideThemes:themes
 return section('专题选读')+'<div class="rr-list">'+topics.map(([k,label,,page,ids],i)=>{
 const record=A[k],src=(!manual&&page===15)?record.base:record.pic
 const position=manual?'第 '+num(manualPDF.starts.filter(n=>n<=page).length)+' 章':'第 '+num(page)+' 页'
 return '<div class="rr-topic-row">'+b(img(src,record.name)+'<span>查看藏品</span>','researchPiece',k,'rr-topic-art')+
 b('<div><small>'+position+'</small><strong>'+label+'</strong><p>相关藏品'+topicKeys(ids).length+'件</p></div>'+arrow,'excerpt',i,'rr-focus')+'</div>'
 }).join('')+'</div>'
}
const selectedTopic=()=> (t().manual?guideThemes:themes)[t().topicIndex]
const excerptPath=()=> (t().manual?'guide-pages/':'pages/')+selectedTopic()[3]+'.jpg'
pages.excerpt=()=>{
 const [,title,subtitle,,ids]=selectedTopic()
 const keys=topicKeys(ids)
 const cards=keys.map(key=>collectionCard(studyItem('r'+key),'r'+key)).join('')
 const original=b(img(excerptPath(),title+' · 原文')+'<span>'+zoom+'</span>','excerptZoom','','rr-excerpt-page')
 return '<div class="rr rr-excerpt">'+original+
 section('相关藏品','<small>'+keys.length+' 件</small>')+
 '<div class="card-grid" aria-label="'+e(subtitle)+'相关藏品">'+cards+'</div>'+
 '<div class="rr-dock">'+b('阅读全文','fullReport','','primary')+'</div></div>'
}
const grp={A:'小盘碟',B:'中盘',C:'大盘',D:'小碗与茶钟',E:'以碗为主','-':'未分组'}
const sizeGroup=a=>grp[a.group]||grp['-']
const sample=R.filter(a=>a.tier==='A')
function tally(rows){
 return Object.fromEntries(['shape','style','motif','group'].map(field=>{
 const counts=new Map()
 for(const row of rows){
  const value=field==='group'?sizeGroup(row):row[field]
  counts.set(value,(counts.get(value)||0)+1)
 }
 if(field==='group')return [field,Object.values(grp).filter(k=>counts.has(k)).map(k=>[k,counts.get(k)])]
 return [field,[...counts].sort((a,b)=>b[1]-a[1])]
 }))
}
const normalStats=tally(sample),guideStats=tally(guideRows)
const unknownStyle='釉色未详'
// Use the classifications and comparisons recorded in the supplied sixteen-variety table.
const styleToKind={'青花':1,'黄地青花':2,'紫金釉':4,'褐釉':4,'绿彩':5,'描红':7,'三彩':10,'红绿彩':11,'黄釉':14,'外绿内黄':15}
const unlisted='未列入对照'
const kindName=Object.fromEntries(window.YZKinds.map(([n,label])=>[n,label]))
function kindOf(a){
 const key=a.style==='白釉'?(a.motif==='龙纹'?6:12):styleToKind[a.style]
 return kindName[key]||unlisted
}
const kindCounts=sample.reduce((counts,a)=>{
 const k=kindOf(a);counts[k]=(counts[k]||0)+1;return counts
},{})
const varietyRows=window.YZKinds.map(([id,label,shape,note])=>[label,kindCounts[label]||0,note]).sort((a,b)=>b[1]-a[1])
const motifKnown=([name])=>!['无主题纹','未详'].includes(name)
function explore(manual){
 const stats=manual?guideStats:normalStats
 const materials=[
 ['shape','器型分布',stats.shape.length+' 种'],
 ['style','釉彩分布',stats.style.filter(([k])=>k!==unknownStyle).length+' 种'],
 ['motif','纹饰分布',stats.motif.filter(motifKnown).length+' 种'],
 ['group','尺寸分布',stats.group.filter(([k])=>k!==grp['-']).length+' 组'],
 ...(manual?[['lookup','款识速查表','16 种主体款识']]:[])
 ]
 return section('样本分布',manual?'<small>按选录藏品统计</small>':'')+box(materials.map(([id,s,v])=>b(s+'<small>'+v+'</small>'+arrow,id==='lookup'?'lookup':'breakdown',id,'rr-ref number')).join(''))
}
function distribution(){
 const m=t().field||'shape',manual=t().manual,stats=manual?guideStats:normalStats,count=manual?guideRows.length:sample.length
 const varieties=m==='varieties'
 const values=varieties?varietyRows:stats[m]
 const notes={
  group:'按器高和口径分组，未分组的器物单列。',
  shape:'器型沿用各馆定名，盘与碟分开统计。',
  style:'釉色未详的器物单列，不计入釉彩种类。',
  motif:'按主要纹饰归类，无主题纹和纹饰未详的器物另列。',
  varieties:'按文献中的十六种御窑品种对照馆藏。件数包含待比样本，品种归属以原始著录为准。'
 }
 const note=(manual?'仅统计手册选录的器物。':'')+notes[m]
 const rows=values.map(([v,n,caption])=>{
  const text=`<div><strong>${e(v==='钟'?'茶钟':v)}</strong>${caption&&n?'<p>'+e(caption)+'</p>':''}<span><i style="width:${100*n/count}%"></i></span></div><small>${n} 件</small>`
  return n?b(text+arrow,'facet',v,'rr-dis'):'<div class="rr-dis rr-no-hits">'+text+'</div>'
 }).join('')
 const source=manual?b('阅读相关章节'+arrow,'chapter',4,'rr-link'):b('读报告原页'+arrow,'read',m==='group'?4:m==='motif'?20:varieties?5:6,'rr-link')
 const items=[['shape','器型'],['style','釉彩'],['motif','纹饰'],['group','尺寸']]

 if(varieties)items.push(['varieties','御窑品种'])
 const extra=varieties?box(b(unlisted+'<small>'+kindCounts[unlisted]+' 件</small>'+arrow,'facet',unlisted,'rr-ref number'))+'<p class="rr-note">品种名称据吕成龙《明代弘治、正德朝景德镇御窑瓷器简论》第 123 页。0 件表示未核得本朝六字款例。</p>':''
 return wrap(`<div class="rr-head"><em>${manual?'手册选录':'本朝六字款'}　/　${count} 件</em>${source}</div><div class="rr-tabs rr-stat-tabs">${items.map(([k,n])=>b(n,'breakdown',k,m===k?'on':'')).join('')}</div>`+'<p class="rr-note">'+note+'</p>'+box(rows)+extra)
}
pages.breakdown=distribution

const sameTitleGroups=v=>{if(v.kind==='书籍')return '';let arr=groups.filter(g=>g.m===v.m&&g.title===v.title&&g.kind===v.kind)
return arr.length<2?'':`<details class="rr-siblings"><summary>同名图录 · ${arr.length} 组</summary>${arr.map(g=>b(e(qualify(g))+'　'+fmt(g.n)+' 件'+(g===v?'　✓':arrow),'group',g.g,'rr-ref')).join('')}</details>`}


function proofs(i,g){
let n=i%32,data=window['YZProof'+n]
if(data)return data[i].filter(x=>x[0]===g).map(x=>`<div class="rr-proof"><em>${e(x[2])} · ${e(x[1])}</em><p>${e(x[3])}</p></div>`).join('')+selector()
let el=document.createElement('script');el.src='research/Proof'+n+'.js';el.onload=()=>{let host=document.getElementById('rrproof'+i);if(host&&t().g===g)host.innerHTML=proofs(i,g);el.remove()};el.onerror=()=>{let host=document.getElementById('rrproof'+i);if(host)host.innerHTML=b('加载失败，重新加载','retry');el.remove()};document.head.append(el)
return `<div id="rrproof${i}" class="rr-proof">正在读取著录…</div>`
}
const photo=(src,n=0)=>b(img(src)+`<span>${zoom}</span>`,'zoom',n,'rr-photo')
function fileList(index,photos){
 return photos.map(({label,src},n)=>{
 const filename=src.split('/').pop(),ext=filename.split('.').pop()
 return {id:index+'-'+n,name:label+'.'+ext,format:ext.toUpperCase(),thumbnail:src,bytes:sizes[filename]}
 })
}
function studyItem(index){
 const a=A[index.slice(1)]
 if(!a||!Object.hasOwn(A,index.slice(1)))return null
 const photos=[]
 if(a.pic)photos.push({label:'器照',src:'research/media/'+a.pic})
 if(a.base)photos.push({label:'款识',src:'research/media/'+a.base})
 const obj=O[a.catid]
 return {catalog:true,exclusive:true,id:index,title:a.name,accession:obj?.[1]||a.full||a.id,category:obj?.[2]||'陶瓷器',
 dynasty:a.date,period:obj?.[4],institution:a.mus,photos,image:photos[0]?.src,key:a.key,ids:obj?.[7]||[],files:fileList(index,photos),
 extra:[['器型',a.shape],['尺寸',dims(a)],['釉彩与纹饰',[a.style,a.motif].filter(Boolean).join(' · ')],['款文或译释',a.mark],['资料归类',a.status],['款文依据',a.proof],['尺寸组',grp[a.group]||a.why],['装饰组',dec[a.deco]],['款字占内圈比例',proportion(a)],['备注',a.note]]}
}
function studyMetadata(a){
 return '<div class="rr rr-supplement">'+box(block('馆号或定位号',a.full||a.id)+full(a.cn,'中文整理本')+full(a.raw,'原文存录')+(/^https?:\/\//.test(a.link)?`<a href="${e(a.link)}" target="_blank" rel="noopener">查阅馆方资料 ↗</a>`:''))+'</div>'
}


function catalogItem(index,group){
 if(typeof index==='string'&&index.startsWith('r'))return studyItem(index)
 if(typeof index!=='string'||!/^o\d+$/.test(index))return null
 const i=index.slice(1)
 if(!O[i])return null
 const [title,accession,category,dynasty,period,src,key,ids]=O[i]
 const g=ids.includes(group)?group:ids[0]
 const record=A[key],photos=[]
 if(src)photos.push({label:src===record?.base?'底照':'整体',src:'research/media/'+src})
 if(record?.base&&record.base!==src)photos.push({label:'底照',src:'research/media/'+record.base})
 const files=fileList(index,photos)
 return {catalog:true,id:index,i,g,title,accession,category,dynasty,period,institution:G[g].m,photos,image:photos[0]?.src,key,ids,files}
}
function metadata({i,g,key,exclusive}){
 if(exclusive)return studyMetadata(A[key])
 return '<div class="rr rr-supplement">'+box(proofs(i,g))+'</div>'
}
function linkedStudy(study,recordKey){
 const guide=study.id==='guide'
 const thumb=`<span class="study-jacket${guide?' seal':''}">${img(study.pic)}</span>`
 return b(`${thumb}<div><strong>${e(study.title)}</strong><small>${e(study.kind)}</small></div>${arrow}`,recordKey?'researchPiece':'issue',recordKey||study.id,'rr-group mini study-link')
}
function relatedContent({g,key,ids,exclusive:isStudy}){
 const entries=key&&A[key]?studies.filter(study=>study.id==='x'||guideRows.includes(A[key])):[]
 const links=entries.length?section('AI收藏研报')+entries.map(study=>linkedStudy(study,!isStudy&&study.id==='x'?key:null)).join(''):''
 return '<div class="rr rr-supplement">'+links+catalogLinks(ids,isStudy?ids[0]:g)+'</div>'
}

const heading=[[1,'研究范围与馆藏分布'],[5,'御窑品种与器型'],[8,'器物图版对读'],[15,'款识与断代'],[17,'后仿款专录'],[21,'统计附录与资料索引']]
const toc=()=>P.map(([k,name],i)=>`${heading.find(v=>v[0]===i+1)?'<h4>'+heading.find(v=>v[0]===i+1)[1]+'</h4>':''}${b('<em>'+num(i+1)+'</em><span>'+e(name)+'</span>'+arrow,'read',i,'rr-line')}`).join('')
const scope=[['all','全部'],['','本朝六字款'],['Q','后仿款'],['S','四字款'],['extra','待考']]
const studies=[
 {id:'x',title,kind:'馆藏研究报告',tag:'明代瓷器研究',length:P.length+' 页',desc:'13 家机构的 659 件弘治六字款器，另录 16 件后仿款器。由器型、釉彩读到器底，细看年款与制作年代的差别。',pic:plate,lines:'大明弘治<br>年制款瓷器'},
 {id:'guide',title:'明清陶瓷帝王款识鉴定',kind:'款识鉴定手册',tag:'明清款识研究',length:'14 章',desc:'同样的年号，字形、款位与圈框各有差异。结合器形、纹饰与胎釉，逐字辨读本朝款与后仿款。',pic:A['016897'].base,lines:'明清陶瓷<br>帝王款识鉴定'}
]
function studyCover(study,compact=false){
 return `<div class="rr-cover ${study.id==='guide'?'guide-cover':''}">${img(study.pic)}<em>${study.tag}　/　${study.id==='guide'?'修订本':'2026.12'}</em><h1>${study.lines}</h1>${compact?'<p>'+study.kind+'</p><small class="rr-cover-note">基于元藏AI“小龙人大模型”及元藏MCP深度研究生成，请仔细辨别内容。</small>':''}</div>`
}
function issueCard(study){
 const label='查看收藏研报'
 return b(studyCover(study,true)+`<div class="issue-footer"><p>${study.desc}</p><div><small>${study.length}${study.id==='x'?'　·　'+R.length+' 条记录':'　·　16 种年号款'}</small><span>${label} ${arrow}</span></div></div>`,'issue',study.id,'issue-card')
}
pages.exclusive=()=>{
 const list=studies.filter(s=>match([s.title,s.kind,s.tag,s.desc]))
 return wrap(searches('搜索专题名称或关键词')+chips()+'<div class="issue-list">'+(list.map(issueCard).join('')||more(0))+'</div>')
}
const totalPages=manual=>manual?manualPDF.total:P.length
function read(i,manual=false){
 if(ui.modal)closeModal()
 const page=Math.max(0,Math.min(totalPages(manual)-1,i))
 if(!member()&&page>=pageCap){
  const field=screen.querySelector('#rrPageNumber input')
  if(field){field.value=t().i+1;field.blur()}
  return accessWall('report',()=>read(page,manual))
 }
 if(manual){
  account().guidePage=page
  account().guideChapter=manualPDF.starts.findLastIndex(n=>n<=page+1)
 }else account().researchPage=page
 if(ui.page==='reading'){
  Object.assign(t(),{i:page,manual,level:1})
  return paint(true)
 }
 go('reading',{i:page,manual,level:1})
}
pages.reading=()=>{
 const {manual,i}=t(),n=totalPages(manual),name=studies[manual?1:0].title
 const arrowBtn=(dir,label,disabled)=>'<button aria-label="'+label+'" data-action="rr" data-cmd="turn" data-v="'+dir+'" '+(disabled?'disabled':'')+'>'+svg(dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7',20)+'</button>'
 const status='<form id="rrPageNumber"><input aria-label="跳转页码" name="pageNumber" autocomplete="off" inputmode="numeric" enterkeyhint="go" value="'+(i+1)+'" maxlength="3"><span> / '+n+'</span></form>'
 const menu=b(svg('M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11')+'目录',manual?'guideToc':'toc')
 const badge=member()?'':'<div class="access-trial"><span>'+(i===pageCap-1?'已读至试读末页':'免费试读前 10 页')+'</span>'+btn('订阅阅读全文','access-subscribe','plain')+'</div>'
 const tools=badge+'<div class="rr-pdf-tools">'+menu+'<div>'+arrowBtn(-1,'上一页',!i)+status+arrowBtn(1,'下一页',i===n-1)+'</div><div class="rr-pdf-size">'+b('−','pdfZoom',-1)+b('＋','pdfZoom',1)+'</div></div>'
 return '<div class="rr rr-pdf"><div class="rr-pdf-pan"><img class="rr-page" src="research/'+(manual?'guide-pages':'pages')+'/'+(i+1)+'.jpg" alt="'+e(name)+' 第 '+(i+1)+' 页" draggable="false"></div>'+tools+'</div>'
}
function pdfZoom(level,point){
 const pan=screen.querySelector('.rr-pdf-pan'),img=pan?.querySelector('img')
 if(!img)return
 const box=pan.getBoundingClientRect(),old=img.getBoundingClientRect()
 const cx=point?point.clientX-box.left:box.width/2,cy=point?point.clientY-box.top:box.height/2
 const px=(cx+box.left-old.left)/old.width,py=(cy+box.top-old.top)/old.height
 t().level=Math.min(4,Math.max(1,level))
 img.style.width=(t().level*100)+'%'
 pan.scrollLeft=img.offsetWidth*px-cx
 pan.scrollTop=img.offsetHeight*py-cy
}
function jumpPage(input){
 const value=Number(input.value)
 if(!Number.isInteger(value)||value<1||value>totalPages(t().manual)){
  input.value=t().i+1
  return toast('请输入 1 至 '+totalPages(t().manual)+' 之间的页码')
 }
 if(value!==t().i+1)read(value-1,t().manual)
 else input.blur()
}
screen.addEventListener('submit',ev=>{if(ev.target.id==='rrPageNumber'){ev.preventDefault();jumpPage(ev.target.elements.pageNumber)}})
screen.addEventListener('focusin',ev=>{if(ev.target.name==='pageNumber')ev.target.select()})
screen.addEventListener('dblclick',ev=>{if(ev.target.matches('.rr-pdf-pan img'))pdfZoom(t().level>1?1:2,ev)})
let gesture
const gapBetween=touches=>Math.hypot(touches[1].clientX-touches[0].clientX,touches[1].clientY-touches[0].clientY)
screen.addEventListener('touchstart',ev=>{
 if(!ev.target.closest('.rr-pdf-pan'))return
 const points=ev.touches
 gesture=points.length===2?{gap:gapBetween(points),level:t().level}:{x:points[0].clientX,y:points[0].clientY}
},{passive:true})
screen.addEventListener('touchmove',ev=>{
 if(!gesture?.gap||ev.touches.length!==2||ui.page!=='reading')return
 ev.preventDefault()
 const [a,b]=ev.touches
 pdfZoom(gesture.level*gapBetween(ev.touches)/gesture.gap,{clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2})
},{passive:false})
screen.addEventListener('touchend',ev=>{
 const g=gesture;gesture=null
 if(!g||g.gap||ui.page!=='reading'||t().level>1||ev.touches.length)return
 const pt=ev.changedTouches[0],dx=pt.clientX-g.x
 if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(pt.clientY-g.y))read(t().i+(dx<0?1:-1),t().manual)
},{passive:true})
document.addEventListener('keydown',ev=>{
 if(ui.page!=='reading'||ui.modal||ev.target.tagName==='INPUT'||t().level>1)return
 if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();read(t().i+(ev.key==='ArrowRight'?1:-1),t().manual)}
})

function chartEntry(manual){
 const list=chartList(manual?'MK':'HZ')
 if(!list.length)return ''
 const art='<span class="rr-chart-art"><svg width="64" height="46" viewBox="0 0 64 46" fill="none" aria-hidden="true"><rect x="1" y="3" width="62" height="40" rx="5" fill="#eff7f6" stroke="#b6d4d0"/><path d="M8 34H56M8 23H56M8 12H56" stroke="#d3e4e1"/><path d="M13 34V25M25 34V19M37 34V23M49 34V14" stroke-width="6" stroke="#89bbb4"/><path d="M12 20L25 12L37 16L50 8" stroke="#23686b" stroke-width="1.6"/><circle cx="50" cy="8" r="2.5" fill="#b48b47"/></svg></span>'
 return b(art+'<div><strong>专题图表</strong><small>'+(manual?'章节附表':'报告图表')+' · '+list.length+' 张</small></div>'+arrow,'charts',manual?'MK':'HZ','issue-catalog rr-chart-entry')
}
pages.charts=()=>{
 const {topic,limit}=t(),all=chartList(topic),list=all.filter(r=>match([r.title,r.description,chartSource(topic,r),r.no]))
 return wrap(searches('搜索图表名称或'+(topic==='MK'?'章号':'页码'))+chips()+section(studies[topic==='MK'?1:0].title,'<small>'+list.length+' 张</small>')+
 '<div class="rr-chart-list">'+list.slice(0,limit).map(r=>b('<div class="rr-chart-thumb">'+chartArt(r,e)+'</div><div><strong>'+e(r.title)+'</strong><small>'+chartSource(topic,r)+'</small></div>'+(member()?arrow:icon('lock')),'chart',r.id,'rr-chart-row')).join('')+'</div>'+more(list.length))
}
pages.chart=()=>{
 const {topic,id}=t(),list=chartList(topic,t().preview),idx=list.findIndex(r=>r.id===id),r=list[idx]
 if(!r)return wrap('<div class="empty">该图表已下架</div>')
 const control=(i,label)=>list[i]?b(label,'chart',list[i].id):'<button disabled>'+label+'</button>'
 const content=r.rows?guideTable(r.rows):'<div class="rr-chart-pan"><div style="width:100%">'+chartArt(r,e)+'</div></div><div class="rr-chart-tools">'+b('−','chartZoom',-1)+b('100%','chartZoom',0)+b('＋','chartZoom',1)+'</div>'
 return wrap('<article class="rr-read guide-read rr-chart-view"><em>'+chartSource(topic,r)+'</em><h1>'+e(r.title)+'</h1>'+content+
 (r.description?'<section class="rr-chart-note"><h3>图表说明</h3><p>'+e(r.description)+'</p></section>':'')+
 (!r.no?'':b((topic==='MK'?'查看所在章节':'查看报告原页')+arrow,'chartSource',id,'rr-ref'))+'</article><div class="rr-dock">'+control(idx-1,'上一张')+'<small>'+(idx+1)+' / '+list.length+'</small>'+control(idx+1,'下一张')+'</div>')
}
function issueDetail(manual){
 const issue=studies[manual?1:0]
 const position=manual?(account().guidePage??((manualPDF.starts[account().guideChapter]||1)-1)):account().researchPage
 const label=member()?'阅读报告 <span class="rr-vip">VIP</span>':'试读前 10 页'
 const coverKeys=manual?['007626','010258','002657']:['005789','002653','016398']
 const summary=manual?'逐件图录 · 选录 '+guideRows.length+' 件':'逐件图录 · '+R.length+' 条记录'
 const entry=b(`<div class="issue-stack">${coverKeys.map(k=>img(A[k].pic)).join('')}</div><div><strong>研究图录</strong><small>${summary}</small></div>${arrow}`,'scope','all','issue-catalog')
 return wrap(studyCover(issue)+section(issue.kind,heart(issue.id))+'<p class="rr-intro">'+e(issue.desc)+'</p>'+
 '<div class="rr-split">'+b(label,manual?'manualPage':'read',(!member()&&position>=pageCap?0:position||0),'primary rr-report-button')+b('章节目录',manual?'guideToc':'toc','','secondary')+'</div>'+
 entry+chartEntry(manual)+explore(manual)+focusCards(manual))
}
pages.issue=()=>issueDetail(false)
pages.guide=()=>issueDetail(true)


const chapterList=()=>b('<em>01</em><span>封面</span>'+arrow,'manualPage',0,'rr-line')+chapters.map(([name],i)=>b('<em>'+manualPDF.starts[i]+'</em><span>'+e(name.replace(/^第.+?章\s*/,''))+'</span>'+(account().guideChapter===i?'<small>上次阅读</small>':'')+arrow,'chapter',i,'rr-line')).join('')

function plateButton([name,w,h]){
 return b(`<img src="research/manual/${name}" loading="lazy" width="${w}" height="${h}" alt="款识图版"><span>${zoom}</span>`,'guidePhoto',name,'guide-plate')
}
function guideTable(rows){
 const cell=([txt,...pics])=>pics.map(plateButton).join('')+e(txt)
 if(rows.length===1)return '<div class="guide-note">'+rows[0].map(cell).join('<br>')+'</div>'
 return '<div class="guide-scroll"><table>'+rows.map((row,j)=>'<tr>'+row.map(item=>j?'<td>'+cell(item)+'</td>':'<th>'+cell(item)+'</th>').join('')+'</tr>').join('')+'</table></div>'
}
pages.lookup=()=>wrap('<p class="rr-intro">十六种主体款识及五种补充款识</p>'+guideTable(chapters[0][1].filter(v=>v[0]==='table')[1][1]))
const studyTile=a=>rrTile(a.pic||a.base,(!a.pic&&a.base?'款识 · ':'')+a.name,a.mus,a.id+' · '+a.status,'researchPiece',a.key)
const dec={甲:'黄釉盘碟',乙:'白釉素盘碟',丙:'龙纹碗与茶钟',丁:'黄地青花花果盘',戊:'绿彩龙纹盘',己:'白釉龙纹盘碟',庚:'白釉素碗',辛:'其他器物',壬:'黄釉碗'}
const preferred='005789 O139236 1173 003772 007504 009453 016398 927 004641 015692 011457 008413 002653 003008 003006 003009'.split(' ')
const rank=a=>preferred.includes(a.key)?preferred.indexOf(a.key):a.pic?50:100
const sets={main:a=>a.tier==='A',all:()=>true,Q:a=>a.tier==='Q',S:a=>a.tier==='S',extra:a=>['D','C'].includes(a.tier)}
const scopeList=()=>t().manual?guideRows.filter(row=>t().tab==='all'||sets[t().tab||'main'](row)):R.filter(sets[t().tab||'main'])
const sub=(k,a)=>k==='varieties'?kindOf(a):k==='group'?sizeGroup(a):a[k]
const result=rows=>rows.filter(a=>(!t().hasBase||a.base)&&match([a.full,a.id,a.mus,a.name,a.date,a.mark,a.motif,a.style,a.status,a.shape])&&Object.entries(t().f).every(([k,v])=>sub(k,a)===v)).sort((a,b)=>rank(a)-rank(b))
screen.addEventListener('change',ev=>{
 if(ui.page!=='study'||!ev.target.matches('[data-base-filter]'))return
 const x=t();x.hasBase=ev.target.checked;x.limit=20
 paint(true);screen.querySelector('[data-base-filter]')?.focus({preventScroll:true})
})


let selection=[]
const tagCompare=k=>b(selection.includes(k)?'✓ 已选':'＋ 对读','select',k,'rr-select'+(selection.includes(k)?' is':''))
const compareDock=()=>selection.length?`<div class="rr-dock">${b('清空','unselect')}<span>已选 ${selection.length} / 2</span>${selection.length===2?b('开始对读','pair',selection.join(','),'primary'):b('再选一件','choose','','secondary')}</div>`:''
pages.study=()=>{
 const v=t(),list=result(scopeList())
 if(v.sample&&v.f[v.sample[0]]!==v.sample[1])delete v.sample
 const pool=(v.manual?guideRows:R).filter(a=>!v.sample||((v.manual||sets.main(a))&&sub(v.sample[0],a)===v.sample[1])).sort((a,b)=>rank(a)-rank(b))
 const eligible=new Set(previewSet(pool))
 const shown=member()?list:list.filter(a=>eligible.has(a))
 const tail=shown.length<itemCap&&shown.length<list.length?previewNotice(shown.length,list.length):listFooter(list.length)
 const check=`<label class="visual-quality rr-has-base"><input type="checkbox" data-base-filter ${v.hasBase?'checked':''}><span>有款识</span></label>`
 const options=v.manual?scope.filter(([k])=>k==='all'||guideRows.some(sets[k||'main'])):scope
 return wrap(`<div class="rr-head"><em>${v.manual?'明清陶瓷帝王款识鉴定　/　选录':'明代瓷器研究　/　弘治'}</em></div>`+
 searches('搜馆号、器名、纹饰或款文')+tabs(options)+(!v.manual&&v.tab==='Q'?'<p class="rr-note">后仿款 16 件与署名待核线索 1 条，均不计入本朝样本。</p>':'')+
 filters(list.length+' 条记录',check)+`<div class="card-grid">${shown.slice(0,previewLimit(v.limit)).map(a=>`<div class="rr-cell">${collectionCard(studyItem('r'+a.key),'r'+a.key)}${tagCompare(a.key)}</div>`).join('')}</div>`+tail+compareDock())
}


const dims=a=>a.dims.map((v,i)=>v?['高','口径','足或底径'][i]+' '+v+' cm':'').filter(Boolean).join('　')
const proportion=a=>a.meas?'字高 '+(a.meas.h*100).toFixed(1)+'%　字宽 '+(a.meas.w*100).toFixed(1)+'%':''
const full=(a,k)=>Object.keys(a||{}).length?`<details><summary>${k}</summary>${Object.entries(a).map(([f,v])=>block(f,v)).join('')}</details>`:''

pages.parallel=()=>{
const arr=t().keys.map(k=>A[k]),side=t().tab?'base':'pic'
return wrap(tabs([['','器照'],['款识','款识']])+`<div class="rr-duo rr-match">${arr.map((a,i)=>`<div>${a[side]?photo(a[side],i):'<p>暂无'+(side==='base'?'款识':'器照')+'</p>'}${b(e(a.name)+arrow,'researchPiece',a.key,'rr-link')}<small>${e(a.id)}</small></div>`).join('')}</div>`+box([['收藏机构',a=>a.mus],['制作年代',a=>a.date],['资料归类',a=>a.status],['尺寸',dims],['款文或译释',a=>a.mark],['款字占内圈比例',proportion],['釉彩',a=>a.style],['主纹',a=>a.motif],['备注',a=>a.note]].map(([n,fn])=>arr.some(fn)?`<div class="rr-paired"><small>${n}</small>${arr.map(a=>'<p>'+e(fn(a)||'未著录')+'</p>').join('')}</div>`:'').join(''))+b('从逐件图录另选器物'+arrow,'newPair','','rr-ref'))
}


let draft={}
function facets(){
if(ui.page==='catalog'){
 const primary=readCatalogCategories(),available=groups.filter(g=>!t().tab||t().tab===g.kind)
 const present=new Set(available.map(g=>primary[g.g]))
 return [['category','分类',catalogCategories.filter(c=>present.has(c))],['m','收藏机构',uniq(available.map(g=>g.m))]]
}
if(ui.page==='volume'){let list=G[t().g].ids;return [['cat','分类',uniq(list.map(i=>O[i][2]))]]}
let list=scopeList()
return Object.entries({mus:'收藏机构',shape:'器型',style:'釉彩',motif:'纹饰',group:'尺寸组'}).map(([k,label])=>[k,label,uniq(list.map(a=>sub(k,a)))])

}
function modal(){if(ui.modal.toc)return sheet('章节目录',wrap(ui.modal.guide?chapterList():toc()),btn('关闭','close','secondary block'))
return sheet('筛选',wrap(facets().map(([k,label,values])=>values.length?`<div class="rr-opt"><h3>${label}</h3>${values.map(v=>b(e(v),'pick',k+'|'+v,draft[k]===v?'is':'')).join('')}</div>`:'').join('')),`<div class="button-row">${b('重置','reset','','secondary')}${b('查看结果','apply','','primary')}</div>`)}
function favorites(){
let isGroup=ui.favoritesTab==='volumes'
let list=saved().filter(id=>isGroup?id[0]==='g':id==='x'||id==='guide'||id[0]==='r')
return wrap(list.length?list.map(id=>{let k=id.slice(1);return (id==='x'||id==='guide')?issueCard(studies.find(s=>s.id===id)):id[0]==='g'?groupRow(G[k]):id[0]==='r'?studyTile(A[k]):objTile(k,O[k][7][0])}).join(''):`<div class="empty"><p>还没有收藏${isGroup?'图录':'AI收藏研报'}</p>${b(isGroup?'浏览图录':'浏览AI收藏研报',isGroup?'catalog':'exclusive','','secondary gap')}</div>`)}
function zoomList(){
let x=t();switch(ui.page){

case 'parallel':return x.keys.map(k=>[A[k][x.tab?'base':'pic'],A[k].name+' · '+A[k].id])

default:return [[A[x.key].pic,'器照'],[A[x.key].base,'款识']].filter(v=>v[0])}}
pages.magnify=()=>{let {i,pics}=t(),[src,name]=pics[i]
return `<div class="rr-view"><div class="rr-pan">${img(src,name)}</div><p>${e(name)}</p><div>${b('−','scale',-1)}${b('还原','scale',0)}${b('＋','scale',1)}${pics.length>1?b('切换图片','switch'):''}</div></div>`}
function scale(delta){let x=t(),pan=screen.querySelector('.rr-pan'),el=pan.querySelector('img');x.scale=delta?Math.min(5,Math.max(1,(x.scale||1)+delta)):1;el.style.width=el.style.height=x.scale*100+'%';pan.scrollTop=(pan.scrollHeight-pan.clientHeight)/2;pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2}
screen.addEventListener('dblclick',ev=>{if(ev.target.closest('.rr-pan'))scale(t().scale>1?0:1)})
let startX
screen.addEventListener('touchstart',ev=>{startX=ev.touches[0].clientX},{passive:true})
screen.addEventListener('touchend',ev=>{if(ui.page==='magnify'&&t().pics.length===2&&!(t().scale>1)&&Math.abs(ev.changedTouches[0].clientX-startX)>60){t().i=1-t().i;paint()}},{passive:true})
document.addEventListener('error',ev=>{const el=ev.target;if(el.tagName!=='IMG'||!el.closest('.rr,.rr-view,.rr-feature'))return
let msg=document.createElement('span');msg.textContent='图版未载入 · 点击重试';msg.className='rr-fail';msg.onclick=event=>{event.stopPropagation();msg.replaceWith(el);el.src=el.src};el.replaceWith(msg)},true)
document.addEventListener('submit',ev=>{if(ev.target.id!=='rrForm')return;ev.preventDefault();t().q=ev.target.keyword.value.trim();t().limit=20;paint(true)})
actions.rr=el=>{
const {cmd,v}=el.dataset,x=t()
switch(cmd){
case 'catalog':case 'exclusive':case 'group':case 'scope':case 'researchPiece':
if(cmd==='group'){if(ui.page==='volume'&&t().g===v)return;const q=ui.page==='catalog'&&x.q&&G[v].ids.some(i=>match(O[i].slice(0,2)))?x.q:'';go('volume',{g:v,q})}

else if(cmd==='scope')go('study',{tab:v,manual:ui.page==='guide'})

else if(cmd==='researchPiece')return openCollection('r'+v)
else go(cmd);return
case 'charts':return go('charts',{topic:v})
case 'chart':if(ui.page==='chart'){x.id=v;x.level=1;return paint(true)}return go('chart',{topic:x.topic,id:v})
case 'chartZoom':{
 const pan=screen.querySelector('.rr-chart-pan'),prev=x.level||1
 x.level=+v?Math.max(1,Math.min(4,prev+(+v)*.5)):1
 const mid=(pan.scrollLeft+pan.clientWidth/2)/prev
 pan.firstChild.style.width=x.level*100+'%'
 pan.scrollLeft=mid*x.level-pan.clientWidth/2
 screen.querySelector('[data-cmd=chartZoom][data-v="0"]').textContent=x.level*100+'%'
 return
}
case 'chartSource':{
 const row=chartList(x.topic).find(r=>r.id===v)
 if(!row)return toast('该图表已下架')
 return x.topic==='MK'?read((manualPDF.tables[row.id]||manualPDF.starts[row.no-1])-1,true):read(row.no-1)
}
case 'excerpt':return go('excerpt',{manual:ui.page==='guide',topicIndex:+v})
case 'fullReport':return read(selectedTopic()[3]-1,x.manual)
case 'excerptZoom':return go('magnify',{pics:[[excerptPath(),selectedTopic()[1]]],i:0})
case 'issue':return go(v==='guide'?'guide':'issue')
case 'lookup':return go('lookup')
case 'guideToc':return openModal('rr',{toc:true,guide:true})
case 'guidePhoto':return go('magnify',{pics:[['manual/'+v,'款识图版']],i:0})
case 'chapter':return read(manualPDF.starts[+v]-1,true)
case 'manualPage':return read(+v,true)
case 'pdfZoom':return pdfZoom(x.level+(+v)*0.5)
case 'save':return saveItem(v)
case 'source':return original(x.i,x.g)
case 'collapse':document.getElementById('source'+x.i).outerHTML=selector();return
case 'breakdown':if(ui.page==='breakdown'){x.field=v;return paint(true)}return go('breakdown',{field:v,manual:ui.page==='guide'})
case 'facet':return go('study',{sample:[x.field,v],f:{[x.field]:v},manual:x.manual,tab:x.manual?'all':''})
case 'read':return read(+v)
case 'turn':return read(x.i+(+v),x.manual)
case 'toc':return openModal('rr',{toc:true})
case 'tab':x.tab=v;x.i=v?1:0;x.f={};x.limit=20;return paint(true)
case 'more':if(!member()&&['study','volume'].includes(ui.page))return accessWall(ui.page==='study'?'study':'catalog');x.limit+=20;return paint()
case 'retry':return paint()
case 'filters':draft={...x.f};return openModal('rr')
case 'pick':{let k=v.split('|')[0],val=v.slice(k.length+1)
if(draft[k]===val)delete draft[k];else draft[k]=val
for(const node of el.parentNode.querySelectorAll('button'))node.classList.toggle('is',node===el&&draft[k]===val);return}
case 'reset':draft={};document.querySelectorAll('.rr-opt .is').forEach(n=>n.classList.remove('is'));return
case 'apply':x.f={...draft};closeModal();break
case 'clear':x.q='';x.f={};x.hasBase=false;break
case 'remove':if(v==='q')x.q='';else delete x.f[v];break

case 'zoom':{let pics=zoomList(),i=pics[v][0];pics=pics.filter(a=>a[0]);return go('magnify',{pics,i:pics.findIndex(a=>a[0]===i)})}
case 'scale':return scale(+v)
case 'switch':x.i=1-x.i;x.scale=1;return paint()
case 'select':if(!member())return accessWall('study',()=>actions.rr(el));if(selection.includes(v))selection=selection.filter(k=>k!==v);else if(selection.length<2)selection.push(v);else return toast('已选两件，请先取消一件');return paint()
case 'unselect':selection=[];return paint()
case 'choose':if(ui.page==='study')return toast('再点击一件器物的「＋ 对读」');return go('study',{tab:'all'})
case 'pair':return go('parallel',{keys:v.split(','),tab:v.split(',').every(k=>A[k].base)&&v.split(',').some(k=>!A[k].pic)?'款识':''})
case 'newPair':selection=[];return go('study',{tab:'all'})
}
x.limit=20;paint(true)
}
function savedObjects(){
let ids=saved().filter(id=>id[0]==='o'&&O[id.slice(1)])
return ids.length?'<div class="rr rr-saved"><div class="card-grid">'+ids.map(id=>objTile(id.slice(1),O[id.slice(1)][7][0])).join('')+'</div></div>':''}
return {go,resetAccess:()=>{selection=[]},modal,saveItem,favorites,savedObjects,mountCatalog,catalogItem,relatedContent,metadata,isSaved:id=>saved().includes(id)}
}
