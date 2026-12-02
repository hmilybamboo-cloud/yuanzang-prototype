import {owner,regular,inviteKey,escapeText as e,dateTime,duration,returnedLabel,grantLabel,reasons,balances,rewardStatus,readInvites,changeInvites,register,purchase,myRewards,invited,refundNote,totals} from './invite-model.mjs?v=20261202i';
import {QRCode} from './vendor/invite-qr.mjs';

export function installInvites({pages,actions,titles,ui,btn,menu,kv,navigate,navigateAccount,render,toast,getAccount,startFriend,openModal,sheet}) {
  const params=new URLSearchParams(location.search), incoming=params.has('invite');
  const person=()=>getAccount().inviteId || (incoming?readInvites().joinedUser:null) || (getAccount().scenario.startsWith('member')?owner:regular);
  let filter='all', chosen=null;
  const swatch=name=>'<span aria-hidden="true" class="invite-avatar">'+e(Array.from(name)[0])+'</span>';
  function link(code) { const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('invite',code);return url.href; }
  function qr(url) {
    const code=new QRCode(-1,0);code.addData(url);code.make();
    const n=code.getModuleCount(),parts=[];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))parts.push('M'+(x+4)+' '+(y+4)+'h1v1h-1z');
    return '<svg class="invite-qr" viewBox="0 0 '+(n+8)+' '+(n+8)+'" role="img" aria-label="好友邀请二维码" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="'+parts.join('')+'" fill="#153949"/></svg>';
  }
  const empty=(title,note)=>'<div class="invite-empty"><strong>'+title+'</strong><p>'+note+'</p></div>';
  const badge=(label,refund=false)=>'<span class="invite-status '+(refund?'reversed':'')+'">'+label+'</span>';
  function row(r,state,left) {
    return '<button class="invite-record" data-action="invite-record" data-id="'+e(r.id)+'"><span><strong>'+reasons[r.reason]+'</strong><small>'+e(state.people[r.friend].name)+' · '+dateTime(r.at)+'</small>'+(r.refund?'<small class="invite-refunded">订单已退款 · 实际收回 '+returnedLabel(r)+'</small>':'')+'</span><span class="invite-right"><b>+'+grantLabel(r)+'</b>'+badge(rewardStatus(r,left.get(r.id)),!!r.refund)+'</span></button>';
  }
  Object.assign(titles,{invitation:'我的邀请码',inviteRules:'邀请奖励活动规则',inviteRewards:'奖励明细',inviteFriends:'受邀好友',inviteRecord:'奖励详情',inviteJoin:'好友邀请'});
  pages.invitation=()=>{
    const state=readInvites(),id=person(),people=invited(state,id),rows=myRewards(state,id),left=balances(state,id);
    return '<div class="page invite-page"><section class="invite-pass"><div class="invite-pass-head"><h2>我的专属邀请码</h2>'+btn('活动规则 ›','invite-rules','invite-rule-link','aria-label="邀请奖励活动规则"')+'</div><div class="invite-code">'+e(id)+'</div><p>好友注册后，你可获得 3 天会员。</p><div class="invite-buttons">'+btn('邀请好友','invite-share','primary')+btn('复制邀请码','invite-copy','secondary')+'</div></section><section class="panel invite-summary"><button data-action="invite-friends"><small>受邀好友</small><strong>'+people.length+' <em>人</em></strong></button><button data-action="invite-rewards"><small>累计获赠</small><strong>'+totals(rows)+'</strong></button><div class="invite-available"><span>剩余奖励时长</span><b>'+duration(rows.reduce((sum,r)=>sum+(left.get(r.id)||0),0))+'</b></div></section>'+(state.people[id]?.from?'<div class="invite-by">我的邀请人 <b>'+e(state.people[state.people[id].from].name)+'</b></div>':'')+'<section class="panel invite-ledger"><div class="invite-section-head"><h3>奖励明细</h3>'+btn('查看全部 ›','invite-rewards','inline-link')+'</div>'+(rows.slice(0,4).map(r=>row(r,state,left)).join('')||empty('暂无邀请奖励','好友通过你的邀请码注册后，奖励会出现在这里。'))+'</section></div>';
  };
  pages.inviteFriends=()=>{
    const state=readInvites(),people=invited(state,person());
    return '<div class="page invite-page"><div class="invite-section-head"><h2>受邀好友</h2><small>共 '+people.length+' 人</small></div><div class="panel invite-ledger">'+(people.map(([id,p])=>'<div class="invite-person">'+swatch(p.name)+'<span><strong>'+e(p.name)+'</strong><small>注册于 '+dateTime(p.at)+'</small></span></div>').join('')||empty('暂无受邀好友','分享专属邀请码，邀请好友加入元藏。'))+'</div></div>';
  };
  pages.inviteRewards=()=>{
    const state=readInvites(),id=person(),left=balances(state,id);
    const rows=myRewards(state,id).filter(r=>filter==='all'||(filter==='refund'?r.refund:r.reason==='bind'));
    const tabs=[['all','全部'],['bind','注册奖励'],['refund','退款失效']].map(([key,label])=>btn(label,'invite-filter',key===filter?'active':'','data-filter="'+key+'"')).join('');
    return '<div class="page invite-page"><div class="tabs">'+tabs+'</div><div class="panel invite-ledger">'+(rows.map(r=>row(r,state,left)).join('')||empty('暂无相关记录','此分类下还没有奖励明细。'))+'</div></div>';
  };
  pages.inviteRecord=()=>{
    const state=readInvites(),id=person(),r=myRewards(state,id).find(g=>g.id===chosen);
    if(!r)return '<div class="page">'+empty('未找到这笔奖励','请返回奖励明细查看。')+'</div>';
    const left=balances(state,id).get(r.id);
    return '<div class="page invite-page"><section class="invite-receipt"><span>'+reasons[r.reason]+'</span><h2>+'+grantLabel(r)+'</h2>'+badge(rewardStatus(r,left),!!r.refund)+'</section><div class="panel">'+kv('受邀好友',e(state.people[r.friend].name))+kv('发放时间',dateTime(r.at))+(r.order?kv('关联订单',e(r.order)):'')+kv('奖励编号',e(r.id))+'</div>'+(r.refund?'<section class="panel invite-refund"><h3>退款记录</h3>'+kv('退款成功时间',dateTime(r.refund.at))+kv('失效原因','好友订阅订单已退款')+kv('实际收回',returnedLabel(r))+'<p>'+refundNote(r)+'。</p></section>':'')+'</div>';
  };
  pages.inviteRules=()=>'<div class="page invite-page"><section class="invite-pass rules-banner"><h2>邀请好友，获赠会员</h2><p>好友通过你的邀请码注册并绑定后，奖励发放到你的账户。</p></section><section class="panel invite-terms"><h3>奖励如何计算</h3><div class="invite-table"><div><span>好友注册并绑定</span><b>赠 3 天</b></div><div><span>每次开通或续费月会员</span><b>赠 3 天</b></div><div><span>每次开通或续费年会员</span><b>赠 1 个月</b></div></div><p>订阅成功后发放。注册奖励与订阅奖励可累计。好友注册后首次开通年会员，你共获赠 3 天加 1 个月。</p><p>自购会员时长优先使用，随后按到账顺序使用奖励时长。1 个月奖励从发放日折算到次月对应日，次月没有对应日时取月末。</p></section><section class="panel invite-terms"><h3>好友退款后如何处理</h3><p>订单退款成功时，对应奖励立即失效，仅收回该笔奖励尚未使用的时长。已用完或已失效的奖励，实际收回 0 天。</p><p>例如，月会员订单奖励 3 天，已使用 2 天，退款时只收回剩余 1 天。</p><p>你自己购买的会员时长、好友注册绑定奖励和其他订单的奖励均予保留。</p></section><section class="panel invite-terms"><h3>在哪里查看记录</h3><p>「我的邀请码」中的「奖励明细」会保留原始发放记录，并列出退款时间、失效原因和实际收回时长，包括收回 0 天的记录。</p></section></div>';
  pages.inviteJoin=()=>{
    const state=readInvites(),code=(params.get('invite')||'').trim().toUpperCase(),friend=state.people[state.joinedUser];
    if(friend) return '<div class="page invite-page"><section class="invite-pass"><h2>你的邀请关系</h2><p>已通过 '+e(state.people[friend.from].name)+' 的邀请码完成注册。</p></section><div class="panel">'+kv('昵称',e(friend.name))+kv('邀请人',e(state.people[friend.from].name))+kv('绑定时间',dateTime(friend.at))+'</div>'+btn('进入元藏','invite-enter','primary block')+'</div>';
    return '<div class="page invite-page"><section class="invite-pass rules-banner"><h2>好友邀请你加入元藏</h2><p>完成注册后，与邀请人建立绑定关系。</p></section><form id="invite-register-form" class="panel invite-join"><label>好友邀请码<input name="code" maxlength="12" value="'+e(code)+'" placeholder="填写好友的邀请码" required autocapitalize="characters" autocomplete="off"></label><label>你的昵称<input name="nickname" maxlength="16" placeholder="填写你的昵称" required autocomplete="off"></label><p class="invite-error" role="alert"></p><button class="primary block" type="submit">注册并绑定</button></form></div>';
  };
  function enterFriend(){const state=readInvites();if(!state.joinedUser)return; startFriend(state.joinedUser,state.people[state.joinedUser].name);navigate('profile',true);}
  document.addEventListener('submit',async event=>{
    if(event.target.id!=='invite-register-form')return;event.preventDefault();const form=event.target,submit=form.querySelector('button');
    const data=new FormData(form),code=String(data.get('code')).trim().toUpperCase(),name=String(data.get('nickname')).trim();
    if(!name){form.querySelector('[role=alert]').textContent='请填写昵称';return;}
    submit.disabled=true;
    try {
      await changeInvites(state=>{
        if(state.joinedUser)throw Error('此账户已注册，请重新打开邀请链接');
        let id;do{id='YZ'+crypto.randomUUID().replaceAll('-','').slice(0,8).toUpperCase();}while(state.people[id]);
        register(state,id,name,code);state.joinedUser=id;
      });
      enterFriend();toast('注册成功，已绑定邀请人');
    }catch(err){form.querySelector('[role=alert]').textContent=err.message;submit.disabled=false;}
  });
  Object.assign(actions,{invitation:()=>navigateAccount('invitation'),'invite-rules':()=>navigate('inviteRules'),'invite-friends':()=>navigate('inviteFriends'),'invite-rewards':()=>{filter='all';navigate('inviteRewards');},'invite-filter':el=>{filter=el.dataset.filter;render();},'invite-record':el=>{chosen=el.dataset.id;navigate('inviteRecord');},'invite-share':()=>openModal('invite-share'),'invite-enter':enterFriend,'invite-register':()=>location.assign(link(''))});
  async function copy(value,success) {try {await navigator.clipboard.writeText(value);toast(success);}catch{toast('请长按邀请码或链接复制');}}
  actions['invite-copy']=()=>copy(person(),'邀请码已复制');
  actions['invite-copy-link']=()=>copy(link(person()),'邀请链接已复制');
  function shareSheet() {
    const id=person(),url=link(id);
    return sheet('邀请好友', '<div class="invite-share">'+qr(url)+'<strong>'+e(id)+'</strong><p>扫码注册，自动带入邀请码</p><a href="'+e(url)+'" target="_blank" rel="noopener">'+e(url)+'</a></div>',btn('复制邀请链接','invite-copy-link','primary block'));
  }
  async function recordPayment(o) {
    if(ui.reviewMode||!o?.fulfilled||o.type!=='membership'||o.example)return;
    await changeInvites(state=>purchase(state,person(),o.title==='年会员'?'annual':'monthly',o.id,Date.parse(o.paidAt)));
  }
  function syncMember(){
    const account=getAccount();if(!account.logged||ui.reviewMode)return;
    const state=readInvites(),id=person(),left=balances(state,id);
    for(const order of account.orders){
      const record=state.orders.find(o=>o.id===order.id && o.user===id);
      if(record?.refundedAt)order.inviteRefundedAt=record.refundedAt;
    }
    const priorPurchase=account.orders.some(o=>o.type==='membership' && o.fulfilled && !o.example && !state.orders.some(row=>row.id===o.id));
    account.member=priorPurchase || [...left.values()].some(value=>value>0);
  }
  const refreshable=()=>!ui.modal && (['profile','membership','benefits','orders','payment'].includes(ui.page) || ui.page.startsWith('invite') && ui.page!=='inviteJoin' || ui.page==='invitation');
  window.addEventListener('storage',event=>{if(event.key===inviteKey){if(refreshable())render();else syncMember();}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible' && refreshable())render();});
  return {shareSheet,recordPayment,syncMember};
}
