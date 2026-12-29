;(function(){
'use strict'
const {e,now,uid,date,uniq,all,$,pages,actions,forms,hooks,changes,states,state,id,member,save,a,link,thumb,group,panel,head,section,wrap,row,grid,none,field,input,area,select,filter,submit,search,tabs,match,more,find,gallery,tile,user,data,ask,gate,resume,path,visit,invoke,star,share,store,tagged,deskNames,deskWrap,top,bottom,navs,originalHome,scrolls}=PC

const country=m=>/大都会|Metropolitan|布鲁克林|哈佛|耶鲁|克利夫兰|美国|弗利尔|波士顿|芝加哥|旧金山/.test(m)?'美国':/故宫|中國|中国|上海|南京|北京|台北|香港|天津/.test(m)?'中国':/英国|不列颠|杜伦|牛津|伦敦|维多利亚|剑桥/.test(m)?'英国':/德国|德累斯顿|柏林/.test(m)?'德国':/日本|东京|大阪/.test(m)?'日本':'未标注'
const china=x=>['近现代','清','明','元','宋','唐','隋','汉','商','周','秦','晋','辽','金','五代'].find(k=>String(x).includes(k))||'其他'
PC.china=china
const add=w=>{if(!find(w.id)){works.push(w);w.country=country(w.institution);w.type=w.type||'瓷器';w.pixels=w.pixels||0;if(w.base)galleries[w.id]=[{src:w.image,label:'整体'},{src:w.base,label:w.baseLabel||'底部'}]}}
PC.add=add
for(let lib of markLibraries)for(let x of lib.images)add({id:String(x.id),title:x.title,english:x.english,institution:x.institution,image:x.objectUrl,base:x.imageUrl,baseLabel:'款识',accession:x.number,period:lib.dynasty,source:'https://www.metmuseum.org/art/collection/search/'+x.id,pixels:820})
for(const x of clay.items){let foot=clay.foot.find(f=>f.parent===x.id),form=clay.forms.find(f=>f.id===x.form);add({id:x.id,title:x.title,english:x.orig,period:x.period||'年代待考',institution:x.museum,accession:x.accession,image:'assets/clay/'+x.imgs[0],base:foot?'assets/clay/'+foot.photo:'',form:form.name,dimensions:x.dimensions,material:x.material,desc:x.basis,kiln:foot?.kiln,meta:foot?.meta})}
for(const r of atlas.records){let img=r.pic||r.base;if(!img)continue;add({id:'r'+r.key,title:r.name,english:r.raw?.['原文名称'],period:r.date,institution:r.mus,accession:r.id,image:'../yuancang-quota-marks/research/media/'+img,base:r.pic&&r.base?'../yuancang-quota-marks/research/media/'+r.base:'',baseLabel:'款识',form:r.shape,dimensions:r.cn?.['尺寸'],desc:r.cn?.['说明 / 描述'],glaze:r.style,mark:r.mark,motif:r.motif,meta:r.raw,source:/^https?:/.test(r.link)?r.link:''})}
for(const b of discovery.books)if(!books.find(x=>x.id===b.id))books.push({...b,images:Array.from({length:b.pages},(_,i)=>`${b.id}-${i+1}.jpg`),pdf:b.id+'.pdf'})
const workByArt=k=>discovery.arts[k].url.split('/').pop()
const sample=atlas.records.filter(x=>x.base&&x.pic&&x.date?.includes('弘治'))
const wall=markLibraries.find(x=>x.reign==='弘治'&&/六|弘治年制/.test(x.title))
if(wall)for(const x of sample){if(wall.images.some(z=>z.id==='r'+x.key))continue;wall.images.push({id:'r'+x.key,markName:x.mark||wall.title,markDescription:x.note||x.cn?.['说明 / 描述'],title:x.name,institution:x.mus,number:x.id,imageUrl:find('r'+x.key).base,objectUrl:find('r'+x.key).image,features:{书体:x.mark?.includes('楷')?'楷书':'未标注',圈框:x.mark?.includes('双圈')?'双圈':'未标注',色彩:x.mark?.includes('青花')?'青花':x.style}})}
for(let [i,k] of Object.keys(activityNames).entries())for(let j=0;j<3;j++){
 let start=addDays(todayCN(),j*3),p=['北京','上海','浙江'][j],city=['北京','上海','杭州'][j],title=[['瓷器及工艺品专场征集','书画专场征集','文房清供专场征集'],['明清瓷器春拍预展','中国书画线上预展','文房器物精品预展'],['瓷器公益咨询','书画线上问鉴','文房藏品交流日']][i][j]
 activities.unshift({id:'example-'+k+j,group:k,kind:activityNames[k],title:title+'（示例）',org:'元藏研习社（演示）',place:p===city?city:p+' · '+city,province:p,city,venue:j===1?'线上会场':'文化中心二层展厅',date:start,start,end:start,mode:j===1?'online':'onsite',demo:true,note:'本条为虚拟日程，仅供体验日期与地区筛选。',registration:['请提前整理名称、尺寸及器物多角度照片。','可按展览目录浏览，留意各专场开放时间。','预约后可提交两件藏品的图像与问题。'][i]})
}
pages.home=()=>{
 let h=originalHome(),s=h.indexOf('<div class="entry-grid">'),t=h.indexOf('</section>',s)
 const groups=[['器物与书画',['marks','motifs','feet','shapes','painting','writing']],['文献与研究',['catalog','reports','archives','library','desk','community']],['活动与资讯',['consignment','preview','appraisal','news','stories']]]
 let names=Object.fromEntries(navs.flatMap(([t,p])=>typeof p==='string'?[[p,t]]:p.map(([l,k])=>[k,l])))
 return (h.slice(0,s)+`<div class="pc-directory">${groups.map(([label,keys],i)=>`<div><b>${label}</b><div>${keys.map(k=>`<a href="#${k}">${names[k]}</a>`).join('')}</div></div>`).join('')}</div>`+h.slice(t)).replace('搜索馆藏</button></form>','搜索馆藏</button><a href="#visual" class="pc-camera">以图搜图</a></form>')
}
const options={type:'分类',period:'朝代时期',country:'国家/地区',institution:'馆藏机构'},value=(w,k)=>k==='period'?china(w.period):w[k]
PC.facetValue=value
actions.clearFilters=()=>{all('[data-local]').forEach(x=>x.value='');Object.assign(state(),{filters:{},quality:'',limit:24});render()}
actions.unfilter=v=>{let [k,t]=v.split('|');state().filters[k]=state().filters[k].filter(y=>y!==t);render()}
changes.facet=x=>{let f=state().filters,k=x.dataset.key;f[k]=x.checked?uniq([...(f[k]||[]),x.value]):(f[k]||[]).filter(y=>y!==x.value);state().limit=24;render()}
changes.quality=x=>{state().quality=x.value;state().limit=24;render()}
document.addEventListener('input',ev=>{if(ev.target.dataset.local)for(let l of all('label',ev.target.parentNode))l.hidden=!match(l.textContent,ev.target.value)})
document.addEventListener('toggle',ev=>{let k=ev.target.dataset.fold;if(!k||!ev.target.isConnected)return;let s=state();s.closed=(s.closed||[]).filter(x=>x!==k);if(!ev.target.open)s.closed.push(k)},true)
for(let name of ['global-search','home-search','collection-search'])forms[name]=d=>{delete scrolls.collections;account.query=d.q.trim();if(name!=='collection-search')delete states.collections;else state().limit=24;PC.log?.('全球馆藏',account.query,'collections',{filters:{filters:structuredClone(state('collections').filters||{}),quality:state('collections').quality||''}});save();go('collections')}
actions.reset=()=>{if(ui.page==='collections'){account.query='';save()}delete states[ui.page];render()}
const oldArchive=archivesPage
pages.archives=oldArchive
forms['archive-search']=d=>{ui.archiveQuery=d.q.trim();PC.log?.('宫廷档案',ui.archiveQuery,'archives');render()}
pages.archiveDetail=()=>archiveDetail().replace('示例正文：此处用于演示档案的文字阅读和字段排版，具体内容接入已授权档案后展示。',({a1:'陈设清册节录（演示拟文）　东次间案上陈青花瓶一对，配紫檀座二件。照样绘图，交木作核其高下。',a2:'烧造清单节录（演示拟文）　呈览白釉碗样二件，奉交照式另烧。碗口、圈足及底款另附图样，俟烧成送验。',a3:'领用账目节录（演示拟文）　库中领青花盘四件、白瓷盏六件。交值事逐件点验，登记器名、件数与收领日期。'})[id()]||'')
pages.event=()=>{let x=activities.find(x=>x.id===id());if(!x||x.availability==='withdrawn')return wrap('活动已下架',link('查看活动','consignment'));let saved=account.activitySaved.includes(x.id);return wrap(x.title,`<div class="pc-split">${panel(section('活动安排')+[['主办机构',x.org],['活动日期',x.date],['举办地点',x.venue||x.place],['参与方式',x.mode==='online'?'线上':'现场'],['参与说明',x.registration],['业务联系',x.contact],['来源',x.source],['费用',x.fee]].filter(x=>x[1]).map(([k,v])=>kv(k,k==='来源'&&/^https?:/.test(v)?`<a target="_blank" rel="noopener" href="${e(v)}">查看原公告</a>`:e(v))).join(''))}${panel(section('活动介绍')+`<p>${e(x.note||x.description||x.title)}</p>`+section('同类活动')+activities.filter(y=>y.group===x.group&&y.id!==x.id).slice(0,3).map(y=>link(e(y.title),'event',y.id,'text')).join(''))}</div>`,eventStatus(x,todayCN())+' · '+x.place,group(a(saved?'已收藏':'收藏活动','eventStar','','soft'),share(),link('返回列表',x.group)),[[x.group,activityNames[x.group]]])}
actions.eventStar=()=>{if(gate(actions.eventStar))toggle(account.activitySaved,id())}
pages.book=()=>book()
pages.stories=()=>wrap('图文与视频',grid(discovery.richStories.map(x=>tile({title:x.title,image:x.cover,period:x.label},'visit','story/'+x.id,x.summary)),'three'))
pages.story=()=>{let x=discovery.richStories.find(y=>y.id===id());if(!x)return pages.stories();return wrap(x.title,panel(x.blocks.map(b=>b.type==='text'?`<p>${e(b.text)}</p>`:b.type==='video'?`<video controls preload="metadata" poster="${b.poster}" src="${b.src}"></video><p>${e(b.caption)}</p>`:`<a href="#detail/${workByArt(b.art)}">${thumb(discovery.arts[b.art].image)}${e(b.caption)}</a>`).join(''),'pc-article'),x.summary,group(star(x.title,path(),x.cover),share()),[['stories','图文与视频']])}
const auc=auctionModel,auctions=auc.auctionSeeds.flatMap(x=>[x,...(x.previewStart?[{...x,id:x.id+'-show',type:'预展',title:x.title+' · 预展',start:x.previewStart,end:x.previewEnd,venue:x.previewVenue}]:[])])
pages.news=()=>{let s=state(),arr=auctions.filter(x=>(s.tab==='已结束'?auc.eventPhase(x).group==='ended':auc.eventPhase(x).group!=='ended')&&(!s.kind||s.kind===x.type)&&(!s.org||x.company===s.org)&&(!s.region||s.region===x.region)&&match([x.title,x.company,x.session])&&(!s.from||x[s.when||'start']>=s.from)&&(!s.to||x[s.when||'start']&&x[s.when||'start'].slice(0,10)<=s.to)).sort((x,y)=>((x.start||x.deadline||'').localeCompare(y.start||y.deadline||''))*(s.tab==='已结束'?-1:1));return wrap('拍卖资讯',section('',tabs(['进行中','已结束'])+search('公司、专场或关键词'))+panel(group(filter('类型','kind',auctions.map(x=>x.type)),filter('拍卖行','org',auctions.map(x=>x.company)),filter('地区','region',auctions.map(x=>x.region)),field('日期口径',select('when',[['start','开始时间'],['previewStart','预展时间'],['deadline','征集截止']],s.when,'data-filter')),field('从',input('from',s.from,'','date','data-filter')),field('至',input('to',s.to,'','date','data-filter')),a('重置','reset','','small')))+(arr.length?grid(arr.map(x=>panel(tag(x.type)+' '+tag(auc.eventPhase(x).label,'green')+`<h3>${e(x.title)}</h3><p>${e(x.company)} · ${e(x.region)}</p><p>${e(x.standing?'常年征集':x.start||'日期待确认')}</p>`+link('查看资讯','auction',x.id,'text'))),'three'):none()),'按所在地时间展示日程，含历史样例。',link('图文与视频','stories'))}
pages.auction=()=>{let x=auctions.find(y=>y.id===id());if(!x)return pages.news();return wrap(x.title,panel([['拍卖行',x.company],['专场',x.session],['类别',x.category],['所在地',x.region],['时区',x.timezone],['开始',x.start],['结束',x.end],['北京时间',x.end?.includes('T')?invites.dateTime(Date.parse(x.end)):''],['场馆',x.venue],['预展',x.previewStart?x.previewStart+' 至 '+x.previewEnd:''],['预展场馆',x.previewVenue],['联系方式',x.contact],['文号',x.documentNo]].filter(y=>y[1]).map(([k,v])=>kv(k,e(v))).join('')+`<p>${e(x.body)}</p><a target="_blank" rel="noopener" href="${e(x.sourceUrl)}">查看原始公告</a>`),x.type+' · '+auc.eventPhase(x).label,group(star(x.title),share()),[['news','拍卖资讯']])}

})();
