;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const {ib,icon,facetValue:value}=PC, facets={type:'分类',period:'朝代时期',country:'国家/地区',institution:'馆藏机构'},quality=[['','全部'],['640','标清及以上'],['1600','仅高清']],suggested=['鸡缸杯','青花','弘治','山水','天球瓶']
const corpus=works.filter(w=>!w.catalogOnly)
const fields=w=>[w.title,w.period,w.english,w.accession,w.institution,w.form,w.type,w.glaze,w.motif,w.country,w.kiln,w.mark,w.material].join(' ')
const count=(arr,key)=>{let m=new Map();for(let w of arr){let t=value(w,key);m.set(t,(m.get(t)||0)+1)}return m}
const hits=q=>corpus.filter(w=>match(fields(w),q))
const hot=(label='热门检索')=>`<div class="hot-row"><small>${label}</small>${suggested.map(t=>a(t,'keyword',t,'text small')).join('')}</div>`
let selection=[],context=null
function remember(rows,label,k=path()){context={keys:rows.map(w=>w.id),label,path:k};PC.context=context}
PC.remember=remember
const isSaved=k=>account.saved.includes(k)
const cardItem=w=>{
 let k=w.id,chosen=selection.includes(k),saved=isSaved(k),inTray=PC.inTray(k)
 return `<article class="object-tile ${chosen?'sel':''}" data-object="${e(k)}">
 <a class="object-link" data-pc="item" data-v="${e(k)}" href="#detail/${encodeURIComponent(k)}">
 <div class="object-photo">${thumb(w.image,w.title).replace('<img ','<img draggable="true" ')}${w.pixels>=1600?'<span class="hd">高清</span>':''}</div>
 </a><a href="#detail/${encodeURIComponent(k)}" class="object-caption" tabindex="-1"><h3 title="${e(w.title)}">${e(w.title)}</h3><small>${e([w.period,w.type].filter(Boolean).join(' · '))}</small><p title="${e(w.institution)}">${e(w.institution)}</p><span class="row-extra">${[['馆藏编号',w.accession],['器型',w.form],['尺寸',w.dimensions]].filter(([,v])=>v&&typeof v!=='object').slice(0,2).map(([l,v])=>`<span title="${e(v)}"><b>${l}</b>${e(v)}</span>`).join('')}</span></a>
 <label class="select-obj" title="批量选择"><input type="checkbox" aria-label="选择${e(w.title)}" data-change="chooseObject" value="${e(k)}" ${chosen?'checked':''}></label>
 ${ib(saved?'取消收藏':'收藏藏品','heart','heart',k,'obj-heart'+(saved?' picked':''))}
 <div class="tile-tools">${ib('快速预览','eye','peek',k)}${ib(inTray?'从对比栏移除':'加入对比',inTray?'check':'compare','compareAdd',k,inTray?'picked':'')}${ib('写笔记','note','noteNew',k)}${ib('加入专题','folder','collect','detail/'+k)}</div>
 </article>`
}
PC.card=cardItem
PC.cards=(rows,n=4,view='')=>`<div class="object-grid cols-${n} ${view}" style="--columns:${n}">${rows.map(cardItem).join('')}</div>`
function renderSide(src,base,s,f){
 let options=Object.entries(facets).map(([k,t])=>{
 let counts=count(base.filter(w=>passes(w,s,f,k)),k),values=uniq(src.map(w=>value(w,k)))
 let items=values.map(o=>{let n=counts.get(o)||0,on=f[k]?.includes(o)
 return `<label class="${!n&&!on?'zero':''}"><input type="checkbox" data-change="facet" data-key="${k}" value="${e(o)}" ${on?'checked':''} ${!n&&!on?'disabled':''}><span>${e(o)}</span><small>${n}</small></label>`})
 return `<details ${s.closed?.includes(k)?'':'open'} data-fold="${k}"><summary>${t}${f[k]?.length?' · '+f[k].length:''}</summary>${values.length>6?input('facet','','搜索'+t,'search','data-local="1"'):''}<div>${items.join('')}</div></details>`}).join('')
 let qrows=base.filter(w=>passes(w,s,f,'quality'))
 return `<aside class="card pc-facets">${section('筛选条件',a('重置','clearFilters','','text small'))}<b>图片清晰度</b>${quality.map(([v,t])=>`<label><input name="qualityPC" type="radio" value="${v}" data-change="quality" ${(s.quality||'')===v?'checked':''}><span>${t}</span><small>${v?qrows.filter(w=>w.pixels>=+v).length:qrows.length}</small></label>`).join('')}${options}</aside>`
}
const passes=(w,s,f,skip)=>Object.keys(facets).every(k=>k===skip||!f[k]?.length||f[k].includes(value(w,k)))&&(skip==='quality'||!s.quality||w.pixels>=+s.quality)
const era=w=>['商','周','秦','汉','晋','隋','唐','五代','宋','辽','金','元','明','清','近现代','其他'].indexOf(PC.china(w.period))
function results(src,visual=false){
 let s=state(),f=s.filters??={},query=visual?'':account.query,base=src.filter(w=>match(fields(w),query)),rows=base.filter(w=>passes(w,s,f))
 if(s.sort==='年代由早到晚')rows.sort((x,y)=>era(x)-era(y))
 if(s.sort==='名称')rows.sort((x,y)=>x.title.localeCompare(y.title,'zh-CN'))
 if(s.sort==='清晰度优先')rows.sort((x,y)=>(y.pixels||0)-(x.pixels||0))
 if(s.sort==='按馆藏机构')rows.sort((x,y)=>String(x.institution).localeCompare(String(y.institution),'zh-CN'))
 remember(rows,visual?'相似馆藏':'检索结果')
 let chips=Object.entries(f).flatMap(([k,arr])=>arr.map(v=>a(e(v)+' ×','unfilter',k+'|'+v,'small soft')))
 if(s.quality)chips.unshift(a(quality.find(x=>x[0]===s.quality)?.[1]+' ×','qualityReset','','small soft'))
 let pair=demoGroup.members.map(find),merge=!visual&&!s.bulk&&!selection.length&&!s.markedIds?.length&&pair.every(x=>rows.includes(x))&&s.view!=='列表'
 let n=s.cols||4,view=s.view==='列表',subset=rows.slice(0,s.limit)
 selection=selection.filter(k=>subset.some(w=>w.id===k))
 let cards=subset.map(w=>merge&&pair.includes(w)?w===pair[0]?similarGroupCard(pair):'':cardItem(w)).join('')
 let toolbar=`<div class="browse-tools">${group(ib(s.collapsed?'展开筛选':'收起筛选','side','foldSide'),`<strong>${rows.length.toLocaleString()} 件馆藏</strong>`)}${group(a(s.bulk?'完成':'批量选择','multi','','small '+(s.bulk?'active':'')),select('sort',[visual?'相似度优先':'综合排序','年代由早到晚','名称','按馆藏机构','清晰度优先'],s.sort,'data-filter aria-label="馆藏排序"'),view?'':select('cols',[3,4,5,6].map(x=>[x,'每行 '+x+' 件']),n,'data-change="columns" aria-label="每行显示数量"'),ib('图墙','grid','tab','view|图墙',view?'':'chosen'),ib('列表','list','tab','view|列表',view?'chosen':''))}</div>`
 let alt=query?uniq(corpus.map(w=>w.title)).filter(t=>[...query].some(l=>t.includes(l))).slice(0,4):[]
 let recover=`<div class="card nohit"><h2>${base.length?'没有同时符合这些条件的藏品':'未找到匹配的藏品'}</h2><p>${base.length?'可以移除上方任意一项筛选，保留原检索词继续查找。':'可以缩短关键词，或按器型、年代和馆藏编号查找。'}</p>${group(chips.length?a('清除筛选','clearFilters','','primary'):'',a('查看全部','reset','','soft'))}${alt.length?group('相关名称',...alt.map(t=>a(e(t),'keyword',t,'text small'))):hot()}</div>`
 return `<div class="pc-results browser ${s.collapsed?'folded':''} ${s.bulk?'batching':''}">${renderSide(src,base,s,f)}<div>${toolbar}${chips.length?`<div class="filter-chips">${chips.join('')}${a('清空条件','clearFilters','','text small')}</div>`:''}<div id="batchTools"></div>${rows.length?`<div class="object-grid cols-${n} ${view?'linear':''}" style="--columns:${n}">${cards}</div>`+more(rows.length)+(rows.length<=s.limit?'<p class="endline">已展示全部结果</p>':''):recover}</div></div>`
}
PC.results=results
pages.collections=()=>wrap('全球馆藏检索',`<form id="collection-search" class="main-search">${icon('search')}${input('q',account.query,'名称、年代、器型、馆藏机构或编号','search','id="collection-q" aria-label="检索全球馆藏"')}<button>搜索馆藏</button></form>`+results(corpus),'',group(link(icon('camera')+'以图搜图','visual','','soft'),link(icon('clock')+'检索记录','logs')))
actions.item=k=>{delete scrolls['detail/'+k];go('detail',k)}
actions.foldSide=()=>{state().collapsed=!state().collapsed;render()}
actions.qualityReset=()=>{state().quality='';render()}
changes.columns=x=>{state().cols=+x.value;render()}
function paintSelection(){
 if(!$('#batchTools'))return
 let s=state();selection=selection.filter(k=>context.keys.includes(k));let n=selection.length;s.markedIds=selection.slice()
 $('.browser')?.classList.toggle('batching',s.bulk||n>0)
 for(let el of all('.select-obj input')){el.checked=selection.includes(el.value);el.closest('article').classList.toggle('sel',el.checked)}
 $('#batchTools').innerHTML=s.bulk||n?group(`<strong>已选 ${n} 件</strong>`,a('全选已加载','batchAll','','small text'),a('取消选择','batchNone','','small text'),n?group(a('收藏所选','batchStar','','small'),a('加入专题','batchProject','','small'),n<=4?a('放入对比栏','batchCompare','','small primary'):''):''):''
}
hooks.push(changed=>{if(changed)selection=state().markedIds||[];paintSelection()})
changes.chooseObject=x=>{selection=x.checked?uniq([...selection,x.value]):selection.filter(k=>k!==x.value);paintSelection()}
actions.multi=()=>{state().bulk=!state().bulk;if(!state().bulk){selection=[];state().markedIds=[]}render()}
actions.batchAll=()=>{selection=all('.select-obj input').map(x=>x.value);paintSelection()}
actions.batchNone=()=>{selection=[];paintSelection()}
const finished=msg=>{selection=[];state().markedIds=[];state().bulk=false;closeModal();store();notice(msg)}
actions.batchStar=()=>{if(!gate(actions.batchStar))return;let before=account.saved.length;account.saved=uniq([...selection,...account.saved]);finished('新增收藏 '+(account.saved.length-before)+' 件，重复项已跳过')}
actions.batchProject=()=>{if(!gate(actions.batchProject))return;ask('将 '+selection.length+' 件藏品加入专题',data().projects.filter(x=>!x.status).map(x=>row(x.title,x.refs.length+' 项资料',a('加入','sendBatch',x.id,'small'))).join('')+`<form data-form="batchNew">${field('新建专题',input('title','','输入专题名称','text','maxlength="80" required'))}${submit('新建并加入')}</form>`)}
actions.sendBatch=k=>{let x=PC.get('projects',k);x.refs=uniq([...selection.map(k=>'detail/'+k),...x.refs]);x.at=now();finished('已加入「'+x.title+'」')}
forms.batchNew=d=>{let t=d.title.trim();if(!t||data().projects.some(x=>x.title===t))return notice('请填写未使用的专题名称');actions.sendBatch(PC.fresh('projects',{title:t,refs:[]}).id)}
actions.batchCompare=()=>{if(!gate(actions.batchCompare))return;let newKeys=selection.filter(k=>!PC.inTray(k));if(newKeys.length+PC.tray().length>4)return notice('对比栏最多容纳 4 件，请先移除部分藏品');for(let k of newKeys)actions.compareAdd(k);finished('已放入对比栏')}
actions.heart=k=>{if(!gate(()=>actions.heart(k)))return
 if(isSaved(k))account.saved=account.saved.filter(v=>v!==k);else account.saved.unshift(k)
 save()
 for(let b of all('[data-pc="heart"]'))if(b.dataset.v===k){let on=isSaved(k);b.classList.toggle('picked',on);b.title=on?'取消收藏':'收藏藏品';b.setAttribute('aria-label',b.title);if(!b.classList.contains('yc-icon'))b.innerHTML=icon('heart')+(on?'已收藏':'收藏')}
 notice(isSaved(k)?'已收藏至工作台':'已取消收藏')
}
actions.peek=k=>{
 let w=find(k);if(!w)return
 ask('快速预览',`<div class="pc-split quicklook"><div>${thumb(w.image,w.title)}</div><div><h2>${e(w.title)}</h2>${[['年代',w.period],['分类',w.type],['馆藏机构',w.institution],['馆藏编号',w.accession]].filter(t=>t[1]).map(t=>kv(t[0],e(t[1]))).join('')}</div></div>`,group(a(icon('heart')+(isSaved(k)?'已收藏':'收藏'),'heart',k),PC.trayButton(k),link('查看详情','detail',k,'primary')),true)
}
const searches='#global-search input,#collection-search input,#home-search input'
let activeInput,cursor=-1
function dismiss(){let old=$('#suggest');if(old)old.remove();activeInput?.setAttribute('aria-expanded','false');activeInput?.removeAttribute('aria-activedescendant');activeInput=null;cursor=-1}
function position(){
 if(!activeInput||!$('#suggest'))return
 if(!activeInput.isConnected)return dismiss()
 let r=activeInput.form.getBoundingClientRect(),w=Math.min(innerWidth-28,Math.max(380,r.width)),b=$('#suggest')
 let below=innerHeight-r.bottom>245||r.top<320
 Object.assign(b.style,{width:w+'px',left:Math.min(r.left,innerWidth-w-14)+'px',top:below?(r.bottom+5)+'px':'auto',bottom:below?'auto':(innerHeight-r.top+5)+'px',maxHeight:Math.min(380,below?innerHeight-r.bottom-15:r.top-15)+'px'})
}
function suggest(t){
 dismiss();if(t.disabled||!t.isConnected)return
 let q=t.value.trim(),list=[],recent=uniq(data().logs.filter(x=>x.kind==='全球馆藏').map(x=>x.title)).slice(0,4)
 if(q){let arr=hits(q),seen=new Set();for(let w of arr){if(seen.has(w.title))continue;seen.add(w.title);list.push([w.title,w.period,w.image]);if(list.length>=6)break}if(!list.length)return}
 else list=uniq([...recent,...suggested]).slice(0,7).map(v=>[v,recent.includes(v)?'最近检索':'热门检索'])
 activeInput=t;t.setAttribute('aria-expanded','true')
 document.body.insertAdjacentHTML('beforeend',`<div id="suggest" role="listbox" aria-label="检索建议">${list.map(([title,tip,img],i)=>`<button role="option" id="sug${i}" tabindex="-1" data-pc="suggest" data-v="${e(title)}">${img?thumb(img):icon(tip==='最近检索'?'clock':'search')}<span>${e(title)}</span><small>${e(tip||'')}</small></button>`).join('')}<div>↑ ↓ 选择　Enter 搜索　Esc 收起</div></div>`)
 position()
}
actions.suggest=v=>{let f=activeInput?.form;dismiss();if(f){f.elements.q.value=v;f.requestSubmit()}}
actions.keyword=q=>{dismiss();forms['global-search']({q})}
window.addEventListener('pointerdown',ev=>{if(ev.target.closest('#suggest')){ev.preventDefault();return}if(!ev.target.matches(searches))dismiss()},true)
window.addEventListener('focusin',ev=>{if(ev.target.matches(searches))suggest(ev.target);else if(!ev.target.closest('#suggest'))dismiss()})
window.addEventListener('input',ev=>{if(ev.target.matches(searches)&&!ev.isComposing)suggest(ev.target)})
window.addEventListener('compositionend',ev=>{if(ev.target.matches(searches))suggest(ev.target)})
window.addEventListener('submit',dismiss,true)
window.addEventListener('resize',position)
window.addEventListener('scroll',position,true)
PC.handleKey=ev=>{
 if(!activeInput||ev.target!==activeInput)return false
 const opts=all('#suggest button')
 if(ev.key==='Escape'){dismiss();ev.preventDefault();return true}
 if(ev.key==='Enter'&&cursor>=0){ev.preventDefault();actions.suggest(opts[cursor].dataset.v);return true}
 if(!['ArrowDown','ArrowUp'].includes(ev.key)||!opts.length)return false
 ev.preventDefault();cursor=cursor<0?(ev.key==='ArrowUp'?opts.length-1:0):(cursor+(ev.key==='ArrowUp'?-1:1)+opts.length)%opts.length
 opts.forEach((x,i)=>x.setAttribute('aria-selected',String(i===cursor)));activeInput.setAttribute('aria-activedescendant',opts[cursor].id);opts[cursor].scrollIntoView({block:'nearest'});return true
}
hooks.push(()=>{
 dismiss()
 for(let t of all(searches)){t.autocomplete='off';t.setAttribute('role','combobox');t.setAttribute('aria-controls','suggest');t.setAttribute('aria-expanded','false');t.setAttribute('aria-autocomplete','list')}
 if(ui.page==='home'){
 let box=$('.home-search')
 if(box)box.insertAdjacentHTML('afterend',hot())
 let grid=$('main .collections');if(grid)grid.outerHTML=PC.cards(works.slice(0,8))
 remember(works.slice(0,8),'馆藏精选')
 }
 if(ui.page==='similar'){let grid=$('.result-grid');if(grid){let ws=demoGroup.members.map(find);grid.outerHTML=PC.cards(ws);remember(ws,'相似藏品')}}
 if(ui.page==='visual')$('.pc-head')?.insertAdjacentHTML('afterend','<p class="drop-tip">也可以将馆藏图片拖到顶部的「以图搜图」。</p>')
})
document.addEventListener('dragstart',ev=>{
 let el=ev.target.closest('[data-object],.gallery-main,.pick-choice')
 if(!el||!ev.target.closest('img,.object-link,.gallery-main'))return
 let k=el.dataset.object||el.dataset.v||id()
 ev.dataTransfer.effectAllowed='copy';ev.dataTransfer.setData('application/x-yuancang',k+'|'+(el.matches('.gallery-main')?ui.galleryIndex||0:0))
 document.body.classList.add('drag-work')
})
document.addEventListener('dragend',()=>document.body.classList.remove('drag-work'))
for(let k of ['dragover','drop'])window.addEventListener(k,ev=>{
 let target=ev.target.closest('a[href="#visual"]');if(!target)return
 ev.preventDefault();ev.dataTransfer.dropEffect='copy'
 if(k==='drop'){ev.stopImmediatePropagation();let v=ev.dataTransfer.getData('application/x-yuancang')
 if(v)actions.visualFrom(v);else if(ev.dataTransfer.files.length)changes.visual(ev.dataTransfer)}
},true)

})();
