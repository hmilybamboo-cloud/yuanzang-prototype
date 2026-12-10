import {owner,regular,inviteKey,escapeText as e,dateTime,duration,returnedLabel,grantLabel,reasons,balances,rewardStatus,readInvites,changeInvites,register,purchase,myRewards,invited,refundNote,totals,isRefundSource} from './invite-model.mjs?v=20261210-refund';
import {QRCode} from './vendor/invite-qr.mjs';

export function installInvites({pages,actions,titles,ui,btn,menu,kv,navigate,navigateAccount,render,toast,getAccount,startFriend,openModal,sheet}) {
  const params=new URLSearchParams(location.search), incoming=params.has('invite'), campaignCode=params.get('campaign');
  const person=()=>getAccount().inviteId || (incoming?readInvites().joinedUser:null) || (getAccount().scenario.startsWith('member')?owner:regular);
  let filter='all', chosen=null, inviteTab='friends';
  const swatch=name=>'<span aria-hidden="true" class="invite-avatar">'+e(Array.from(name)[0])+'</span>';
  function link(code) { const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('invite',code);return url.href; }
  function campaignLink(code) {const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('campaign',code);return url.href;}
  function qr(url) {
    const code=new QRCode(-1,0);code.addData(url);code.make();
    const n=code.getModuleCount(),parts=[];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))parts.push('M'+(x+4)+' '+(y+4)+'h1v1h-1z');
    return '<svg class="invite-qr" viewBox="0 0 '+(n+8)+' '+(n+8)+'" role="img" aria-label="好友邀请二维码" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="'+parts.join('')+'" fill="#153949"/></svg>';
  }
  const empty=(title,note)=>'<div class="invite-empty"><strong>'+title+'</strong><p>'+note+'</p></div>';
  const badge=(label,refund=false)=>'<span class="invite-status '+(refund?'reversed':'')+'">'+(label==='已用完'?'已到账':label)+'</span>';
  function row(r,state,left) {
    return '<button class="invite-record" data-action="invite-record" data-id="'+e(r.id)+'"><span><strong>'+reasons[r.reason]+'</strong><small>'+e(state.people[r.friend].name)+' · '+dateTime(r.at)+'</small>'+(r.refund?'<small class="invite-refunded">订单已退款 · 实际扣除 '+returnedLabel(r)+'</small>':'')+'</span><span class="invite-right"><b>+'+grantLabel(r)+'</b>'+badge(rewardStatus(r,left.get(r.id)),!!r.refund)+'</span></button>';
  }
  Object.assign(titles,{invitation:'我的邀请码',inviteRules:'邀请奖励活动规则',inviteRewards:'奖励明细',inviteFriends:'受邀好友',inviteRecord:'奖励详情',inviteJoin:'好友邀请',inviteCampaign:'邀请好友'});
  pages.invitation=()=>{
    const state=readInvites(),id=person(),people=invited(state,id),rows=myRewards(state,id).filter(r=>!['monthlyRenew','annualRenew'].includes(r.reason)),left=balances(state,id);
    return '<div class="page invite-page"><section class="invite-pass invite-hero"><div class="invite-pass-head"><h2>邀请好友，共享珍藏</h2>'+btn('活动规则 ›','invite-rules','invite-rule-link','aria-label="邀请奖励活动规则"')+'</div><p class="invite-pitch">好友注册后，可获得会员奖励<br>好友订阅后，可获得更多奖励。</p><div class="invite-code-label">我的专属邀请码</div><div class="invite-code">'+e(id)+'</div><div class="invite-buttons">'+btn('邀请好友','invite-share','primary')+btn('复制邀请码','invite-copy','secondary')+'</div>'+btn('了解邀请奖励 ›','invite-campaign','invite-campaign-link')+'</section><section class="panel invite-summary"><button data-action="invite-tab" data-tab="friends"><small>受邀好友</small><strong>'+people.length+' <em>人</em></strong></button><button data-action="invite-tab" data-tab="rewards"><small>累计获赠</small><strong>'+totals(rows)+'</strong></button></section>'+(state.people[id]?.from?'<div class="invite-by">我的邀请人 <b>'+e(state.people[state.people[id].from].name)+'</b></div>':'')+'<section class="panel invite-ledger"><div class="invite-tabs" role="tablist">'+btn('已邀请用户','invite-tab',inviteTab==='friends'?'active':'','data-tab="friends" role="tab" aria-selected="'+(inviteTab==='friends')+'"')+btn('获得奖励','invite-tab',inviteTab==='rewards'?'active':'','data-tab="rewards" role="tab" aria-selected="'+(inviteTab==='rewards')+'"')+'</div>'+(inviteTab==='friends'?(people.map(([id,p])=>'<div class="invite-person">'+swatch(p.name)+'<span><strong>'+e(p.name)+'</strong><small>注册于 '+dateTime(p.at)+'</small></span></div>').join('')||empty('暂无受邀好友','分享专属邀请码，邀请好友加入元藏。')):((rows.map(r=>row(r,state,left)).join('')||empty('暂无邀请奖励','好友通过你的邀请码注册后，奖励会出现在这里。'))+btn('查看奖励明细 ›','invite-rewards','inline-link')))+'</section></div>';

  };
  pages.inviteFriends=()=>{
    const state=readInvites(),people=invited(state,person());
    return '<div class="page invite-page"><div class="invite-section-head"><h2>受邀好友</h2><small>共 '+people.length+' 人</small></div><div class="panel invite-ledger">'+(people.map(([id,p])=>'<div class="invite-person">'+swatch(p.name)+'<span><strong>'+e(p.name)+'</strong><small>注册于 '+dateTime(p.at)+'</small></span></div>').join('')||empty('暂无受邀好友','分享专属邀请码，邀请好友加入元藏。'))+'</div></div>';
  };
  pages.inviteRewards=()=>{
    const state=readInvites(),id=person(),left=balances(state,id);
    const rows=myRewards(state,id).filter(r=>!['monthlyRenew','annualRenew'].includes(r.reason)).filter(r=>filter==='all'||(filter==='refund'?r.refund:r.reason==='bind'));
    const tabs=[['all','全部'],['bind','注册奖励'],['refund','退款记录']].map(([key,label])=>btn(label,'invite-filter',key===filter?'active':'','data-filter="'+key+'"')).join('');
    return '<div class="page invite-page"><div class="tabs">'+tabs+'</div><div class="panel invite-ledger">'+(rows.map(r=>row(r,state,left)).join('')||empty('暂无相关记录','此分类下还没有奖励明细。'))+'</div></div>';
  };
  pages.inviteRecord=()=>{
    const state=readInvites(),id=person(),r=myRewards(state,id).find(g=>g.id===chosen);
    if(!r)return '<div class="page">'+empty('未找到这笔奖励','请返回奖励明细查看。')+'</div>';
    const left=balances(state,id).get(r.id);
    return '<div class="page invite-page"><section class="invite-receipt"><span>'+reasons[r.reason]+'</span><h2>+'+grantLabel(r)+'</h2>'+badge(rewardStatus(r,left),!!r.refund)+'</section><div class="panel">'+kv('受邀好友',e(state.people[r.friend].name))+kv('发放时间',dateTime(r.at))+(r.order?kv('关联订单',e(r.order)):'')+kv('奖励编号',e(r.id))+'</div>'+(r.refund?'<section class="panel invite-refund"><h3>退款记录</h3>'+kv('退款成功时间',dateTime(r.refund.at))+kv('扣减原因','好友订阅订单已退款')+kv('实际扣除',returnedLabel(r))+'<p>'+refundNote(r)+'。</p>'+(r.refund.allocations?.length?'<div class="divider"></div><h3>扣减来源</h3>'+r.refund.allocations.filter(a=>isRefundSource(state.grants.find(g=>g.id===a.id))).map(a=>{const source=state.grants.find(g=>g.id===a.id);return kv(source?reasons[source.reason]:'奖励',duration(a.ms));}).join(''):'')+'</section>':'')+'</div>';
  };
  pages.inviteRules=()=>'<div class="page invite-page"><section class="invite-pass rules-banner"><h2>邀请好友，获赠会员</h2><p>好友通过你的邀请码注册并绑定后，奖励发放到你的账户。</p></section><section class="panel invite-terms"><h3>奖励如何计算</h3><div class="invite-table"><div><span>好友注册并绑定</span><b>赠 3 天</b></div><div><span>首次购买月会员</span><b>赠 3 天</b></div><div><span>首次购买年会员</span><b>赠 1 个月</b></div></div><p>注册绑定奖励发放一次。月会员和年会员分别记录首次购买，同一好友首次购买各套餐时各奖励一次。再次购买相同套餐不再奖励。注册奖励与订阅奖励可累计。</p><p>自购会员时长优先使用，随后按到账顺序使用奖励时长。1 个月奖励从发放日折算到次月对应日，次月没有对应日时取月末。</p></section><section class="panel invite-terms"><h3>好友退款后如何处理</h3><p>好友订单退款成功时，按该订单原获赠的时长，仅从你尚未使用的月会员或年会员首购奖励时长中扣除。这两类奖励余额不足时，扣除其全部剩余时长，不再额外扣除。</p><p>例如，月会员订单原奖励 3 天，退款时你还剩 2 天首购奖励，则扣除 2 天；若还剩 5 天首购奖励，则扣除 3 天。</p><p>扣减来源仅包含月会员首购和年会员首购奖励。好友注册绑定奖励和你自己购买的会员时长不参与扣减。</p><p>好友退款后再次购买同一套餐，不属于首次购买，不再产生该套餐的首次购买奖励。月会员和年会员仍分别判断首次购买。</p></section><section class="panel invite-terms"><h3>在哪里查看记录</h3><p>「我的邀请码」中的「奖励明细」会保留原始发放记录，并列出退款时间、扣减原因和实际扣除时长，包括收回 0 天的记录。</p></section></div>';
  pages.inviteCampaign=()=>'<div class="page invite-page"><section class="invite-campaign-hero"><span>元藏 · 邀请奖励</span><h1>邀好友一起发现<br>收藏的世界</h1><p>好友注册及首次购买会员，你可获得会员奖励</p></section><section class="panel invite-campaign-card"><h3>好友加入，奖励随之而来</h3><div class="invite-table"><div><span>好友注册并绑定</span><b>赠 3 天</b></div><div><span>好友首次购买月会员</span><b>赠 3 天</b></div><div><span>好友首次购买年会员</span><b>赠 1 个月</b></div></div><p class="caption">奖励发放至邀请人账户。月会员和年会员分别奖励首次购买。退款后再次购买同一套餐，不再视为首次购买。</p></section><section class="panel invite-campaign-card"><h3>邀请步骤</h3><p>分享专属邀请码，好友注册并绑定后，奖励自动到账。</p>'+btn('查看完整活动规则 ›','invite-rules','inline-link')+'</section>'+btn(campaignCode?'接受好友邀请':'立即邀请好友',campaignCode?'invite-accept':'invite-share','primary block')+'</div>';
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
  Object.assign(actions,{invitation:()=>navigateAccount('invitation'),'invite-rules':()=>navigate('inviteRules'),'invite-campaign':()=>navigate('inviteCampaign'),'invite-tab':el=>{inviteTab=el.dataset.tab;render();},'invite-friends':()=>navigate('inviteFriends'),'invite-rewards':()=>{filter='all';navigate('inviteRewards');},'invite-filter':el=>{filter=el.dataset.filter;render();},'invite-record':el=>{chosen=el.dataset.id;navigate('inviteRecord');},'invite-share':()=>openModal('invite-share'),'invite-enter':enterFriend,'invite-register':()=>location.assign(link('')),'invite-accept':()=>location.assign(link(campaignCode))});
  async function copy(value,success) {try {await navigator.clipboard.writeText(value);toast(success);}catch{toast('请长按邀请码或链接复制');}}
  actions['invite-copy']=()=>copy(person(),'邀请码已复制');
  actions['invite-copy-link']=()=>copy(link(person()),'邀请链接已复制');
  actions['invite-copy-campaign']=()=>copy(campaignLink(person()),'活动宣传链接已复制');
  function shareSheet() {
    const id=person(),url=link(id);
    return sheet('邀请好友', '<div class="invite-share">'+qr(url)+'<strong>'+e(id)+'</strong><p>扫码注册，自动带入邀请码</p><a href="'+e(url)+'" target="_blank" rel="noopener">'+e(url)+'</a></div>',btn('复制邀请链接','invite-copy-link','primary block')+btn('复制活动宣传页链接','invite-copy-campaign','secondary block gap'));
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
