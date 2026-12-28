;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const oldSearch=forms.search
forms.search=d=>{
 if(['community','news','motifs','painting','writing','shapes','feet','catalog','study','volume','stories'].includes(ui.page))PC.log($('main h1')?.textContent||'资料',d.q.trim(),path(),{filters:{...state(),q:d.q.trim()}})
 oldSearch(d)
}
const oldReplay=actions.replay
actions.replay=k=>{let x=PC.get('logs',k);if(!x)return;let [p,key='']=x.target.split('/')
 if(p==='marks'){if(key)(ui.markWallQueries??={})[key]=x.title;else ui.markQuery=x.title}
 if(x.target.includes('/')){states[p]={...x.filters,scope:key};visit(x.target);return}
 oldReplay(k)
}
window.addEventListener('submit',ev=>{let f=ev.target,t={'marks-search':'款识库','mark-wall-search':'款识图墙','library-search':'元藏图书馆'}[f.id];if(t)PC.log(t,new FormData(f).get('q')?.trim(),path())},true)
const links={saveWork:['saved','detail'],saveBook:['bookSaved','book'],saveArchive:['archiveSaved','archiveDetail']}
for(let [k,[list,p]] of Object.entries(links))actions[k]=v=>{if(!gate(()=>actions[k](v)))return;toggle(account[list]??=[],v);notice(account[list].includes(v)?'已加入我的收藏':'已取消收藏')}
window.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-action]');if(!el)return
 let method={'save-work':'saveWork','save-book':'saveBook','archive-favorite':'saveArchive'}[el.dataset.action]
 if(method){ev.preventDefault();ev.stopImmediatePropagation();actions[method](el.dataset.id||id())}
},true)
const navParents={note:'notes',comparison:'pairs',pin:'pins',project:'projects',photo:'album',result:'logs',thread:'community',author:'community',story:'stories',auction:'news',archiveDetail:'archives',reader:'reports',volume:'catalog',catalogItem:'catalog',chart:'reports',charts:'reports',report:'reports',distribution:'reports',study:'reports',book:'library',detail:'collections',similar:'collections'}
hooks.push(changed=>{
 let key=navParents[ui.page]||ui.page
 if(deskNames[key]){let node=$('.pc-work aside a[href="#'+key+'"]');node?.setAttribute('aria-current','page');key='desk'}
 let nav=$('.pc-nav a[href="#'+key+'"]');nav?.setAttribute('aria-current','page');nav?.closest('details')?.querySelector('summary')?.classList.add('on')
 if(ui.page==='collections'&&account.query){$('#global-search input').value=account.query}
 if(changed&&ui.page==='reader')$('.pc-toc .active')?.scrollIntoView({block:'nearest'})
 if(ui.page==='visual'&&!account.logged&&$('#cropArea'))$('.pc-split p').textContent='选好范围后登录即可继续检索。'
 if(ui.page==='note'||ui.page==='project'||ui.page==='pin'||ui.page==='comparison')$('.pc-page .pc-head')?.insertAdjacentHTML('beforeend',a('返回上一步','back','','small text'))
})
window.addEventListener('keydown',ev=>{
 if(ev.isComposing)return
 if(ev.key==='Enter'&&ev.target.id==='auth-code')$('[data-action="auth-submit"]')?.click()
 if(!ui.modal||!['ArrowLeft','ArrowRight'].includes(ev.key)||ev.target.matches('input,textarea,select'))return
 let arr=all('[data-pc="shot"]',overlay);arr.find(x=>x.textContent===(ev.key==='ArrowLeft'?'上一张':'下一张'))?.click()
})
actions.markMode=()=>{ui.onlyMarks=!ui.onlyMarks;render()}
hooks.push(()=>{
 if(ui.page==='marks'&&!id())$('.marks-search')?.insertAdjacentHTML('afterend','<div class="pc-line pc-mark-mode">'+group(a(ui.onlyMarks?'显示全部款式':'只看有图款式','markMode','',ui.onlyMarks?'active':'soft'),...markLibraries.filter(x=>x.images.length).slice(0,5).map(x=>link(e(x.reign+' · '+x.images.length+' 幅'),'marks',x.id,'text small')))+'</div>')
 if(ui.page==='marks'&&id())$('.mark-disclaimer')?.closest('.container')?.querySelector('form')?.insertAdjacentHTML('beforebegin',group(link('藏品对比记录','pairs','','text small'),link('研究标记','pins','','text small')))
})
PC.start()

})();
