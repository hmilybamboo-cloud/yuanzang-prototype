const dailyLimit=account=>account.member?50:3;
const prefix='yuancang-visual-quota-v1:';
export function shanghaiDay(now=Date.now()) {return new Date(now+8*3600000).toISOString().slice(0,10);}
function load(account, now=Date.now()) {
  const key=prefix+account.userId,day=shanghaiDay(now),raw=localStorage.getItem(key);
  const value=raw?JSON.parse(raw):null;
  const state=value?.day===day?value:{day,completed:[],pending:[]};
  state.pending=state.pending.filter(entry=>now-entry.time<120000);
  return {key,state};
}
export function imageAllowance(account) {
  const {state}=load(account),limit=dailyLimit(account);
  return {limit,used:state.completed.length,remaining:Math.max(0,limit-state.completed.length-state.pending.length),reserved:state.pending.length,day:state.day};
}
async function locked(account,callback) {
  if(navigator.locks)return navigator.locks.request(prefix+account.userId,callback);
  return callback();
}
export async function reserveImageSearch(account) {
  if(!account.logged)throw Error('请登录后使用以图搜馆藏。');
  return locked(account,()=>{
    const {key,state}=load(account),limit=dailyLimit(account);
    if(state.completed.length+state.pending.length>=limit)throw Error('今日以图搜索次数已用完，明日 0 点恢复。');
    const ticket={id:crypto.randomUUID(),time:Date.now(),day:state.day};
    state.pending.push(ticket);localStorage.setItem(key,JSON.stringify(state));return ticket;
  });
}
export async function settleImageSearch(account,ticket,success) {
  if(!ticket)return;
  return locked(account,()=>{
    const {key,state}=load(account);
    if(state.day!==ticket.day)return;
    const found=state.pending.some(entry=>entry.id===ticket.id);
    state.pending=state.pending.filter(entry=>entry.id!==ticket.id);
    if(success&&found&&!state.completed.includes(ticket.id))state.completed.push(ticket.id);
    localStorage.setItem(key,JSON.stringify(state));
  });
}
