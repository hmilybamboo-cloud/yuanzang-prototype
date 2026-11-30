import {readNews,updateNews,newsKey,eventPhase,dateLabel,validateNews,importNews,escapeHtml as e,safeWebUrl} from './auction-model.mjs';
import {parseImportFile} from './news-import.mjs';

export function installAuctionAdmin({content,editor,showNotice}) {
  let section='records',status='all',query='',source='',page=1;
  const perPage=12;
  const button=(label,action,id='',primary=false)=>`<button type="button" class="button ${primary?'primary':''}" data-news-action="${action}" data-id="${e(id)}">${label}</button>`;
  const textAction=(label,action,id)=>`<button type="button" class="text-btn" data-news-action="${action}" data-id="${e(id)}">${label}</button>`;
  const labelStatus={published:'已发布',pending:'待审核',draft:'草稿',hidden:'已下架'};
  const table=(headers,rows)=>`<div class="table-scroll"><table><thead><tr>${headers.map(label=>`<th>${label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const options=(values,current,all='全部')=>`<option value="">${all}</option>`+values.map(value=>`<option ${current===value?'selected':''}>${e(value)}</option>`).join('');
  const audit=(action,id)=>updateNews(()=>{},action,id);
  function render() {
    if(location.hash.split('/')[0]!=='#news')return false;
    document.querySelectorAll('[data-nav]').forEach(link=>{if(link.dataset.nav==='news')link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
    try{
      const state=readNews();
      const metrics=[['待审核',state.records.filter(row=>row.publication==='pending'||row.pending).length],['已发布',state.records.filter(row=>row.publication==='published').length],['导入批次',state.batches.length]];
      content.innerHTML=`<div class="page-head"><div><h1>拍卖资讯管理</h1><p>接收线下采集批次，核对信息后发布到首页拍卖资讯。</p></div><div class="actions">${button('导入数据','import')}${button('新建资讯','new','',true)}</div></div>
        <div class="news-metrics">${metrics.map(([label,value])=>`<div class="panel"><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>
        <div class="news-admin-tabs">${[['records','资讯内容'],['batches','导入记录'],['sources','信息来源'],['audit','操作记录']].map(([key,label])=>`<button type="button" data-news-action="section" data-id="${key}" class="${section===key?'selected':''}">${label}</button>`).join('')}</div>
        <section class="panel" id="news-admin-results">${section==='records'?recordList(state):section==='sources'?sourceList(state):section==='batches'?batchList(state):auditList(state)}</section>`;
    }catch(error){content.innerHTML=`<div class="panel empty"><h2>资讯暂时无法读取</h2><p>${e(error.message)}</p></div>`;}
    return true;
  }
  function recordList(state) {
    const rows=state.records.filter(row=>(status==='all'||(status==='pending'?(row.publication==='pending'||row.pending):row.publication===status))&&(!source||row.sourceId===source)&&`${row.title} ${row.company} ${row.region}`.includes(query));
    const list=rows.slice((page-1)*perPage,page*perPage).map(row=>{
      const pending=row.pending||row;
      return `<tr><td><strong>${e(pending.title)}</strong><small>${e(pending.company)} · ${e(pending.region)} · ${e(pending.type)}</small>${row.pending?'<small class="news-warning">有待核更新</small>':''}</td>
      <td>${eventPhase(pending).label}<small>${dateLabel(pending.start||pending.deadline,pending.timezone)}</small></td><td>${labelStatus[row.publication]||'待审核'}</td>
      <td>${e(state.sources.find(item=>item.id===row.sourceId)?.name||'人工录入')}<small>${dateLabel(row.updatedAt)}</small></td>
      <td class="row-actions">${textAction('查看 / 编辑','edit',row.id)} ${textAction(row.publication==='published'&&!row.pending?'重新核对':'审核发布','review',row.id)} ${row.publication==='published'?textAction('下架','hide',row.id):''}</td></tr>`;
    }).join('');
    return `<form class="filters" id="news-admin-filter"><label>关键词<input name="query" value="${e(query)}" placeholder="标题、公司或地区"></label><label>发布状态<select name="status">${Object.entries({all:'全部',...labelStatus}).map(([key,label])=>`<option value="${key}" ${status===key?'selected':''}>${label}</option>`).join('')}</select></label><label>来源<select name="source">${options(state.sources.map(s=>s.id),source)}</select></label><button class="button primary">查询</button></form>
      ${list?table(['资讯名称','日程状态','发布状态','来源 / 最近更新','操作'],list):'<div class="empty">没有匹配的资讯</div>'}<div class="section-head"><span>${rows.length} 条 · 第 ${page} 页</span><div class="actions">${page>1?button('上一页','previous'):''}${rows.length>page*perPage?button('下一页','next'):''}</div></div>`;
  }
  function sourceList(state) {
    return `<div class="section-head"><h2>来源配置</h2>${button('下载采集配置','config')}</div>${table(['来源','入口地址','频率建议','状态','操作'],state.sources.map(item=>`<tr><td>${e(item.name)}<small>${e(item.kind)}</small></td><td><a href="${e(safeWebUrl(item.url))}" target="_blank" rel="noopener">${e(item.domain)}</a></td><td>每 ${item.interval/60} 小时</td><td>${item.enabled?'启用':'暂停'}</td><td>${textAction(item.enabled?'暂停':'启用','source-toggle',item.id)}</td></tr>`).join(''))}<p class="help news-help">频率和启用状态供线下采集器使用。调整后下载配置交给采集端。</p>`;
  }
  function batchList(state) {
    return state.batches.length?table(['文件 / 批次','导入时间','新增待核','更新待核','跳过重复'],state.batches.map(batch=>`<tr><td>${e(batch.filename)}<small>${batch.id}</small></td><td>${dateLabel(batch.time)}</td><td>${batch.created}</td><td>${batch.changed}</td><td>${batch.skipped}</td></tr>`).join('')):'<div class="empty"><h3>暂无导入记录</h3><p>导入 Excel 或采集 JSON 后，可在此查看批次结果。</p></div>';
  }
  function auditList(state) {
    return state.audit.length?table(['时间','操作','资讯 ID'],state.audit.map(entry=>`<tr><td>${dateLabel(entry.time)}</td><td>${e(entry.action)}</td><td>${e(entry.recordId||'—')}</td></tr>`).join('')):'<div class="empty">暂无操作记录</div>';
  }
  function open(title,body,submitLabel,handler) {
    if(editor.open)editor.close();
    editor.innerHTML=`<form id="news-editor"><header class="dialog-head"><h2 id="dialog-title">${title}</h2><button type="button" class="text-btn" data-news-action="close">关闭</button></header><div class="dialog-body">${body}<p class="form-error" role="alert"></p></div><footer class="dialog-foot"><button type="button" class="button" data-news-action="close">取消</button><button type="submit" class="button primary">${submitLabel}</button></footer></form>`;
    editor.querySelector('form').addEventListener('submit',event=>{
      event.preventDefault();event.stopPropagation();
      try{const message=handler(Object.fromEntries(new FormData(event.target)));editor.close();render();showNotice(message||'已保存');}
      catch(error){editor.querySelector('.form-error').textContent=error.name==='QuotaExceededError'?'浏览器存储空间不足，请减少文件大小后重试。':error.message;}
    });
    editor.showModal();
  }
  function field(label,key,value='',type='text') {
    return `<label>${label}<input name="${key}" aria-label="${e(label)}" value="${e(value)}" type="${type}" maxlength="2048"></label>`;
  }
  function edit(id) {
    const state=readNews(),original=state.records.find(item=>item.id===id),row=original?.pending||original||{type:'拍卖',timezone:'Asia/Shanghai',operation:'normal'};
    open(original?'编辑资讯':'新建资讯',`${field('标题','title',row.title)}<div class="form-row"><label>资讯类型<select name="type" aria-label="资讯类型">${['拍卖','预展','征集送拍','备案公告'].map(type=>`<option ${row.type===type?'selected':''}>${type}</option>`).join('')}</select></label>${field('拍卖公司','company',row.company)}</div>
      <div class="form-row">${field('专场名称','session',row.session)}${field('地区','region',row.region)}</div>
      <div class="form-row">${field('拍卖开始','start',row.start)}${field('拍卖结束','end',row.end)}</div><div class="form-row">${field('预展开始','previewStart',row.previewStart)}${field('预展结束','previewEnd',row.previewEnd)}</div>
      <p class="help">日期填 YYYY-MM-DD；精确时刻填带时区的 ISO 时间，如 2026-12-15T10:00:00+08:00。</p>
      <div class="form-row">${field('征集截止','deadline',row.deadline)}<label>征集方式<select name="standing" aria-label="征集方式"><option value="false">限时征集</option><option value="true" ${row.standing?'selected':''}>常年征集</option></select></label></div>
      ${field('时区','timezone',row.timezone)}${field('拍卖地点','venue',row.venue)}${field('预展地点','previewVenue',row.previewVenue)}${field('联系信息','contact',row.contact)}${field('文号','documentNo',row.documentNo)}
      <div class="form-row"><label>日程状态<select name="operation" aria-label="日程状态">${[['normal','正常'],['postponed','延期'],['cancelled','取消']].map(([key,label])=>`<option value="${key}" ${row.operation===key?'selected':''}>${label}</option>`).join('')}</select></label>${field('变更说明','operationNote',row.operationNote)}</div>
      <label>信息来源<select name="sourceId" aria-label="信息来源">${options(state.sources.map(item=>item.id),row.sourceId,'人工录入')}</select></label>${field('来源链接','sourceUrl',row.sourceUrl,'url')}<label>正文<textarea name="body" aria-label="正文" rows="7" maxlength="20000">${e(row.body||'')}</textarea></label>`, '保存待审核', values=>{
      const now=new Date().toISOString(),next={...row,...values,standing:values.standing==='true',timezone:values.timezone||'Asia/Shanghai',updatedAt:now,publication:'pending'};
      const issues=validateNews(next);if(issues.length)throw Error(issues.join('\n'));
      updateNews(current=>{
        const existing=current.records.find(item=>item.id===id);
        if(original&&!existing)throw Error('该资讯已变更，请重新打开。');
        if(existing&&existing.publication==='published')existing.pending=next;
        else if(existing)Object.assign(existing,next);
        else current.records.unshift({...next,id:crypto.randomUUID()});
      },'保存待审核',id);
      return '已保存，请审核后发布';
    });
  }
  function review(id) {
    const row=readNews().records.find(item=>item.id===id);if(!row)return;
    const candidate=row.pending||row;
    open('审核资讯',`<h3>${e(candidate.title)}</h3><p>${e(candidate.company)} · ${e(candidate.region)} · ${candidate.type}</p><p>拍卖 ${e(candidate.start||'待公布')} — ${e(candidate.end||'待公布')}</p>${candidate.documentNo?`<p>文号 ${e(candidate.documentNo)}</p>`:''}
      <p class="news-preview">${e(candidate.body)}</p><a href="${e(safeWebUrl(candidate.sourceUrl))}" target="_blank" rel="noopener">打开原始来源 ↗</a>${row.pending?'<p class="news-warning">本次发布将替换现有公开版本。</p>':''}
      <label>审核结果<select name="decision" aria-label="审核结果"><option value="publish">核对通过并发布</option><option value="reject">退回修订</option></select></label><label>核对说明<textarea name="note" required maxlength="1000" placeholder="填写核对结果或退回原因"></textarea></label>`, '确认处理', values=>{
      const note=values.note.trim();if(!note)throw Error('请填写核对说明。');
      if(values.decision==='publish'){const errors=validateNews(candidate,true);if(errors.length)throw Error(errors.join('\n'));}
      updateNews(state=>{
        const target=state.records.find(item=>item.id===id);if(!target)throw Error('资讯已不存在。');
        if(JSON.stringify(target)!==JSON.stringify(row))throw Error('资讯已变更，请重新审核。');
        if(values.decision==='publish'){
          const next={...candidate,id:target.id,publication:'published',verifiedAt:new Date().toISOString(),publishedAt:new Date().toISOString(),reviewNote:note};
          delete next.pending;Object.keys(target).forEach(key=>delete target[key]);Object.assign(target,next);
        }else if(target.pending){target.pending.reviewNote=note;target.pending.publication='draft';}
        else{target.publication='draft';target.reviewNote=note;}
      },values.decision==='publish'?'审核发布':'退回修订',id);
      return values.decision==='publish'?'已发布到拍卖资讯':'已退回修订';
    });
  }
  function importDialog() {
    let rows=[];
    open('导入拍卖资讯',`<p>上传线下采集 JSON 或按模板填写的 Excel。导入内容先进入待审核。</p><a href="auction-template.xlsx" download>下载 Excel 模板</a><label>选择文件<input id="news-import-file" type="file" accept=".xlsx,.json"></label><p class="help">单次最多 500 条，文件最大 5 MB。日期请按模板填文本，来源链接必填。</p><div id="news-import-preview" role="status"></div>`, '确认导入',()=>{
      if(!rows.length)throw Error('请先上传通过校验的文件。');
      const result=importNews(rows,editor.querySelector('#news-import-file').files[0].name);
      return `新增 ${result.created} 条，更新待核 ${result.changed} 条，跳过 ${result.skipped} 条`;
    });
    const submit=editor.querySelector('[type=submit]');submit.disabled=true;
    editor.querySelector('#news-import-file').addEventListener('change',async event=>{
      rows=[];submit.disabled=true;
      const file=event.target.files[0];if(!file)return;
      const preview=editor.querySelector('#news-import-preview'),error=editor.querySelector('.form-error');preview.textContent='正在读取…';error.textContent='';
      try{
        const result=await parseImportFile(file);if(!result.length||result.length>500)throw Error('一次导入 1 至 500 条。');
        const issues=result.flatMap((row,index)=>validateNews(row).map(text=>`第 ${index+2} 行：${text}`));
        if(issues.length)throw Error(issues.slice(0,12).join('\n'));
        rows=result;preview.textContent=`校验通过，共 ${rows.length} 条。确认后进入待审核。`;submit.disabled=false;
      }catch(issue){preview.textContent='';error.textContent=issue.message;}
    });
  }
  async function handle(action,id){
    if(action==='section'){section=id;page=1;render();}
    if(action==='new')edit();if(action==='edit')edit(id);if(action==='review')review(id);if(action==='import')importDialog();
    if(action==='close')editor.close();
    if(action==='hide')open('下架资讯','<p>下架后，前台将停止展示此条资讯。</p>','确认下架',()=>{updateNews(state=>{const row=state.records.find(item=>item.id===id);if(row)row.publication='hidden';},'下架资讯',id);return '已下架';});
    if(action==='source-toggle'){updateNews(state=>{const item=state.sources.find(source=>source.id===id);if(item)item.enabled=!item.enabled;},'调整采集来源',id);render();}
    if(action==='config'){
      const blob=new Blob([JSON.stringify({version:1,sources:readNews().sources},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='auction-sources.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);audit('下载采集配置');
    }
    if(action==='next'){page++;render();}if(action==='previous'){page--;render();}
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-news-action]');if(!target)return;
    event.preventDefault();handle(target.dataset.newsAction,target.dataset.id).catch(error=>showNotice(error.message));
  });
  content.addEventListener('submit',event=>{
    if(event.target.id!=='news-admin-filter')return;
    event.preventDefault();const fields=Object.fromEntries(new FormData(event.target));query=fields.query.trim();status=fields.status;source=fields.source;page=1;render();
  });
  window.addEventListener('storage',event=>{if(event.key===newsKey&&!editor.open)render();});
  return {render};
}
