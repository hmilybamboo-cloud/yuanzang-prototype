;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

let image='',title='',crop=[0,0,1,1],job=0,running=false
const remaining=()=>Math.max(0,(member()?50:3)-account.usedImage)
function pick(src,t){image=src;title=t;crop=[0,0,1,1];go('visual')}
PC.pickVisual=pick
PC.clearVisual=()=>{image='';job++;running=false}
actions.visualFrom=v=>{let [k,i]=v.split('|');pick(PC.at(k,+i||0),PC.work(k).title)}
actions.sample=()=>pick(works[0].image,works[0].title)
changes.visual=async x=>{let f=x.files[0];if(!f)return;try{pick(await PC.compress(f,10),f.name)}catch(ex){notice(ex.message)}}
window.addEventListener('paste',ev=>{if(ui.page==='visual'&&!ui.modal&&ev.clipboardData.files.length)changes.visual(ev.clipboardData)})
pages.visual=()=>wrap('以图搜图',`<div class="pc-split">${panel(image?`<div class="pc-mark" id="cropArea">${thumb(image,title)}<i></i></div>`:PC.upload('将图片拖放到这里，或点击选择文件','visual'))}${panel(section(image?'选择检索范围':'从一张图片开始')+`<p>${image?'在左图按住鼠标框选器物，也可以使用整张图片。':'支持拖放、Ctrl + V 粘贴或选择 JPG、PNG、WebP，单张不超过 10 MB。'}</p>`+group(image?a('使用整图','whole')+PC.upload('更换图片','visual'):'',a('使用馆藏示例','sample'),link('从我的图片选择','album'))+section('搜图额度',link('权益说明','membership','','text small'))+`<p>${account.logged?'今日可用 '+remaining()+' 次，'+(member()?'可浏览全部匹配结果。':'每次可查看前 20 件。'):'登录后可检索，普通用户每天可搜 3 次。'}检索成功使用 1 次，取消、失败及回看不扣次数。</p>`+(image?group(a('开始检索','runVisual','','primary'),a('存入我的图片','keepPhoto')):'')+'<p>原型使用本地样本的色彩和明暗分布演示相似度，图片不会发送到服务器。</p>')}</div>`,'',link('检索记录','logs'))
actions.keepPhoto=()=>{if(!gate(actions.keepPhoto))return;let x=PC.addPhoto(image,title,image.startsWith('data:')?Math.ceil(image.length*.75):48000);go('photo',x.id)}
function rect(){let box=$('#cropArea i');if(box)Object.assign(box.style,{left:crop[0]*100+'%',top:crop[1]*100+'%',width:crop[2]*100+'%',height:crop[3]*100+'%'})}
actions.whole=()=>{crop=[0,0,1,1];rect()}
hooks.push(()=>{let box=$('#cropArea');if(!box)return;rect()
 box.onpointerdown=ev=>{ev.preventDefault();box.setPointerCapture(ev.pointerId);let r=box.getBoundingClientRect(),u=x=>Math.max(0,Math.min(x,1)),x=u((ev.clientX-r.left)/r.width),y=u((ev.clientY-r.top)/r.height)
 box.onpointermove=t=>{let l=u((t.clientX-r.left)/r.width),b=u((t.clientY-r.top)/r.height);crop=[Math.min(x,l),Math.min(y,b),Math.abs(x-l),Math.abs(y-b)];rect()}
 box.onlostpointercapture=()=>{box.onpointermove=null;if(crop[2]<.04||crop[3]<.04)actions.whole()}
 }
})
const cache=new Map()
actions.stopVisual=()=>{job++;running=false;closeModal();notice('已取消，本次未使用额度')}
actions.runVisual=async()=>{
 if(!image||running&&$('#searchProgress')||!gate(actions.runVisual))return
 if(!remaining())return ask('今日搜图次数已用完','额度将在次日恢复。你还可以从检索记录中打开已有结果。',group(link('回看记录','logs'),member()?'':a('查看会员套餐','subscribe')))
 running=true;let node,n=++job,owner=user(),active=()=>n===job&&user()===owner&&node?.isConnected
 ask('正在查找相似藏品','<progress id="searchProgress" max="100"></progress>',a('取消检索','stopVisual'));node=$('#searchProgress')
 try{
 let im=await loadImage(image),[x,y,w,h]=crop,c=document.createElement('canvas');c.width=360;c.height=Math.max(1,Math.min(500,Math.round(360*h*im.height/(w*im.width))));c.getContext('2d').drawImage(im,x*im.width,y*im.height,w*im.width,h*im.height,0,0,c.width,c.height)
 let sample=image,code
 try{sample=c.toDataURL('image/webp',.76);code=imageDescriptor(c)}catch{if(location.protocol!=='file:')throw Error('图片无法读取')}
 const list=works.filter(x=>!x.catalogOnly&&x.image).slice(0,72),out=[]
 for(let i=0;i<list.length;i+=8){if(!active())return
 await Promise.all(list.slice(i,i+8).map(async w=>{try{if(code&&!cache.has(w.id))cache.set(w.id,imageDescriptor(await loadImage(w.image)));out.push([w.id,w.image===image?0:code?visualDistance(code,cache.get(w.id)):list.indexOf(w)])}catch{}}))
 if(active())$('#searchProgress').value=(i+8)*100/list.length
 }
 await new Promise(r=>setTimeout(r,360));if(!active())return
 if(!out.length)throw Error('暂无可比对样本')
 let keys=out.sort((a,b)=>a[1]-b[1]).slice(0,member()?out.length:20).map(x=>x[0])
 let record={kind:'以图搜图',title,target:'visual',keys,id:uid(),image:sample,at:now(),bytes:Math.ceil(sample.length*.75),trial:!member(),offline:!code}
 data().logs.unshift(record);account.usedImage++;if(!save()){account.usedImage--;data().logs.shift();throw Error('本机缓存已满')}
 go('result',record.id)
 }catch(ex){if(active()){closeModal();notice(ex.message+'，未扣除额度')}}finally{if(n===job)running=false}
}
PC.visualResults=x=>wrap('相似馆藏',panel(row(x.title,(x.offline?'离线示例顺序 · ':'')+(x.trial?'本次留存前 20 件 · ':'')+'回看不重复扣次',group(a('使用此图重新检索','reuse',x.id),a('加入我的图片','keepResult',x.id)),x.image))+PC.results(x.keys.slice(0,member()?x.keys.length:20).map(find).filter(Boolean),true),'今日剩余 '+remaining()+' 次',link('更换图片','visual'))
actions.reuse=k=>{let x=PC.get('logs',k);pick(x.image,x.title)}
actions.keepResult=k=>{let x=PC.get('logs',k);go('photo',PC.addPhoto(x.image,x.title,x.bytes).id)}

})();
