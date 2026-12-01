import {readNews,newsKey,eventPhase,dateLabel,scheduleLabel,escapeHtml as e,dateBoundary,safeWebUrl} from './auction-model.mjs';
import {richStories} from './discovery-data.mjs?v=20261201';

export function installAuctionPages({pages,actions,titles,navigate,render,toast,ui,btn}) {
  const state={tab:'active',kind:'全部',query:'',company:'',region:'',from:'',to:'',dateField:'start',savedOnly:false,recordId:'',limit:12};
  const savedKey='yuancang-auction-bookmarks';
  const saved=()=>{try{const ids=JSON.parse(localStorage.getItem(savedKey));return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'))]:[];}catch{return [];}};
  const records=()=>readNews().records.filter(row=>row.publication==='published');
  const selected=()=>records().find(row=>row.id===state.recordId);
  const options=(values,current)=>'<option value="">不限</option>'+[...new Set(values)].filter(Boolean).map(value=>`<option ${current===value?'selected':''}>${e(value)}</option>`).join('');
  const button=(label,action,extra='')=>btn(label,action,'secondary small',extra);
  titles.auctions='拍卖资讯';titles.auctionDetail='资讯详情';
  const home=pages.home;
  pages.home=()=>home().replace('<form class="searchbar"',`<button class="auction-home" data-action="auctions"><span class="auction-symbol" aria-hidden="true">讯</span><span><strong>拍卖资讯</strong><small>拍卖日程 · 预展 · 征集送拍</small></span><span aria-hidden="true">›</span></button><form class="searchbar"`);

  function listResults() {
    const bookmarks=saved();
    return records().filter(row=>{
      const phase=eventPhase(row);
      const date=row[state.dateField];
      const day=date?dateLabel(date,row.timezone).slice(0,10).replaceAll('/','-').replaceAll('.','-'):'';
      return phase.group===state.tab&&(state.kind==='全部'||state.kind===row.type)&&(!state.savedOnly||bookmarks.includes(row.id))
        &&(!state.company||state.company===row.company)&&(!state.region||state.region===row.region)
        &&(!state.from||day>=state.from)&&(!state.to||day<=state.to)
        &&`${row.title} ${row.company} ${row.session}`.toLowerCase().includes(state.query.toLowerCase());
    }).sort((a,b)=>{
      const time=row=>dateBoundary(row.start||row.deadline,false,row.timezone);
      const first=time(a),second=time(b);
      if(!Number.isFinite(first))return 1;
      if(!Number.isFinite(second))return -1;
      return state.tab==='ended'?second-first:first-second;
    });
  }

  function newsCard(row) {
    if(row.blocks)return btn(`<img src="${row.cover}" alt=""><span class="flex"><span class="tag">${row.label}</span><strong>${row.title}</strong><small>${row.summary}</small></span>`,'rich-story','rich-story-card',`data-id="${row.id}"`);
    const phase=eventPhase(row);
    const time=row.type==='征集送拍' ? row.standing?'常年征集':dateLabel(row.deadline,row.timezone) : scheduleLabel(row.start,row.end,row.timezone);
    return `<button type="button" class="auction-card" data-action="auction-open" data-id="${e(row.id)}"><div class="row between"><span class="tag">${e(row.type)}</span><span class="auction-phase ${phase.group==='ended'?'muted':''}">${phase.label}</span></div>
      <h3>${e(row.title)}</h3><p>${e(row.company)} · ${e(row.region)}</p><div class="auction-card-time">${e(time)}</div>
      ${row.previewStart?`<p class="caption">预展 ${e(scheduleLabel(row.previewStart,row.previewEnd,row.timezone))}</p>`:''}
      ${row.venue?`<p class="caption">${e(row.venue)}</p>`:''}<div class="auction-card-foot"><span>${e(readNews().sources.find(source=>source.id===row.sourceId)?.name||'原始来源')}</span><span>${row.timezone==='Asia/Shanghai'?'北京时间':'当地时间'} · 查看详情 ›</span></div></button>`;
  }

  const favoriteNews=()=>saved().slice().reverse().map(id=>records().find(row=>row.id===id)||richStories.find(row=>row.id===id)).filter(Boolean);
  const favorites=pages.favorites;
  pages.favorites=()=>favorites().replace('<div id="favorite-news"></div>',()=>{
    const rows=favoriteNews();
    return rows.length?`<div class="favorite-news-list"><p class="caption small-gap">已收藏 ${rows.length} 条资讯</p>${rows.map(row=>`<section class="favorite-news-item">${newsCard(row)}<div class="favorite-news-actions">${btn('取消收藏','auction-unsave','inline-link',`data-id="${e(row.id)}" aria-label="取消收藏：${e(row.title)}"`)}</div></section>`).join('')}</div>`:`<div class="empty"><h3>暂无收藏的资讯</h3><p class="caption">关注的拍卖资讯会同步保存在这里。</p>${button('浏览拍卖资讯','auctions')}</div>`;
  });

  pages.auctions=()=>{
    const all=records(), results=listResults();
    const count=[state.company,state.region,state.from,state.to].filter(Boolean).length;
    return `<div class="page auction-page"><p class="caption small-gap">按日程发现拍卖与预展，查找官方送拍入口。</p>
      <form class="searchbar gap" id="auction-query"><input aria-label="搜索拍卖资讯" name="query" value="${e(state.query)}" placeholder="搜索拍卖公司、专场名称"><button>搜索</button></form>
      <div class="tabs" role="tablist">${[['active','进行中'],['ended','已结束']].map(([id,label])=>btn(label,'auction-tab',state.tab===id?'active':'',`role="tab" aria-selected="${state.tab===id}" data-value="${id}"`)).join('')}</div>
      <p class="caption small-gap">${state.tab==='active'?'含即将开始、预展及征集中的资讯':'按结束时间由近到远排列'}</p>
      <div class="auction-chips">${['全部','拍卖','预展','征集送拍','备案公告'].map(kind=>btn(kind,'auction-kind',state.kind===kind?'active':'',`data-value="${kind}"`)).join('')}</div>
      <details class="auction-filter"><summary>拍卖行 · 地区 · 时间 ${count?`<span class="tag">已选 ${count} 项</span>`:''}</summary><form id="auction-filters">
      <label>拍卖行<select name="company" aria-label="拍卖行">${options(all.map(r=>r.company),state.company)}</select></label><label>地区<select name="region" aria-label="地区">${options(all.map(r=>r.region),state.region)}</select></label>
      <label>时间范围<select name="dateField" aria-label="时间范围">${[['start','拍卖开始'],['previewStart','预展开始'],['deadline','征集截止']].map(([id,name])=>`<option value="${id}" ${state.dateField===id?'selected':''}>${name}</option>`).join('')}</select></label>
      <div class="auction-dates"><label>起始日期<input type="date" name="from" value="${e(state.from)}"></label><label>截止日期<input type="date" name="to" value="${e(state.to)}"></label></div>
      <div class="button-row"><button type="button" data-action="auction-reset" class="secondary">重置</button><button class="primary">确定筛选</button></div><p class="form-error" role="alert"></p></form></details>
      <div class="row between small-gap"><small>${results.length} 条资讯</small>${btn(state.savedOnly?'已关注 ✓':'只看已关注','auction-saved','inline-link')}</div>
      ${results.length?results.slice(0,state.limit).map(newsCard).join(''):`<div class="empty"><h3>暂无匹配资讯</h3><p class="caption">调整拍卖行、地区或时间后再试。</p>${button('清除筛选','auction-clear-all')}</div>`}
      ${results.length>state.limit?btn('加载更多','auction-more','secondary block gap'):results.length?'<p class="caption gap center-text">已展示全部资讯</p>':''}</div>`;
  };

  const field=(label,value)=>value?`<div class="kv"><span>${label}</span><span>${e(value)}</span></div>`:'';
  pages.auctionDetail=()=>{
    const row=selected();
    if(!row)return `<div class="page empty"><h3>资讯已下架或尚未发布</h3>${button('返回资讯','auctions')}</div>`;
    const phase=eventPhase(row),source=readNews().sources.find(item=>item.id===row.sourceId),bookmarked=saved().includes(row.id);
    return `<article class="page auction-detail"><div class="row between"><span class="tag">${e(row.type)}</span><span class="auction-phase">${phase.label}</span></div><h1>${e(row.title)}</h1>
      <p class="caption">${e(row.company)} · ${e(row.region)}</p><section class="panel gap" aria-label="拍卖日程">
      ${field('专场名称',row.session)}${row.type!=='征集送拍'?field('拍卖时间',row.start||row.end?scheduleLabel(row.start,row.end,row.timezone):'待公布'):field('征集截止',row.standing?'常年征集':dateLabel(row.deadline,row.timezone))}
      ${field('预展时间',row.previewStart?scheduleLabel(row.previewStart,row.previewEnd,row.timezone):'')}${field('拍卖地点',row.venue)}${field('预展地点',row.previewVenue)}${field('文号',row.documentNo)}
      ${field('时间口径',row.timezone==='Asia/Shanghai'?'北京时间':row.timezone)}
      ${row.timezone!=='Asia/Shanghai'&&row.end?.includes('T')?field('北京时间',dateLabel(row.end,'Asia/Shanghai')):''}</section>
      ${row.operation!=='normal'?`<div class="notice gap">${phase.label}。${e(row.operationNote||'请关注拍卖行最新公告。')}</div>`:''}
      <section class="auction-body"><h2>资讯内容</h2>${row.body.split('\n').filter(Boolean).map(text=>`<p>${e(text)}</p>`).join('')}</section>
      ${row.contact?`<section class="panel"><h3>官方送拍联系</h3><p class="gap">${e(row.contact)}</p>${button('复制联系信息','auction-contact')}<p class="caption small-gap">核对拍卖行官网后联系。</p></section>`:''}
      <section class="auction-source gap"><p>来源 ${e(source?.name||new URL(row.sourceUrl).hostname)}</p><p>最近核对 ${dateLabel(row.verifiedAt||row.updatedAt)}</p><a href="${e(safeWebUrl(row.sourceUrl))}" target="_blank" rel="noopener noreferrer">查看原始信息 ↗</a></section>
      <div class="button-row gap">${btn(bookmarked?'已关注 ✓':'关注资讯','auction-bookmark','secondary')}${btn('分享','auction-share','secondary')}</div>
      ${row.operation!=='cancelled'&&(row.start||row.deadline)?btn('加入日历','auction-calendar','primary block gap'):''}</article>`;
  };

  actions.auctions=()=>navigate('auctions');
  actions['auction-open']=element=>{state.recordId=element.dataset.id;navigate('auctionDetail');};
  actions['auction-tab']=element=>{state.tab=element.dataset.value;state.limit=12;render();};
  actions['auction-kind']=element=>{state.kind=element.dataset.value;state.limit=12;render();};
  actions['auction-reset']=()=>{Object.assign(state,{company:'',region:'',from:'',to:'',dateField:'start'});render();};
  actions['auction-clear-all']=()=>{Object.assign(state,{kind:'全部',query:'',company:'',region:'',from:'',to:'',savedOnly:false});render();};
  actions['auction-saved']=()=>{state.savedOnly=!state.savedOnly;render();};
  actions['auction-more']=()=>{state.limit+=12;render();};
  actions['auction-bookmark']=()=>{
    const ids=new Set(saved()); ids.has(state.recordId)?ids.delete(state.recordId):ids.add(state.recordId);
    localStorage.setItem(savedKey,JSON.stringify([...ids]));render();
  };
  actions['auction-unsave']=element=>{localStorage.setItem(savedKey,JSON.stringify(saved().filter(id=>id!==element.dataset.id)));render();toast('已取消收藏');};
  const copy=async value=>{try{await navigator.clipboard.writeText(value);toast('已复制');}catch{toast('无法复制，请重试');}};
  actions['auction-share']=()=>{const url=new URL(location.href);url.search='';url.searchParams.set('scene','auctions');url.searchParams.set('news',state.recordId);copy(url.href);};
  actions['auction-contact']=()=>copy(selected()?.contact||'');
  actions['auction-calendar']=()=>{
    const row=selected(); if(!row)return;
    const start=row.start||row.deadline,end=row.end||row.deadline||row.start;
    const icsEscape=value=>String(value).replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;');
    let timing;
    if(/^\d{4}-\d{2}-\d{2}$/.test(start)&&/^\d{4}-\d{2}-\d{2}$/.test(end)){
      const next=new Date(Date.parse(end+'T00:00:00Z')+86400000).toISOString().slice(0,10);
      timing=`DTSTART;VALUE=DATE:${start.replaceAll('-','')}\r\nDTEND;VALUE=DATE:${next.replaceAll('-','')}`;
    }else{
      const stamp=time=>new Date(time).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
      const startTime=dateBoundary(start,false,row.timezone),endTime=dateBoundary(end,true,row.timezone);
      timing=`DTSTART:${stamp(startTime)}\r\nDTEND:${stamp(Math.max(endTime,startTime+3600000))}`;
    }
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const data=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Yuancang//Auction Calendar//ZH\r\nBEGIN:VEVENT\r\nUID:${row.id}@yuancang\r\nDTSTAMP:${stamp}\r\n${timing}\r\nSUMMARY:${icsEscape(row.title)}\r\nLOCATION:${icsEscape(row.venue||row.region)}\r\nDESCRIPTION:${icsEscape(row.sourceUrl)}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));link.href=url;link.download='拍卖日程.ics';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);toast('日历文件已生成');
  };
  document.addEventListener('submit',event=>{
    if(event.target.id==='auction-query'){event.preventDefault();state.query=new FormData(event.target).get('query').trim();render();}
    if(event.target.id==='auction-filters'){
      event.preventDefault();const fields=Object.fromEntries(new FormData(event.target));
      if(fields.from&&fields.to&&fields.from>fields.to){event.target.querySelector('.form-error').textContent='截止日期不能早于起始日期';return;}
      Object.assign(state,fields);state.limit=12;render();
    }
  });
  window.addEventListener('storage',event=>{if([newsKey,savedKey].includes(event.key)&&['auctions','auctionDetail','favorites','profile'].includes(ui.page))render();});
  const nowTimer=setInterval(()=>{if(ui.page==='auctions'||ui.page==='auctionDetail')render();},60000);
  window.addEventListener('pagehide',()=>clearInterval(nowTimer),{once:true});
  return {savedCount:()=>favoriteNews().length,openLink(id){if(id){state.recordId=id;ui.page='auctionDetail';ui.stack=[{page:'auctions',scroll:0}];render();}}};
}
