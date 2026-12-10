import {inviteKey,readInvites,changeInvites,receiveRefund,escapeText as e,balances,reasons,duration,returnedLabel,grantLabel,dateTime,rewardStatus,refundNote,isRefundSource,refundableBalance} from './invite-model.mjs?v=20261210-refund';

const displayStatus=(row,left)=>rewardStatus(row,left)==='已用完'?'已到账':rewardStatus(row,left);
const tabs={rewards:'奖励明细',relations:'邀请关系',refunds:'退款记录'};
const adminRewardReasons=Object.fromEntries(['bind','monthly','annual'].map(key=>[key,reasons[key]]));
const isAdminReward=grant=>Object.hasOwn(adminRewardReasons,grant.reason);
const fresh=()=>({q:'',kind:'',status:'',from:'',to:''});
const pair=(key,value)=>'<dt>'+key+'</dt><dd>'+e(value)+'</dd>';
const btn=(label,action,id)=>'<button type="button" class="text-btn" data-inv-action="'+action+'" data-id="'+e(id)+'">'+label+'</button>';
const table=(headers,rows)=>'<div class="table-scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
const options=(list,value)=>'<option value="">全部</option>'+list.map(v=>'<option '+(v===value?'selected':'')+'>'+e(v)+'</option>').join('');
const person=(s,id)=>'<strong>'+e(s.people[id].name)+'</strong><small>'+e(id)+'</small>';
export function installInviteAdmin({content,showNotice}) {
  let filters=fresh(),current='rewards';
  const dialog=document.createElement('dialog');dialog.id='invite-admin-dialog';dialog.setAttribute('aria-labelledby','invite-admin-title');document.body.append(dialog);
  const section=()=>location.hash.split('/')[1]||'rewards';
  function render(){
    if(location.hash.split('/')[0]!=='#invites'){if(dialog.open)dialog.close();return false;}
    const selected=section() in tabs?section():'rewards';if(current!==selected){filters=fresh();current=selected;}
    document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav==='invites')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    const s=readInvites(),rows=s.grants.filter(isAdminReward),relations=Object.entries(s.people).filter(([,p])=>p.from);
    const metrics=[['已绑定好友',relations.length],['已发放奖励',rows.length],['已退款奖励',rows.filter(g=>g.refund).length]];
    content.innerHTML='<div class="invite-admin-page"><div class="page-head"><div><h1>邀请奖励管理</h1><p>按邀请关系、会员订单查询奖励发放与退款记录。每位好友的月会员和年会员分别记录首次购买。退款后再次购买同一套餐，不再视为首次购买。</p></div><a class="button" href="./?view=invite-rules" target="_blank" rel="noopener">查看活动规则 ↗</a></div><div class="news-metrics">'+metrics.map(([k,v])=>'<div class="panel"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><div class="news-admin-tabs">'+Object.entries(tabs).map(([k,v])=>'<a class="button '+(k===current?'selected':'')+'" href="#invites/'+k+'">'+v+'</a>').join('')+'</div><section class="panel"><form class="filters invite-admin-filters" id="invite-search"><label class="invite-query">关键词<input name="q" value="'+e(filters.q)+'" placeholder="昵称、邀请码或订单号"></label>'+(current==='relations'?'':'<label>奖励来源<select name="kind">'+options(Object.values(adminRewardReasons),filters.kind)+'</select></label>')+(current==='rewards'?'<label>奖励状态<select name="status">'+options(['已到账','退款已处理'],filters.status)+'</select></label>':'')+'<label>开始日期<input name="from" type="date" value="'+e(filters.from)+'"></label><label>结束日期<input name="to" type="date" value="'+e(filters.to)+'"></label><button class="button primary">查询</button><button type="button" class="button" data-inv-action="reset">重置</button></form><div id="invite-results"></div></section></div>';
    const matches=fields=>fields.join(' ').toLowerCase().includes(filters.q.trim().toLowerCase());
    const inRange=at=>{const day=dateTime(at).slice(0,10);return (!filters.from||day>=filters.from)&&(!filters.to||day<=filters.to);};
    let headers,records,dates;
    if(current==='relations'){
      headers=['邀请人 / 邀请码','受邀好友','注册绑定时间','订阅订单','操作'];dates='注册绑定';
      records=relations.filter(([id,p])=>matches([id,p.name,p.from,s.people[p.from].name,...s.orders.filter(o=>o.user===id).map(o=>o.id)])&&inRange(p.at)).sort((a,b)=>b[1].at-a[1].at).map(([id,p])=>'<tr><td>'+person(s,p.from)+'</td><td>'+person(s,id)+'</td><td>'+dateTime(p.at)+'</td><td>'+(['monthly','annual'].filter(plan=>s.orders.some(o=>o.user===id&&o.plan===plan)).map(plan=>plan==='monthly'?'月卡':'年卡').join('；')||'未购买')+'</td><td>'+btn('查看关系','relation',id)+'</td></tr>');
    }else{
      const refunded=current==='refunds',at=g=>refunded?g.refund.at:g.at;
      dates=refunded?'退款':'发放';
      headers=['邀请人 / 受邀好友','奖励来源 / 订单号','原始奖励',refunded?'实际扣除':'状态',dates+'时间','操作'];
      const userBalances=new Map();
      function status(g){if(!userBalances.has(g.user))userBalances.set(g.user,balances(s,g.user));return displayStatus(g,userBalances.get(g.user).get(g.id));}
      records=rows.filter(g=>(!refunded||g.refund)&&matches([s.people[g.user].name,s.people[g.friend].name,g.user,g.friend,g.order,g.id])&&(!filters.kind||reasons[g.reason]===filters.kind)&&(!filters.status||status(g)===filters.status)&&inRange(at(g))).sort((a,b)=>at(b)-at(a)).map(g=>'<tr><td>'+e(s.people[g.user].name)+'<small>邀请了 '+e(s.people[g.friend].name)+'</small></td><td>'+reasons[g.reason]+'<small>'+e(g.order||'注册绑定')+'</small></td><td>'+grantLabel(g)+'</td><td class="'+(g.refund?'invite-negative':'')+'">'+(refunded?returnedLabel(g):status(g))+'</td><td>'+dateTime(at(g))+'</td><td>'+btn('查看详情','record',g.id)+'</td></tr>');
    }
    content.querySelector('#invite-results').innerHTML='<div class="section-head"><h2>'+tabs[current]+'</h2><small>共 '+records.length+' 条 · 按'+dates+'时间</small></div>'+(records.length?table(headers,records):'<div class="empty"><h3>暂无匹配记录</h3><p>可修改查询条件或重置筛选。</p></div>');
    return true;
  }
  function show(title,body,foot='') {
    dialog.innerHTML='<header class="dialog-head"><h2 id="invite-admin-title">'+title+'</h2><button class="text-btn" data-inv-action="close">关闭</button></header><div class="dialog-body">'+body+'</div>'+(foot?'<footer class="dialog-foot">'+foot+'</footer>':'');
    if(!dialog.open)dialog.showModal();
  }
  function record(id) {
    const s=readInvites(),r=s.grants.find(g=>g.id===id && isAdminReward(g));if(!r)return;
    const left=balances(s,r.user).get(id);
    const fields=pair('邀请人',s.people[r.user].name+' · '+r.user)+pair('受邀好友',s.people[r.friend].name+' · '+r.friend)+pair('奖励来源',reasons[r.reason])+pair('奖励编号',r.id)+pair('原始奖励',grantLabel(r))+pair('奖励状态',displayStatus(r,left))+pair('发放时间',dateTime(r.at))+(r.order?pair('订阅订单',r.order):'');
    const refund=r.refund?'<section class="invite-admin-refund"><h3>退款记录</h3><dl class="invite-admin-pairs">'+pair('退款成功时间',dateTime(r.refund.at))+pair('扣减原因','受邀好友订阅订单已退款')+pair('实际扣除',returnedLabel(r))+'</dl><small>'+refundNote(r)+'。</small>'+(r.refund.allocations?.length?'<h3>扣减来源</h3><dl class="invite-admin-pairs">'+r.refund.allocations.filter(a=>isRefundSource(s.grants.find(g=>g.id===a.id))).map(a=>{const source=s.grants.find(g=>g.id===a.id);return pair((source?reasons[source.reason]:'奖励')+' · '+a.id,duration(a.ms));}).join('')+'</dl>':'')+'</section>':'';
    show('奖励详情','<dl class="invite-admin-pairs">'+fields+'</dl>'+refund,r.order&&!r.refund?btn('登记退款成功','confirm-refund',r.id):'');
  }
  function relation(id){
    const s=readInvites(),p=s.people[id];if(!p?.from)return;
    const grants=s.grants.filter(g=>g.friend===id && g.user===p.from && isAdminReward(g)).sort((a,b)=>b.at-a.at);
    const planStatus=plan=>{const order=s.orders.filter(o=>o.user===id&&o.plan===plan).sort((a,b)=>a.at-b.at)[0];return order?'已购买 · '+dateTime(order.at)+' · '+order.id:'未购买';};
    show('邀请关系','<dl class="invite-admin-pairs">'+pair('邀请人',s.people[p.from].name+' · '+p.from)+pair('受邀好友',p.name+' · '+id)+pair('绑定时间',dateTime(p.at))+pair('月会员首次购买',planStatus('monthly'))+pair('年会员首次购买',planStatus('annual'))+'</dl><h3>关联奖励</h3>'+table(['来源','奖励','操作'],grants.map(r=>'<tr><td>'+reasons[r.reason]+'</td><td>'+grantLabel(r)+'</td><td>'+btn('查看详情','record',r.id)+'</td></tr>')));
  }
  function confirmRefund(id){
    const s=readInvites(),r=s.grants.find(g=>g.id===id && isRefundSource(g) && g.order);if(!r)return;
    if(r.refund){record(id);return;}
    const rewardBalance=refundableBalance(s,r.user);
    show('登记订单退款结果','<p>请确认该笔订单已退款成功。登记后将立即更新邀请人的奖励明细。</p><dl class="invite-admin-pairs">'+pair('订单号',r.order)+pair('邀请人',s.people[r.user].name)+pair('原始奖励',grantLabel(r))+pair('预计扣除',duration(Math.min(r.ms,rewardBalance)))+'</dl><p class="muted">仅从邀请人剩余的月会员或年会员首购奖励中扣除该笔订单原奖励时长，余额不足时扣除这两类奖励的全部剩余时长。注册绑定奖励和自购会员时长不参与扣减。退款后再次购买同一套餐，不再产生首次购买奖励。</p>','<button class="button" data-inv-action="record" data-id="'+e(id)+'">返回</button><button class="button primary" data-inv-action="refund" data-id="'+e(id)+'">确认退款已成功</button>');
  }
  async function click(event){
    const el=event.target.closest('[data-inv-action]');if(!el)return;
    const action=el.dataset.invAction,id=el.dataset.id;
    if(action==='reset'){filters=fresh();render();}
    if(action==='close')dialog.close();
    if(action==='record')record(id);
    if(action==='relation')relation(id);
    if(action==='confirm-refund')confirmRefund(id);
    if(action==='refund'){
      el.disabled=true;
      try{await changeInvites(s=>{const r=s.grants.find(g=>g.id===id && g.order && isRefundSource(g));if(!r)throw Error('未找到这笔首购奖励');receiveRefund(s,r.order);});render();record(id);showNotice('退款结果已登记，奖励明细已更新');}
      catch(err){el.disabled=false;showNotice(err.message);}
    }
  }
  content.addEventListener('click',click);dialog.addEventListener('click',click);
  content.addEventListener('submit',ev=>{if(ev.target.id!=='invite-search')return;ev.preventDefault();const f={...fresh(),...Object.fromEntries(new FormData(ev.target))};if(f.from&&f.to&&f.from>f.to){showNotice('结束日期不能早于开始日期');return;}filters=f;render();});
  window.addEventListener('storage',ev=>{if(ev.key===inviteKey && location.hash.startsWith('#invites')){if(dialog.open)dialog.close();render();}});
  return {render};
}
