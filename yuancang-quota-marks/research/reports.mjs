export const dateText=time=>time?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(new Date(time)):'—'
const bundled={id:'hongzhi',topic:'HZ',title:'大明弘治年制款瓷器研究报告',name:'大明弘治年制款瓷器研究报告.pdf',size:8434365,uploaded:1797487603014,url:'research/hongzhi-report.pdf'}
let handle
function database(){
 if(!handle)handle=new Promise((resolve,reject)=>{
 const request=indexedDB.open('yuancang.editorial.reports.v1',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('reports',{keyPath:'id'}).createIndex('topic','topic')
 request.onsuccess=()=>resolve(request.result)
 request.onerror=()=>reject(Error('无法使用浏览器存储，请检查网站数据权限。'))
 })
 return handle
}
async function run(mode,fn){
 const db=await database()
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('reports',mode)
 const request=fn(tx.objectStore('reports'))
 tx.oncomplete=()=>resolve(request.result)
 tx.onabort=()=>reject(Error('报告未保存，请检查浏览器存储空间。'))
 })
}
export function reportPanel({panel,topic,e,button,table,modal,dlg,record,setAddress}){
 const urls=[]
 const revoke=()=>urls.splice(0).forEach(u=>URL.revokeObjectURL(u))
 const observer=new MutationObserver(()=>{if(!panel.isConnected){revoke();observer.disconnect()}})
 observer.observe(panel.closest('main'),{childList:true})
 async function draw(){
 const list=await run('readonly',s=>s.index('topic').getAll(topic))
 if(!panel.isConnected)return
 const link=record.专题报告地址
 if(link==='research/hongzhi-report.pdf')list.push({...bundled,linked:true})
 else if(link&&/^https?:\/\//i.test(link))list.push({linked:true,title:record.专题名称,name:link,url:link,uploaded:record.上传时间})
 const rows=list.filter(r=>!r.removed).sort((a,b)=>b.uploaded-a.uploaded)
 const body=rows.map((r,j)=>{
 const url=r.url||URL.createObjectURL(r.file)
 if(!r.url)urls.push(url)
 return [`<div class="ed-entry"><span class="ed-pdf">PDF</span><div><strong>${e(r.title)}</strong><small>${e(r.name)}</small></div></div>`,
 !r.size?'—':r.size>=1048576?(r.size/1048576).toFixed(2)+' MB':Math.ceil(r.size/1024)+' KB',
 dateText(r.uploaded),
 `<a class="text-btn" href="${url}" target="_blank" rel="noopener">查看</a><a class="text-btn" href="${url}" download="${e(r.name)}">下载</a>`+button('删除','remove-report',j,'text-btn danger')]
 })
 panel.innerHTML=`<div class="section-head"><strong>报告列表　${rows.length} 份</strong><small>上传的 PDF 保存在当前浏览器</small></div>`+(rows.length?table(['报告名称','文件大小','上传时间','操作'],body):'<div class="empty"><h3>暂无报告</h3><p>可上传 PDF，或在专题编辑中填写报告地址。</p></div>')
 panel.querySelectorAll('[data-ed=remove-report]').forEach(b=>b.onclick=()=>{
 const r=rows[+b.dataset.n]
 modal('删除报告','<p>确定删除「'+e(r.title)+'」吗？逐件图录和页码将保留。</p>','确认删除',()=>r.linked?setAddress(''):run('readwrite',s=>s.delete(r.id)),'报告已删除')
 dlg.querySelector('[data-confirm]').classList.add('ed-remove')
 dlg.querySelector('.dialog-foot [data-ed=close]').focus()
 })
 }
 panel.innerHTML='<div class="empty">正在读取报告…</div>'
 draw().catch(err=>{panel.innerHTML='<div class="empty">'+e(err.message)+'</div>'})
 const upload=panel.closest('.ed').querySelector('[data-ed=upload-report]')
 upload.onclick=()=>{
 modal('上传报告 PDF','<label>报告文件<input type="file" name="file" accept=".pdf,application/pdf" required></label><label>报告名称<input name="title" maxlength="200" placeholder="默认使用文件名"></label><p class="muted">每次保存一份 PDF，已有报告将保留。文件仅保存在当前浏览器。</p>','保存报告',async data=>{
 const file=data.get('file')
 if(!file?.size||!file.name.toLowerCase().endsWith('.pdf')||!(await file.slice(0,1024).text()).includes('%PDF-'))throw Error('请选择有效的 PDF 文件。')
 const title=String(data.get('title')).trim()||file.name.slice(0,-4)
 await run('readwrite',s=>s.add({id:crypto.randomUUID(),topic,title,name:file.name,size:file.size,uploaded:Date.now(),file:file.slice(0,file.size,'application/pdf')}))
 },'报告已保存')
 const file=dlg.querySelector('[name=file]'),title=dlg.querySelector('[name=title]')
 let suggested=''
 file.onchange=()=>{const next=file.files[0]?.name.replace(/\.pdf$/i,'')||'';if(!title.value||title.value===suggested)title.value=next;suggested=next}
 }
}

