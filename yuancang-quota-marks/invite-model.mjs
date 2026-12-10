// Static prototype. Times are stored as UTC milliseconds and displayed in Beijing time.
export const inviteKey = 'yuancang-quota-invitations-v1';
export const owner = 'YZ6K28', regular = 'YZ3T96';
export const DAY = 86400000;
export const reasons = {bind:'好友注册绑定',monthly:'月会员首购',monthlyRenew:'月会员续费',annual:'年会员首购',annualRenew:'年会员续费'};
export const isRefundSource = grant => ['monthly','annual'].includes(grant?.reason);
export const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const timeFormatter = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const dateTime = time => timeFormatter.format(time);
export function duration(ms) {
  if (ms <= 0) return '0 天';
  const days = Math.floor(ms / DAY), hours = Math.floor(ms / 3600000) % 24, minutes = Math.floor(ms / 60000) % 60;
  return [days && days+' 天',hours && hours+' 小时',minutes && minutes+' 分钟'].filter(Boolean).join(' ') || '不足 1 分钟';
}
export const grantLabel = row => row.reason.startsWith('annual') ? '1 个月' : '3 天';
function calendarMonths(start,count) {
  const offset=8*3600000, date=new Date(start+offset), day=date.getUTCDate();
  date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth()+count);
  const last=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
  date.setUTCDate(Math.min(day,last));
  return date.getTime()-offset-start;
}
// Between events, paid membership is used first, then reward time in grant order.
// Refunds deduct only monthly/annual first-purchase rewards, in grant order.
export function balances(state,user,until=Date.now()) {
  const entries=state.grants.filter(g=>g.user===user && g.at<=until);
  const events=entries.flatMap(g=>[{at:g.at,g},...(g.refund && g.refund.at<=until?[{at:g.refund.at,g,close:true}]:[])]);
  events.sort((a,b)=>a.at-b.at||Number(!!a.close)-Number(!!b.close));
  const result=new Map(), paid=[], rewards=[];
  let last=events[0]?.at??until;
  function consume(at) {
    let elapsed=at-last;
    for (const queue of [paid,rewards]) {
      for (const id of queue) {
        if(elapsed<=0) break;
        const value=result.get(id),used=Math.min(value,elapsed);
        result.set(id,value-used);elapsed-=used;
      }
    }
    last=at;
  }
  for(const e of events) {
    consume(e.at);
    if(e.close) {
      if(e.g.refund.allocations) {
        for(const allocation of e.g.refund.allocations) {
          result.set(allocation.id,Math.max(0,(result.get(allocation.id)||0)-allocation.ms));
        }
      } else result.set(e.g.id,0);
    }
    else {result.set(e.g.id,e.g.ms);(e.g.reason==='paid'?paid:rewards).push(e.g.id);}
  }
  consume(until);
  return result;
}
export function rewardStatus(row,left) {return row.refund?'退款已处理':left>0?'已到账':'已用完';}
export function refundableBalance(state,user,at=Date.now()) {
  const left=balances(state,user,at);
  return state.grants.filter(g=>g.user===user && isRefundSource(g)).reduce((sum,g)=>sum+(left.get(g.id)||0),0);
}
export function register(state,user,name,from,at=Date.now()) {
  if(!state.people[from] || user===from) throw Error('请填写有效的好友邀请码');
  if(state.people[user]) throw Error('此账户已注册，无法重复绑定');
  state.people[user]={name,from,at};
  state.grants.push({id:'B-'+user,user:from,friend:user,reason:'bind',at,ms:3*DAY});
}
export function purchase(state,user,plan,order,at=Date.now()) {
  if(state.orders.some(o=>o.id===order)) return;
  if(!state.people[user] || !['monthly','annual'].includes(plan)) throw Error('会员订单信息有误');
  const renewal=state.orders.some(o=>o.user===user);
  const firstOfPlan=!state.orders.some(o=>o.user===user && o.plan===plan);
  state.orders.push({id:order,user,plan,at,renewal});
  state.grants.push({id:'P-'+order,user,order,reason:'paid',at,ms:(plan==='annual'?365:30)*DAY});
  const from=state.people[user].from;
  if(from && firstOfPlan) state.grants.push({id:'R-'+order,user:from,friend:user,order,reason:plan,at,ms:plan==='annual'?calendarMonths(at,1):3*DAY});
}
export function receiveRefund(state,orderId,at=Date.now()) {
  const order=state.orders.find(o=>o.id===orderId);
  if(!order) throw Error('未找到这笔订阅订单');
  if(order.refundedAt) return;
  if(at<order.at) throw Error('退款时间不能早于支付时间');
  for(const g of state.grants.filter(g=>g.order===orderId)) {
    const left=balances(state,g.user,at);
    if(g.reason==='paid') {
      g.refund={at,returned:left.get(g.id)||0};
      continue;
    }
    let remaining=g.ms;
    const allocations=[];
    for(const reward of state.grants.filter(item=>item.user===g.user && isRefundSource(item) && item.at<=at).sort((a,b)=>a.at-b.at)) {
      const amount=Math.min(remaining,left.get(reward.id)||0);
      if(amount>0){allocations.push({id:reward.id,ms:amount});remaining-=amount;}
      if(!remaining)break;
    }
    g.refund={at,returned:g.ms-remaining,allocations};
  }
  order.refundedAt=at;
}
export function upgradeRefundSources(state) {
  if(state.refundSourcePolicy===1)return false;
  const refunds=state.orders.map(order=>({id:order.id,at:order.refundedAt??state.grants.find(g=>g.order===order.id&&g.refund)?.refund.at})).filter(r=>r.at!=null).sort((a,b)=>a.at-b.at);
  const orders=new Set(refunds.map(r=>r.id));
  for(const order of state.orders)if(orders.has(order.id))delete order.refundedAt;
  for(const grant of state.grants)if(orders.has(grant.order))delete grant.refund;
  for(const refund of refunds)receiveRefund(state,refund.id,refund.at);
  state.refundSourcePolicy=1;
  return true;
}
export function seed(now=Date.now()) {
  const t=new Date(now+8*3600000);t.setUTCHours(0,0,0,0);
  const base=t.getTime()-8*3600000, at=n=>base+n*DAY;
  const state={people:{[owner]:{name:'元藏用户'},[regular]:{name:'元藏用户'}},grants:[],orders:[]};
  register(state,'YZ8M35','青禾',owner,at(-62));
  purchase(state,'YZ8M35','monthly','YC101142',at(-25));
  receiveRefund(state,'YC101142',at(-23));
  register(state,'YZ5W16','松庭',owner,at(-13));
  purchase(state,owner,'monthly','YC101697',at(-7));
  purchase(state,'YZ5W16','annual','YC101730',at(-6));
  register(state,'YZ7N89','云舟',owner,at(-2));
  purchase(state,'YZ8M35','annual','YC101965',at(-1));
  state.refundSourcePolicy=1;
  return state;
}
export function readInvites() {
  const raw=localStorage.getItem(inviteKey);
  if(raw) {const state=JSON.parse(raw);if(upgradeRefundSources(state))localStorage.setItem(inviteKey,JSON.stringify(state));return state;}
  const state=seed();localStorage.setItem(inviteKey,JSON.stringify(state));return state;
}
export function changeInvites(edit) {
  function commit() {
    const state=readInvites(), result=edit(state);
    localStorage.setItem(inviteKey,JSON.stringify(state));return result;
  }
  return navigator.locks?navigator.locks.request(inviteKey,commit):Promise.resolve().then(commit);
}
export function myRewards(state,person) {
  return state.grants.filter(g=>g.user===person && g.reason!=='paid').sort((a,b)=>b.at-a.at);
}
export const invited = (state,person) => Object.entries(state.people).filter(([,p])=>p.from===person).sort((a,b)=>b[1].at-a[1].at);
export const refundNote = row => row.refund.returned===0?'退款时没有可扣除的月会员或年会员首购奖励时长':row.refund.allocations?'已从剩余月会员或年会员首购奖励时长中扣除':'按当时规则收回的奖励时长';
export function totals(rows) {
  const months=rows.filter(r=>grantLabel(r)==='1 个月').length, days=(rows.length-months)*3;
  return [months && months+' 个月',days && days+' 天'].filter(Boolean).join(' + ') || '0 天';
}

export const returnedLabel = row => row.refund.returned===row.ms ? grantLabel(row) : duration(row.refund.returned);
