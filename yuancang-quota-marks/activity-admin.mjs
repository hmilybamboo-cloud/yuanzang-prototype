import {read,activityStatus,activityDate} from './activity.mjs?v=20261222';
import {escapeHtml as e} from './auction-model.mjs';
const kinds={consignment:'送拍日历',preview:'拍卖预展',appraisal:'藏品问鉴'};
const key='yuancang-activities-edits-v1';
export function installActivityAdmin({content,showNotice}){
 let type='',query='',chosen='';
 const dialog=document.createElement('dialog');document.body.append(dialog);
 function render(){
  if(!location.hash.startsWith('#activities')){if(dialog.open)dialog.close();return false}
  document.querySelectorAll('[data-nav]').forEach(x=>x.toggleAttribute('aria-current',x.dataset.nav==='activities'));
  let rows=read().filter(x=>(!type||x.kind===type)&&[x.title,x.organizer,x.city,x.id].filter(Boolean).join(' ').includes(query));
  content.innerHTML='<div class="page-head"><div><h1>收藏活动管理</h1><p>管理送拍、预展与问鉴活动，维护活动基本信息及参与说明。</p></div><button type="button" class="button primary">Excel数据导入</button></div><section class="panel"><form class="filters" id="activity-admin-search"><label>关键词<input name="q" value="'+e(query)+'" placeholder="活动、机构、城市或编号"></label><label>栏目<select name="type"><option value="">全部栏目</option>'+Object.entries(kinds).map(([v,t])=>'<option value="'+v+'" '+(v===type?'selected':'')+'>'+t+'</option>').join('')+'</select></label><button class="button primary">查询</button></form><div class="section-head"><h2>活动列表</h2><span>共 '+rows.length+' 条</span></div><div class="table-scroll"><table><thead><tr><th>活动名称</th><th>栏目</th><th>主办机构</th><th>地区</th><th>活动日期</th><th>状态</th><th>展示状态</th><th>操作</th></tr></thead><tbody>'+rows.slice(0,80).map(x=>'<tr><td><strong>'+e(x.title)+'</strong><small>'+e(x.id)+'</small></td><td>'+kinds[x.kind]+'</td><td>'+e(x.organizer||'—')+'</td><td>'+e(x.city||'线上')+'</td><td>'+e(activityDate(x))+'</td><td>'+e(activityStatus(x))+'</td><td>'+(x.hidden?'已隐藏':'显示中')+'</td><td><button class="text-btn" data-activity-edit="'+e(x.id)+'">编辑</button></td></tr>').join('')+'</tbody></table></div><p class="help news-help">显示前 80 条，可通过关键词缩小范围。</p></section>';
  return true;
 }
 function edit(id){
  const x=read().find(item=>item.id===id);if(!x)return;chosen=id;
  const input=(label,name,value,type='text')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+e(value||'')+'"></label>';
  const area=(label,name,value)=>'<label>'+label+'<textarea name="'+name+'">'+e(value||'')+'</textarea></label>';
  const select=(label,name,value,items)=>'<label>'+label+'<select name="'+name+'">'+items.map(([v,t])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  const body=input('活动ID','activity_id',x.id).replace('name="activity_id"','name="activity_id" readonly')+
    select('活动栏目','kind',x.kind,Object.entries(kinds))+input('活动名称','title',x.title)+input('主办机构','organizer',x.organizer)+
    input('省级地区','province',x.province)+input('城市','city',x.city)+input('开始日期','start_date',x.start_date,'date')+input('结束日期','end_date',x.end_date,'date')+
    input('开放时间','sheet_opening',x.sheet_opening||[x.start_time,x.end_time].filter(Boolean).join('—'))+input('开拍时间','auction_date',x.auction_date)+
    select('有效期类型','validity_type',x.validity_type||'single',[['single','单场'],['year_round','长期有效']])+input('举办地点','venue',x.venue)+
    select('参与方式','mode',x.mode,[['onsite','现场'],['online','线上']])+select('活动状态','status',x.status,[['scheduled','待举办'],['ongoing','进行中'],['ended','已结束']])+
    input('费用','fee',x.fee)+area('携带要求','requirements',x.requirements)+input('品类','category_text',(x.categories||[]).join('、'))+
    area('报名／到访说明','sheet_signup',x.sheet_signup||x.registration)+area('活动介绍','body',x.body??x.sheet_intro??x.excerpt)+
    area('服务项目','sheet_services',x.sheet_services||x.service_type)+area('业务联系方式','sheet_contact',x.sheet_contact)+
    input('发布机构','sheet_publisher',x.sheet_publisher||x.publisher)+select('展示状态','hidden',String(!!x.hidden),[['false','显示'],['true','隐藏']]);
  dialog.innerHTML='<form id="activity-edit"><header class="dialog-head"><h2>编辑活动</h2><button type="button" class="text-btn" data-activity-close>关闭</button></header><div class="dialog-body">'+body+'</div><footer class="dialog-foot"><button type="button" class="button" data-activity-close>取消</button><button class="button primary">保存</button></footer></form>';dialog.showModal();
 }
 content.addEventListener('submit',ev=>{if(ev.target.id==='activity-admin-search'){ev.preventDefault();let f=new FormData(ev.target);query=f.get('q').trim();type=f.get('type');render()}});
 content.addEventListener('click',ev=>{let b=ev.target.closest('[data-activity-edit]');if(b)edit(b.dataset.activityEdit)});
 dialog.addEventListener('click',ev=>{if(ev.target.closest('[data-activity-close]'))dialog.close()});
 dialog.addEventListener('submit',ev=>{if(ev.target.id!=='activity-edit')return;ev.preventDefault();let v=Object.fromEntries(new FormData(ev.target));if(v.start_date&&v.end_date&&v.start_date>v.end_date){showNotice('结束日期不能早于开始日期');return;}
 v.hidden=v.hidden==='true';v.categories=v.category_text.split(/[、，,]/).map(x=>x.trim()).filter(Boolean);delete v.category_text;delete v.activity_id;v.sheet_mode=v.mode==='online'?'线上':'现场';let data={};try{data=JSON.parse(localStorage.getItem(key)||'{}')}catch{}data[chosen]={...data[chosen],...v};localStorage.setItem(key,JSON.stringify(data));dialog.close();render();showNotice('活动已保存')});
 return {render};
}