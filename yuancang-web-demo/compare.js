;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const {work,at,refKey,fresh}=PC,{empty,viewport,pair}=PC.lens
const icons={
 heart:'M20.5 5a5.4 5.4 0 0 0-7.7 0L12 6l-.9-1a5.4 5.4 0 0 0-7.6 7.7L12 21l8.5-8.3a5.5 5.5 0 0 0 0-7.7Z',
 check:'m5 12 4 4L19 6',compare:'M3 5h7v14H3zM14 5h7v14h-7z',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',eye:'M2 12Q12 -3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',side:'M3 4h18v16H3zM9 4v16',plus:'M4 12h16M12 4v16',close:'m6 6 12 12M6 18 18 6',up:'m5 14 7-7 7 7',down:'m5 10 7 7 7-7',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',folder:'M3 5h7l2 3h9v12H3z',
 note:'M17 14v6H4V4h9M10 12l9-9 2 2-9 9-3 1z',lens:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',swap:'M3 8h17l-4-4M21 16H4l4 4',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
}
const icon=name=>`<svg class="yc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
const ib=(label,name,cmd,v='',cls='')=>`<button type="button" class="yc-icon ${cls}" title="${e(label)}" aria-label="${e(label)}" data-pc="${cmd}" data-v="${e(v)}">${icon(name)}</button>`
let folded=false
const tray=()=>data().tray??=[]
const inTray=k=>tray().some(x=>x.k===k)
const newTitle=keys=>keys.map(k=>work(k).title).join(' · ')
const trayButton=(k,i=0)=>a(icon('compare')+(inTray(k)?'已加入':'加入对比'),'compareAdd',k+'|'+i,'small tray-add'+(inTray(k)?' active':''))
Object.assign(PC,{icon,ib,tray,inTray,trayButton})
function updateBar(){
 $('#tray')?.remove()
 for(let b of all('[data-pc="compareAdd"]')){
 let k=b.dataset.v.split('|')[0];if(!k)continue
 let chosen=inTray(k)
 b.classList.toggle('picked',chosen);b.setAttribute('aria-pressed',String(chosen));b.title=chosen?'从对比栏移除':'加入对比'
 if(b.classList.contains('tray-add'))b.innerHTML=icon(chosen?'check':'compare')+(chosen?'已加入':'加入对比')
 if(b.classList.contains('yc-icon')){b.setAttribute('aria-label',b.title);b.innerHTML=icon(chosen?'check':'compare')}
 }
 let entries=tray().filter(x=>work(x.k))
 if(entries.length!==tray().length)data().tray=entries
 let count=entries.length,show=count>0&&ui.page!=='comparison'&&account.logged
 document.body.classList.toggle('with-tray',!!show&&!folded)
 if(!show)return
 const label=icon('compare')+' 藏品对比　'+count+' / 4'
 document.body.insertAdjacentHTML('beforeend',`<aside id="tray" aria-label="藏品对比栏" class="${folded?'folded':''}">${folded?a(label+icon('up'),'foldTray','','primary'):`<div class="tray-inner"><strong>${label}</strong><div class="tray-items">${entries.map(({k,i})=>`<div title="${e(work(k).title)}">${thumb(at(k,i))}<span>${e(work(k).title)}</span>${ib('移除'+work(k).title,'close','compareAdd',k)}</div>`).join('')}${count<4?a(icon('plus')+' 添加','trayPick','','text small'):''}</div>${a('清空','trayClear','','text small')}${count===1?a('再选一件','trayPick','','primary') : a('开始对比','trayStart','','primary')}${ib('收起对比栏','down','foldTray')}</div>`}</aside>`)
}
hooks.push(updateBar)
actions.foldTray=()=>{folded=!folded;updateBar()}
actions.trayClear=()=>{data().tray=[];save();updateBar()}
actions.compareAdd=(arg='',btn)=>{
 let [k,j]=arg.split('|'),v=Number(j)||0
 if(!gate(()=>actions.compareAdd(arg)))return
 if(!k)return actions.trayPick()
 if(!work(k))return notice('该图片当前不可用')
 let entries=tray(),added=!inTray(k)
 if(added&&entries.length>=4){folded=false;updateBar();return notice('最多对比 4 件，请先移除一件')}
 if(added){entries.push({k,i:v});folded=false}else data().tray=entries.filter(x=>x.k!==k)
 save();updateBar()
 if(ui.modal)notice(added?'已加入对比栏 · '+tray().length+' / 4':'已从对比栏移除')
}
actions.trayStart=()=>{
 if(!gate(actions.trayStart))return
 let entries=tray().filter(x=>work(x.k))
 if(entries.length<2)return actions.trayPick()
 let keys=entries.map(x=>x.k),p=fresh('pairs',{keys,views:entries.map(x=>({...empty(),i:x.i})),title:newTitle(keys),sync:true,status:'草稿'})
 data().tray=[];save();go('comparison',p.id)
}
let index=null,limit
function chooser(){
 let host=$('#pairList');if(!host)return
 let scope=$('#pairScope').value,q=$('#pairQ').value
 let list=[...data().photos,...works].filter(w=>!w.catalogOnly&&match([w.title,w.accession,w.period,w.institution,w.mark].join(' '),q)&&(scope==='全部'||(scope==='我的收藏'?account.saved.includes(w.id):scope==='我的图片'?!find(w.id):!!find(w.id))))
 const keys=index===null?tray().map(x=>x.k):pair().keys
 host.innerHTML=list.length?grid(list.slice(0,limit).map(w=>`<button class="pick-choice ${keys.includes(w.id)?'chosen':''}" type="button" data-pc="pairPick" data-v="${e(w.id)}" ${index!==null&&keys.includes(w.id)?'disabled':''}>${thumb(w.image,w.title)}${keys.includes(w.id)?'<b>'+icon('check')+' 已选</b>':''}<strong>${e(w.title)}</strong><small>${e(w.period||w.institution)}　${e(w.accession||'')}</small></button>`),'four')+(list.length>limit?a('加载更多','pickMore','','soft'):''):'<p class="empty">没有可选图片，换个关键词或资料来源。</p>'
 if(index===null)$('#pickFoot').innerHTML=group(`已选 ${keys.length} / 4 件`,a('继续浏览','cancel'),keys.length>=2?a('开始对比','trayStart','','primary'):'')
}
function pick(n){
 if(!gate(()=>pick(n)))return
 index=n;limit=28
 ask(n===null?'选择对比藏品':n===pair().keys.length?'添加一件藏品':'更换第 '+(n+1)+' 件',group(input('q','','名称、年代、机构或编号','search','id="pairQ" autofocus'),select('scope',['全部','我的收藏','我的图片','馆藏'],null,'id="pairScope"'))+'<div id="pairList"></div>',n===null?'<div id="pickFoot"></div>':'',true)
 $('#pairQ').oninput=$('#pairScope').onchange=()=>{limit=28;chooser();$('#pairList').scrollTop=0}
 chooser()
}
actions.pickMore=()=>{limit+=28;chooser()}
actions.trayPick=()=>pick(null)
actions.changeSide=v=>pick(+v)
function revise(){
 let x=pair();x.title=newTitle(x.keys);x.status='草稿';x.at=now();closeModal();store()
}
actions.pairPick=k=>{
 if(index===null){actions.compareAdd(k);chooser();return}
 let x=pair();if(!x||index>=4||x.keys.includes(k))return
 x.keys[index]=k;x.views[index]=empty();revise()
}
actions.removeSide=n=>{let x=pair();if(x.keys.length<3)return;x.keys.splice(+n,1);x.views.splice(+n,1);revise()}
actions.swap=arg=>{
 let x=pair(),i=+arg||0,j=i+1
 if(j>=x.keys.length)return
 for(let list of [x.keys,x.views])[list[i],list[j]]=[list[j],list[i]]
 revise()
}
actions.syncPair=()=>{pair().sync=!pair().sync;store()}
actions.angle=v=>{let [n,i]=v.split('|');pair().views[n]={...empty(),i:+i};if(pair().sync)pair().views.forEach(y=>Object.assign(y,{x:0,y:0,z:1}));store()}
actions.allAngle=v=>{
 let x=pair(),skipped=0
 x.views=x.keys.map(k=>{let i=v==='整体'?0:gallery(k).findIndex(g=>v==='底部'?/底|足/.test(g.label):v==='款识'?/款/.test(g.label):/局部|细节/.test(g.label))
 if(i<0)skipped++
 return {...empty(),i:Math.max(0,i)}})
 store();if(skipped)notice(skipped+' 件没有该视角，保留整器图')
}
actions.fitMode=v=>{let x=pair();x.fit=v;x.views=x.views.map(y=>({...empty(),i:y.i}));store()}
actions.differences=()=>{pair().diff=!pair().diff;store()}
actions.fromPair=()=>{let x=pair(),text=(x.memo||'')+'\n\n对比依据\n'+x.keys.map((k,i)=>{let w=work(k);return (i+1)+'. '+[w.title,w.period,w.institution,w.accession,gallery(k)[x.views[i].i]?.label].filter(Boolean).join(' · ')}).join('\n');actions.noteRef(path(),text)}
pages.comparison=()=>{
 let x=pair();if(!x||x.keys.some(k=>!work(k)))return pages.pairs()
 let n=x.keys.length,panes=x.keys.map((k,i)=>{
 let w=work(k),v=x.views[i],imgs=gallery(k)
 return `<section class="view-pane"><header><b>${String.fromCharCode(65+i)}</b><strong title="${e(w.title)}">${e(w.title)}</strong>${a('更换','changeSide',i,'text small')}${n>2?ib('移除此件','close','removeSide',i):''}</header>
 ${viewport(at(k,v.i),i)}
 <div class="view-zoom">${a('−','magnify',i+'|-1','text small')}<button data-pc="magnify" data-v="${i}|0" data-scale="${i}" title="还原视图">100%</button>${a('＋','magnify',i+'|1','text small')}${ib('放大单图','expand','zoom',at(k,v.i))}</div>
 <footer>${imgs.length>1?select('angle',imgs.map((g,j)=>[j,g.label]),v.i,`aria-label="第 ${i+1} 件视角" data-change="paneAngle" data-n="${i}"`):'<small>整体</small>'}${a('标记','pinNew',k+'|'+v.i,'text small')}${a('原资料','openRef',refKey(k),'text small')}</footer>${i<n-1?ib('与右侧交换','swap','swap',i,'swap-pane'):''}</section>`})
 let fields=[['年代','period'],['分类','type'],['馆藏机构','institution'],['馆藏编号','accession'],['器型','form'],['尺寸','dimensions'],['材质','material'],['窑口','kiln'],['款识','mark'],['釉彩','glaze'],['纹饰','motif']]
 let rows=fields.map(([l,t])=>[l,x.keys.map(k=>work(k)[t]||'—')]).filter(([,vs])=>vs.some(v=>v!=='—')&&(!x.diff||uniq(vs).length>1))
 let modes=['整体','款识','底部','局部']
 return wrap('藏品对比',`<div id="compareStage" style="--count:${n}"><div class="view-toolbar">${group(a(x.sync?'同步缩放 ✓':'独立缩放','syncPair','',x.sync?'active small':'small'),select('fit',['适应窗口','等高查看'],x.fit,'data-change="fit" aria-label="适配方式"'),select('views',[['','统一视角'],...modes],'','aria-label="统一视角" data-change="angles"'),n<4?a(icon('plus')+' 添加','changeSide',n,'small'):'')}${group(a('加入专题','collect',path(),'small'),a('生成对比笔记','fromPair','','small soft'),a(icon('expand')+' 全屏','full','','text small'))}</div>
 <div class="view-row ${x.fit==='等高查看'?'fit-height':''}">${panes.join('')}</div></div>
 <div class="view-table">${section('对照资料',a((x.diff?'显示全部':'只看差异'),'differences','',x.diff?'small active':'small'))}<div class="card">${rows.map(([l,vs])=>`<div class="diff-row ${uniq(vs).length>1?'varies':''}" style="--count:${n}"><b>${l}</b>${vs.map(v=>`<span>${e(v)}</span>`).join('')}</div>`).join('')||'<p class="pad">已有著录中没有可显示的差异。</p>'}</div></div>`+section('对比手记',group(a('另存副本','duplicate',id(),'small'),a('生成对比帖','pairPost',id(),'small')))+panel(`<form data-form="pair">${area('memo',x.memo,'记录观察、判断依据和待核问题。视角和手记自动保留。',4)}${group(submit('保存对比'),`<small id="pairStatus">${x.status}</small>`)}</form>`),'滚轮缩放，拖动平移，双击复位。图像等高仅用于观察形制，实物尺寸请核对著录。',link('对比记录','pairs'))
}
changes.paneAngle=x=>actions.angle(x.dataset.n+'|'+x.value)
changes.fit=x=>actions.fitMode(x.value)
changes.angles=x=>{if(x.value)actions.allAngle(x.value)}
document.addEventListener('input',ev=>{if(ev.target.matches('[data-form="pair"] textarea'))$('#pairStatus').textContent='草稿已保存'})

})();
