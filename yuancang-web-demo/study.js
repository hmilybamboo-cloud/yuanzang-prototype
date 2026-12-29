;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const lib=discovery,subjects={motifs:'陶瓷纹饰库',painting:'画谱',writing:'书谱',shapes:'陶瓷器型谱',feet:'胎底特征库'}
const crop=(src,box)=>{const [x,y,w,h]=box;return `<span class="pc-crop"><img alt="图像局部" loading="lazy" src="${e(src)}" style="width:${100/w}%;height:${100/h}%;left:${-100*x/w}%;top:${-100*y/h}%"></span>`}
let showing=[]
for(let [p,title] of Object.entries(subjects))pages[p]=()=>{
 let s=state(),isFoot=p==='feet',isShape=p==='shapes',filters=[],rows=[],intro='',tools='',tree=''
 let add=(k,label,values)=>filters.push([k,label,values])
 if(isFoot||isShape){
  if(isFoot){
   let mode=s.tab||'按特征'
   tools=tabs(['按特征','按窑口','按年代'])+tabs(['按特征图浏览','按藏品浏览'],'view')
   rows=clay.foot.flatMap(x=>{let w=find(x.parent),base={key:x.parent,title:x.title,src:w.base,no:x.accession,period:x.period,era:x.section,kiln:x.kiln,mus:x.museum,shape:w.form,desc:x.date,full:w.base,group:x.dynasty};return x.shots.map(shot=>({...base,box:shot.box,features:shot.tags,desc:shot.label}))})
   add('features','特征',uniq(rows.flatMap(r=>r.features)));add('kiln','窑口');add('era','年代分区');add('period','断代');add('mus','馆藏机构');add('shape','器型')
   let name=mode==='按窑口'?'kiln':mode==='按年代'?'era':'features'
   tree=uniq(rows.flatMap(x=>x[name])).map(k=>a(e(k),'filterPick',name+'|'+k,s[name]===k?'active small':'small')).join('')
   intro=Object.values(clay.defs).find(x=>x.name===s.features)?.definition||'点选局部查看整底定位，可选择两件馆藏并排对读。'
  }else{
   rows=clay.items.map(x=>{let w=find(x.id),f=clay.forms.find(f=>f.id===x.form);return {key:x.id,title:x.title,src:w.image,no:x.accession,period:x.period,era:w.period?.slice(0,1),family:f.family,shape:f.name,mus:x.museum,alias:f.aliases,desc:f.rule,base:w.base?'有胎底图':'仅器照'}})
   add('family','器型大类');add('shape','器型');add('period','年代');add('mus','馆藏机构');add('base','关联资料')
   intro=clay.forms.find(x=>x.name===s.shape)?.rule||'从轮廓和比例查找器型，可按别名、器名或馆藏号检索。'
   tree=uniq(rows.map(x=>x.family)).map(k=>a(e(k),'filterPick','family|'+k,s.family===k?'active small':'small')).join('')
  }
 }else{
  let config=lib.themeConfigs[p];intro=config.intro
  rows=lib.fragments.filter(f=>f.theme===p).map(f=>{let w=lib.arts[f.art];return {...lib.fragmentMeta(f),title:f.title,group:f.group,key:w.url.split('/').pop(),src:w.image,box:f.box,period:w.period,author:w.author,desc:f.tags,name:w.title,no:w.accession}})
  add('group',config.filters[1]);if(p==='painting'){add('major','画面大类',lib.paintingTree.map(x=>x.name));tree=lib.paintingTree.map(x=>`<details ${x.name===s.major?'open':''}><summary>${x.name}</summary>${x.children.map(c=>a(e(c.name),'tree',x.name+'|'+c.name,'text small')).join('')}</details>`).join('');if(s.minor)tools=group(a(e(s.major+' / '+s.minor)+' ×','tree','|','soft small'))}
  if(p==='writing')add('script','书体',lib.scripts)
  for(let x of lib.filterSchemas[p]||[{key:'period',label:'朝代'}])add(x.key,x.label,x.options)
 }
 let visible=rows.filter(r=>(!s.object||s.object===r.key)&&match(Object.values(r).join(' '))&&filters.every(([k])=>!s[k]||[].concat(r[k]).includes(s[k]))&&(!s.minor||s.minor===r.minor))
 if(s.mode==='时间轴')visible.sort((x,y)=>['汉','唐','宋','元','明','清','其他'].indexOf(PC.china(x.period))-['汉','唐','宋','元','明','清','其他'].indexOf(PC.china(y.period)))
 let count=visible.length,objects=uniq(visible.map(r=>r.key))
 if(isFoot&&s.view==='按藏品浏览')visible=objects.map(key=>{
 let parts=visible.filter(r=>r.key===key)
 return {...parts[0],box:null,parts,desc:parts.length+' 处匹配细节',features:uniq(parts.flatMap(r=>r.features))}
 })
 PC.remember(objects.map(find).filter(Boolean),title)
 showing=visible
 let side=panel(filters.map(([k,label,opts])=>filter(label,k,opts||rows.flatMap(x=>x[k]))).join('')+a('重置筛选','reset','','soft'),'pc-side')
 return wrap(title,group(s.object?a(e(find(s.object)?.title)+' ×','filterPick','object|'+s.object,'small soft'):'',tools,tabs(['图片墙','时间轴'],'mode'))+(tree?`<div class="pc-tree">${tree}</div>`:'')+`<div class="pc-results">${side}<div>${section(isFoot?objects.length+' 件藏品 · '+count+' 处特征':'共 '+visible.length+' 幅',search('名称、特征、作者或馆藏号'))}${visible.length?grid(visible.slice(0,s.limit).map((r,i)=>`<article class="card pc-tile"><button data-pc="shot" data-v="${i}">${r.box?crop(r.src,r.box):thumb(r.src,r.title)}<span><small>${r.parts?r.parts.length+' 处特征 · ':''}${e(r.period)} · ${e(r.shape||r.group)}</small><strong>${e(r.title)}</strong><small>${e(r.features?.join(' · ')||r.mus||r.desc)}</small></span></button>${group(PC.trayButton(r.key,r.full?1:0),link('关联藏品','detail',r.key,'text small'))}</article>`),s.mode==='时间轴'?'pc-listview':'four')+more(visible.length):none()}</div></div>`,intro,link('查看对比','pairs','','soft'))
}
actions.tree=v=>{let [major,minor]=v.split('|');Object.assign(state(),{major,minor});render()}
actions.filterPick=v=>{let [k,x]=v.split('|');state()[k]=state()[k]===x?'':x;render()}
actions.shot=arg=>{let [v,j]=String(arg).split('|'),obj=showing[+v],r=j!==undefined?obj?.parts?.[+j]:obj;if(!r)return;let box=r.box||[0,0,1,1];ask('图像对读　'+(+v+1)+' / '+showing.length,`<div class="pc-split"><div>${r.box?crop(r.src,r.box):thumb(r.src)}${a('放大图像','zoom',r.src,'small')}</div><div><h2>${e(r.title)}</h2><p>${e(r.desc)}</p><p>${e(r.features?.join(' · '))}</p><div class="pc-location">${thumb(r.src)}<i style="left:${box[0]*100}%;top:${box[1]*100}%;width:${box[2]*100}%;height:${box[3]*100}%"></i></div>${kv('馆藏编号',e(r.no))}${obj.parts?group(a('整底','shot',v,'small '+(j==null?'active':'')),...obj.parts.map((part,i)=>a(e(part.desc||('局部 '+(i+1))),'shot',v+'|'+i,'small '+(i===Number(j)?'active':'')))):''}</div></div>`,group(+v?a('上一张','shot',+v-1):'',+v<showing.length-1?a('下一张','shot',+v+1):'',a('标记细节','pinNew',r.key+'|'+(r.full?1:0)),PC.trayButton(r.key,r.full?1:0),link('查看关联藏品','detail',r.key,'primary')),true)}
const img=n=>n?'../yuancang-quota-marks/research/media/'+n:'',gBy=k=>atlas.groups.find(g=>g.g===k)
const cap=20
pages.catalog=()=>{let s=state(),groups=atlas.groups.filter(x=>(!s.kind||x.kind===s.kind)&&(!s.m||x.m===s.m)&&match([x.title,x.m,x.q,x.kind]));return wrap('收藏图录',group(filter('类型','kind',['书籍','展览','旧藏']),filter('机构','m',atlas.groups.map(g=>g.m)),a('清除条件','reset','','small'))+section(`共 ${groups.length} 部`,search('图录名称、展览或机构'))+(groups.length?grid(groups.slice(0,s.limit).map(g=>tile({image:img(g.cover),title:g.title,period:g.kind+' · '+g.ids.length+' 件'},'visit','volume/'+g.g,g.m+' · '+g.q)),'four')+more(groups.length):none()),'从展览、书籍和旧藏，追索器物之间的关联。',link('AI 收藏研报','reports'))}
const pay=(msg='订阅会员后可查看完整资料')=>panel(group(`<p>${e(msg)}</p>`,a('查看会员套餐','subscribe','','primary small')))
const objectAt=i=>atlas.objects[i]
pages.volume=()=>{let g=gBy(id());if(!g)return pages.catalog();let s=state(),arr=g.ids.filter(i=>match(objectAt(i).slice(0,5))&&(!s.cat||s.cat===objectAt(i)[2])),list=member()?arr:arr.filter(i=>g.ids.indexOf(i)<cap)
return wrap(g.title,group(star(g.title,path(),img(g.cover)),share(),a('加入专题','collect',path()),link('关联图书','library'),link('关联研报','reports'))+section('收录 '+g.ids.length+' 件',search('搜索器名、年代或编号'))+group(filter('分类','cat',g.ids.map(i=>objectAt(i)[2])),a('清空','reset','','text'))+(!member()?pay('普通用户可预览本图录前 20 件，会员可浏览全部并查看详情。'):'')+(list.length?grid(list.slice(0,s.limit).map(i=>{let [title,no,type,period,,pic]=objectAt(i);return tile({title,period:period||type,image:img(pic)},'catalogItem',i+'|'+g.g,no)}),'four')+more(list.length):none()),g.kind+' · '+g.m+' · '+g.q,'',[['catalog','收藏图录']])}
actions.catalogItem=v=>{if(gate(()=>actions.catalogItem(v),true,'订阅会员可查看图录藏品详情。'))go('catalogItem',v.replace('|','~'))}
pages.catalogItem=()=>{if(!member())return wrap('图录藏品',pay());let [i,k]=id().split('~'),o=objectAt(i);if(!o)return pages.catalog();let [title,no,type,period,year,pic,key,gs]=o,w=find('r'+key);return wrap(title,`<div class="pc-split">${panel(pic?`${thumb(img(pic))}${a('放大','zoom',img(pic))}`:'此件暂无器照')}${panel(kv('馆藏编号',e(no))+kv('类别',e(type))+kv('年代',e([period,year].join(' ')))+kv('来源',e(gBy(k)?.m))+group(w?link('关联藏品','detail',w.id):'',star(title,path(),img(pic)),a('写笔记','noteRef',path()))+section('相关图录')+gs.map(key=>gBy(key)?link(e(gBy(key).title),'volume',key,'text'):'').join(''))}</div>`,'',link('返回图录','volume',k),[['catalog','收藏图录']])}
const C=chartData,subjectsR={HZ:{name:'大明弘治年制款瓷器研究报告',dir:'pages',n:atlas.pages.length,toc:atlas.pages.map((x,i)=>[i+1,x[1]]),topics:[[8,'花果与填彩'],[15,'双圈六字款'],[18,'后仿与断代']]},MK:{name:'明清陶瓷帝王款识鉴定',dir:'guide-pages',n:C.manualPDF.total,toc:[[1,'封面'],...C.chapters.map((x,i)=>[C.manualPDF.starts[i],x[0]])],topics:[[45,'弘治朝款识'],[46,'双圈与年款'],[170,'寄托款与仿款']]}}
const source=(k,p)=>`../yuancang-quota-marks/research/${subjectsR[k].dir}/${p}.jpg`,records=k=>k==='MK'?atlas.records.filter(x=>['007626','010258','016398','016889','002655','002657'].includes(x.key)):atlas.records
pages.reports=()=>wrap('AI 收藏研报',`<div class="pc-split">${Object.entries(subjectsR).map(([k,r])=>panel(`<a href="#report/${k}" class="pc-report">${thumb(source(k,1))}<div>${tag(k==='HZ'?'馆藏研究':'款识鉴定手册')}<h2>${r.name}</h2><p>${r.n} 页 · ${C.chartList(k).length} 幅图表</p><p>${r.topics.map(x=>x[1]).join('　')}</p></div></a>`)).join('')}</div>`,'按章节阅读，结合专题图表和逐件图录核对器物。')
pages.report=()=>{let k=id(),r=subjectsR[k];if(!r)return pages.reports();let pos=account.readPositions[k]||1
return wrap(r.name,`<div class="pc-split">${panel(`${thumb(source(k,1),'','pc-cover')}${group(a(pos===1?'开始阅读':'继续阅读 · 第 '+pos+' 页','read',k+'~'+pos,'primary'),star(r.name,path(),source(k,1)),share())}`)}${panel(section('研究工具')+group(link('样本分布','distribution',k),link('专题图表','charts',k),link('逐件图录','study',k),k==='MK'?link('款识速查表','lookup',k):'')+section('专题选读')+group(...r.topics.map(([n,t])=>a(t,'read',k+'~'+n,'soft')))+section('章节目录')+`<div class="pc-toc">${toc(k)}</div>`)}</div>`,`${r.n} 页 · ${member()?'完整阅读':'可试读前 10 页'}`,'',[['reports','AI 收藏研报']])}
const toc=(k,p)=>subjectsR[k].toc.map(([n,t])=>a(n+'　'+e(t),'read',k+'~'+n,p===n?'active':'text')).join('')
actions.read=v=>{let [k,n]=v.split('~');if(!subjectsR[k])return;n=Math.max(1,Math.min(subjectsR[k].n,Math.trunc(+n)||1));if(gate(()=>actions.read(v),n>10,'普通用户可试读每份研报的前 10 页。'))go('reader',k+'~'+n)}
const displayTable=rows=>`<div class="pc-table"><table>${rows.map(r=>`<tr>${r.map(x=>`<td>${e(Array.isArray(x)?x[0]:x)}</td>`).join('')}</tr>`).join('')}</table></div>`
pages.reader=()=>{let [k,n]=id().split('~'),r=subjectsR[k],p=Number(n);if(!r||!Number.isInteger(p)||p<1||p>r.n)return pages.reports();if(!member()&&p>10)return wrap(r.name,pay('仅可试读前 10 页。'));account.readPositions[k]=p;PC.reading(path(),r.name,'第 '+p+' 页',source(k,p));return wrap(r.name,`<div class="pc-reader">${panel(toc(k,p),'pc-toc')}<div><form class="pc-line pc-controls" data-form="jump">${p>1?a('上一页','readerPrev'):''}${input('page',p,'','number',`min="1" max="${r.n}" aria-label="页码"`)} / ${r.n}${submit('跳转')}${p<r.n?a('下一页','readerNext'):''}${a('缩小','scale','-1')}${a('放大','scale','1')}${a('标记','pinRef',path())}${a('摘录笔记','noteRef',path())}</form><div class="pc-paper">${thumb(source(k,p),r.name+' 第 '+p+' 页')}</div></div></div>`,'',link('研报目录','report',k))}
forms.jump=d=>actions.read(id().split('~')[0]+'~'+d.page)
actions.readerNext=()=>forms.jump({page:+id().split('~')[1]+1});actions.readerPrev=()=>forms.jump({page:+id().split('~')[1]-1})
actions.scale=v=>{let x=$('.pc-paper img');x.style.width=Math.min(300,Math.max(60,(parseInt(x.style.width)||100)+Number(v)*20))+'%'}
pages.lookup=()=>wrap('款识速查表',panel(displayTable(C.chapters[0][1].find(x=>x[0]==='table')[1])),'十六种主体款识及五种补充款识',link('返回手册','report','MK'))
pages.charts=()=>wrap('专题图表',grid(C.chartList(id()).map(x=>panel(`<h3>${e(x.title)}</h3><p>${e(C.chartSource(id(),x))}</p>`+a('图表详情','openChart',id()+'~'+x.id,'soft'))),'three'),'',link('返回研报','report',id()))
actions.openChart=v=>{if(gate(()=>actions.openChart(v),true,'专题图表详情为会员权益。'))go('chart',v)}
pages.chart=()=>{let [k,c]=id().split('~'),x=C.chartList(k).find(x=>x.id===c);if(!x)return pages.reports();return wrap(x.title,member()?panel((x.rows?displayTable(x.rows):C.chartArt(x,e))+`<p>${e(x.caption||x.desc||'')}</p>`+a('定位报告原页','read',k+'~'+(C.manualPDF.tables[c]||x.no))):pay(),C.chartSource(k,x),link('全部图表','charts',k))}
pages.distribution=()=>{let k=id(),s=state(),key=s.tab||'机构',prop={机构:'mus',器型:'shape',釉彩:'style',纹饰:'motif',年代:'date'}[key],arr=records(k).filter(x=>k==='MK'||x.tier==='A'),counts={};for(let r of arr){let v=r[prop]||'未详';counts[v]=(counts[v]||0)+1}return wrap('样本分布',tabs(['机构','器型','釉彩','纹饰','年代'])+panel(Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([v,n])=>`<div class="pc-bar">${a(e(v),'drill',JSON.stringify([k,prop,v]),'text')}<span><i style="width:${100*n/arr.length}%"></i></span>${n} 件</div>`).join('')),arr.length+' 件样本 · 选择分组查看器物',link('研报目录','report',k))}
actions.drill=v=>{let [k,t,x]=JSON.parse(v);states.study={scope:k,q:'',limit:24,[t]:x,tier:k==='HZ'?'A':''};go('study',k)}
pages.study=()=>{let s=state(),k=id(),arr=records(k),keys=[['mus','机构'],['shape','器型'],['style','釉彩'],['motif','主纹'],['date','年代'],['tier','分组']],rows=arr.filter(x=>match([x.name,x.mark,x.id,x.mus])&&keys.every(([t])=>!s[t]||s[t]===(x[t]||'未详'))),list=member()?rows:rows.filter(x=>arr.indexOf(x)<20)
return wrap('逐件图录',group(...keys.map(([t,l])=>filter(l,t,arr.map(x=>x[t]||'未详'))),a('重置','reset'))+section('匹配 '+rows.length+' 件',search('器名、馆号或款文'))+(!member()?pay('普通用户可预览前 20 件，会员可查看详情和器物对读。'):'')+(list.length?grid(list.slice(0,s.limit).map(x=>tile({title:x.name,image:img(x.pic||x.base),period:x.id},'studyItem',x.key,x.mus)),'four')+more(list.length):none()),'可从藏品详情加入对比，切换器照与款识。',link('研报目录','report',k))}
actions.studyItem=k=>{if(gate(()=>actions.studyItem(k),true))go('detail','r'+k)}
PC.readerInfo=key=>{let [k,p]=key.split('/')[1].split('~');return {title:subjectsR[k].name+' · 第 '+p+' 页',image:source(k,p),restricted:!member()&&+p>10}}

})();
