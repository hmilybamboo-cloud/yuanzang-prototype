import {read,activityStatus,activityDate} from './activity.mjs?v=20261214';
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
  content.innerHTML='<div class="page-head"><div><h1>收藏活动管理</h1><p>管理送拍、预展与问鉴活动，维护活动内容及图片视频。</p></div><button type="button" class="button primary">Excel数据导入</button></div><section class="panel"><form class="filters" id="activity-admin-search"><label>关键词<input name="q" value="'+e(query)+'" placeholder="活动、机构、城市或编号"></label><label>栏目<select name="type"><option value="">全部栏目</option>'+Object.entries(kinds).map(([v,t])=>'<option value="'+v+'" '+(v===type?'selected':'')+'>'+t+'</option>').join('')+'</select></label><button class="button primary">查询</button></form><div class="section-head"><h2>活动列表</h2><span>共 '+rows.length+' 条</span></div><div class="table-scroll"><table><thead><tr><th>活动名称</th><th>栏目</th><th>主办机构</th><th>地区</th><th>活动日期</th><th>状态</th><th>展示状态</th><th>操作</th></tr></thead><tbody>'+rows.slice(0,80).map(x=>'<tr><td><strong>'+e(x.title)+'</strong><small>'+e(x.id)+'</small></td><td>'+kinds[x.kind]+'</td><td>'+e(x.organizer||'—')+'</td><td>'+e(x.city||'线上')+'</td><td>'+e(activityDate(x))+'</td><td>'+e(activityStatus(x))+'</td><td>'+(x.hidden?'已隐藏':'显示中')+'</td><td><button class="text-btn" data-activity-edit="'+e(x.id)+'">编辑</button></td></tr>').join('')+'</tbody></table></div><p class="help news-help">显示前 80 条，可通过关键词缩小范围。</p></section>';
  return true;
 }
 function edit(id){const x=read().find(x=>x.id===id);if(!x)return;chosen=id;dialog.innerHTML='<form id="activity-edit"><header class="dialog-head"><h2>编辑活动</h2><button type="button" class="text-btn" data-activity-close>关闭</button></header><div class="dialog-body"><label>活动名称<input name="title" required value="'+e(x.title)+'"></label><label>活动介绍<textarea name="body">'+e(x.body||x.excerpt||'')+'</textarea></label><label>封面图片地址<input name="cover" type="url" value="'+e(x.cover||'')+'" placeholder="https://"></label><label>正文图片地址（每行一条）<textarea name="images" placeholder="https://">'+e(x.images||'')+'</textarea></label><label>视频地址<input name="video" type="url" value="'+e(x.video||'')+'" placeholder="https://"></label><label>展示状态<select name="hidden"><option value="false">显示</option><option value="true" '+(x.hidden?'selected':'')+'>隐藏</option></select></label><p class="help">填写可访问的图片或视频地址，保存后可在活动详情查看。</p></div><footer class="dialog-foot"><button type="button" class="button" data-activity-close>取消</button><button class="button primary">保存</button></footer></form>';dialog.showModal()}
 content.addEventListener('submit',ev=>{if(ev.target.id==='activity-admin-search'){ev.preventDefault();let f=new FormData(ev.target);query=f.get('q').trim();type=f.get('type');render()}});
 content.addEventListener('click',ev=>{let b=ev.target.closest('[data-activity-edit]');if(b)edit(b.dataset.activityEdit)});
 dialog.addEventListener('click',ev=>{if(ev.target.closest('[data-activity-close]'))dialog.close()});
 dialog.addEventListener('submit',ev=>{if(ev.target.id!=='activity-edit')return;ev.preventDefault();let v=Object.fromEntries(new FormData(ev.target));v.hidden=v.hidden==='true';let data={};try{data=JSON.parse(localStorage.getItem(key)||'{}')}catch{}data[chosen]={...data[chosen],...v};localStorage.setItem(key,JSON.stringify(data));dialog.close();render();showNotice('活动已保存')});
 return {render};
}