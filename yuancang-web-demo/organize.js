;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const {icon,ib,get,info,reference,filtered}=PC
const labels={detail:'参考馆藏',photo:'实拍图片',comparison:'对比记录',pin:'研究标记',note:'研究笔记',reader:'研报与文献',book:'研报与文献',volume:'研报与文献',archiveDetail:'研报与文献',catalogItem:'研报与文献'}
const kind=k=>labels[k.split('/')[0]]||'其他资料'
const current=()=>get('projects',id())
const oldDesk=pages.desk
pages.desk=()=>{
 let d=data(),s=state()
 if(s.q)return oldDesk()
 let recent=Object.entries({notes:'note',projects:'project',reads:'reader',pairs:'comparison',pins:'pin'}).flatMap(([t,k])=>d[t].filter(x=>!x.status?.includes('归档')).map(x=>({x,ref:x.key||k+'/'+x.id}))).sort((a,b)=>b.x.at-a.x.at).slice(0,5)
 let seen=(d.recent||[]).map(find).filter(Boolean).slice(0,4),saved=account.saved.slice(0,4).map(find).filter(Boolean)
 let actionsRow=group(a('新建专题','projectNew','','primary'),a('写笔记','noteRef'),a('新建对比','compareAdd'),link('导入图片','album'))
 return deskWrap('研究工作台',actionsRow+`<div class="desk-overview">${panel(section('继续研究',link('阅读记录','reads','','small text'))+(recent.length?recent.map(({x,ref})=>row(x.title,kind(ref)+' · '+date(x.at),a('继续','openRef',ref,'small soft'),x.image)).join(''):'<p>打开藏品写笔记、保存对比或阅读研报后，可以从这里继续。</p>'+group(link('检索馆藏','collections','','soft'),link('浏览研报','reports','','text'))))}${panel(section('我的资料')+Object.entries({projects:'研究专题',notes:'研究笔记',pairs:'对比记录',pins:'研究标记',photos:'实拍图片'}).map(([k,t])=>`<a class="stat-link" href="#${k==='photos'?'album':k}">${t}<b>${d[k].length}　›</b></a>`).join(''))}</div>`+
 (seen.length?section('最近浏览')+PC.cards(seen):'')+
 (saved.length?section('近期收藏',link('全部收藏','favorites','','text small'))+PC.cards(saved):'')+
 (!seen.length&&!saved.length?section('从一件藏品开始')+PC.cards(works.slice(0,4)):''),search('搜索工作台中的资料'),'照片、笔记和手记仅自己可见')
}
let marked=new Set(),moved=null,undo=null,undoTimer
function offerUndo(message,fn){
 undo={fn,who:user()};clearTimeout(undoTimer);$('#undoPop')?.remove()
 document.body.insertAdjacentHTML('beforeend',`<div id="undoPop" role="status">${e(message)}${a('撤销','undo','','text small')}${ib('关闭','close','dropUndo')}</div>`)
 undoTimer=setTimeout(actions.dropUndo,12000)
}
actions.dropUndo=()=>{undo=null;$('#undoPop')?.remove()}
actions.undo=()=>{if(undo&&user()===undo.who){undo.fn();store();notice('已撤销')}actions.dropUndo()}
const erase=actions.erase
actions.erase=v=>{
 let [t,k]=v.split('|'),obj=get(t,k),index=data()[t].indexOf(obj)
 if(!obj)return
 erase(v)
 offerUndo('已删除「'+obj.title+'」',()=>{if(!get(t,k))data()[t].splice(index,0,obj)})
}
const drop=actions.dropRef
actions.dropRef=i=>{
 let x=ui.page==='note'?get('notes',id()):current(),r=x.refs[i]
 drop(i);offerUndo('已移除引用，原资料仍保留',()=>{if(!x.refs.includes(r))x.refs.splice(+i,0,r)})
}
pages.project=()=>{
 let x=current();if(!x)return pages.projects()
 let s=state(),types=['全部',...uniq(x.refs.map(kind))],tab=types.includes(s.kind)?s.kind:'全部'
 let refs=x.refs.filter(k=>(tab==='全部'||kind(k)===tab)&&match([info(k)?.title,info(k)?.institution,info(k)?.accession,info(k)?.tags,kind(k)].join(' ')))
 let list=refs.map(k=>{let i=x.refs.indexOf(k),obj=info(k);return `<article draggable="true" class="ref-card" data-ref="${e(k)}"><span class="grip" title="拖动排序">⠿</span><input type="checkbox" data-change="projectSelect" value="${e(k)}" ${marked.has(k)?'checked':''} aria-label="选择${e(obj?.title)}">${obj?.image&&!obj.restricted?thumb(obj.image):'<div class="ref-icon">'+icon(kind(k)==='对比记录'?'compare':'note')+'</div>'}<div><strong>${e(obj?.title||'资料暂不可见')}</strong><small>${e([kind(k),obj?.institution,obj?.tags].filter(Boolean).join(' · '))}</small></div>${group(i?ib('上移','up','shiftRef',i):'',i<x.refs.length-1?ib('下移','down','downRef',i):'',obj?a('打开','openRef',k,'small soft'):'',ib('从专题移除','close','dropRef',i))}</article>`})
 let body=panel(`<div class="project-summary"><div><small>研究问题</small><p class="pc-prose">${e(x.desc||'在「编辑专题」中补充研究问题')}</p></div><div><small>证据与阶段结论</small><p class="pc-prose">${e(x.summary||'尚未填写')}</p></div></div>`)
 return deskWrap(x.title,body+section('关联资料 · '+x.refs.length,group(a('写专题笔记','noteRef'),a('添加资料','addRef','','primary')))+group(tabs(types,'kind',tab),search('专题内搜索'))+
 panel(`<div class="project-actions">${a('全选当前结果','refAll','','small text')}<small>可拖动排序</small><div id="refTools"></div></div>`+(list.join('')|| (x.refs.length?none('没有匹配的资料'):'<p>可添加馆藏、阅读记录、笔记、对比、标记和实拍图片。</p>'))),group(link('专题列表','projects'),a('编辑专题','editProject',id())),x.status||'进行中')
}
function updateRefs(){
 if(!$('#refTools'))return
 let keys=all('.ref-card').map(n=>n.dataset.ref)
 marked=new Set([...marked].filter(k=>keys.includes(k)))
 for(let b of all('.ref-card input'))b.checked=marked.has(b.value)
 $('#refTools').innerHTML=marked.size?group('已选 '+marked.size+' 项',a('复制到其他专题','copyRefs','','small'),a('批量移除','removeRefs','','warn small'),a('取消','refNone','','text small')):''
}
hooks.push(changed=>{
 if(changed)marked.clear()
 if(undo&&undo.who!==user())actions.dropUndo()
 updateRefs()
 if(ui.page==='marks'&&id()){let lib=markLibraries.find(x=>x.id===id());if(lib)PC.remember(filteredMarkImages(lib).map(x=>find(x.id)).filter(Boolean),'款识图墙')}
})
actions.downRef=i=>actions.shiftRef(+i+1)
changes.projectSelect=x=>{if(x.checked)marked.add(x.value);else marked.delete(x.value);updateRefs()}
actions.refAll=()=>{marked=new Set(all('.ref-card').map(el=>el.dataset.ref));updateRefs()}
actions.refNone=()=>{marked.clear();updateRefs()}
actions.copyRefs=()=>{
 let list=data().projects.filter(x=>x!==current()&&!x.status)
 ask('复制到其他专题',(list.map(x=>row(x.title,x.refs.length+' 项资料',a('复制到这里','pasteRefs',x.id,'small'))).join('')||'<p>可创建新的研究专题</p>')+`<form data-form="copyNew">${field('新建专题',input('title','','专题名称','text','required maxlength="80"'))}${submit('创建并复制')}</form>`)
}
forms.copyNew=d=>{if(!d.title.trim()||data().projects.some(x=>x.title===d.title.trim()))return notice('请填写未使用的专题名称');actions.pasteRefs(PC.fresh('projects',{title:d.title.trim(),refs:[]}).id)}
actions.pasteRefs=k=>{let x=get('projects',k);x.refs=uniq([...x.refs,...marked]);x.at=now();closeModal();marked.clear();store();notice('已复制到「'+x.title+'」')}
actions.removeRefs=()=>ask('移除所选引用',`将从专题移除 ${marked.size} 项，原始资料仍保留。`,group(a('取消','cancel'),a('确认移除','removeConfirmed','','primary')))
actions.removeConfirmed=()=>{
 let x=current(),before=x.refs.slice(),keys=[...marked]
 x.refs=x.refs.filter(k=>!marked.has(k));marked.clear();closeModal();store()
 offerUndo('已移除 '+keys.length+' 项引用',()=>{keys.forEach(k=>{if(!x.refs.includes(k))x.refs.splice(before.indexOf(k),0,k)})})
}
document.addEventListener('dragstart',ev=>{let node=ev.target.closest('.ref-card');if(!node)return;moved=node.dataset.ref;ev.dataTransfer.setData('text/plain',moved);ev.dataTransfer.effectAllowed='move';node.classList.add('moving')})
document.addEventListener('dragover',ev=>{if(!moved)return;let node=ev.target.closest('.ref-card');all('.drag-target').forEach(n=>n.classList.remove('drag-target'));if(node){ev.preventDefault();node.classList.add('drag-target')}})
document.addEventListener('drop',ev=>{
 let node=ev.target.closest('.ref-card');if(!moved||!node)return;ev.preventDefault()
 let refs=current().refs,i=refs.indexOf(moved),j=refs.indexOf(node.dataset.ref);if(i>=0&&j>=0&&i!==j){refs.splice(i,1);refs.splice(j,0,moved);store()}moved=null
})
document.addEventListener('dragend',()=>{moved=null;all('.drag-target,.moving').forEach(n=>n.classList.remove('drag-target','moving'))})
const back=document.createElement('button')
back.type='button';back.id='pageTop';back.innerHTML=icon('up');back.title='回到顶部';back.setAttribute('aria-label','回到顶部');back.hidden=true;back.onclick=()=>window.scrollTo(0,0);document.body.append(back)
window.addEventListener('scroll',()=>{back.hidden=scrollY<680})

})();
