;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const channels=['社区广场','名家专栏','鉴定求助','行业资讯','博物馆游记'],{fresh,get}=PC
const seeds=[
 ['一件鸡缸杯，底款能告诉我们什么？','清和','把器底与器身分开观察后，再看款字的间距、边框和圈足。你通常先从哪一处着手？',1,1],
 ['足底的深浅差别来自光线吗？','听雨','在看同类器时发现底足一侧颜色较深，如何排除拍摄角度的影响？欢迎提供同类馆藏参照。',2,0],
 ['用图录整理春拍预展清单','砚山','先按机构和品类选好场次，再把感兴趣的拍品编号与馆藏编号记入笔记，现场看展会方便很多。',3,2],
 ['隔着展柜看青花的层次','采微','在展厅绕到侧面，才看清枝叶上有不同深浅的笔触。回来查了馆藏图，对照展签又补记了几个细节。',4,3],
 ['比较器物时先统一视角','清和','建议先把两件器物的口沿对齐，再分别比较颈、肩和足。仅看照片无法判断真实尺度，记得核对尺寸。',1,4]
].map(([title,author,content,c,i])=>({title,author,content,kind:channels[c],id:'s'+i,ref:works[i].id,image:works[i].image,at:Date.now()-(i+2)*86400000}))
const nickname=()=>account.nickname||'我',posts=()=>[...data().posts.filter(x=>x.status==='已发布'),...seeds],post=k=>posts().find(x=>x.id===k),visible=x=>!data().hidden.includes(x.id)&&!data().blocked.includes(x.author)
PC.post=post
const toggle=(t,k)=>{if(!gate(()=>toggle(t,k)))return;let list=data()[t];if(list.includes(k))list.splice(list.indexOf(k),1);else list.unshift(k);store()}
const replies=k=>((data().comments??={})[k]??=(k.startsWith('s')?[{author:'松间',content:'可以把同一件的整体图和底部图放在一起核对。',id:'c'+k}]:[]))
const follow=k=>a(data().following.includes(k)?'已关注':'＋ 关注','follow',k,'soft small'),like=k=>a(data().likes.includes(k)?'已赞':'点赞','like',k,'small')
const feed=arr=>arr.length?arr.map(x=>panel(`<div class="pc-post">${x.image?`<a href="#thread/${x.id}">${thumb(x.image,x.title)}</a>`:''}<div>${group(tagged(x.kind,x.author),x.mine?'':follow(x.author))}<h2><a href="#thread/${x.id}">${e(x.title)}</a></h2><p>${e(x.content.slice(0,115))}</p>${group(like(x.id),link('讨论 '+replies(x.id).length,'thread',x.id,'text small'),x.mine?'':a('不感兴趣','hidePost',x.id,'text small'))}</div></div>`)).join(''):none('暂时没有帖子')
pages.community=()=>{let s=state(),list=posts().filter(x=>visible(x)&&(!s.tab||s.tab===channels[0]||(s.tab==='我的关注'?data().following.includes(x.author):x.kind===s.tab))&&match([x.title,x.author,x.content].join(' ')))
 return wrap('藏家社区',section('',tabs([...channels,'我的关注']))+`<div class="pc-feed"><div>${feed(list)}</div><aside>${panel('<h3>我的交流</h3>'+[link('发帖','compose','','primary'),link('我的帖子','myPosts'),link('消息通知','inbox'),link('屏蔽管理','settings')].join(''))}${panel(section('推荐藏家')+uniq(seeds.map(x=>x.author)).filter(k=>!data().blocked.includes(k)).map(k=>group(link(e(k),'author',k,'text'),follow(k))).join(''))}</aside></div>`,'讨论与问鉴仅供交流，帖子采用演示数据。',search('搜索帖子或作者'))}
actions.follow=k=>toggle('following',k);actions.like=k=>toggle('likes',k)
actions.hidePost=k=>toggle('hidden',k);actions.block=k=>{closeModal();toggle('blocked',k)}
pages.author=()=>wrap(id(),feed(posts().filter(x=>x.author===id()&&visible(x))),'公开帖子',group(follow(id()),a('屏蔽作者','block',id())))
pages.thread=()=>{let x=post(id());if(!x||!visible(x))return wrap('帖子暂不可见',group(link('返回社区','community'),link('管理屏蔽','settings')))
 let list=replies(id()).filter(y=>!data().blocked.includes(y.author));return wrap(x.title,`<div class="pc-thread">${panel(group(x.mine?'我的帖子':link(e(x.author),'author',x.author,'text'),x.mine?'':follow(x.author),e(date(x.at)))+`<p class="pc-prose">${e(x.content)}</p>`+(x.ref?PC.reference('detail/'+x.ref):'')+(x.pics?grid(x.pics.map(src=>thumb(src)),'two'):'')+group(like(x.id),star(x.title,path(),x.image),share(),a('存入笔记','quotePost',x.id),x.mine?link('管理帖子','myPosts'):a('举报或屏蔽','flag',x.id)))}${panel(section('讨论 · '+list.length)+list.map(y=>row(y.author+(y.to?' 回复 '+y.to:''),y.content,group(a('回复','reply',y.author,'text small'),a('摘录','quoteReply',y.id,'small'),y.mine?a('删除','delComment',y.id,'text small'):'',y.ref?link('引用藏品','detail',y.ref,'small'):'')).replace('<div class="pc-row">',`<div class="pc-row" id="comment-${y.id}">`)).join('')+`<form data-form="comment" id="comment">${input('to','','','hidden')}<div id="replyTo"></div>${area('content','','写下观察或疑问',3)}${group(select('ref',[['','引用馆藏（可选）'],...options()],''),submit('发布评论'))}</form>`)}</div>`,x.kind,link('返回社区','community'))}
const options=()=>uniq([...account.saved,...works.map(x=>x.id)]).map(find).filter(Boolean).map(x=>[x.id,x.title])
actions.reply=v=>{let f=$('#comment');f.elements.to.value=v;$('#replyTo').innerHTML=v?'回复 '+e(v)+a('取消','reply','','text small'):'';f.elements.content.focus()}
forms.comment=d=>{if(!d.content.trim())return notice('请填写评论内容');let k=id(),fn=()=>{if(!post(k))return;replies(k).push({...d,mine:true,author:nickname(),id:uid()});fresh('messages',{title:'评论已发布',desc:post(k).title,key:'thread/'+k});store();notice('已发布评论')};if(gate(fn))fn()}
actions.delComment=k=>{data().comments[id()]=replies(id()).filter(y=>!y.mine||y.id!==k);store()}
actions.quotePost=k=>{let x=post(k);actions.noteRef('thread/'+k,x.author+' · '+x.content)}
actions.quoteReply=k=>{let y=replies(id()).find(y=>y.id===k);actions.noteRef(path(),y.author+' · '+y.content)}
actions.flag=k=>{if(!gate(()=>actions.flag(k)))return;ask('举报或屏蔽',`<form data-form="flag">${field('举报原因',select('reason',['不实内容','侵权','广告','人身攻击','其他']))}${area('memo','','可补充说明')}${group(submit('提交举报'),a('屏蔽此作者','block',post(k).author))}</form>`)}
forms.flag=d=>{fresh('reports',{...d,key:path()});fresh('messages',{title:'已收到举报（模拟）',desc:d.reason});closeModal();store();notice('已提交举报')}
const start=props=>{if(!gate(()=>start(props)))return;let x=fresh('posts',{title:'',content:'',kind:channels[2],status:'草稿',mine:true,author:nickname(),...props});go('compose',x.id)}
actions.excerpt=k=>{let n=get('notes',k);ask('选择公开摘录',`<form data-form="excerpt">${field('标题',input('title',n.title))}${field('公开文字',area('content',window.getSelection()?.toString()||'','只复制你要公开的文字'))}<p>原笔记、私人图片、标记及专题不会附带。</p>${submit('创建帖子草稿')}</form>`)}
forms.excerpt=d=>start(d)
actions.pairPost=k=>{let x=get('pairs',k);if(x.keys.some(v=>!find(v)))return notice('含私人图片的对比仅自己可见');ask('生成对比帖','只附所选馆藏的公开预览图，手记与研究标记保持私密。',a('创建独立草稿','startPair',k,'primary'))}
actions.startPair=k=>{let x=get('pairs',k);start({title:x.title,pics:x.keys.map(v=>find(v).image)})}
const draft=()=>get('posts',id())
pages.compose=()=>{let x=draft()||{};if(x.status==='已发布'||x.status==='待审核')return pages.myPosts()
 return wrap('编辑帖子',panel(`<form data-form="compose" id="composer">${group(field('栏目',select('kind',channels.slice(1),x.kind)),field('公开引用',select('ref',[['','不引用'],...options()],x.ref)))}${field('标题',input('title',x.title,'一句话介绍你的问题','text','maxlength="80"'))}${field('正文',area('content',x.content,'请勿包含个人联系方式和私人资料',12))}${x.pics?grid(x.pics.map(src=>thumb(src)),'two'):''}${group(a('存为草稿','savePost'),submit('预览公开内容'))}</form>`,'pc-thread'),'发布与审核均在此浏览器内模拟。',link('我的帖子','myPosts'))}
function write(d){let x=draft();if(!x){x=fresh('posts',{mine:true,author:nickname()});ui.id=x.id;history.replaceState(null,'','#compose/'+x.id)}Object.assign(x,d,{status:'草稿',at:now(),image:find(d.ref)?.image||x.pics?.[0]||''});save();return x}
document.addEventListener('input',ev=>{if(ev.target.closest('#composer'))write(Object.fromEntries(new FormData($('#composer'))))})
actions.savePost=()=>{write(Object.fromEntries(new FormData($('#composer'))));go('myPosts')}
forms.compose=d=>{if(!d.title.trim()||!d.content.trim())return notice('请填写标题和正文');let x=write(d);ask('公开预览',`<h2>${e(x.title)}</h2><p class="pc-prose">${e(x.content)}</p>`+(x.ref?PC.reference('detail/'+x.ref):'')+(x.pics?grid(x.pics.map(src=>thumb(src)),'two'):''),group(a('继续编辑','cancel'),a('提交审核','postStatus','待审核|'+x.id,'primary')))}
actions.postStatus=v=>{let [s,k]=v.split('|'),x=get('posts',k);x.status=s;fresh('messages',{title:'帖子'+s,desc:x.title,key:s==='已发布'?'thread/'+k:'myPosts'});closeModal();delete states.myPosts;go('myPosts')}
actions.trashPost=k=>ask('删除帖子','删除后将无法恢复。',a('确认删除','removePost',k,'primary'))
actions.removePost=k=>{data().posts=data().posts.filter(x=>x.id!==k);closeModal();store()}
pages.myPosts=()=>deskWrap('我的帖子',tabs(['全部','草稿','待审核','已发布','已退回','已撤回'])+panel(data().posts.filter(x=>!state().tab||state().tab==='全部'||x.status===state().tab).map(x=>row(x.title||'未命名帖子',x.kind+' · '+x.status,group(x.status==='待审核'?group(a('模拟通过','postStatus','已发布|'+x.id,'small soft'),a('模拟退回','postStatus','已退回|'+x.id,'small')):x.status==='已发布'?link('查看','thread',x.id,'small'):link('编辑','compose',x.id,'small'),['已发布','待审核'].includes(x.status)?a('撤回','postStatus','已撤回|'+x.id,'small'):'',a('删除','trashPost',x.id,'small text')))).join('')||'暂无帖子'),group(link('社区','community'),link('发帖','compose','','primary')))
pages.inbox=()=>wrap('我的消息',panel(data().messages.map(x=>row((x.read?'':'● ')+x.title,x.desc,a('查看','message',x.id,'small'))).join('')||'暂无新消息'),'',a('全部标为已读','message'))
actions.message=k=>{data().messages.forEach(x=>{if(!k||x.id===k)x.read=true});store();let x=get('messages',k);if(x?.key)visit(x.key)}
pages.settings=()=>wrap('个人设置',`<div class="pc-split">${panel(`<form data-form="settings">${field('昵称',input('nickname',nickname(),'','text','maxlength="24" required'))}${field('个人简介',area('bio',account.bio))}${submit()}</form>`)}${panel(section('已屏蔽的作者')+(data().blocked.map(k=>row(k,'',a('解除屏蔽','block',k,'small'))).join('')||'暂无')+section('不感兴趣的帖子')+(data().hidden.map(k=>row(post(k)?.title||'已移除','',a('恢复','hidePost',k,'small'))).join('')||'暂无'))}</div>`,'',link('返回社区','community'))
forms.settings=d=>{if(!d.nickname.trim())return notice('请输入昵称');Object.assign(account,d);data().posts.forEach(x=>x.author=nickname());store();notice('已保存')}

})();
