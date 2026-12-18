import {catalogCategories,editorialKey,primaryCategory} from './catalog-categories.mjs'
import {chartList,chartAddress,updateChart} from './charts.mjs'
import {fieldsBySheet} from './editorial-fields.mjs'
import {reportPanel,dateText} from './reports.mjs'
import {tables,options} from './admin-fields.mjs'
export function installEditorial({content,showNotice}){
const {values,objectsList}=window.YZAdminSeed
const e=v=>String(v??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt=n=>n.toLocaleString('zh-CN'),key=parts=>JSON.stringify(parts),pair=r=>key([r.采集机构,r.藏品ID])
const master=new Map(objectsList.map(a=>[key(a.slice(0,2)),a]))
const providers=[...new Set(objectsList.map(o=>o[0]))].sort((a,b)=>a.localeCompare(b,'zh'))
const storage=editorialKey
options.主要藏品分类=catalogCategories
const record=(i,a)=>Object.fromEntries(tables[i].fields.map((f,j)=>[f,String(a[j]??'')]))
const id=(i,r)=>key(tables[i].keys.map(f=>r[f]))
const db=values.map((rows,i)=>new Map(rows.map(a=>{const r=record(i,a);return [id(i,r),r]})))
let changes=JSON.parse(localStorage.getItem(storage)||'{}')
function applyChange({i,r,removed}){
 if(removed&&i===1)db[i].delete(id(i,r))
 else db[i].set(id(i,r),r)
}
Object.values(changes).forEach(applyChange)
function save(entries){
 const next={...changes}
 for(const [i,r,source,removed] of entries){
 const pk=i+id(i,r);next[pk]={i,r,removed,source:source??changes[pk]?.source}
 }
 try{localStorage.setItem(storage,JSON.stringify(next))}catch{throw Error('本地存储空间不足，请缩小图片或分批保存。')}
 changes=next
 for(const [i,r] of entries)applyChange(changes[i+id(i,r)])
}
const rows=i=>Array.from(db[i].values()),lookup=(i,...parts)=>db[i].get(key(parts))
// Old records retain their identifiers. Resolve page numbers from original PDF pages only.
const reportPages=new Map()
for(const r of db[6].values()){
 const ch=lookup(4,r.专题ID,r.章节ID)
 if(ch?.章节类型!=='原页')continue
 const k=id(5,r)
 if(!reportPages.has(k))reportPages.set(k,new Set())
 reportPages.get(k).add(ch.页码或章号)
}
const dimensions=['器型','釉彩','纹饰','尺寸']
const schema=[fieldsBySheet.收藏图录,fieldsBySheet.图录藏品,null,fieldsBySheet.AI收藏研报,null,fieldsBySheet.逐件图录]
for(const r of db[0].values()){
 r.主要藏品分类=primaryCategory(r.图录ID,r.主要藏品分类)
 r.关联图书ID??=''
 r.是否banner??=r.轮播位置?'是':''
}
for(const r of db[2].values()){
 const g=lookup(0,r.图录ID)
 if(g&&r.状态==='显示'&&!Object.hasOwn(changes['0'+id(0,g)]?.r||{},'关联图书ID')&&!g.关联图书ID)g.关联图书ID=r.图书ID
}
for(const r of db[3].values()){
 r.上传时间??=1797486141539
 r.专题版本??=r.版本说明||''
 r.专题报告地址??=r.专题ID==='HZ'?'research/hongzhi-report.pdf':''
 r.分布研究字段??=dimensions.join('；')
}
for(const r of db[5].values()){
 r.分类??=r.专题ID==='HZ'||r.专题ID==='MK'?'陶瓷器':''
 r.收藏机构??=r.馆藏机构||master.get(pair(r))?.[5]||''
 r.纹饰??=r.主纹||''
 r.釉彩??=r.釉色||''
 r.尺寸??=''
 r['所在章节/页码']??=r.所在页码||Array.from(reportPages.get(id(5,r))||[]).join('、')
 r.扩展字段??=''
}
const dlg=document.createElement('dialog');dlg.className='ed-modal';document.body.append(dlg)
const button=(title,act,n='',cls='text-btn')=>`<button type="button" class="${cls}" data-ed="${act}" data-n="${n}">${title}</button>`
const tag=s=>`<span class="badge ${s==='隐藏'?'off':''}">${e(s)}</span>`
const select=(f,arr,v='',hint='请选择')=>`<select name="${f}">${hint?`<option value="">${hint}</option>`:''}${arr.map(a=>{const [k,label]=Array.isArray(a)?a:[a,a];return k?`<option value="${e(k)}" ${k===v?'selected':''}>${e(label)}</option>`:''}).join('')}</select>`
const img=src=>src&&/^(research\/(media|pages)\/|https?:\/\/|data:image\/(png|jpeg|webp);base64,)/i.test(src)?`<img class="thumb" src="${e(src.split('\n')[0])}" alt="">`:'<span class="thumb placeholder">无封面</span>'
const item=(title,sub,src)=>`<div class="ed-entry">${src===undefined?'':img(src)}<div><strong>${e(title)}</strong><small>${e(sub)}</small></div></div>`
const table=(head,body)=>`<div class="table-scroll"><table><thead><tr>${head.map(k=>'<th>'+k+'</th>').join('')}</tr></thead><tbody>${body.map(row=>'<tr>'+row.map((cell,i)=>'<td class="'+(i===row.length-1?'row-actions':'')+'">'+cell+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const titles=['收藏图录管理','图录藏品','','AI收藏研报管理','报告列表','逐件图录','图表管理']
const heads=['图录名称 图录类型 主要藏品分类 收藏机构 关联图书ID 展示藏品 是否Banner','藏品名称 采集机构 藏品ID','','专题名称 展示藏品 上传时间','','藏品名称 分类 采集机构 藏品ID 收藏机构 器型 釉彩 纹饰 尺寸 所在章节/页码']
const required=['图录名称 图录类型 收藏机构','','','专题名称','','']
const req=i=>[...tables[i].keys,...required[i].split(' ').filter(Boolean),...(i===1?['排序']:[]),'状态']
let root=0,tab=0,parent='',q='',state='',kind='',category='',page=1,current=[],route=''
const owner=i=>i<3?'图录ID':'专题ID'
const cat=()=>root===0,base=()=>cat()?'catalogs':'studies'
const url=(i,k=parent)=>'#'+base()+(k?'/'+encodeURIComponent(k)+'/'+i:'')
const scope=i=>rows(i).filter(r=>!parent||r[owner(i)]===parent)
const visible=r=>r.状态==='显示'
const obj=r=>master.get(pair(r))
const reset=()=>{q=state=kind=category='';page=1}
const typeField=i=>i===0?'图录类型':''
function displayRow(r,i,counts){
 const o=obj(r),photo=r.器照地址||r.底照地址||(o?.[4]?'research/media/'+o[4]:'')
 const a=heads[tab].split(' ').map(f=>{
 switch(f){
 case '图录名称':case '专题名称':return item(r[f],r[owner(tab)],r.封面图片地址)
 case '上传时间':return dateText(r.上传时间)
 case '藏品名称':return item(o?.[2]||'待匹配',tab===5?'':o?.[5],photo)

 case '展示藏品':return fmt(counts.get(r[owner(tab)])||0)+' 件'

 case '是否Banner':return r.是否banner==='是'?tag('是'):''
 default:return e(r[f]||'—')
 }
 })
 if(tab===1){
 const status=`<button type="button" class="ed-visibility" role="switch" aria-checked="${visible(r)}" aria-label="${e(o?.[2]||r.藏品ID)}显示状态" data-ed="toggle" data-n="${i}"><span aria-hidden="true"></span>${e(r.状态)}</button>`
 return [...a,status,button('调序','order',i)+button('删除','remove',i,'text-btn danger')]
 }
 const op=(tab===root?button('管理内容','manage',i):'')+button('编辑','edit',i)+button(visible(r)?'隐藏':'显示','toggle',i)
 return [...a,tag(r.状态),op]
}
function render(){
 const [area,k='',t]=location.hash.slice(1).split('/')
 if(dlg.open)dlg.close()
 if(!['catalogs','studies'].includes(area))return false
 if(route!==location.hash){reset();route=location.hash}
 root=area==='catalogs'?0:3;parent=decodeURIComponent(k)
 const p=lookup(root,parent);if(!p)parent=''
 const tabs=cat()?[1]:[5,4,6]
 tab=parent?(tabs.includes(+t)?+t:tabs[0]):root
 document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===area)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 const bar=parent?`<a class="crumb" href="#${area}">‹ 返回${titles[root]}</a>`:''
 const heading=parent?(p.图录名称||p.专题名称):titles[root]
 const info=parent?`${e(p[owner(root)])}　${e(p.图录类型||'')}${tag(p.状态)}`:cat()?'管理书籍、展览与旧藏图录，配置策展选读轮播。':'管理逐件图录、报告与专题图表。'
 const toolbar=tab===6?'<div class="actions">'+button('＋ 新增图表','new-chart','','button primary')+'</div>':tab===4?'<div class="actions">'+button('＋ 上传报告 PDF','upload-report','','button primary')+'</div>':`<div class="actions"><button type="button" class="button primary ed-import">Excel导入</button>${button('＋ 新增'+(tab===3?'专题':tables[tab].name),'new','','button')}</div>`
 const nav=parent&&!cat()?`<div class="ed-nav">${tabs.map(i=>`<a href="${url(i)}" class="${tab===i?'active':''}">${titles[i]}</a>`).join('')}</div>`:''
 content.innerHTML=`<div class="ed">${bar}<div class="page-head"><div><h1>${e(heading)}</h1><p>${info}</p></div>${toolbar}</div>${nav}<section class="panel" id="ed-panel"></section></div>`
 if(tab===6)drawCharts()
 else if(tab===4){
 const panel=document.querySelector('#ed-panel')
 const params={panel,topic:parent,e,button,table,modal,dlg,record:p}
 reportPanel({...params,setAddress:address=>save([[3,{...p,专题报告地址:address}]])})
 }
 else draw()
 return true
}
function drawCharts(){
 const list=chartList(parent,true)
 const form=(r=null)=>{
 const old=r?chartAddress(parent,r):''
 modal(r?'编辑图表':'新增图表','<div class="ed-form"><label class="wide"><span>图表名称 <em>*</em></span><input name="图表名称" value="'+e(r?.title||'')+'" maxlength="180" required></label><label class="wide"><span>图表地址 <em>*</em></span><input name="图表地址" value="'+e(old)+'" placeholder="请输入图表图片地址" required></label><label class="wide"><span>图表说明</span><textarea name="图表说明" rows="5" placeholder="说明图表的内容、数据范围或读图方法">'+e(r?.description||'')+'</textarea></label></div>','保存',data=>{
 const title=data.get('图表名称').trim(),src=data.get('图表地址').trim()
 if(!title||!src)throw Error('请填写图表名称和图表地址')
 if(src!==old&&!/^https?:\/\/[^\s]+$/i.test(src)&&!/^research\/(pages|media)\/[\w.-]+\.(png|jpe?g|webp)$/i.test(src))throw Error('请填写有效的图表图片地址')
 if(list.some(o=>o.id!==r?.id&&chartAddress(parent,o)===src))throw Error('该专题已添加此图表地址')
 updateChart(parent,r?.id||crypto.randomUUID(),{title,description:data.get('图表说明').trim(),...(src!==old?{src}:{})})
 })
 }
 const panel=content.querySelector('#ed-panel')
 const body=list.map((r,j)=>{
 const addr=e(chartAddress(parent,r))
 return [e(r.title),'<a class="ed-chart-address" href="'+addr+'" target="_blank" rel="noopener">'+addr+'</a>','<div class="ed-chart-note" title="'+e(r.description)+'">'+e(r.description||'—')+'</div>',tag(r.hidden?'隐藏':'显示'),button('查看','view-chart',j)+button('编辑','edit-chart',j)+button(r.hidden?'显示':'隐藏','visibility-chart',j)+button('删除','delete-chart',j,'text-btn danger')]
 })
 panel.innerHTML='<div class="section-head"><strong>专题图表　'+list.length+' 张</strong></div>'+(body.length?table(['图表名称','图表地址','图表说明','状态','操作'],body):'<div class="empty">暂无专题图表</div>')
 content.querySelector('[data-ed=new-chart]').onclick=()=>form()
 panel.onclick=ev=>{
 const target=ev.target.closest('[data-ed]')
 if(!target)return
 const r=list[+target.dataset.n]
 if(target.dataset.ed==='view-chart')return window.open(chartAddress(parent,r),'_blank','noopener')
 if(target.dataset.ed==='edit-chart')return form(r)
 if(target.dataset.ed==='delete-chart'){
  modal('删除图表','<p>确认从本专题移除「'+e(r.title)+'」？报告原文会保留。</p>','确认删除',()=>updateChart(parent,r.id,{deleted:true}),'已删除图表')
  dlg.querySelector('[data-confirm]').classList.add('ed-remove')
 }
 if(target.dataset.ed==='visibility-chart'){
  try{updateChart(parent,r.id,{hidden:!r.hidden});drawCharts();showNotice(r.hidden?'已显示':'已隐藏')}catch(err){showNotice(err.message)}
 }
 }
}
function draw(){
 const f=typeField(tab)
 const list=scope(tab).filter(r=>{
 const searchFields=schema[tab].filter(k=>!k.includes('地址'))
 return (!q||[...searchFields.map(k=>r[k]),obj(r)?.[2]].join(' ').toLowerCase().includes(q.toLowerCase()))&&(!category||r.主要藏品分类===category)&&(!kind||r[f]===kind)&&(!state||r.状态===state)
 }).sort((a,b)=>tab===3?b.上传时间-a.上传时间:a.排序-b.排序)
 const pages=Math.max(1,Math.ceil(list.length/10));page=Math.min(page,pages)
 current=list.slice((page-1)*10,page*10)
 const counts=new Map()
 if(!parent)for(const r of db[cat()?1:5].values())if(visible(r)){const code=r[owner(root)];counts.set(code,(counts.get(code)||0)+1)}
 const filters=`<form class="filters" id="ed-search"><label>关键词<input name="q" value="${e(q)}" placeholder="${tab===root?'名称或ID':tab===5?'名称、分类、机构、ID、器型或纹饰':'名称、采集机构或ID'}"></label>${f?'<label>'+f+select('kind',options[f],kind,'全部')+'</label>':''}${tab===0?'<label>主要藏品分类'+select('category',catalogCategories,category,'全部')+'</label>':''}<label>状态${select('state',options.状态,state,'全部')}</label><button class="button primary">查询</button>${button('重置','reset','','button')}${tab===0?button('轮播管理','banner','','button'):''}</form>`
 const h=[...heads[tab].split(' '),'状态','操作']
 const body=current.map((r,i)=>displayRow(r,i,counts))
 document.querySelector('#ed-panel').classList.toggle('ed-pieces',tab===5)
 document.querySelector('#ed-panel').innerHTML=filters+`<div class="section-head"><strong>${tables[tab]?.name||titles[tab]}　${fmt(list.length)} 条</strong></div>`+(list.length?table(h,body):'<div class="empty">暂无符合条件的记录</div>')+`<div class="ed-foot">${page>1?button('上一页','prev','','button'):''}第 ${page} / ${pages} 页${page<pages?button('下一页','next','','button'):''}</div>`
 document.querySelector('#ed-search').onsubmit=ev=>{ev.preventDefault();const data=new FormData(ev.target);q=data.get('q').trim();kind=data.get('kind');category=data.get('category')||'';state=data.get('state');page=1;draw()}
}
function check(i,r,find=lookup){
 const missing=req(i).filter(k=>!r[k]?.trim())
 if(missing.length)throw Error('请填写'+missing.join('、'))
 for(const f of schema[i]){
 if(f!=='专题类型'&&options[f]&&r[f]&&!options[f].includes(r[f]))throw Error(f+'不在可选范围内')
 if(f==='专题报告地址'){if(r[f]&&r[f]!=='research/hongzhi-report.pdf'&&!/^https?:\/\/[^\s]+$/i.test(r[f]))throw Error('请填写有效的专题报告地址');continue}
 if(f.includes('地址')&&r[f]&&!r[f].split('\n').every(s=>/^(https?:\/\/|research\/(media|pages)\/|data:image\/(png|jpeg|webp);base64,)/i.test(s)))throw Error('请检查'+f)
 }
 if(i===1&&!/^\d+$/.test(r.排序))throw Error('排序应为非负整数')
 if(i===1&&!find(0,r.图录ID))throw Error('图录ID不存在')
 if(i>3&&!find(3,r.专题ID))throw Error('专题ID不存在')
 if('采集机构' in r&&!obj(r))throw Error('采集机构与藏品ID无法匹配，请核对两个字段')
 if(i===0&&find(0,r.图录ID)&&find(0,r.图录ID).图录类型!==r.图录类型)throw Error('已有图录不可更换类型')
}
function moveItem(r){
 const list=scope(1).sort((a,b)=>a.排序-b.排序)
 const from=list.indexOf(r)
 modal('调整藏品顺序',item(obj(r)?.[2]||r.藏品ID,r.采集机构+'　'+r.藏品ID)+`<label>移动到第几位<input type="number" min="1" max="${list.length}" name="排序" required value="${from+1}"></label><small>共 ${list.length} 件，含隐藏藏品。</small>`,'保存',data=>{
 const to=Number(data.get('排序'))-1
 list.splice(from,1);list.splice(to,0,r)
 const edits=[]
 list.forEach((row,index)=>{if(+row.排序!==index+1)edits.push([1,{...row,排序:String(index+1)}])})
 save(edits)
 if(!state&&!q)page=Math.floor(to/10)+1
 })
}
function modal(title,body,confirm,submit,message='已保存'){
 dlg.innerHTML=`<form><div class="dialog-head"><h2>${e(title)}</h2>${button('关闭','close')}</div><div class="dialog-body">${body}<p class="form-error" role="alert"></p></div><div class="dialog-foot">${button('取消','close','','button')}<button class="button primary" data-confirm>${confirm}</button></div></form>`
 dlg.setAttribute('aria-label',title)
 const editor=dlg.querySelector('form')
 editor.onsubmit=async ev=>{
  ev.preventDefault()
  const confirmButton=editor.querySelector('[data-confirm]')
  if(confirmButton.disabled)return
  confirmButton.disabled=true
  try{
   await submit(new FormData(editor))
   if(dlg.open&&dlg.contains(editor)){dlg.close();render();showNotice(message)}
  }catch(err){if(dlg.contains(editor))error(err)}
  finally{confirmButton.disabled=false}
 }
 dlg.querySelectorAll('[data-ed=close]').forEach(b=>b.onclick=()=>dlg.close())
 dlg.showModal()
}
function error(err){const el=dlg.querySelector('.form-error');el.textContent=err.message;el.scrollIntoView({block:'nearest'})}
function removeLink(r){
 const title=lookup(0,parent).图录名称
 const name=obj(r)?.[2]||r.藏品ID
 const body=`<p>确定从「${e(title)}」中删除「${e(name)}」吗？</p>
 <p class="ed-hint">${e(r.采集机构)}　${e(r.藏品ID)}</p>
 <p class="muted">仅移除当前图录中的关联，保留馆藏资料和其他图录中的记录。</p>`
 modal('删除图录藏品',body,'确认删除',()=>save([[1,r,undefined,true]]),'已从当前图录删除')
 dlg.querySelector('[data-confirm]').classList.add('ed-remove')
 dlg.querySelector('.dialog-foot [data-ed=close]').focus()
}
function edit(i,orig){
 if(i===1&&orig)return
 const m=tables[i]
 const locked=!!orig
 const init=orig||{...(i===0?{主要藏品分类:'综合'}:{}),[owner(i)]:parent,状态:'显示',排序:String(scope(i).length+1),...(typeField(i)?{[typeField(i)]:options[typeField(i)][0]}:{})}
 const control=f=>{
 let v=init[f]||'',fixed=(parent&&f===owner(i))||(locked&&(m.keys.includes(f)||i===root&&f===typeField(i)))
 let choices=options[f]
 if(f==='主要藏品分类')return '<label><span>主要藏品分类</span>'+select(f,catalogCategories,v,'')+'</label>'
 if(f==='采集机构')choices=providers
 if(f==='专题类型')choices=null
 const long=/说明|地址|简介|扩展字段/.test(f)
 const upload=f==='封面图片地址'
 let el=fixed?`<input name="${f}" readonly value="${e(v)}">`:choices?select(f,choices,v,choices.includes('')?'未设置':'请选择'):long?`<textarea name="${f}" rows="${f==='正文'?9:2}">${e(v)}</textarea>`:`<input name="${f}" value="${e(v)}" autocomplete="off">`
 if(f==='分布研究字段')return `<fieldset class="wide ed-dimensions"><legend>分布研究字段</legend>${dimensions.map(d=>`<label><input type="checkbox" name="分布研究字段" value="${d}" ${v.split('；').includes(d)?'checked':''}>${d}</label>`).join('')}</fieldset>`
 if(f==='专题类型')el=`<input name="专题类型" list="ed-types" value="${e(v)}"><datalist id="ed-types">${options.专题类型.map(t=>'<option value="'+e(t)+'"></option>').join('')}</datalist>`
 if(f==='是否banner')return `<label class="ed-binary"><span>是否Banner</span><span><input type="checkbox" name="是否banner" value="是" ${v==='是'?'checked':''}>是</span></label>`
 if(f==='关联图书ID')el=`<input name="关联图书ID" value="${e(v)}" type="text" placeholder="输入图书ID" autocomplete="off">`
 if(f==='专题报告地址')el=`<input name="专题报告地址" value="${e(v)}" placeholder="填写报告链接，也可在报告列表中上传 PDF">`
 if(f==='所在章节/页码')el=`<input name="所在章节/页码" placeholder="如 第三章 / 18-20" value="${e(v)}">`
 if(f==='尺寸')el=`<input name="尺寸" value="${e(v)}" placeholder="填写尺寸及单位">`
 if(upload)el=`<div class="ed-upload">${img(v)}<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="${f}"></div>`+el
 return `<label class="${long||(i===5&&(f===owner(i)||f==='所在章节/页码'))?'wide':''}"><span>${f}${req(i).includes(f)?'<em> *</em>':''}</span>${el}</label>`+(f==='藏品ID'?'<div class="wide ed-match"></div>':'')
 }
 const fields=i===1?['采集机构','藏品ID']:schema[i]
 modal((orig?'编辑':'新增')+m.name,'<div class="ed-form">'+fields.map(control).join('')+'</div>','保存',data=>{
 const r={...orig,...Object.fromEntries(fields.map(f=>[f,String(data.get(f)??'').trim()]))}
 if(i===0){
 r.轮播位置=r.是否banner==='是'?(orig?.轮播位置||''):''
 if(!orig)r.排序=String(db[0].size+1)
 }
 if(i===3){
 if(!orig)r.上传时间=Date.now()
 r.分布研究字段=data.getAll('分布研究字段').join('；')
 }
 if(i===5&&!orig)r.排序=String(scope(i).length+1)
 if(i===1){
   r.图录ID=parent
   r.状态='显示'
   r.排序=String(scope(1).reduce((n,row)=>Math.max(n,Number(row.排序)||0),0)+1)
   const existing=db[1].get(id(1,r))
   if(existing)throw Error(visible(existing)?'该藏品已在当前图录中。':'该藏品已添加并隐藏，请在列表中切换为显示。')
 }
 check(i,r)
 if(!locked&&db[i].has(id(i,r)))throw Error('当前范围已有相同记录，请直接编辑已有记录')
 save([[i,r]])
 })
 const form=dlg.querySelector('form')
 if(m.fields.includes('藏品ID')){
 const result=form.querySelector('.ed-match')
 function match(){
 const provider=form.elements['采集机构'].value,oid=form.elements['藏品ID'].value.trim()
 const found=master.get(key([provider,oid]))
 const holding=form.elements['收藏机构']
 if(holding&&!locked)holding.value=found?.[5]||''
 result.innerHTML=found?item(found[2],found[5]+'　馆藏编号 '+found[3],found[4]?picURL(found[4]):''):provider&&oid?'未找到对应藏品，请核对采集机构和藏品ID。':'选择采集机构并输入完整藏品ID，保留前导零。'
 }
 form.elements['采集机构'].onchange=match;form.elements['藏品ID'].oninput=match;match()
 }
 form.querySelectorAll('[data-upload]').forEach(el=>el.onchange=async()=>{
 const f=el.files[0];if(!f)return
 const b=form.querySelector('[data-confirm]');b.disabled=true
 try{
 if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error('请选择 JPG、PNG 或 WebP 图片')
 const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('读取失败'));reader.readAsDataURL(f)})
 form.elements[el.dataset.upload].value=data
 el.parentNode.firstElementChild.outerHTML=img(data)
 }catch(err){error(err)}finally{b.disabled=false}
 })
}
const picURL=f=>'research/media/'+f
function banners(){
 const list=rows(0).filter(visible).filter(r=>r.封面图片地址||r.是否banner)
 const available=list.filter(r=>r.是否banner==='是').sort((a,b)=>(+a.轮播位置||99)-(+b.轮播位置||99))
 const slots=Array.from({length:5},(_,j)=>available[j])
 const choices=list.map(r=>[r.图录ID,r.图录名称+' / '+r.收藏机构+' / '+r.图录ID.slice(0,6)])
 modal('策展选读轮播管理',slots.map((r,j)=>`<div class="ed-slot">${img(r?.封面图片地址)}<label>第 ${j+1} 位${select('pos'+j,choices,r?.图录ID,'暂不展示')}</label></div>`).join(''),'保存轮播',data=>{
 const picked=slots.map((_,j)=>data.get('pos'+j))
 const ids=picked.filter(Boolean)
 if(new Set(ids).size!==ids.length)throw Error('同一图录只能占用一个轮播位置')
 const entries=list.filter(r=>slots.includes(r)||ids.includes(r.图录ID)).map(r=>[0,{...r,是否banner:ids.includes(r.图录ID)?'是':'',轮播位置:String(picked.indexOf(r.图录ID)+1||'')}]).filter(([,r])=>{const old=lookup(0,r.图录ID);return old.轮播位置!==r.轮播位置||old.是否banner!==r.是否banner})
 save(entries)
 })
 dlg.querySelectorAll('select').forEach(s=>s.onchange=()=>{let r=lookup(0,s.value);s.closest('.ed-slot').firstElementChild.outerHTML=img(r?.封面图片地址)})
}
content.addEventListener('click',ev=>{
 const target=ev.target.closest('[data-ed]');if(!target)return
 const {ed,n}=target.dataset,r=current[+n]
 try{
 switch(ed){
 case 'reset':reset();return draw()
 case 'next':case 'prev':page+=ed==='next'?1:-1;draw();return window.scrollTo(0,0)
 case 'manage':location.hash=url(cat()?1:5,r[owner(root)]);return
 case 'new':return edit(tab)

 case 'edit':return edit(tab,r)
 case 'remove':if(tab===1&&r)return removeLink(r);return
 case 'order':if(tab===1&&r)return moveItem(r);return
 case 'toggle':{const updated={...r,状态:visible(r)?'隐藏':'显示'};save([[tab,updated]]);draw();return showNotice('已'+updated.状态)}
 case 'banner':return banners()



 }
 }catch(err){showNotice(err.message)}
})
return {render}
}


