;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const get=(t,k)=>data()[t].find(x=>x.id===k),work=k=>find(k)||get('photos',k),at=(k,i=0)=>gallery(k)[i]?.src||work(k)?.image
const info=key=>{
 let [p,k='']=key.split('/'), [b,n]=k.split('~')
 if(p==='detail'||p==='photo')return work(k)
 if(p==='volume'){let g=atlas.groups.find(g=>g.g===k);if(g)return {title:g.title,image:g.cover?'../yuancang-quota-marks/research/media/'+g.cover:''}}
 if(p==='thread'&&PC.post?.(k))return PC.post(k)
 if(p==='reader')return PC.readerInfo(key)
 if(p==='book'){let x=books.find(x=>x.id===b);if(x)return {title:x.title+(n?' · 第 '+n+' 页':''),image:x.images&&member()?'assets/discovery/'+x.images[(+n||1)-1]:'',restricted:!member()}}
 if(p==='archiveDetail')return archivesDemo.find(x=>x.id===k)
 if(p==='event')return activities.find(x=>x.id===k)
 if(p==='catalogItem'){let x=atlas.objects[b];if(x)return {title:x[0],image:member()&&x[5]?'../yuancang-quota-marks/research/media/'+x[5]:'',restricted:!member()}}
 return get(({note:'notes',comparison:'pairs',project:'projects',pin:'pins',thread:'posts',result:'logs'})[p]||'saved',k)||data().saved.find(x=>x.key===key)
}
const open=key=>{if(key.startsWith('book/')&&key.includes('~')){let [k,n]=key.slice(5).split('~');account.readPositions[k]=+n-1;ui.readPage=+n-1;go('book',k)}else visit(key)}
const fresh=(t,props)=>{let x={id:uid(),at:now(),...props};data()[t].unshift(x);save();return x}
const reference=(k,extra='')=>{let x=info(k);return row(x?.title||'引用已移除',k.split('/')[0]==='photo'?'私人图片':x?.institution||'',group(x?a('打开','openRef',k,'small'):'',extra),x?.restricted?'':x?.image)}
Object.assign(PC,{get,work,at,info,fresh,reference})
actions.openRef=open
const refKey=k=>(find(k)?'detail/':'photo/')+k
PC.refKey=refKey
const tools=(k,i)=>group(a('加入对比','compareAdd',k,'soft'),a('标记细节','pinNew',k+'|'+i),a('写笔记','noteNew',k),a('加入专题','collect',refKey(k)),a('查找相似','visualFrom',k+'|'+i))
pages.detail=()=>{
 let w=find(id());if(!w)return wrap('未找到藏品',link('返回馆藏','collections'))
 let h=detail().replace('data-action="download-open"','data-pc="download"').replace('data-action="gallery-view"',`data-pc="zoom" data-v="${e(at(id(),ui.galleryIndex))}"`).replace('data-action="share-detail"','data-pc="share"').replace('</div></div><div class="card detail-info',`</div>${tools(id(),ui.galleryIndex)}</div><div class="card detail-info`)
 if(!/^https?:/.test(w.source||''))h=h.replace(/<a href="[^"]*" target="_blank" rel="noopener">查看馆藏原始记录<\/a>/g,'参见收藏机构著录')
 if(member()){let cols=ui.detailTab==='metadata'?Object.entries(w.meta||{}):[['器型',w.form],['尺寸',w.dimensions],['材质',w.material],['款识',w.mark],['纹饰',w.motif],['窑口',w.kiln],['说明',w.desc]];h=h.replace('<p class="rule detail-note">',()=>cols.filter(([,v])=>v&&typeof v!=='object').map(([l,v])=>kv(e(l),e(v))).join('')+'<p class="rule detail-note">')}
 return h.replace(/>undefined</g,'><')
}
PC.log=(kind,title,target,fields={})=>{if(account.logged&&title)return fresh('logs',{kind,title,target,...fields})}
PC.reading=(key,title,desc,image='')=>{if(!account.logged)return;let d=data();d.reads=d.reads.filter(x=>x.key.split('~')[0]!==key.split('~')[0]);fresh('reads',{key,title,desc,image})}
hooks.push(changed=>{
 if(!account.logged)return
 if(ui.page==='book'){let b=books.find(x=>x.id===id());if(!b?.images||!member())return;let n=(ui.readPage||0)+1;account.readPositions[id()]=n-1;let k=path()+'~'+n
 if(data().reads[0]?.key!==k)PC.reading(k,b.title,'第 '+n+' 页','assets/discovery/'+b.images[n-1])
 $('.reader-side')?.insertAdjacentHTML('beforeend',group(a('标记','pinRef',k,'small'),a('笔记','noteRef',k,'small'),a('专题','collect',k,'small')))}
 if(changed&&ui.page==='archiveDetail'&&member()){let x=info(path());if(x)PC.reading(path(),x.title,'宫廷档案')}
 if(ui.page==='archiveDetail')$('.pagehead')?.insertAdjacentHTML('afterend',group(a('摘录笔记','noteRef',path()),a('加入专题','collect',path())))
})
const titles={notes:'笔记',projects:'专题',pairs:'对比',pins:'标记',photos:'图片',logs:'检索',reads:'阅读'},routes={notes:'note',projects:'project',pairs:'comparison',pins:'pin',photos:'photo',logs:'result'}
const items=(t,rows,tail=()=>'',cap=state().limit)=>rows.length?panel(rows.slice(0,cap).map(x=>row(x.title,[x.pinned?'置顶':'',x.status,x.kind,x.desc,x.tags,x.memo,date(x.at)].filter(Boolean).join(' · '),group(tail(x),a(t==='logs'?'回看':'打开','openRef',t==='logs'?'result/'+x.id:x.key||routes[t]+'/'+x.id,'small soft'),a('删除','remove',t+'|'+x.id,'small text')),x.image)).join(''))+more(rows.length):none('这里还没有相关'+titles[t])
const filtered=t=>data()[t].filter(x=>match([x.title,x.content,x.tags,x.kind,x.memo,x.desc,x.status,x.summary,x.refs?.map(k=>info(k)?.title).join(' ')].join(' ')))
PC.items=items;PC.filtered=filtered
actions.remove=v=>{let [t,k]=v.split('|'),x=get(t,k);if(!x)return
 let key=routes[t]+'/'+k,refs=data().projects.concat(data().notes).filter(y=>y.refs?.includes(key))
 if(t==='photos')refs.push(...data().pairs.filter(y=>y.keys.includes(k)),...data().pins.filter(y=>y.ref===key))
 if(refs.length)return ask('仍有引用',`<p>请先从以下内容中移除引用。</p>`+refs.map(y=>row(y.title,'')).join(''))
 ask('删除'+titles[t],`<p>确认移除「${e(x.title)}」？删除后可以在当前操作提示中撤销。</p>`,group(a('取消','cancel'),a('确认删除','erase',v,'primary')))
}
actions.erase=v=>{let [t,k]=v.split('|');data()[t]=data()[t].filter(x=>x.id!==k);closeModal();save();if(id()===k)go(t==='photos'?'album':t);else render()}
const favs=()=>[...Object.entries({saved:'detail',activitySaved:'event',bookSaved:'book',archiveSaved:'archiveDetail'}).flatMap(([t,p])=>(account[t]||[]).map(k=>({key:p+'/'+k,...info(p+'/'+k),t}))),...data().saved]
const types={volume:'收藏图录',detail:'馆藏',event:'活动',book:'图书',archiveDetail:'档案',thread:'帖子',story:'图文',report:'研报',catalogItem:'图录',auction:'拍卖资讯'}
pages.favorites=()=>{let rows=favs().filter(x=>match(x.title)&&(!state().kind||types[x.key.split('/')[0]]===state().kind));return deskWrap('我的收藏',filter('内容类型','kind',Object.values(types))+(rows.length?panel(rows.slice(0,state().limit).map(x=>row(x.title,types[x.key.split('/')[0]]||'资料',group(a('打开','openRef',x.key,'soft small'),a('加入专题','collect',x.key,'small'),a('取消收藏','unstar',x.key,'text small')),x.image)).join(''))+more(rows.length):none('暂无收藏')),search('搜索已收藏内容'))}
actions.unstar=k=>{let x=favs().find(y=>y.key===k);if(x.t)account[x.t]=account[x.t].filter(z=>z!==k.split('/')[1]);else data().saved=data().saved.filter(y=>y.key!==k);store()}
pages.desk=()=>deskWrap('研究工作台',grid([['projects','研究专题'],['notes','笔记'],['pins','标记'],['pairs','对比']].map(([k,t])=>link(`${t}　${data()[k].length}`,k,'','pc-entry')),'four')+group(a('新建专题','projectNew','','primary'),a('写笔记','noteRef'),a('新建对比','compareAdd'),link('导入图片','album'),link('以图搜图','visual'))+Object.keys(titles).map(t=>{let list=filtered(t);return list.length?section(titles[t],link('全部',t==='photos'?'album':t,'','text small'))+items(t,list.slice(0,4)):''}).join('')+(!Object.keys(titles).some(t=>filtered(t).length)?panel(section('从一件藏品开始')+grid(works.slice(0,3).map(w=>tile(w)),'three')):''),search('搜索工作台中的资料'),'工作台资料仅自己可见')
pages.reads=()=>deskWrap('阅读记录',items('reads',filtered('reads'),x=>a('写笔记','noteRef',x.key,'small')),search('搜索图书、研报和档案'))
pages.logs=()=>deskWrap('检索记录',group(filter('检索类型','kind',data().logs.map(x=>x.kind)),a('清空记录','clearLogs','','text'))+items('logs',filtered('logs').filter(x=>!state().kind||x.kind===state().kind),x=>a('备注','memo',x.id,'small')),search('检索词或备注'))
actions.memo=k=>ask('检索备注',`<form data-form="memo">${input('k',k,'','hidden')}${area('memo',get('logs',k).memo||'')}${submit()}</form>`)
forms.memo=d=>{get('logs',d.k).memo=d.memo;closeModal();store()}
actions.clearLogs=()=>ask('清空检索记录','确定删除全部检索记录和搜图快照？',a('确认清空','emptyLogs','','primary'))
actions.emptyLogs=()=>{data().logs=[];closeModal();store()}
pages.result=()=>{let x=get('logs',id());if(!x)return pages.logs();if(x.keys)return PC.visualResults(x);return deskWrap(x.title,panel(row(x.kind,x.memo||date(x.at),a('按原条件检索','replay',id(),'primary'))))}
actions.replay=k=>{let x=get('logs',k);if(x.target==='collections')account.query=x.title;if(x.target==='archives')ui.archiveQuery=x.title;if(x.target==='library')account.bookQuery=x.title;states[x.target]={scope:'',limit:24,q:x.title,...x.filters};go(x.target)}
const projectForm=(key='',x={})=>`<form data-form="project">${input('key',key,'','hidden')}${input('id',x.id||'','','hidden')}${field('专题名称',input('title',x.title,'如 明代青花款识','text','required autofocus maxlength="80"'))}${field('研究问题',area('desc',x.desc,'想弄清什么？',3))}${x.id?field('证据与阶段结论',area('summary',x.summary,'记录观察、依据与待考事项')):''}${submit(x.id?'保存':'创建专题')}</form>`
actions.projectNew=k=>{if(gate(()=>actions.projectNew(k)))ask('新建研究专题',projectForm(k))}
actions.collect=k=>{if(!gate(()=>actions.collect(k)))return;ask('加入专题',data().projects.filter(x=>!x.status).map(x=>row(x.title,x.refs.length+' 项资料',x.refs.includes(k)?'已加入':a('加入','attach',x.id+'|'+k,'small'))).join('')+section('创建并加入')+projectForm(k))}
actions.attach=v=>{let [k,...rest]=v.split('|'),x=get('projects',k);x.refs=uniq([rest.join('|'),...x.refs]);closeModal();store();notice('已加入「'+x.title+'」')}
forms.project=d=>{if(!d.title.trim())return notice('请填写名称');if(data().projects.some(x=>x.id!==d.id&&x.title.trim()===d.title.trim()))return notice('专题名称已存在');if(d.id)Object.assign(get('projects',d.id),d,{at:now()});else fresh('projects',{title:d.title,desc:d.desc,refs:d.key?[d.key]:[]});closeModal();store();notice('专题已保存')}
pages.projects=()=>deskWrap('研究专题',tabs(['进行中','已归档'])+items('projects',filtered('projects').filter(x=>!!x.status===(state().tab==='已归档')),x=>a(x.status?'恢复':'归档','archiveProject',x.id,'small')),group(search('搜索专题'),a('新建专题','projectNew','','primary')))
actions.archiveProject=k=>{let x=get('projects',k);x.status=x.status?'':'已归档';store()}
actions.editProject=k=>ask('编辑专题',projectForm('',get('projects',k)))
const refs=x=>x.refs.map((k,i)=>reference(k,group(i?a('上移','shiftRef',i,'small text'):'',a('移除','dropRef',i,'small text')))).join('')
pages.project=()=>{let x=get('projects',id());if(!x)return pages.projects();return deskWrap(x.title,panel(`<p class="pc-prose">${e(x.desc)}</p>${section('阶段结论')}`+`<p class="pc-prose">${e(x.summary||'尚未填写')}</p>`)+section('关联资料 · '+x.refs.length,group(a('新建笔记','noteRef'),a('添加资料','addRef','','primary')))+panel(refs(x)||'可以添加藏品、笔记、标记、对比或阅读记录'),group(link('专题列表','projects'),a('编辑专题','editProject',id())),x.status)}
const current=()=>get(ui.page==='note'?'notes':'projects',id())
actions.shiftRef=i=>{let r=current().refs;[r[i-1],r[i]]=[r[i],r[i-1]];store()}
actions.dropRef=i=>{current().refs.splice(+i,1);store()}
actions.addRef=()=>{ask('添加关联资料',input('filter','','输入名称查找资料','search','id="refQ" autofocus')+'<div id="refList"></div>');let list=uniq([...data().pairs.map(x=>'comparison/'+x.id),...data().pins.map(x=>'pin/'+x.id),...(ui.page==='project'?data().notes.map(x=>'note/'+x.id):[]),...data().photos.map(x=>'photo/'+x.id),...data().reads.map(x=>x.key),...favs().map(x=>x.key),...works.map(x=>'detail/'+x.id)]).filter(k=>!current().refs.includes(k)&&info(k));let update=()=>$('#refList').innerHTML=list.filter(k=>match(info(k).title,$('#refQ').value)).slice(0,32).map(k=>row(info(k).title,types[k.split('/')[0]]||'研究资料',a('添加','addKey',k,'small'),info(k).image)).join('')||'没有可添加的资料';$('#refQ').oninput=update;update()}
actions.addKey=k=>{current().refs.push(k);closeModal();store()}
const templates={'自由笔记':'','单件研究':'器型与年代\n\n细节观察\n\n判断依据\n\n待核问题\n','对比研究':'共同点\n\n差异点\n\n初步结论\n','阅读摘录':'原文摘录\n\n来源与页码\n\n我的批注\n','看展记录':'展览与日期\n\n重点展品\n\n观展心得\n'}
actions.noteNew=k=>actions.noteRef(refKey(k))
actions.noteRef=(k='',content='')=>{if(!gate(()=>actions.noteRef(k,content)))return;let x=info(k),n=fresh('notes',{title:x?.title||'未命名笔记',content:typeof content==='string'?content:'',status:'草稿',refs:k?[k]:[],tags:''});if(ui.page==='project')current().refs.unshift('note/'+n.id);save();go('note',n.id)}
pages.notes=()=>deskWrap('藏品笔记',tabs(['全部','草稿','已保存'])+items('notes',filtered('notes').filter(x=>!state().tab||state().tab==='全部'||x.status===state().tab).sort((a,b)=>(!!b.pinned-!!a.pinned)||b.at-a.at),x=>a(x.pinned?'取消置顶':'置顶','stick',x.id,'small')),group(search('搜索标题、正文或标签'),a('写笔记','noteRef','','primary')))
actions.stick=k=>{let n=get('notes',k);n.pinned=!n.pinned;store()}
pages.note=()=>{let n=current();if(!n)return pages.notes();return deskWrap('编辑笔记',`<div class="pc-editor">${panel(`<form data-form="note" id="noteEditor"><div class="pc-note-actions"><small id="draftHint">${n.status}</small>${submit('保存笔记　Ctrl + S')}</div>${field('标题',input('title',n.title,'笔记标题','text','required maxlength="100"'))}${field('标签',input('tags',n.tags,'多个标签用空格分隔'))}${group(...Object.keys(templates).map(t=>a(t,'template',t,'small text')))}${area('content',n.content,'记录观察与判断…',14)}</form>`)}${panel(section('引用资料',a('添加','addRef','','small'))+refs(n))}</div>`,group(link('笔记列表','notes'),a('加入专题','collect',path()),a('摘选发布','excerpt',id(),'soft')))}
function draft(done=false){let f=$('#noteEditor');if(!f)return;let n=current(),d=Object.fromEntries(new FormData(f));Object.assign(n,d,{at:now(),status:done?'已保存':'草稿'});if(save())$('#draftHint').textContent=done?'已保存':'草稿已自动保存'}
document.addEventListener('input',ev=>{if(ev.target.closest('#noteEditor'))draft()})
window.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='s'&&$('#noteEditor')&&!ui.modal){ev.preventDefault();$('#noteEditor').requestSubmit()}})
forms.note=()=>{draft(true);notice('笔记已保存')}
actions.template=t=>{let x=$('#noteEditor textarea');x.value+=(x.value?'\n':'')+templates[t];x.focus();draft()}

})();
