;(()=>{
'use strict'
const e=esc, now=()=>Date.now(),uid=()=>now().toString(36)+Math.random().toString(36).slice(2,6),date=t=>new Date(t).toLocaleString('zh-CN',{hour12:false}),uniq=a=>[...new Set(a.filter(Boolean))],all=(q,el=document)=>Array.from(el.querySelectorAll(q)),$=(q,el=document)=>el.querySelector(q)
const pages={},actions={},forms={},hooks=[],changes={},states={},state=(key=ui.page)=>states[key]??={q:'',limit:24,scope:key===ui.page?String(ui.id||''):''},id=()=>ui.id,member=()=>!!(account.logged&&account.member),save=()=>{try{persist();return true}catch{notice('浏览器存储空间不足，请在工作台清理图片。');return false}}
const a=(name,cmd,v='',cls='')=>`<button type="button" class="btn ${cls}" data-pc="${cmd}" data-v="${e(v)}">${name}</button>`,link=(label,p,k='',c='')=>`<a class="btn ${c}" href="#${p}${k?'/'+encodeURIComponent(k):''}">${label}</a>`,thumb=(src,title='',c='')=>src?`<img class="${c}" src="${e(src)}" alt="${e(title)}" loading="lazy">`:'<span class="pc-blank">暂无图像</span>'
const group=(...s)=>`<div class="pc-line">${s.join('')}</div>`,panel=(s,c='')=>`<section class="card pad pc-panel ${c}">${s}</section>`,head=(title,sub='',tail='')=>`<div class="pc-head"><div><h1>${e(title)}</h1>${sub?`<p>${e(sub)}</p>`:''}</div>${tail}</div>`,section=(t,right='')=>`<div class="pc-section"><h2>${e(t)}</h2>${right}</div>`,wrap=(title,body,sub='',right='',parent=[])=>`<div class="container pc-page">${crumb([...parent,['',title]])}${head(title,sub,right)}${body}</div>`,row=(title,desc,tail='',image='')=>`<div class="pc-row">${image?thumb(image):''}<div><strong>${e(title)}</strong><p>${e(desc)}</p></div>${tail}</div>`,grid=(s,c='')=>`<div class="pc-grid ${c}">${s.join('')}</div>`,none=(s='暂无匹配内容')=>`<div class="empty"><h3>${e(s)}</h3>${a('清除筛选','reset','','soft')}</div>`
const field=(label,control)=>`<label class="pc-field">${label}${control}</label>`,input=(name,val='',hint='',type='text',extra='')=>`<input name="${name}" type="${type}" value="${e(val)}" placeholder="${e(hint)}" ${extra}>`,area=(name,val='',hint='',n=5)=>`<textarea name="${name}" rows="${n}" placeholder="${e(hint)}">${e(val)}</textarea>`,select=(name,options,value,extra='')=>`<select name="${name}" ${extra}>${options.map(o=>{let [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${e(v)}" ${String(v)===String(value)?'selected':''}>${e(l)}</option>`}).join('')}</select>`,filter=(label,name,options)=>field(label,select(name,[['','全部'],...uniq(options)],state()[name]||'','data-filter')),submit=(s='保存')=>`<button type="submit" class="btn primary">${s}</button>`,search=(hint='搜索关键词')=>`<form class="pc-search" data-form="search">${input('q',state().q,hint,'search','aria-label="'+hint+'"')}${submit('搜索')}</form>`,tabs=(items,key='tab',fallback=items[0])=>group(...items.map(v=>a(e(v),'tab',key+'|'+v,'small '+((state()[key]||fallback)===v?'active':'')))),match=(x,q=state().q)=>!q||q.trim().toLowerCase().split(/\s+/).every(k=>String(x).toLowerCase().replaceAll('製','制').includes(k.replaceAll('製','制'))),more=n=>n>state().limit?`<div class="pc-more">${a('加载更多 · 还有 '+(n-state().limit)+' 项','more','','soft')}</div>`:''
const find=k=>works.find(x=>x.id===String(k)),gallery=k=>galleries[k]||[{src:find(k)?.image,label:'整体'}],tile=(w,cmd='item',k=w.id,caption=w.institution)=>`<article class="card pc-tile"><button data-pc="${cmd}" data-v="${e(k)}">${thumb(w.image,w.title)}<span><small>${e(w.period||w.type)}</small><strong>${e(w.title)}</strong><small>${e(caption)}</small></span></button>${cmd==='item'?group(a('对比','compareAdd',w.id,'text small'),a('写笔记','noteNew',w.id,'text small'),a('加入专题','collect','detail/'+w.id,'text small')):''}</article>`
const user=()=>account.profile||'guest',data=()=>{let d=account.desk??={};for(let k of ['notes','pairs','pins','logs','photos','projects','reads','saved','posts','hidden','blocked','likes','following','messages','reports'])d[k]??=[];return d}
let returnAction,focusBefore
const ask=(title,body,foot='',wide=false)=>{if(!ui.modal)focusBefore=document.activeElement;modal(title,body,foot,wide);$('.modal [autofocus]')?.focus()}
const gate=(resume,paid=false,msg='此项内容为会员权益')=>{
 if(!account.logged){returnAction=resume;login();return false}
 if(paid&&!member()){returnAction=resume;ask('会员权益',`<p>${e(msg)}</p>`,group(link('权益对照','membership'),a('选择会员套餐','subscribe','','primary')));return false}
 return true
}
const resume=()=>{let fn=returnAction;returnAction=null;closeModal();render();if(fn)fn()}
const path=()=>ui.page+(ui.id?'/'+ui.id:''),visit=(v)=>{let [p,k]=v.split('/');go(p,k||'')},invoke=(cmd,v='',el)=>{try{Promise.resolve(actions[cmd]?.(v,el)).catch(err=>{console.error(err);notice('这一步未完成，请重试')})}catch(err){console.error(err);notice('这一步未完成，请重试')}}
const star=(title,key=path(),image='')=>a(data().saved.some(x=>x.key===key)?'已收藏':'收藏','star',JSON.stringify({title,key,image}),'soft')
const share=()=>a('分享','share','','soft'),store=()=>{save();render()},tagged=(k,t)=>`<span class="tag">${e(k)} · ${e(t)}</span>`
Object.assign(actions,{item:k=>go('detail',k),visit,more:()=>{state().limit+=36;render()},reset:()=>{delete states[ui.page];render()},tab:v=>{let [key,value]=v.split('|');state()[key]=value;state().limit=24;render()},star:v=>{if(!gate(()=>actions.star(v)))return;let x=JSON.parse(v),arr=data().saved,i=arr.findIndex(f=>f.key===x.key);if(i<0)arr.unshift(x);else arr.splice(i,1);store();notice(i<0?'已加入我的收藏':'已取消收藏')},share:()=>ask('分享链接',`<p class="rule">复制后即可分享此页</p>${input('share',location.href,'','text','readonly autofocus')}`,a('复制链接','copy',location.href,'primary')),copy:async v=>{try{await navigator.clipboard.writeText(v);notice('已复制')}catch{ask('复制内容',area('copy',v));$('.modal textarea').select()}},cancel:()=>closeModal(),back:()=>history.back()})
forms.search=d=>{Object.assign(state(),{q:d.q.trim(),limit:24});render()}
const navs=[['首页','home'],['全球馆藏','collections'],['款识库','marks'],['专题库',[['陶瓷纹饰库','motifs'],['胎底特征库','feet'],['陶瓷器型谱','shapes'],['画谱','painting'],['书谱','writing']]],['阅读研究',[['宫廷档案','archives'],['元藏图书馆','library'],['收藏图录','catalog'],['AI 收藏研报','reports']]],['收藏活动',[['送拍日历','consignment'],['拍卖预展','preview'],['藏品问鉴','appraisal'],['拍卖资讯','news'],['图文与视频','stories']]],['工作台','desk'],['藏家社区','community']]
const navLink=([t,p])=>`<a href="#${p}" ${ui.page===p?'aria-current="page"':''}>${t}</a>`
const top=()=>`<header class="topbar"><div class="topinner"><a href="#home" class="brand"><b>元藏</b></a><nav class="pc-nav" aria-label="主导航">${navs.map(([t,p])=>typeof p==='string'?navLink([t,p]):`<details><summary class="${p.some(x=>x[1]===ui.page)?'on':''}">${t}</summary><div>${p.map(navLink).join('')}</div></details>`).join('')}</nav><div class="top-actions"><form id="global-search" class="top-search"><input name="q" placeholder="搜索馆藏  /" aria-label="全站搜索"><button>搜索</button></form>${link('以图搜图','visual','','soft small')}${account.logged?link(member()?'我的 · 会员':'我的账号','account','','small'):'<button class="avatar-btn" data-action="login-open">登录 / 注册</button>'}</div></div></header>`
const bottom=()=>`<footer class="footer"><div class="inner"><span>元藏 · 全球博物馆通鉴　　交互原型，使用示例数据</span>${group(link('会员权益','membership','','text small'),link('使用说明','help','','text small'),a('切换演示身份','roles','','text small'))}</div></footer>`
const deskNames={desk:'研究工作台',projects:'研究专题',notes:'藏品笔记',pairs:'藏品对比',pins:'研究标记',album:'我的图片',logs:'检索记录',reads:'阅读记录',favorites:'我的收藏',space:'容量管理'}
const deskWrap=(title,html,right='',sub='')=>`<div class="container pc-page">${crumb([['desk','私人研究工作台'],['',title]])}<div class="pc-work"><aside>${Object.entries(deskNames).map(([k,l])=>navLink([l,k])).join('')}</aside><div>${head(title,sub,right)}${html}</div></div></div>`
const base=render,originalHome=home
const privatePages=new Set([...Object.keys(deskNames),'note','project','pin','photo','result','downloads','orders','invite','myPosts','inbox','settings','compose','account','catalog','volume','reports','report','reader','study','charts','chart','distribution','lookup','comparison','checkout'])
let last='',pageFocus='',scrolls={},requested=location.hash.slice(1),busy=false
function draw(){
 if(busy)return
 busy=true
 try{
 const k=path(),changed=k!==last,old=last;last=k
 if(changed&&old&&$('.browser .pc-facets')){let aside=$('.browser .pc-facets')
 if(states[old.split('/')[0]])states[old.split('/')[0]].sidePosition=aside.scrollTop
 }
 let prev=changed?null:$('.pc-results>aside'),scroll=prev?.scrollTop||0,inner=prev?all('details>div',prev).map(x=>x.scrollTop):[],terms=prev?all('[data-local]',prev).map(x=>x.value):[]
 if(changed)PC.clearIntent?.();if(changed&&!ui.modal)window.scrollTo({top:0,behavior:'instant'})
 if(changed&&ui.modal)closeModal()
 if(changed&&pages[ui.page]&&(state().scope||'')!==(id()||'')){states[ui.page]={q:'',scope:id(),limit:24}}
 if(PC.check)PC.check()
 if(changed&&['desk','favorites','album','collections','study','result','marks'].includes(ui.page))PC.context=null
 let fn=pages[ui.page]
 if(privatePages.has(ui.page)&&!account.logged)fn=()=>wrap('登录后继续',panel('<p>登录后可查看个人资料、研究记录和会员内容。</p>'+group(a('登录 / 注册','login','','primary'),a('选择演示身份','roles','','soft'))))
 if(fn){let body=fn();root.innerHTML=`<div class="shell">${top()}<main>${body}</main>${bottom()}</div>`}
 else{base();$('header',root).outerHTML=top();$('footer',root).outerHTML=bottom()}
 for(let hook of hooks)hook(changed)
 let side=$('.pc-results>aside')
 if(prev&&side){
 all('[data-local]',side).forEach((x,i)=>{if(terms[i]&&!changed&&state().filters){x.value=terms[i];x.dispatchEvent(new Event('input',{bubbles:true}))}})
 all('details>div',side).forEach((x,i)=>x.scrollTop=inner[i]||0);side.scrollTop=scroll
 }
 if(changed&&side&&state().sidePosition)side.scrollTop=state().sidePosition
 document.title=($('main h1')?.textContent||'元藏')+' · 元藏 PC Web 原型'
 if(changed&&scrolls[k])window.scrollTo({top:scrolls[k],behavior:'instant'})
 }finally{busy=false}
}
window.PC={e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls,clearIntent:()=>{returnAction=null},pending:()=>!!returnAction}
window.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-pc]'),details=ev.target.closest('.pc-nav details')
 for(const d of all('.pc-nav details[open]'))if(d!==details||ev.target.closest('a'))d.open=false
 if(ev.target.closest('a[href^="#"],[data-go],[data-action],[data-pc]'))scrolls[path()]=scrollY
 if(b?.matches('a[href]')&&(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey))return
 if(!b){if(ui.modal&&ev.target.closest('a[href^="#"]')){closeModal();returnAction=null}if(ev.target.closest('[data-action="modal-close"]')||ev.target.matches('.overlay')){returnAction=null;focusBefore?.focus()}return}
 ev.stopImmediatePropagation();ev.preventDefault();invoke(b.dataset.pc,b.dataset.v,b)
},true)
window.addEventListener('submit',ev=>{let f=ev.target,handler=forms[f.dataset.form||f.id];if(!handler)return;ev.preventDefault();ev.stopImmediatePropagation();let fd=new FormData(f);handler(Object.fromEntries(fd),f,fd,ev.submitter)},true)
window.addEventListener('change',ev=>{let x=ev.target;if(x.hasAttribute('data-filter')){state()[x.name]=x.value;state().limit=24;render()}else if(x.dataset.change)changes[x.dataset.change]?.(x)},true)
window.addEventListener('keydown',ev=>{
 if(ev.isComposing||ev.defaultPrevented||PC.handleKey?.(ev))return
 if(ev.key==='Enter'&&ev.target.matches('[role="button"][data-pc]')){ev.preventDefault();ev.target.click();return}
 let t=ev.target,typing=t.matches('input,textarea,select,[contenteditable]')
 if(ev.key==='Escape'){let d=$('.pc-nav details[open]');if(d){d.open=false;$('summary',d).focus()}if(ui.modal){if($('#searchProgress'))actions.stopVisual();returnAction=null;closeModal();focusBefore?.focus();ev.stopImmediatePropagation()}return}
 if(ev.key==='Tab'&&ui.modal){let f=all('button:not(:disabled),input:not(:disabled),a[href],select,textarea',overlay).filter(x=>x.offsetParent);if(f.length&&(ev.shiftKey?t===f[0]:t===f.at(-1))){ev.preventDefault();(ev.shiftKey?f.at(-1):f[0]).focus()}return}
 if(typing)return
 if(ev.key==='/'&&!ui.modal){ev.preventDefault();let f=$('main input[type=search],#home-q,#collection-q')||$('#global-search input');f?.focus();f?.select()}
 if(t.matches('.pc-nav summary')&&ev.key==='ArrowDown'){ev.preventDefault();t.parentNode.open=true;$('a',t.parentNode)?.focus()}
 if(t.matches('.pc-nav details a')&&['ArrowDown','ArrowUp'].includes(ev.key)){ev.preventDefault();let list=all('a',t.parentNode);list[(list.indexOf(t)+(ev.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()}
 if(!['ArrowLeft','ArrowRight'].includes(ev.key))return
 let next=ev.key==='ArrowRight',target=ui.modal?$('.mark-viewer-arrow[data-action="mark-'+(next?'next':'prev')+'"]')||$('[data-pc="'+(next?'lightNext':'lightPrev')+'"]'):$('.gallery-arrow.'+(next?'next':'prev'))||$('[data-pc="'+(next?'readerNext':'readerPrev')+'"]')||$('[data-action="'+(next?'next-page':'prev-page')+'"]')
 if(target){ev.preventDefault();ev.stopImmediatePropagation();target.click()}
},true)
window.addEventListener('hashchange',ev=>{ev.stopImmediatePropagation();let [p,k='']=location.hash.slice(1).split('/');p=p||'home';try{k=decodeURIComponent(k)}catch{k=''}if(p!==ui.page||k!==ui.id){scrolls[path()]=scrollY;closeModal();ui.page=p;ui.id=k;if(p==='book')ui.readPage=account.readPositions[k]||0;draw()}},true)
PC.start=()=>{render=draw;let [p,k='']=requested.split('/');ui.page=p||'home';try{ui.id=decodeURIComponent(k)}catch{ui.id=''}draw()}
})();
