;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const {get,work,at,info,fresh,refKey,items,filtered,reference}=PC
const space=()=>data().photos.concat(data().pins,data().logs).reduce((n,x)=>n+(x.bytes||0),0),total=()=>(member()?50:2)*1024**3,mb=n=>(n/1024**2).toFixed(2)+' MB'
const upload=(label,mode,multiple=false)=>`<label class="pc-drop">${label}<input type="file" accept="image/jpeg,image/png,image/webp" data-change="${mode}" ${multiple?'multiple':''}></label>`
async function compress(f,limit){
 if(!f||!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>limit*1024**2)throw Error('请选择 '+limit+' MB 以内的 JPG、PNG 或 WebP 图片')
 let u=URL.createObjectURL(f)
 try{let im=await loadImage(u),c=document.createElement('canvas'),s=Math.min(1,1280/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;if(!c.width||!c.height)throw Error('图片尺寸不支持');c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/webp',.82)}finally{URL.revokeObjectURL(u)}
}
const addPhoto=(image,title,bytes)=>{let r=data().photos.find(x=>x.image===image);if(r)return r
 if(space()+bytes>total())throw Error('工作台容量已满，请清理图片')
 let x={image,title,bytes,id:'p'+uid(),institution:'私人图片',at:now()};data().photos.unshift(x);if(!save()){data().photos.shift();throw Error('本机演示缓存已满，请先删除不再使用的图片')}return x}
Object.assign(PC,{compress,upload,addPhoto})
pages.album=()=>{let list=filtered('photos');return deskWrap('我的图片',group(upload('选择或拖放图片 · 每张不超过 5 MB','album',true),a('导入示例图','samplePhoto','','soft'),link('容量管理','space'))+(list.length?grid(list.map(x=>tile(x,'visit','photo/'+x.id,x.desc||mb(x.bytes))),'four'):panel('可将实拍图片用于搜图、笔记、对比或研究标记。')),search('搜索图片名称或说明'),'JPG、PNG、WebP · 仅保存在当前浏览器')}
actions.samplePhoto=()=>{let x=works[0];addPhoto(x.image,'我的实拍 · 示例',48000);render()}
changes.album=async x=>{let who=user(),n=0,err='';for(let f of x.files){try{let img=await compress(f,5);if(user()!==who)return;let len=data().photos.length;addPhoto(img,f.name,f.size);n+=data().photos.length-len}catch(ex){err=ex.message}}render();notice(`新增 ${n} 张，已跳过重复或无效图片。${err}`)}
for(let evt of ['dragover','drop'])window.addEventListener(evt,ev=>{if(!['album','visual'].includes(ui.page)||ui.modal||!account.logged&&ui.page==='album')return;ev.preventDefault();if(evt==='drop')changes[ui.page]({files:ev.dataTransfer.files})})
pages.space=()=>deskWrap('容量管理',panel(`<h2>${mb(space())} / ${member()?50:2} GB</h2><progress max="${total()}" value="${space()}"></progress><p>原型按照导入文件、搜图快照及截图估算用量。引用不重复占用容量。本机浏览器的实际缓存空间可能更小。</p>`)+[['photos','我的图片','album'],['pins','研究标记','pins'],['logs','检索记录','logs']].map(([k,t,p])=>row(t,mb(data()[k].reduce((n,x)=>n+(x.bytes||0),0)),link('管理',p))).join(''),link('会员权益','membership'))
pages.photo=()=>{let x=work(id());if(!x||!x.bytes)return pages.album();let list=data().pairs.filter(y=>y.keys.includes(id())).map(y=>'comparison/'+y.id).concat(...['notes','projects','pins'].map(t=>data()[t].filter(y=>y.refs?.includes(path())||y.ref===path()).map(y=>({notes:'note',projects:'project',pins:'pin'})[t]+'/'+y.id)))
 return deskWrap(x.title,`<div class="pc-split">${panel(a(thumb(x.image),'zoom',x.image,'pc-picture')+group(a('对比','compareAdd',id()),a('标记','pinNew',id()),a('笔记','noteNew',id()),a('搜图','visualFrom',id()),a('专题','collect',path())))}${panel(`<form data-form="photo">${field('名称',input('title',x.title,'','text','required'))}${field('器型与说明',area('desc',x.desc))}${group(submit(),`<a class="btn" href="${e(x.image)}" download="${e(x.title)}">保存到本地</a>`,a('删除','remove','photos|'+id(),'text'))}</form>`+section('引用记录 · '+list.length)+list.map(k=>reference(k)).join(''))}</div>`)}
forms.photo=d=>{Object.assign(work(id()),d);store();notice('资料已保存')}
const empty=()=>({x:0,y:0,z:1,i:0})
let light=empty(),saveViewTimer
const viewport=(src,n=0)=>`<div class="pc-viewport" data-pane="${n}" tabindex="0">${thumb(src)}</div>`
actions.zoom=src=>{light=empty();ask('查看图像',viewport(src,'light'),group(a('缩小','magnify','light|-1'),a('复位','magnify','light|0'),a('放大','magnify','light|1'),'滚轮缩放 · 拖动平移 · 双击复位'),true)}
const pair=()=>get('pairs',id()),pos=n=>n==='light'?light:pair().views[n]
function transform(n,z,x=0,y=0){
 const p=pos(n);p.z=z?Math.min(8,Math.max(1,z)):1;p.x=p.z===1?0:Math.max(-3,Math.min(3,x));p.y=p.z===1?0:Math.max(-3,Math.min(3,y))
 if(n!=='light'&&pair().sync)Object.assign(pos(1-n),{x:p.x,y:p.y,z:p.z})
 for(let pane of all('.pc-viewport')){let i=pane.dataset.pane;if((i==='light')!==(n==='light'))continue;let v=pos(i);$('img',pane).style.transform=`translate(${v.x*100}%,${v.y*100}%) scale(${v.z})`}
 if(n!=='light'){clearTimeout(saveViewTimer);saveViewTimer=setTimeout(save,220)}
}
actions.magnify=v=>{let [n,z]=v.split('|'),p=pos(n);transform(n,+z?p.z*(z>0?1.3:.77):1,p.x,p.y)}
document.addEventListener('wheel',ev=>{let el=ev.target.closest('.pc-viewport');if(!el)return;ev.preventDefault();let n=el.dataset.pane,p=pos(n),r=el.getBoundingClientRect(),z=Math.min(8,Math.max(1,p.z*Math.exp(-ev.deltaY*.0015))),q=z/p.z;transform(n,z,p.x*q+(1-q)*((ev.clientX-r.left)/r.width-.5),p.y*q+(1-q)*((ev.clientY-r.top)/r.height-.5))},{passive:false})
document.addEventListener('pointerdown',ev=>{let el=ev.target.closest('.pc-viewport');if(!el)return;ev.preventDefault();let n=el.dataset.pane,{x,y,z}=pos(n);el.setPointerCapture(ev.pointerId);el.onpointermove=t=>transform(n,z,x+(t.clientX-ev.clientX)/el.clientWidth,y+(t.clientY-ev.clientY)/el.clientHeight);el.onlostpointercapture=()=>el.onpointermove=null})
document.addEventListener('dblclick',ev=>{let el=ev.target.closest('.pc-viewport');if(el)transform(el.dataset.pane,1)})
const newPair=(l,r)=>fresh('pairs',{keys:[l,r],title:work(l).title+' 与 '+work(r).title,views:[empty(),empty()],status:'草稿',sync:true})
let left='',side=null
function choose(){
 ask(left?'选择右侧图片':'选择左侧图片',group(left?`<strong>已选　${e(work(left).title)}</strong>`:'',input('q','','搜索名称、年代或馆藏编号','search','id="pairQ" autofocus'),select('scope',['全部','我的图片','我的收藏','馆藏'],null,'id="pairScope"'))+'<div id="pairList"></div>','',true)
 const update=()=>{let t=$('#pairScope').value;let list=[...data().photos,...works].filter(x=>x.id!==left&&(!x.catalogOnly)&&(t==='全部'||(t==='我的图片'?!find(x.id):t==='我的收藏'?account.saved.includes(x.id):find(x.id)))&&match([x.title,x.period,x.accession,x.institution].join(' '),$('#pairQ').value)).slice(0,40);$('#pairList').innerHTML=list.length?grid(list.map(x=>tile(x,'pairPick')),'four'):'没有匹配图片'}
 $('#pairQ').oninput=$('#pairScope').onchange=update;update()
}
actions.compareAdd=k=>{if(!gate(()=>actions.compareAdd(k)))return;left=k||'';side=null;choose()}
actions.pairPick=k=>{if(!left){left=k;choose();return}if(side!==null){let p=pair();p.keys[side]=k;p.views[side]=empty();p.title=p.keys.map(k=>work(k).title).join(' 与 ');p.status='草稿';closeModal();store()}else go('comparison',newPair(left,k).id)}
actions.changeSide=v=>{left=pair().keys[1-v];side=+v;choose()}
pages.pairs=()=>deskWrap('藏品对比',items('pairs',filtered('pairs'),x=>a('另存副本','duplicate',x.id,'small')),group(search('搜索对比或手记'),a('新建对比','compareAdd','','primary')))
actions.duplicate=k=>{let {id,at,...x}=structuredClone(get('pairs',k));go('comparison',fresh('pairs',{...x,title:x.title+' · 副本',status:'草稿'}).id)}
pages.comparison=()=>{
 let x=pair();if(!x)return pages.pairs()
 let panes=x.keys.map((k,n)=>{let w=work(k),v=x.views[n];return panel(section(w.title,a('更换','changeSide',n,'small'))+viewport(at(k,v.i),n)+group(...gallery(k).map((g,i)=>a(e(g.label),'angle',n+'|'+i,(v.i===i?'active ':'')+'small')),a('−','magnify',n+'|-1','small'),a('复位','magnify',n+'|0','small'),a('＋','magnify',n+'|1','small'),a('标记','pinNew',k+'|'+v.i,'small'),a('原资料','openRef',refKey(k),'small')))})
 let fields=[['年代','period'],['收藏机构','institution'],['馆藏编号','accession'],['器型','form'],['尺寸','dimensions'],['款识','mark']]
 return wrap('藏品对比',`<div id="compareStage">${group(a(x.sync?'同步缩放已开':'独立缩放','syncPair','','soft'),a('交换左右','swap'),a('全屏 / 退出','full'),a('另存副本','duplicate',id()),a('写笔记','noteRef',path()),a('加入专题','collect',path()),a('生成对比帖','pairPost',id()))}<div class="pc-split">${panes.join('')}</div></div>`+panel(`<form data-form="pair">${field('对比手记',area('memo',x.memo,'记录左右差异，视角和手记会自动保留',3))}${group(submit('保存对比'),x.status)}</form>`)+section('并列资料')+panel(fields.map(([l,t])=>`<div class="pc-data"><strong>${l}</strong>${x.keys.map(k=>`<span>${e(work(k)[t]||'—')}</span>`).join('')}</div>`).join('')),'滚轮缩放 · 按住拖动 · 双击复位',link('对比记录','pairs'))
}
hooks.push(()=>{if(ui.page==='comparison'&&pair()&&$('.pc-viewport'))pair().views.forEach((v,n)=>transform(n,v.z,v.x,v.y))})
actions.angle=v=>{let [n,i]=v.split('|');pair().views[n]={...empty(),i:+i};store()}
actions.syncPair=()=>{pair().sync=!pair().sync;store()}
actions.swap=()=>{pair().views.reverse();pair().keys.reverse();pair().title=pair().keys.map(k=>work(k).title).join(' 与 ');store()}
actions.full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
hooks.push(changed=>{if(changed&&ui.page!=='comparison'&&document.fullscreenElement===document.documentElement)document.exitFullscreen()})
document.addEventListener('input',ev=>{if(ev.target.matches('[data-form="pair"] textarea')){pair().memo=ev.target.value;pair().status='草稿';save()}})
forms.pair=d=>{Object.assign(pair(),d,{status:'已保存',at:now()});store();notice('对比已保存')}
let focus
actions.pinNew=v=>{let [k,i]=v.split('|');actions.pinRef(refKey(k),+i||0)}
actions.pinRef=(k,i=0)=>{if(!gate(()=>actions.pinRef(k,i)))return;let x=info(k);if(!x||x.restricted&&!member())return actions.subscribe();focus={ref:k,index:i,x:.5,y:.5,title:x.title,image:at(k.split('/')[1],i)||x.image};editPin()}
const marker=x=>`<div class="pc-mark">${thumb(x.image)}<i style="left:${100*x.x}%;top:${100*x.y}%"></i></div>`
function editPin(){ask('标记图像细节',`<div class="pc-split"><div>${marker(focus)}</div><form data-form="pin"><p>点击图像定位，保存后可在研究标记中继续查看。</p>${field('名称',input('title',focus.title,'','text','required'))}${field('标记类型',select('kind',['款识','釉色','纹饰','器型','胎底','文献','其他'],focus.kind))}${field('批注',area('desc',focus.desc,'写下这里的特征或疑问'))}${submit('保存标记')}</form></div>`,'',true)
 $('.modal .pc-mark').onclick=ev=>{let r=ev.currentTarget.getBoundingClientRect(),i=$('i',ev.currentTarget);focus.x=(ev.clientX-r.left)/r.width;focus.y=(ev.clientY-r.top)/r.height;i.style.left=focus.x*100+'%';i.style.top=focus.y*100+'%'}
}
forms.pin=d=>{let x=focus.id?Object.assign(get('pins',focus.id),focus,d):fresh('pins',{...focus,...d});save();closeModal();if(ui.page==='pin')render();else notice('已保存至研究标记')}
pages.pins=()=>deskWrap('研究标记',filter('标记类型','kind',data().pins.map(x=>x.kind))+items('pins',filtered('pins').filter(x=>!state().kind||x.kind===state().kind)),search('名称、批注或标记类型'))
pages.pin=()=>{let x=get('pins',id());if(!x)return pages.pins();if(!member()&&info(x.ref)?.restricted)return deskWrap(x.title,a('开通会员后回看原文','subscribe'));return deskWrap(x.title,`<div class="pc-split">${panel(marker(x))}${panel(`<h3>${e(x.kind)}</h3><p class="pc-prose">${e(x.desc)}</p>`+group(a('修改标记','editPin'),a('回到原图','locate'),a('写笔记','noteRef',path()),a('加入专题','collect',path())))}</div>`,link('标记列表','pins'))}
actions.editPin=()=>{focus={...get('pins',id())};editPin()}
actions.locate=()=>{let x=get('pins',id());actions.openRef(x.ref);if(ui.page==='detail'){ui.galleryIndex=x.index;render()}}

})();
