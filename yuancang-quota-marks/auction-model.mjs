import {auctionSeeds, sourceSeeds} from './auction-seed.mjs';
export const newsKey = 'yuancang-auction-state-v1';
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const safeWebUrl = value => {try { const u=new URL(value); return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password ? u.href : ''; }catch{return '';}};
export function readNews() {
  const raw = localStorage.getItem(newsKey);
  if (raw) {const state=JSON.parse(raw); if(!Array.isArray(state.records)||!Array.isArray(state.sources))throw Error('资讯数据无法读取，请重试。'); return state;}
  return structuredClone({records:auctionSeeds,sources:sourceSeeds,batches:[],audit:[]});
}
export function writeNews(state) {localStorage.setItem(newsKey,JSON.stringify(state));}
export function updateNews(change, action, id) {
  const state=readNews(); change(state);
  state.audit.unshift({id:crypto.randomUUID(),action,recordId:id||'',time:new Date().toISOString()});
  state.audit=state.audit.slice(0,200); writeNews(state); return state;
}
export function dateBoundary(value, end=false, timezone='Asia/Shanghai') {
  if(!value)return NaN;
  if(/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // All-day local dates are converted by the named IANA zone, including DST.
    const target=new Date(value+'T'+(end?'23:59:59.999':'00:00:00.000')+'Z');
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(target);
    const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
    const asUtc=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);
    return target.getTime()-(asUtc-Math.floor(target.getTime()/1000)*1000);
  }
  return Date.parse(value);
}
export function eventPhase(record, now=Date.now()) {
  if(record.operation==='cancelled')return {group:'ended',label:'已取消'};
  if(record.operation==='postponed')return {group:'active',label:'已延期'};
  const zone=record.timezone||'Asia/Shanghai';
  const end=dateBoundary(record.type==='征集送拍'?record.deadline:record.end,true,zone);
  if(Number.isFinite(end)&&now>end)return {group:'ended',label:'已结束'};
  if(record.type==='征集送拍'&&record.standing)return {group:'active',label:'常年征集'};
  if(!Number.isFinite(end))return {group:record.type==='备案公告'?'active':'unknown',label:'时间待确认'};
  const start=dateBoundary(record.start,false,zone), ps=dateBoundary(record.previewStart,false,zone), pe=dateBoundary(record.previewEnd,true,zone);
  if(now>=start)return {group:'active',label:record.type==='预展'?'预展中':'拍卖中'};
  if(now>=ps&&now<=pe)return {group:'active',label:'预展中'};
  return {group:'active',label:record.type==='征集送拍'?'征集中':'即将开始'};
}
export function dateLabel(value, zone='Asia/Shanghai') {
  if(!value)return '待公布';
  if(/^\d{4}-\d{2}-\d{2}$/.test(value))return value.replaceAll('-','.');
  const date=new Date(value);
  return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('zh-CN',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date):'待确认';
}
export function scheduleLabel(a,b,zone) {return a||b ? [dateLabel(a,zone),dateLabel(b,zone)].filter((v,i,arr)=>!i||v!==arr[0]).join(' — ') : '待公布';}
export function validateNews(record, publish=false) {
  const errors=[];
  const fields=[['title','标题'],['type','资讯类型'],['sourceUrl','来源链接'],['body','正文']];
  if(publish)fields.push(['company','拍卖公司'],['region','地区']);
  for(const [key,label] of fields)if(!String(record[key]||'').trim())errors.push(`请填写${label}`);
  if(!['拍卖','预展','征集送拍','备案公告'].includes(record.type))errors.push('资讯类型无效');
  if(record.sourceUrl&&!safeWebUrl(record.sourceUrl))errors.push('来源链接需为 http 或 https 地址');
  if(record.cover&&!safeWebUrl(record.cover))errors.push('封面链接无效');
  try{new Intl.DateTimeFormat('zh-CN',{timeZone:record.timezone||'Asia/Shanghai'});}catch{errors.push('时区无效');}
  for(const key of ['start','end','previewStart','previewEnd','deadline'])if(record[key]&&!Number.isFinite(Date.parse(record[key])))errors.push(`${key} 时间格式不正确`);
  if(record.start&&record.end&&dateBoundary(record.start,false,record.timezone)>dateBoundary(record.end,true,record.timezone))errors.push('拍卖结束时间不能早于开始时间');
  if(record.previewStart&&record.previewEnd&&dateBoundary(record.previewStart,false,record.timezone)>dateBoundary(record.previewEnd,true,record.timezone))errors.push('预展结束时间不能早于开始时间');
  if(publish&&record.operation!=='cancelled'&&record.operation!=='postponed'){
    if(['拍卖','预展'].includes(record.type)&&(!record.start||!record.end))errors.push('发布前请补全拍卖起止时间');
    if(record.type==='征集送拍'&&!record.standing&&!record.deadline)errors.push('请填写征集截止时间或选择常年征集');
  }
  return errors;
}
export function normalizedIdentity(record) {
  const url=new URL(record.sourceUrl); url.hash='';
  for(const key of [...url.searchParams.keys()])if(/^utm_|^from$/.test(key))url.searchParams.delete(key);
  return [url.href,record.title.trim(),record.session?.trim()||''].join('|');
}
export function importNews(records, filename) {
  if(!Array.isArray(records)||!records.length||records.length>500)throw Error('一次导入 1 至 500 条资讯。');
  const issues=records.flatMap((r,i)=>validateNews(r).map(message=>`第 ${i+2} 行：${message}`));
  if(issues.length)throw Error(issues.slice(0,12).join('\n'));
  let created=0,changed=0,skipped=0;
  updateNews(state=>{
    const batchId=crypto.randomUUID(), now=new Date().toISOString();
    for(const input of records){
      const row={...input,sourceUrl:safeWebUrl(input.sourceUrl),timezone:input.timezone||'Asia/Shanghai',operation:input.operation||'normal'};
      const identity=normalizedIdentity(row);
      const existing=state.records.find(r=>normalizedIdentity(r)===identity || (input.id&&r.externalId===input.id&&r.sourceId===input.sourceId));
      const equal=r=>['title','company','region','type','session','start','end','previewStart','previewEnd','deadline','standing','venue','previewVenue','body','contact','operation','timezone'].every(key=>String(r[key]??'')===String(row[key]??''));
      if(existing){
        if(equal(existing.pending||existing)){skipped++;continue;}
        existing.pending={...row,publication:'pending',updatedAt:now,batchId}; changed++;
      }else{state.records.unshift({...row,id:crypto.randomUUID(),externalId:input.id||'',publication:'pending',updatedAt:now,batchId});created++;}
    }
    state.batches.unshift({id:batchId,filename,time:now,total:records.length,created,changed,skipped});
  },'导入批次');
  return {created,changed,skipped};
}
