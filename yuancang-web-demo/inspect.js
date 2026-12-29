;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const {ib,icon,work,at}=PC,{viewport,resetLight}=PC.lens
let immersive=[],index=0,hidden=false,glass=false
const ifImage=(k,i)=>gallery(k)[i]?.label||'整体'
function step(delta){
 let n=index+delta
 if(n<0||n>=immersive.length)return
 index=n;ui.galleryIndex=n
 render();drawViewer()
}
function drawViewer(){
 resetLight()
 let g=immersive[index],w=find(id())
 ask('沉浸看图',`<div class="look-top"><strong>${e(w.title)}</strong><span>${e(g.label)}　${index+1} / ${immersive.length}</span>${ib('退出看图（Esc）','close','cancel')}</div><div class="look-center">${viewport(g.src,'light')}${index?ib('上一张','left','lightPrev','','light-prev'):''}${index+1<immersive.length?ib('下一张','right','lightNext','','light-next'):''}</div><div class="look-foot"><div>${immersive.map((im,i)=>`<button class="view-mini ${i===index?'on':''}" data-pc="lightPick" data-v="${i}" title="${e(im.label)}">${thumb(im.src,im.label)}</button>`).join('')}</div><div>${a('−','magnify','light|-1')}${a('100%','magnify','light|0','zoom-readout')}${a('＋','magnify','light|1')}${ib('局部放大镜','lens','glass','','glass-btn')}</div><small>滚轮缩放　拖动平移　双击复位　Esc 退出</small></div>`,'',true)
 $('.modal').classList.add('immersive');$('.look-top button').focus();glass=false
}
actions.lightPrev=()=>step(-1)
actions.lightNext=()=>step(1)
actions.lightPick=v=>step(+v-index)
PC.zoomStatus=z=>{if($('.zoom-readout'))$('.zoom-readout').textContent=Math.round(z*100)+'%'}
actions.enlarge=()=>{immersive=gallery(id());index=ui.galleryIndex||0;drawViewer()}
actions.glass=()=>{glass=!glass;$('.glass-btn')?.classList.toggle('chosen',glass);$('.loupe')?.remove()}
function point(box,ev){
 let img=$('img',box);if(!img?.naturalWidth||!glass)return
 let r=img.getBoundingClientRect(),aspect=img.naturalWidth/img.naturalHeight,w=Math.min(r.width,r.height*aspect),h=w/aspect,x=ev.clientX-r.left-(r.width-w)/2,y=ev.clientY-r.top-(r.height-h)/2
 let lens=$('.loupe',box)
 if(x<0||x>w||y<0||y>h){lens?.remove();return}
 if(!lens){lens=document.createElement('span');lens.className='loupe';box.append(lens);box.onpointerleave=()=>$('.loupe',box)?.remove()}
 let b=box.getBoundingClientRect(),size=174
 Object.assign(lens.style,{left:Math.max(0,Math.min(b.width-size,ev.clientX-b.left-size/2))+'px',top:Math.max(0,Math.min(b.height-size,ev.clientY-b.top-size/2))+'px',backgroundImage:`url("${img.src}")`,backgroundSize:`${w*2.75}px ${h*2.75}px`,backgroundPosition:`${size/2-x*2.75}px ${size/2-y*2.75}px`})
}
document.addEventListener('pointermove',ev=>{if(!glass)return;let b=ev.target.closest('.immersive .pc-viewport,.gallery-main');if(b)point(b,ev)})
document.addEventListener('wheel',ev=>{
 let b=ev.target.closest('.gallery-main');if(!b||ui.page!=='detail'||ui.modal||ev.ctrlKey||ev.deltaY>=0)return
 if(!ev.shiftKey&&!b.matches(':focus-visible')&&!b.matches(':hover'))return
 ev.preventDefault();actions.enlarge();actions.magnify('light|1')
},{passive:false})
const origin=()=>{
 let list=PC.context
 if(!list?.keys?.includes(id()))return {keys:works.filter(w=>!w.catalogOnly).map(w=>w.id),path:'collections',label:'全部馆藏'}
 return list
}
function neighbor(d){let keys=origin().keys,j=keys.indexOf(id())+d;if(keys[j]){delete scrolls['detail/'+keys[j]];go('detail',keys[j])}}
actions.moveItem=v=>neighbor(+v)
actions.backResults=()=>visit(origin().path)
actions.wide=()=>{hidden=!hidden;render()}
actions.relatedSearch=v=>{let [p,k,q]=v.split('|');states[p]={...{scope:'',limit:24,q:''},[k]:q};go(p)}
actions.relTab=v=>{state().related=v;refreshRelated()}
function relations(w){
 let x=clay.foot.find(f=>f.parent===w.id),lib=markLibraries.find(m=>m.images.some(y=>String(y.id)===w.id)),record=w.id.startsWith('r')?atlas.records.find(y=>'r'+y.key===w.id):null
 let nav=[]
 if(lib)nav.push(link(e(lib.title)+' · 图墙','marks',lib.id,'small soft'))
 if(x)nav.push(a('本件胎底 · '+x.shots.length+' 处细节','relatedSearch','feet|object|'+w.id,'small soft'))
 if(w.form&&clay.forms.some(f=>f.name===w.form))nav.push(a(e(w.form)+' · 器型谱','relatedSearch','shapes|shape|'+w.form,'small soft'))
 for(let [k,l] of [['motifs','纹饰局部'],['painting','画谱局部'],['writing','书谱局部']])if(discovery.fragments.some(f=>f.theme===k&&discovery.arts[f.art]?.url?.endsWith('/'+w.id)))nav.push(a(l,'relatedSearch',k+'|object|'+w.id,'small soft'))
 if(record){
 let k=record.date?.includes('弘治')?'HZ':['007626','010258','016398','016889','002655','002657'].includes(record.key)?'MK':''
 if(k)nav.push(link('查看关联研报','report',k,'small soft'))
 }
 if(w.type==='瓷器')nav.push(link('宫廷档案检索','archives','','small'),link('查找图录','catalog','','small'))
 let list=works.filter(y=>y.id!==w.id&&!y.catalogOnly)
 let groups={'相近藏品':list.map(y=>{
 let v=0
 if(w.form&&y.form===w.form)v+=6
 if(y.type===w.type)v+=3
 if(y.period===w.period)v+=2
 if(w.mark&&y.mark===w.mark)v+=3
 if(y.motif&&w.motif===y.motif)v+=3
 if(y.glaze&&w.glaze===y.glaze)v+=2
 if(w.title.slice(-1)===y.title.slice(-1))v+=5
 return [y,v]
 }).filter(o=>o[1]>0).sort((a,b)=>b[1]-a[1]).map(o=>o[0]),'同一时期':list.filter(y=>PC.china(y.period)===PC.china(w.period)&&PC.china(y.period)!=='其他'),'同一机构':list.filter(y=>y.institution===w.institution&&y.institution)}
 if(w.form)groups['相同器型']=list.filter(y=>y.form===w.form)
 if(w.motif)groups['相同纹饰']=list.filter(y=>y.motif===w.motif)
 let keys=Object.keys(groups).filter(k=>groups[k].length),chosen=keys.includes(state().related)?state().related:keys[0]
 let hits=[...data().notes.filter(n=>n.refs?.includes(path())).map(n=>['note',n]),...data().pins.filter(n=>n.ref===path()).map(n=>['pin',n]),...data().pairs.filter(n=>n.keys.includes(w.id)).map(n=>['comparison',n]),...data().projects.filter(n=>n.refs?.includes(path())).map(n=>['project',n])]
 return `${nav.length?section('继续查阅')+group(...nav):''}${hits.length?section('我的相关研究')+group(...hits.map(([k,n])=>link(e(n.title),k,n.id,'small'))):''}${keys.length?section('关联馆藏',group(...keys.map(k=>a(k,'relTab',k,k===chosen?'small active':'small'))))+PC.cards(groups[chosen].slice(0,4)):''}`
}
function refreshRelated(){let el=$('#related');if(el)el.innerHTML=relations(find(id()))}
const detailBase=pages.detail
pages.detail=()=>{
 let w=find(id()),h=detailBase();if(!w)return h
 let src=origin(),n=src.keys.indexOf(id()),bar=`<div class="item-nav">${a(icon('left')+'返回'+e(src.label),'backResults','','text small')}${group(n>0?a(icon('left')+'上一件','moveItem','-1','small'):'',`<span>第 ${n+1} / ${src.keys.length} 件</span>`,n+1<src.keys.length?a('下一件'+icon('right'),'moveItem','1','small'):'',a(hidden?'显示资料':'隐藏资料','wide','','small'))}</div>`
 h=h.replace('class="detail-layout"',`class="detail-layout ${hidden?'only-image':''}"`).replace('<div class="detail-layout',bar+'<div class="detail-layout').replace('data-pc="zoom"','data-pc="enlarge"').replace(/<section class="section">[\s\S]*$/,'<section id="related"></section></div>')
 return h
}
hooks.push(changed=>{
 if(changed){hidden=!!$('.only-image');glass=false}
 if(ui.page!=='detail'||!find(id()))return
 refreshRelated()
 let stage=$('.gallery-stage'),w=find(id())
 if(!stage)return
 stage.insertAdjacentHTML('beforeend',`<div class="image-actions">${ib('局部放大镜','lens','glass','','glass-btn'+(glass?' chosen':''))}${ib('沉浸看图（空格键）','expand','enlarge')}</div>`)
 let src=$('.gallery-main')
 src.title='点击或向上滚动进入沉浸看图，可滚轮缩放、拖动与切图'
 let tools=$('.detail-layout [data-pc="compareAdd"]')
 if(tools)tools.outerHTML=PC.trayButton(id(),ui.galleryIndex)
 if(changed){let d=data();if(account.logged){d.recent=uniq([id(),...(d.recent||[])]).slice(0,24);save()}}
 let x=$('.top-actions-detail')
 if(x)x.insertAdjacentHTML('afterend',`<small class="item-quota">${member()?`下载可用　今日 ${Math.max(0,10-account.usedDownloadDay)} 张　·　本月 ${Math.max(0,100-account.usedDownloadMonth)} 张`:'普通用户可预览，会员可下载授权图片'}　<a href="#membership">权益说明</a></small>`)
})
const previous=PC.handleKey
PC.handleKey=ev=>{
 if(previous?.(ev))return true
 if(ev.target.matches('input,select,textarea,[contenteditable]'))return false
 if(ui.modal&&$('.immersive')&&['+','=','-','0'].includes(ev.key)){
 ev.preventDefault();actions.magnify('light|'+(ev.key==='-'?-1:ev.key==='0'?0:1));return true}
 if(ui.page!=='detail'||ui.modal)return false
 if(ev.altKey&&['ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();neighbor(ev.key==='ArrowUp'?-1:1);return true}
 if(ev.code==='Space'&&!ev.target.closest('button,a')){ev.preventDefault();actions.enlarge();return true}
 return false
}
document.addEventListener('error',ev=>{
 let im=ev.target;if(im.tagName!=='IMG'||!im.closest('main,#overlay')||im.dataset.failed)return
 im.dataset.failed='1'
 let host=im.closest('.object-photo,.pc-viewport,.gallery-main,.pc-tile>button,.mark-image,.pc-paper')
 if(!host)return
 host.classList.add('photo-error');host.insertAdjacentHTML('beforeend','<span class="retry-wrap">图片未加载　<span role="button" tabindex="0" data-pc="retryImg">重试</span></span>')
},true)
actions.retryImg=(v,b)=>{let host=b.closest('.photo-error'),im=$('img[data-failed]',host);if(!im)return
 host.classList.remove('photo-error');b.parentElement.remove();delete im.dataset.failed;im.src=im.src}
window.addEventListener('offline',()=>notice('网络已断开，已加载的资料可继续查看'))
window.addEventListener('online',()=>{all('[data-pc="retryImg"]').forEach(x=>x.click());notice('网络已恢复，正在重新加载图片')})

})();
