// Reuse the mini-program activity fields and adapt the filters to desktop.
const oldActivityIds=new Map(activities.map(x=>[x.id,x]));
for(const source of activitySource.events){
 const prior=oldActivityIds.get(source.id);
 if(prior)Object.assign(prior,source);
 else activities.push({...source});
}
for(const x of activities.filter(x=>x.demo)){
 const place=x.place.split(' · ');
 x.province=place[0]||'';x.city=place[1]||'';x.mode='onsite';x.start='';x.end='';x.categories=[];x.validity='';
}
const activityNames={consignment:'送拍日历',preview:'拍卖预展',appraisal:'藏品问鉴'};
const activityStates={};
const defaultActivityState=()=>({q:'',province:'',city:'',mode:'',from:'',to:'',view:'current',limit:20});
function activityState(type){return activityStates[type]||(activityStates[type]=defaultActivityState())}
function todayCN(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})}
function addDays(day,n){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function isHistory(x,today){return ['canceled','ended'].includes(x.sourceStatus)||x.availability==='withdrawn'||(x.validity!=='year_round'&&x.end&&x.end<today)}
function eventStatus(x,today){if(x.demo)return '示例';if(x.sourceStatus==='canceled')return '已取消';if(x.availability==='withdrawn')return '已下架';if(x.validity==='year_round')return '长期有效';if(isHistory(x,today))return '已结束';if(x.start&&x.start>today)return '待举办';if(x.start&&(!x.end||x.end>=today))return '进行中';return '日期待确认'}
function activityMatches(x,f,type,today){
 if(x.group!==type||x.availability==='withdrawn')return false;
 const historical=isHistory(x,today),longTerm=x.validity==='year_round';
 if(f.view==='history'&&!historical)return false;
 if(f.view!=='history'&&historical)return false;
 if(f.view==='ever'&&!longTerm)return false;
 if(f.view==='week'&&(longTerm||!x.start&&!x.end||(x.start||x.end)>addDays(today,7)||(x.end||x.start)<today))return false;
 if(f.province&&(x.mode==='online'||x.province!==f.province))return false;
 if(f.city&&x.city!==f.city)return false;
 if(f.mode&&x.mode!==f.mode)return false;
 if(f.from&&(!x.end||x.end<f.from))return false;
 if(f.to&&(!x.start&&!x.end||(x.start||x.end)>f.to))return false;
 return !f.q||[x.title,x.org,x.venue,x.city,...(x.categories||[])].filter(Boolean).join(' ').toLowerCase().includes(f.q.toLowerCase());
}
const activityOptions=(list,value,first)=>'<option value="">'+first+'</option>'+list.map(x=>'<option value="'+esc(x)+'" '+(x===value?'selected':'')+'>'+esc(x)+'</option>').join('');
eventList=function(type){
 const f=activityState(type),today=todayCN(),rows=activities.filter(x=>activityMatches(x,f,type,today)).sort((a,b)=>f.view==='history'?(b.end||'').localeCompare(a.end||''):Number(a.validity==='year_round')-Number(b.validity==='year_round')||(a.start||a.end||'9999').localeCompare(b.start||b.end||'9999'));
 const tabs=[['current','当前全部'],['week','未来 7 天'],...(type==='consignment'?[['ever','长期有效']]:[]),['history','历史记录']];
 const cities=activitySource.regions[f.province]||[];
 return '<div class="container">'+crumb([[type,activityNames[type]]])+'<div class="pagehead"><div><span class="eyebrow">COLLECTION EVENTS</span><h1>'+activityNames[type]+'</h1><p>按地区、参与方式与日期查找活动，信息以发布机构原文为准。</p></div></div><div class="activity-tabbar"><div class="activity-view-tabs" role="tablist" aria-label="活动时间范围">'+tabs.map(([key,label])=>'<button role="tab" aria-selected="'+(f.view===key)+'" class="'+(f.view===key?'active':'')+'" data-action="activity-pc-view" data-value="'+key+'">'+label+'</button>').join('')+'</div><form id="activity-pc-search" class="activity-top-search"><label class="sr-only" for="activity-keyword">搜索活动、机构或场馆</label><input id="activity-keyword" name="q" value="'+esc(f.q)+'" placeholder="活动、机构或场馆"><button type="submit">搜索</button></form></div><form id="activity-pc-form" class="card activity-pc-form"><label>省级地区<select name="province" id="activity-province">'+activityOptions(Object.keys(activitySource.regions),f.province,'全国')+'</select></label><label>城市<select name="city" id="activity-city">'+activityOptions(cities,f.city,'全部城市')+'</select></label><label>参与方式<select name="mode"><option value="">全部方式</option><option value="onsite" '+(f.mode==='onsite'?'selected':'')+'>现场</option><option value="online" '+(f.mode==='online'?'selected':'')+'>线上</option></select></label><label>开始日期<input type="date" name="from" value="'+esc(f.from)+'"></label><label>结束日期<input type="date" name="to" value="'+esc(f.to)+'"></label><div class="activity-pc-actions"><button class="btn primary" type="submit">筛选活动</button>'+btn('重置','activity-pc-reset','small')+'</div></form><div class="activity-result-count"><strong>'+activityNames[type]+'</strong><span>共 '+rows.length+' 条</span></div>'+(rows.length?'<div class="event-grid">'+rows.slice(0,f.limit).map(x=>'<article class="card event" data-go="event" data-id="'+esc(x.id)+'" role="button" tabindex="0">'+tag(x.kind)+' <span class="tag green">'+eventStatus(x,today)+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.org)+' · '+esc(x.place)+'</p><div class="event-footer"><span>'+esc(x.date)+'</span><span>查看详情　›</span></div></article>').join('')+'</div>'+(rows.length>f.limit?'<div class="activity-more">'+btn('查看更多','activity-pc-more','soft')+'</div>':''):empty('当前条件下暂无已收录的活动','可以调整筛选条件或查看其他时间范围。','activity-pc-reset','清除筛选'))+'</div>';
};
document.addEventListener('change',e=>{
 if(e.target.id!=='activity-province')return;
 const form=e.target.form,city=form.elements.city,items=activitySource.regions[e.target.value]||[];
 city.innerHTML=activityOptions(items,'','全部城市');
},true);
document.addEventListener('submit',e=>{
 if(!['activity-pc-form','activity-pc-search'].includes(e.target.id))return;
 e.preventDefault();e.stopImmediatePropagation();
 const form=document.querySelector('#activity-pc-form'),search=document.querySelector('#activity-pc-search');
 const v=Object.fromEntries(new FormData(form)),f=activityState(ui.page);
 v.q=String(new FormData(search).get('q')||'').trim();
 if(v.from&&v.to&&v.from>v.to){notice('结束日期不能早于开始日期');return}
 Object.assign(f,v,{limit:20});render();
},true);
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const a=el.dataset.action;if(!['activity-pc-view','activity-pc-reset','activity-pc-more'].includes(a))return;
 e.preventDefault();e.stopImmediatePropagation();
 const f=activityState(ui.page);
 if(a==='activity-pc-view'){f.view=el.dataset.value;f.limit=20}
 if(a==='activity-pc-reset'){const view=f.view;Object.assign(f,defaultActivityState(),{view})}
 if(a==='activity-pc-more')f.limit+=20;
 render();
},true);
render();
