;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const I=invites,dbKey='yc-desk-rewards-v2',db=()=>JSON.parse(localStorage.getItem(dbKey)||'null')||I.seed(),commit=x=>localStorage.setItem(dbKey,JSON.stringify(x)),accountKey=k=>'yc-web-profile:'+k
if(!localStorage.getItem(dbKey))commit(db())
const stamp=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
if(account.logged&&!account.profile)account.profile=account.member?I.owner:I.regular
const balance=()=>[...I.balances(db(),user()).values()].reduce((x,y)=>x+y,0)
PC.check=()=>{let d=stamp();if(account.dayKey!==d){account.usedImage=account.usedDownloadDay=0;account.dayKey=d}if(account.monthKey!==d.slice(0,7)){account.usedDownloadMonth=0;account.monthKey=d.slice(0,7)}if(account.profile)account.member=!!(account.logged&&(!account.forceRegular&&(balance()>0||account.previewMember)));save()}
const fresh=()=>({...JSON.parse(JSON.stringify(initial)),saved:[],newsSaved:[],bookSaved:[],archiveSaved:[],activitySaved:[],downloads:[],orders:[],readPositions:{},usedImage:0,usedDownloadDay:0,usedDownloadMonth:0})
const switchTo=(k,role)=>{let query=account.query;if(account.logged&&user()!==k){PC.context=null;Object.keys(scrolls).forEach(t=>delete scrolls[t]);for(let t of Object.keys(states))if(!["collections","feet","shapes","writing","painting","motifs","news"].includes(t))delete states[t]}if(account.logged||!k)PC.clearVisual?.();if(account.profile)localStorage.setItem(accountKey(user()),JSON.stringify(account));let x=db();if(k&&!x.people[k]){x.people[k]={name:'演示藏友',at:now()};commit(x)}
account={...fresh(),...JSON.parse(localStorage.getItem(accountKey(k))||'{}'),logged:!!k,profile:k,inviteCode:k,query}
if(role){account.forceRegular=role==='普通用户';account.previewMember=k===I.owner;account.usedImage=role==='搜图用尽'?50:0;account.usedDownloadDay=role==='今日用尽'?10:role==='仅剩一张'?9:0;account.usedDownloadMonth=role==='本月用尽'?100:role==='仅剩一张'?99:account.usedDownloadDay;account.dayKey=stamp();account.monthKey=stamp().slice(0,7);account.demoDownload='正常完成'}
PC.check();if(!k){PC.clearIntent();ui.visualData='';Object.keys(states).forEach(x=>delete states[x]);closeModal();go('home')}else resume();notice(k?'已进入'+(member()?'会员':'普通用户')+'体验':'已退出登录')}
actions.roles=()=>ask('切换演示身份',`<p>仅在此浏览器中模拟，切换后会重设相应演示额度。</p>`+group(...['游客','普通用户','会员','仅剩一张','今日用尽','本月用尽','搜图用尽'].map(x=>a(x,'role',x,'soft'))))
actions.role=v=>switchTo(v==='游客'?'':v==='普通用户'?I.regular:I.owner,v)
actions.logout=()=>switchTo('')
actions.login=()=>login()
const oldAuth=showAuth
showAuth=()=>{oldAuth();$('.modal-body').insertAdjacentHTML('beforeend',`<div class="pc-review">快捷体验　${a('普通用户','role','普通用户','small')}${a('会员','role','会员','small')}${link('用户协议与隐私','help','','text small')}</div>`)}
window.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-action]');if(!b)return;let cmd=b.dataset.action
 if(cmd==='auth-submit'){
  let phone=$('#auth-phone')?.value.trim(),code=$('#auth-code')?.value.trim()
  if(!$('#auth-consent')?.checked||!/^1\d{10}$/.test(phone)||!smsSent||code!=='123456'||phone!==ui.authPhone){if(smsSent&&phone!==ui.authPhone){ev.stopImmediatePropagation();notice('手机号已变更，请重新获取验证码')}return}
  ev.stopImmediatePropagation();let k='Y'+Array.from(phone).reduce((n,c)=>(n*31+Number(c))%2147483647,11).toString(36).toUpperCase();switchTo(k);account.phoneMasked=phone.slice(0,3)+'****'+phone.slice(-4);save();return
 }
 let map={'plan-open':'subscribe','benefits-open':'benefits','download-open':'download','logout':'logout'}
 if(map[cmd]){ev.preventDefault();ev.stopImmediatePropagation();invoke(map[cmd])}
},true)
const benefits=[['馆藏与原始元数据','预览与摘要','完整资料和授权高清图'],['以图搜图','每日 3 次，每次前 20 件','每日 50 次，完整结果'],['图片下载','未开放','每日 10 张，每月 100 张'],['图书和档案','目录、简介和摘要','阅读全文'],['款识图墙','每墙前 20 幅','完整图墙'],['收藏图录','每部前 20 件','全部藏品及详情'],['收藏研报','前 10 页及部分选读','全文、图表及器物对读'],['工作台容量','2 GB','50 GB']]
const limits=()=>[Math.max(0,(member()?10:0)-account.usedDownloadDay),Math.max(0,(member()?100:0)-account.usedDownloadMonth),Math.max(0,(member()?50:3)-account.usedImage)]
const quota=()=>`<div class="stats">${['今日可下载','本月可下载','今日可搜图'].map((t,i)=>`<div class="card stat"><span>${t}</span><strong>${account.logged?limits()[i]+(i===2?' 次':' 张'):'请登录'}</strong></div>`).join('')}</div>`
const table=()=>`<div class="pc-table"><table>${[['权益','普通用户','元藏会员'],...benefits].map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`
pages.account=()=>wrap('我的元藏',quota()+section('个人服务')+grid([['desk','私人研究工作台'],['favorites','我的收藏'],['membership','我的会员与额度'],['downloads','下载记录'],['orders','我的订单'],['invite','我的邀请码'],['myPosts','我的帖子'],['inbox','我的消息'],['settings','个人设置']].map(([p,t])=>link(t,p,'','pc-entry')),'three'),(account.nickname||db().people[user()]?.name||'藏友')+'　'+(account.phoneMasked||'')+'　'+(member()?'会员':'普通用户'),group(a('切换演示身份','roles'),a('退出登录','logout')))
pages.membership=()=>wrap('我的会员',quota()+section('权益对照',link('下载与使用规则','help'))+table()+section('会员服务')+group(link('我的订单','orders'),link('邀请奖励','invite'),link('下载记录','downloads')),member()?'会员有效 · '+(balance()?'有效至 '+I.dateTime(now()+balance()):'演示会员'):'订阅后可阅读完整研报并下载授权图片。',group(a('切换演示身份','roles'),a(member()?'续费会员':'选择会员套餐','subscribe','','primary')))
actions.benefits=()=>ask('权益对照',table(),a('选择套餐','subscribe','','primary'),true)
actions.subscribe=()=>{if(!gate(actions.subscribe))return;ask('选择会员套餐',`<div class="pc-split">${a('月会员 · ¥30 / 30 天','plan','monthly','soft pc-entry')}${a('年会员 · ¥298 / 365 天','plan','annual','soft pc-entry')}</div><p>续费在当前有效期上累加。每日和每月下载额度不会因续费重置。</p>`)}
actions.plan=plan=>{let monthly=plan==='monthly';ask('确认会员订单',kv('套餐',monthly?'月会员 · 30 天':'年会员 · 365 天')+kv('需付金额',monthly?'¥30':'¥298')+`<p>本次只演示订阅流程，不会产生实际费用。</p><label><input type="checkbox" id="agree"> 已阅读并同意会员服务与下载规则</label>`+link('查看规则','help','','text'),group(a('返回选择','subscribe'),a('创建演示订单','createOrder',plan,'primary')))}
actions.createOrder=plan=>{if(!$('#agree').checked)return notice('请先确认服务与下载规则');let o={id:'YC'+uid(),name:plan==='annual'?'年会员':'月会员',price:plan==='annual'?298:30,plan,status:'待支付',at:date(now())};account.orders.unshift(o);save();actions.order(o.id)}
actions.order=k=>{let o=account.orders.find(x=>x.id===k);if(!o)return;ask('会员订单',kv('订单号',e(k))+kv('会员套餐',e(o.name))+kv('创建时间',e(o.at))+kv('订单状态',e(o.status))+kv('金额','¥'+o.price),['待支付','支付失败'].includes(o.status)?group(a('取消订单','pay',k+'|已取消'),a('模拟失败','pay',k+'|支付失败'),a('模拟支付成功','pay',k+'|已完成','primary')):group(o.status==='已完成'?a('演示退款','refundAsk',k):'',link('查看订单','orders')))}
actions.refundAsk=k=>ask('模拟订单退款','将同步更新购买时长、邀请奖励和退款记录。演示会员身份的基础权限保留。',group(a('返回','order',k),a('确认模拟退款','refund',k,'primary')))
actions.refund=k=>{let x=db(),o=account.orders.find(z=>z.id===k);if(o?.status!=='已完成'||!x.orders.some(z=>z.id===k&&z.user===user()))return;I.receiveRefund(x,k);commit(x);o.status='已退款';closeModal();store();notice('已退款并更新时长')}

actions.pay=v=>{let [k,status]=v.split('|'),o=account.orders.find(x=>x.id===k);if(!o||!['待支付','支付失败'].includes(o.status))return;o.status=status;if(status==='已完成'){let x=db();I.purchase(x,user(),o.plan,k);commit(x);account.forceRegular=false;account.member=true;save();resume();notice('会员已生效，可继续刚才的操作')}else{save();render();actions.order(k)}}
pages.orders=()=>{let s=state(),rows=account.orders.filter(o=>!s.tab||s.tab==='全部'||o.status===s.tab);return wrap('我的订单',tabs(['全部','待支付','已完成','支付失败','已取消','已退款'])+panel(rows.map(o=>row(o.name+'　¥'+o.price,o.at+' · '+(o.status||'已完成'),o.id?a('订单详情','order',o.id):'')).join('')||'暂无此类订单'),'所有金额均为演示。',a('选择套餐','subscribe','','primary'))}
const pick=new Set()
let job=null
actions.download=()=>{if(!gate(actions.download,true,'会员可按日、月额度下载授权图片。'))return;pick.clear();pick.add(ui.galleryIndex||0);selection()}
function selection(){
 let arr=gallery(id()),n=pick.size,[d,m]=limits(),max=Math.min(d,m)
 ask('选择下载图片',`<p>今日剩余 ${d} 张　 本月剩余 ${m} 张</p>${group(a('全选','pickAll'),a('清空','pickNone'),link('下载规则','help','','text'))}<div class="pc-download">${arr.map((x,i)=>`<label>${thumb(x.src)}<input type="checkbox" data-change="pick" value="${i}" ${pick.has(i)?'checked':''}>${e(x.label)}</label>`).join('')}</div><p>${n>max?'超出可用额度，请减少选择。'+(!d?'今日额度明日恢复。':!m?'月额度下月恢复。':''):'已选择 '+n+' 张'}</p>`+field('演示下载状态',select('outcome',['正常完成','部分失败','文件不支持','信息获取失败','暂无图片','来源未开放','结算延迟'],account.demoDownload,'data-change="outcome"')),n&&n<=max?a('下一步','quote','','primary'):a('返回','cancel'),true)
}
changes.pick=x=>{if(x.checked)pick.add(+x.value);else pick.delete(+x.value);selection()}
changes.outcome=x=>account.demoDownload=x.value
actions.pickAll=()=>{gallery(id()).forEach((_,i)=>pick.add(i));selection()}
actions.pickNone=()=>{pick.clear();selection()}
actions.quote=()=>{let mode=account.demoDownload;if(['文件不支持','信息获取失败','暂无图片','来源未开放'].includes(mode))return ask(mode,'本次未发起下载，不扣除额度。',a('重新选择','pickAgain'));ask('确认下载',kv('藏品',e(find(id()).title))+kv('选中图片',[...pick].map(i=>gallery(id())[i]?.label).join('、'))+kv('预计扣除',pick.size+' 张')+'<p>仅模拟保存。失败或停止时释放本次预留额度。</p>',group(a('返回选图','pickAgain'),a('确认下载','startDownload','','primary')))}
actions.pickAgain=selection
actions.startDownload=()=>{if(job||!member()||!pick.size||pick.size>Math.min(...limits().slice(0,2)))return notice('额度或下载状态已经变化');let w=find(id()),n=pick.size,k=user(),mode=account.demoDownload;job={w,k,n,mode,photos:[...pick].map(i=>gallery(w.id)[i].label)};ask('正在保存图片',`<progress class="pc-progress"></progress><p>${e(w.title)} · ${n} 张</p>`,a('停止下载','stopDownload'));job.timer=setTimeout(()=>finish(mode==='部分失败'?'保存失败':mode==='结算延迟'?'结算中':'下载成功'),1100)}
function finish(status){if(!job)return;let {w,k,n,photos,timer}=job;clearTimeout(timer);job=null;if(user()!==k)return;let d={id:uid(),work:w.id,title:w.title,at:date(now()),status,photos,n,count:0};account.downloads.unshift(d);if(status==='下载成功')settle(d);if(status==='结算中'){account.usedDownloadDay+=n;account.usedDownloadMonth+=n;d.held=true}save();if(ui.modal==='正在保存图片')actions.receipt(d.id);render()}
function settle(d){if(d.count)return;if(!d.held){account.usedDownloadDay+=d.n;account.usedDownloadMonth+=d.n}d.count=d.n;d.held=false;d.status='下载成功'}
actions.stopDownload=()=>finish('已停止')
actions.receipt=k=>{let d=account.downloads.find(x=>x.id===k);if(!d)return;ask('下载详情',kv('藏品',e(d.title))+kv('图片',e(d.photos?.join('、')))+kv('状态',d.status)+kv(d.held?'预留额度':'实际扣除',(d.held?d.n:d.count)+' 张')+kv('记录时间',d.at),group(d.held?a('刷新结算结果','settle',k,'primary'):'',link('查看藏品','detail',d.work),link('下载记录','downloads')))}
actions.settle=k=>{let d=account.downloads.find(x=>x.id===k);if(d?.held){settle(d);store();actions.receipt(k)}}
pages.downloads=()=>wrap('下载记录',quota()+panel(account.downloads.map(d=>row(d.title,d.at+' · '+d.status,d.id?a('查看详情','receipt',d.id):'已扣 1 张')).join('')||'暂无下载记录'),'下载以整次任务结算。',link('浏览馆藏','collections'))
pages.invite=()=>{let x=db(),k=user(),friends=I.invited(x,k),grants=I.myRewards(x,k),b=I.balances(x,k),s=state(),url=location.href.split('#')[0]+'#join/'+k
 return wrap('邀请好友',`<div class="pc-split">${panel(`<p>我的邀请码</p><h2>${e(k)}</h2>`+group(a('复制邀请码','copy',k),a('复制邀请链接','copy',url,'primary'),link('查看邀请页','join',k)))}${panel(`<h2>累计获赠 ${I.totals(grants)}</h2><p>已邀请 ${friends.length} 人　${x.people[k]?.from?'我的邀请人 '+e(x.people[k].from):''}</p>`+a('奖励与退款规则','inviteRules'))}</div>`+tabs(['受邀好友','奖励明细','注册奖励','首购奖励','退款记录'])+panel((!s.tab||s.tab==='受邀好友'?friends.map(([v,p])=>row(p.name,'注册于 '+I.dateTime(p.at),a('查看奖励','friend',v))):grants.filter(g=>s.tab==='奖励明细'||(s.tab==='退款记录'?g.refund:s.tab==='注册奖励'?g.reason==='bind':g.reason!=='bind')).map(g=>row(x.people[g.friend]?.name+' · '+I.reasons[g.reason],I.dateTime(g.at)+' · '+I.rewardStatus(g,b.get(g.id)),a(I.grantLabel(g)+' · 详情','reward',g.id)))).join('')||'暂无相关记录'),'绑定后可获得会员时长。',link('我的会员','membership'))}
actions.friend=v=>{let x=db();ask('好友奖励',I.myRewards(x,user()).filter(g=>g.friend===v).map(g=>row(I.reasons[g.reason],I.dateTime(g.at),a('详情','reward',g.id))).join(''))}
actions.reward=v=>{let x=db(),g=x.grants.find(g=>g.id===v);ask('奖励详情',kv('奖励编号',e(g.id))+kv('好友',e(x.people[g.friend].name))+kv('获得时长',I.grantLabel(g))+kv('关联订单',g.order||'注册绑定')+kv('剩余时长',I.duration(I.balances(x,user()).get(v)))+(g.refund?kv('退款时间',I.dateTime(g.refund.at))+kv('实际扣除',I.returnedLabel(g))+`<p>${I.refundNote(g)}</p>`:''))}
actions.inviteRules=()=>ask('邀请奖励规则','<p>好友注册绑定、首次购买月会员分别赠 3 天，首次购买年会员赠 1 个自然月。月、年套餐分别记录首购，续费不再奖励。</p><p>首购退款时，从剩余的首购奖励中按发放顺序扣回，最多扣除本次奖励时长，不足部分不再扣减。注册奖励和自购会员不受影响。</p>')
pages.join=()=>{let k=id(),x=db();return wrap('接受好友邀请',panel(`<h2>${e(x.people[k]?.name||'元藏藏友')} 邀请你一起探索馆藏</h2><p>注册并绑定后，邀请人可获得 3 天会员。</p>`+(account.logged?'<p>此账号已注册，无法重复绑定。切换后可以模拟好友首次注册。</p>'+a('退出并以新用户体验','joinGuest',k,'soft'):`<form data-form="join">${field('好友邀请码',input('code',k))}${field('你的昵称',input('name','','填写昵称','text','required maxlength="24"'))}${submit('演示注册并绑定')}</form>`)+a('查看奖励规则','inviteRules','','text')))}
actions.joinGuest=k=>{switchTo('');go('join',k)}
forms.join=d=>{let x=db(),k='Y'+uid().slice(-5).toUpperCase();if(!d.name.trim())return notice('请填写昵称');try{I.register(x,k,d.name.trim(),d.code.trim().toUpperCase());commit(x);switchTo(k);go('invite')}catch(err){notice(err.message)}}
pages.help=()=>wrap('使用说明',panel(`<h2>账号与隐私</h2><p>扫码、手机号验证码和付费均为演示。可直接选用普通或会员身份。个人图片、记录及社区交互只存于当前浏览器。请使用演示资料。</p><h2>检索与下载</h2><p>按北京时间零点恢复日额度，每月一日恢复月额度。以图搜图成功后计次，取消、失败及结果筛选不重复计次。下载受来源许可和日、月额度共同约束，仅模拟保存。</p><h2>键盘和鼠标</h2><p>按 / 聚焦检索。左右键翻页或切图，Esc 关闭弹层。图像上滚轮缩放，按住鼠标拖动查看细节。编辑笔记时可用 Ctrl + S 保存。</p><h2>连续检索与对比</h2><p>输入检索词后按上下键选择建议，Enter 确认。按住 Ctrl 或 ⌘ 点击图片可在新标签页查看。可将馆藏图片拖到顶部「以图搜图」。详情页按 Alt + ↑ 或 Alt + ↓ 切换上一件、下一件，按空格进入沉浸看图，+ 和 − 缩放，0 复位。</p><p>把鼠标停在图片上，点击对比图标。底栏可以跨页面选取 2 至 4 件，点击已选的对比按钮可移除。对比图像为屏幕相对大小，器物真实尺寸以著录为准。</p>`)+table())

})();
