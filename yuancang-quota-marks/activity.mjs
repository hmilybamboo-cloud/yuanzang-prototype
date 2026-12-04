import {escapeHtml as e} from './auction-model.mjs';
import {arts} from './discovery-data.mjs?v=20261205';
const parts=await Promise.all([0,1,2,3].map(i=>fetch(new URL('./activity-data-'+i+'.json',import.meta.url)).then(r=>r.json())));
const data={...parts[0],events:parts.flatMap(p=>p.events)};
const sheetFields=await fetch(new URL('./activity-sheet-fields.json',import.meta.url)).then(r=>r.json());
const stories=[
 {id:'story-porcelain',title:'一件瓷器，从器形看到纹饰',tag:'图文',summary:'通过整体和局部图像，观察瓷器的器形与装饰。',art:'peach',paragraphs:['欣赏瓷器时，可以先观察器形轮廓，再看纹饰如何随器身展开。','图像中的细节与整体相互关联，结合馆藏著录阅读，有助于理解器物。']},
 {id:'story-video',title:'影像观察：器形与装饰',tag:'视频 · 图文',summary:'跟随馆藏影像，观察器物形制与装饰细节。',art:'chicken',video:'assets/discovery/ceramics.webm',paragraphs:['从完整器形到局部装饰，影像提供了连续观察的视角。','可以结合藏品图像，继续查看馆藏记录。']},
 {id:'story-painting',title:'在山水之间，细看松石',tag:'图文 · 藏品',summary:'从山石、树木和留白，走近一幅山水画。',art:'enjoy',paragraphs:['山水画中的松树、山石和水面共同构成画面的节奏。','从局部回到完整画面，可以更清楚地观察构图与空间关系。']}
];
const names={consignment:'送拍日历',preview:'拍卖预展',appraisal:'藏品问鉴'};
const periods={scheduled:'待举办',ongoing:'进行中',ended:'已结束',canceled:'已结束'};
const storage='yuancang-activities-edits-v1',savedKey='yuancang-activities-favorites-v1';
export const read=()=>{let changes={};try{changes=JSON.parse(localStorage.getItem(storage)||'{}')}catch{}return data.events.map(x=>({...x,...sheetFields[x.id],...changes[x.id]}));};
const saved=()=>{try{return JSON.parse(localStorage.getItem(savedKey)||'[]')}catch{return []}};
const write=ids=>localStorage.setItem(savedKey,JSON.stringify(ids));
export const activityStatus=x=>x.validity_type==='year_round'?'长期有效':periods[x.status]||'待举办';
export const activityDate=x=>x.validity_type==='year_round'?'长期有效':x.start_date&&x.end_date?x.start_date+' 至 '+x.end_date:x.start_date?x.start_date+' 至 待定':x.end_date?'开始待定 至 '+x.end_date:'日期待定';
const label=activityStatus,when=activityDate;
const place=x=>x.mode==='online'?'全国线上':x.city||x.province||'现场';
const history=x=>['ended','canceled'].includes(x.status)||x.availability_state==='withdrawn';
const details=(k,v)=>v?'<div class="kv"><span>'+k+'</span><span>'+e(v)+'</span></div>':'';
export function installActivities({pages,actions,titles,navigate,render,toast,ui,btn,ensureLogin,sheet,openModal,closeModal}) {
 let category='consignment',selected='',draft=null,storyId='';
 const state={consignment:{},preview:{},appraisal:{}};
 function current(){return state[category]}
 function defaults(){return {q:'',province:'',city:'',mode:'',view:'current',from:'',to:'',limit:20}}
 Object.keys(state).forEach(k=>state[k]=defaults());
 const card=x=>'<button class="activity-card" data-action="activity-detail" data-id="'+e(x.id)+'"><div class="activity-card-top"><span>'+names[x.kind]+'</span><span>'+label(x)+'</span></div><strong>'+e(x.title)+'</strong><div class="activity-card-meta">'+e(when(x))+' · '+e(place(x))+'</div><small>'+e(x.organizer||'')+'</small></button>';
 function matches(x,f){
  if(x.hidden||x.kind!==category||history(x)!==(f.view==='history'))return false;
  if(f.view==='ever'&&x.validity_type!=='year_round')return false;
  if(f.view==='week'&&(x.validity_type==='year_round'||!((x.start_date||x.end_date)<=data.week_end&&(x.end_date||x.start_date)>=data.as_of)))return false;
  if(f.province&&(x.mode==='online'||x.province!==f.province||f.city&&x.city!==f.city))return false;
  if(f.mode&&x.mode!==f.mode)return false;
  if(f.from&&(!x.end_date||x.end_date<f.from))return false;
  if(f.to&&(!x.start_date&&!x.end_date||(x.start_date||x.end_date)>f.to))return false;
  return [x.title,x.organizer,x.venue,x.city,...(x.categories||[])].filter(Boolean).join(' ').toLowerCase().includes(f.q.trim().toLowerCase());
 }
 const sort=(a,b)=>current().view==='history'?(b.end_date||'').localeCompare(a.end_date||'')||a.id.localeCompare(b.id):Number(a.validity_type==='year_round')-Number(b.validity_type==='year_round')||(a.start_date||a.end_date||'9999').localeCompare(b.start_date||b.end_date||'9999')||a.id.localeCompare(b.id);
 Object.assign(titles,{activities:'收藏活动',activityList:'收藏活动',activityDetail:'活动详情',activityStory:'资讯详情'});
 pages.activities=()=>'<div class="page activity-page"><div class="activity-intro"><small>COLLECTION EVENTS</small><h2>收藏活动</h2><p>查看全国送拍、预展与问鉴安排</p></div><div class="activity-entries">'+Object.entries(names).map(([k,v])=>btn('<strong>'+v+'</strong><small>'+({consignment:'征集时间与受理方式',preview:'预展日期与实际展场',appraisal:'问鉴排期与预约要求'}[k])+'</small><span>查看安排 ›</span>','activity-category','activity-entry','data-kind="'+k+'"')).join('')+'</div><div class="section-head"><h3>近期活动</h3></div>'+recentFeed()+'</div>';
 function recentFeed(){
  const events=read().filter(x=>!x.hidden&&!history(x)&&x.start_date&&x.start_date<=data.week_end&&x.end_date>=data.as_of).sort((a,b)=>(a.start_date||'').localeCompare(b.start_date||'')).slice(0,6);
  const content=[];
  events.forEach((event,index)=>{content.push(card(event));if(index===1)content.push(storyCard(stories[0]));if(index===4)content.push(storyCard(stories[1]));});
  if(!events.length)content.push('<div class="empty"><h3>近期暂无活动</h3><p class="caption">可进入各栏目查看其他日期的安排。</p></div>');
  return content.join('');
 }
 function storyCard(story){return '<button class="activity-story-card" data-action="activity-story" data-id="'+e(story.id)+'"><img src="'+arts[story.art].image+'" alt=""><span><small>'+story.tag+'</small><strong>'+e(story.title)+'</strong><span>'+e(story.summary)+'</span></span></button>';}
 pages.activityStory=()=>{const story=stories.find(x=>x.id===storyId);if(!story)return '<div class="page empty"><h3>资讯暂不可查看</h3></div>';const art=arts[story.art],marked=saved().includes(story.id);
 return '<article class="page activity-page activity-story-detail"><div class="activity-detail-heading"><span class="tag green">'+story.tag+'</span><h2>'+e(story.title)+'</h2><p>元藏 · 图像阅读</p></div><figure class="activity-story-cover"><img src="'+art.image+'" alt="'+e(art.title)+'"></figure><section class="panel activity-content">'+story.paragraphs.map(t=>'<p>'+e(t)+'</p>').join('')+(story.video?'<video class="activity-video" controls playsinline poster="'+art.image+'" src="'+story.video+'"></video>':'')+'<h3>相关藏品</h3><button class="activity-collection-card" data-action="editorial-art" data-art="'+story.art+'"><img src="'+art.image+'" alt=""><span><strong>'+e(art.title)+'</strong><small>'+e(art.period)+' · 大都会艺术博物馆</small><small>查看藏品 ›</small></span></button></section><div class="button-row">'+btn(marked?'已收藏 ✓':'收藏资讯','activity-story-save','secondary')+btn('分享','activity-story-share','secondary')+'</div></article>';};
 pages.activityList=()=>{
  const f=current(),rows=read().filter(x=>matches(x,f)).sort(sort);
  return '<div class="page activity-page"><form class="searchbar" id="activity-query"><input name="q" value="'+e(f.q)+'" placeholder="活动、机构或场馆"><button>搜索</button></form><div class="activity-toolbar">'+btn('☷ 筛选','activity-filter','secondary small')+'<span>'+e([f.province,f.city,f.mode==='online'?'线上':f.mode==='onsite'?'现场':'',f.from,f.to].filter(Boolean).join(' · ')||'全国 · 全部方式')+'</span></div><div class="activity-tabs">'+[['current','当前全部'],['week','未来 7 天'],...(category==='consignment'?[['ever','长期有效']]:[]),['history','历史记录']].map(([k,v])=>btn(v,'activity-view',f.view===k?'active':'','data-value="'+k+'"')).join('')+'</div><div class="row between"><h3>'+names[category]+'</h3><span class="caption">'+rows.length+' 条</span></div>'+(rows.length?rows.slice(0,f.limit).map(card).join(''):'<div class="empty"><h3>当前条件下暂无已收录的活动</h3>'+btn('清除筛选','activity-reset','secondary')+'</div>')+(rows.length>f.limit?btn('查看更多','activity-more','secondary block'):'')+'</div>';
 };
 pages.activityDetail=()=>{
 const x=read().find(r=>r.id===selected&&!r.hidden);if(!x)return '<div class="page empty"><h3>该活动暂不可查看</h3>'+btn('返回收藏活动','activities','secondary')+'</div>';
 let paras=(x.body||x.sheet_intro||x.excerpt||'').split('\n').filter(Boolean).map(t=>'<p>'+e(t)+'</p>').join('');const images=String(x.images||'').split('\n').map(t=>t.trim()).filter(url=>/^https:\/\//i.test(url)).map(url=>'<figure class="activity-media"><img src="'+e(url)+'" alt="活动图文"></figure>').join('');
 const marked=saved().includes(x.id);
 const publisher=x.sheet_publisher||x.publisher;
 const official=x.source_url&&publisher&&/^https:\/\//i.test(x.source_url)?'<a class="activity-official" href="'+e(x.source_url)+'" target="_blank" rel="noopener noreferrer"><span><strong>发布机构原文</strong><small>'+e(publisher)+'</small></span><span>查看原文 ↗</span></a>':'<div class="activity-official unavailable"><span><strong>发布机构原文</strong><small>'+e(publisher||'发布机构未提供')+' · 暂无可用原文链接</small></span></div>';
 return '<article class="page activity-page activity-event-detail"><div class="activity-detail-heading"><span class="tag green">'+names[x.kind]+' · '+label(x)+'</span><h2>'+e(x.title)+'</h2><p>'+e(place(x))+' · '+e(when(x))+'</p></div><section class="panel"><h3>活动安排</h3>'+details('主办机构',x.organizer||'未提供')+details('省级地区',x.province||'未提供')+details('城市',x.city||'未提供')+details('活动日期',when(x))+details('有效期类型',x.validity_type==='year_round'?'长期有效':'单场')+details('开放时间',x.sheet_opening||[x.start_time,x.end_time].filter(Boolean).join('—')||'未提供')+details('举办地点',x.venue||'未提供')+details('开拍时间',x.auction_date||'未提供')+details('最近变更',x.latest_change)+'</section><section class="panel"><h3>参与说明</h3>'+details('参与方式',x.participation?.method||place(x))+details('预约状态',({unknown:'当前余位待核',full:'已额满',closed:'已截止',open:'已开放预约',not_required:'无需预约'})[x.booking_status]||x.participation?.reservation)+details('费用',x.fee||'待核')+details('报名／到访说明',x.sheet_signup||x.registration||'未提供')+details('携带要求',x.requirements||'未提供')+details('品类',(x.categories||[]).join('、')||'未提供')+details('服务项目',x.sheet_services||x.service_type||'未提供')+details('业务联系方式',x.sheet_contact||'未提供')+details('到访说明',x.visit_note)+'</section>'+(paras||images?'<section class="panel activity-content"><h3>活动介绍</h3>'+paras+images+'</section>':'')+official+'<div class="button-row">'+btn(marked?'已收藏 ✓':'收藏活动','activity-save','secondary')+btn('分享','activity-share','secondary')+'</div><p class="caption">活动安排以主办机构最新通知为准。</p></article>';
 };
 const options=(arr,value,first)=>'<option value="">'+first+'</option>'+arr.map(v=>'<option value="'+e(v)+'" '+(v===value?'selected':'')+'>'+e(v)+'</option>').join('');
 function filterSheet(){let d=draft;return sheet('筛选活动','<form id="activity-filter-form" class="activity-filter"><label>省级地区<select name="province">'+options(Object.keys(data.regions),d.province,'全国')+'</select></label><label>城市<select name="city">'+options(data.regions[d.province]||[],d.city,'全部城市')+'</select></label><label>参与方式<select name="mode"><option value="">全部方式</option><option value="onsite" '+(d.mode==='onsite'?'selected':'')+'>现场</option><option value="online" '+(d.mode==='online'?'selected':'')+'>线上</option></select></label><label>开始日期<input type="date" name="from" value="'+e(d.from)+'"></label><label>结束日期<input type="date" name="to" value="'+e(d.to)+'"></label></form>','<div class="button-row">'+btn('重置','activity-filter-reset','secondary')+btn('查看结果','activity-filter-apply')+'</div>');}
 Object.assign(actions,{activities:()=>navigate('activities'),'activity-story':el=>{storyId=el.dataset.id;navigate('activityStory')},'activity-story-save':()=>{if(!ensureLogin({kind:'page',page:'activityStory'}))return;let ids=saved();ids=ids.includes(storyId)?ids.filter(id=>id!==storyId):[...ids,storyId];write(ids);render();toast(ids.includes(storyId)?'已收藏':'已取消收藏')},'activity-story-share':async()=>{let u=new URL(location.href);u.search='';u.searchParams.set('activityStory',storyId);try{await navigator.clipboard.writeText(u.href);toast('资讯链接已复制')}catch{toast('请复制浏览器地址分享')}},'activity-category':el=>{category=el.dataset.kind;titles.activityList=names[category];navigate('activityList')},'activity-detail':el=>{selected=el.dataset.id;navigate('activityDetail')},'activity-view':el=>{current().view=el.dataset.value;current().limit=20;render()},'activity-more':()=>{current().limit+=20;let top=document.querySelector('#screen').scrollTop;render();document.querySelector('#screen').scrollTop=top},'activity-reset':()=>{state[category]=defaults();render()},'activity-filter':()=>{draft={...current()};openModal('activity-filter')},'activity-filter-reset':()=>{draft={...defaults(),q:current().q,view:current().view};ui.modal={type:'activity-filter'};document.querySelector('#overlay-root').innerHTML=filterSheet()},'activity-filter-apply':()=>{const f=document.querySelector('#activity-filter-form'),v=Object.fromEntries(new FormData(f));if(v.from&&v.to&&v.from>v.to){toast('结束日期不能早于开始日期');return}Object.assign(current(),v,{limit:20});closeModal();render()},'activity-save':()=>{if(!ensureLogin({kind:'page',page:'activityDetail'}))return;let ids=saved();ids=ids.includes(selected)?ids.filter(id=>id!==selected):[...ids,selected];write(ids);render();toast(ids.includes(selected)?'已收藏':'已取消收藏')},'activity-share':async()=>{let u=new URL(location.href);u.search='';u.searchParams.set('activity',selected);try{await navigator.clipboard.writeText(u.href);toast('活动链接已复制')}catch{toast('请复制浏览器地址分享')}}});
 document.addEventListener('submit',ev=>{if(ev.target.id==='activity-query'){ev.preventDefault();current().q=new FormData(ev.target).get('q');current().limit=20;render()}});
 document.addEventListener('change',ev=>{if(ev.target.matches('#activity-filter-form [name=province]')){let f=ev.target.form;draft={...draft,...Object.fromEntries(new FormData(f)),province:ev.target.value,city:''};document.querySelector('#overlay-root').innerHTML=filterSheet()}});
 let initial=new URLSearchParams(location.search).get('activity');if(initial){selected=initial;ui.page='activityDetail';}let initialStory=new URLSearchParams(location.search).get('activityStory');if(initialStory&&stories.some(x=>x.id===initialStory)){storyId=initialStory;ui.page='activityStory';}
 return {filterSheet,savedCount:()=>saved().length,favorites:()=>{const all=read(),rows=saved().map(id=>all.find(x=>x.id===id)||stories.find(x=>x.id===id)).filter(Boolean);return rows.length?rows.map(x=>x.art?storyCard(x):card(x)).join(''):'<div class="empty"><h3>暂无收藏的活动</h3>'+btn('浏览收藏活动','activities','secondary')+'</div>'}};
}
