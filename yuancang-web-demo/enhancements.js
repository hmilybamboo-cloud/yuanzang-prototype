/* PC review enhancements; all examples are stored locally for prototype review. */
const extraWorks=[
 {id:'42229',title:'瓶',english:'Vase',period:'清',type:'瓷器',institution:'The Metropolitan Museum of Art',country:'美国',accession:'14.40.377',image:A+'museum/met-42229-0.webp',source:'https://www.metmuseum.org/art/collection/search/42229',pixels:820},
 {id:'42230',title:'笔洗',english:'Brush Washer',period:'清',type:'瓷器',institution:'The Metropolitan Museum of Art',country:'美国',accession:'14.40.385',image:A+'museum/met-42230-0.webp',source:'https://www.metmuseum.org/art/collection/search/42230',pixels:820},
 {id:'42232',title:'瓶',english:'Vase',period:'清',type:'瓷器',institution:'The Metropolitan Museum of Art',country:'美国',accession:'14.40.374',image:A+'museum/met-42232-0.webp',source:'https://www.metmuseum.org/art/collection/search/42232',pixels:820}
];
works.push(...extraWorks);
works.find(w=>w.id==='42515').accession='1987.85';
const galleries={
 '53774':[{src:A+'museum/met-53774-hd.webp',label:'整体'},{src:A+'museum/met-53774-6.webp',label:'款识'}],
 '42515':[{src:A+'museum/met-42515-hd.webp',label:'整体'},{src:A+'museum/met-42515-5.webp',label:'款识'}],
 ...Object.fromEntries(['42229','42230','42232'].map(id=>[id,[{src:A+'museum/met-'+id+'-0.webp',label:'整体'},{src:A+'museum/met-'+id+'-2.webp',label:'款识'}]]))
};
const archivesDemo=[
 {id:'a1',title:'器物制作与陈设记录',source:'造办处活计档',reign:'乾隆',description:'示例：有关宫廷器物制作及陈设的记录摘要。'},
 {id:'a2',title:'瓷器烧造事项记录',source:'清宫瓷器档',reign:'雍正',description:'示例：整理瓷器制作及呈览事项的档案条目。'},
 {id:'a3',title:'宫廷器物领用记录',source:'内务府奏销档',reign:'康熙',description:'示例：用于演示档案检索、阅读和收藏。'}
];
if(!account.archiveSaved)account.archiveSaved=[];
activities.unshift(
 {id:'demo-consign-1',group:'consignment',kind:'送拍日历',title:'艺术品春季征集送拍（示例）',org:'示例拍卖机构',place:'北京',date:'时间待公布',end:'9999-12-31',source:'',note:'本条仅用于演示送拍日历的列表与详情，具体活动请以正式发布的信息为准。',venue:'待公布',registration:'请联系发布机构',demo:true},
 {id:'demo-consign-2',group:'consignment',kind:'送拍日历',title:'瓷器及工艺品送拍咨询（示例）',org:'示例拍卖机构',place:'上海',date:'时间待公布',end:'9999-12-31',source:'',note:'本条为界面演示资料。',venue:'待公布',registration:'待公布',demo:true},
 {id:'demo-consign-3',group:'consignment',kind:'送拍日历',title:'书画藏品征集专场（示例）',org:'示例拍卖机构',place:'浙江 · 杭州',date:'时间待公布',end:'9999-12-31',source:'',note:'本条为界面演示资料。',venue:'待公布',registration:'待公布',demo:true}
);
const oldHome=home;
home=function(){
 let h=oldHome();
 let a=h.indexOf('<div class="home-search">'),b=h.indexOf('<div id="home-banner">'),c=h.indexOf('<section class="section"><div class="section-title"><h2>探索元藏');
 if(a>=0&&b>a&&c>b)h=h.slice(0,a)+h.slice(b,c)+h.slice(a,b)+h.slice(c);
 const start=h.indexOf('<section class="section"><div class="section-title"><h2>收藏活动');
 if(start>=0)h=h.slice(0,start)+'</div>';
 return h.replace('works.slice(0,4)','works.slice(0,8)');
};
// The original home function renders cards before returning its HTML; insert a second row directly.
const revisedHome=home;
home=function(){let h=revisedHome();let end=h.indexOf('</div></section>',h.indexOf('<h2>馆藏精选</h2>'));if(end>=0)h=h.slice(0,end)+works.slice(4,8).map(card).join('')+h.slice(end);return h};

function multiState(){if(!ui.multiFilters)ui.multiFilters={category:[],period:[],country:[],institution:[],quality:'全部'};return ui.multiFilters}
const facets=[
 {key:'category',name:'分类',options:['瓷器','书画','玉器','青铜器']},
 {key:'period',name:'朝代时期',options:['近现代','清','明','元','金','辽','宋','五代十国','唐','隋','魏晋南北朝','汉','秦','战国','春秋','周','商','夏','其他']},
 {key:'country',name:'国家/地区',options:['美国']},
 {key:'institution',name:'馆藏机构',options:['The Metropolitan Museum of Art']}
];
function facetsHTML(f){return facets.map(group=>'<details class="facet-group" '+(ui.facetClosed?.includes(group.key)?'':'open')+' data-group="'+group.key+'"><summary>'+group.name+(f[group.key].length?'<span class="facet-count">'+f[group.key].length+'</span>':'')+'</summary><div class="facet-options">'+group.options.map(x=>'<label><input type="checkbox" data-multi="'+group.key+'" value="'+esc(x)+'" '+(f[group.key].includes(x)?'checked':'')+'><span>'+esc(x)+'</span></label>').join('')+'</div></details>').join('')}
function archivesPage(){let q=(ui.archiveQuery||'').toLowerCase(),source=ui.archiveSource||'全部',reign=ui.archiveReign||'全部';let list=archivesDemo.filter(x=>(!q||[x.title,x.source,x.description].join(' ').toLowerCase().includes(q))&&(source==='全部'||x.source===source)&&(reign==='全部'||x.reign===reign));return '<div class="container">'+crumb([['archives','宫廷档案']])+'<div class="pagehead"><div><span class="eyebrow">PALACE ARCHIVES</span><h1>宫廷档案</h1><p>查阅宫廷器物制作、陈设与相关文献资料。</p></div></div><form id="archive-search" class="main-search"><input name="q" value="'+esc(ui.archiveQuery||'')+'" placeholder="搜索档案名称、来源或关键词"><button>搜索档案</button></form><div class="archive-filters"><label>来源 <select id="archive-source">'+['全部','造办处活计档','清宫瓷器档','内务府奏销档'].map(x=>'<option '+(source===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>年号 <select id="archive-reign">'+['全部','康熙','雍正','乾隆'].map(x=>'<option '+(reign===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label></div><p class="count">共 '+list.length+' 条档案示例</p>'+(list.length?'<div class="archive-list">'+list.map(x=>'<article class="card archive-card" role="button" tabindex="0" data-go="archiveDetail" data-id="'+x.id+'"><div>'+tag('档案示例','green')+' '+tag(x.reign)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.description)+'</p><div class="archive-card-foot"><span>'+esc(x.source)+'</span><span>查看详情 ›</span></div></article>').join('')+'</div>':empty('暂无匹配档案','请尝试其他关键词或筛选条件。','archive-clear','清除条件'))+'</div>'}
const oldCollections=collections;
collections=function(archive=false){if(archive)return archivesPage();const f=multiState(),query=(account.query||'').toLowerCase();let rows=works.filter(w=>(!f.category.length||f.category.includes(w.type))&&(!f.period.length||f.period.some(p=>w.period.includes(p)))&&(!f.country.length||f.country.includes(w.country))&&(!f.institution.length||f.institution.includes(w.institution))&&(f.quality==='全部'||(f.quality==='标清及以上'?w.pixels>=640:w.pixels>=1600))&&(!query||[w.title,w.english,w.institution].join(' ').toLowerCase().includes(query)));return '<div class="container">'+crumb([['collections','全球馆藏']])+'<div class="pagehead"><div><span class="eyebrow">COLLECTION SEARCH</span><h1>全球馆藏检索</h1><p>从馆藏名称、分类、年代和收藏机构查找作品。</p></div></div><form class="main-search" id="collection-search"><label class="sr-only" for="collection-q">搜索全球馆藏</label><input id="collection-q" name="q" value="'+esc(account.query)+'" placeholder="输入藏品名称、机构或关键词"><button>搜索馆藏</button></form><div class="collection-layout"><aside class="card facet-sidebar"><div class="filter-head"><strong>筛选馆藏</strong>'+btn('清除','clear-multi','text small')+'</div>'+facetsHTML(f)+'<div class="facet-group"><div class="quality-heading">图像清晰度</div><div class="facet-options">'+['全部','标清及以上','仅高清'].map(x=>'<label><input type="radio" name="pc-quality" value="'+x+'" '+(f.quality===x?'checked':'')+'><span>'+x+'</span></label>').join('')+'</div></div></aside><div class="content"><div class="results-header"><span>共 '+rows.length+' 件示例馆藏</span><span>按当前示例图像长边区分清晰度</span></div><div class="selected-facets">'+facets.flatMap(g=>f[g.key].map(v=>'<button data-action="remove-facet" data-key="'+g.key+'" data-value="'+esc(v)+'">'+esc(v)+' ×</button>')).join('')+(f.quality!=='全部'?'<button data-action="clear-quality">'+f.quality+' ×</button>':'')+'</div>'+(rows.length?'<div class="result-grid">'+rows.map(card).join('')+'</div>':empty('没有符合条件的馆藏','可以调整关键词或清除筛选条件。','clear-multi','清除条件'))+'</div></div></div>'};

function archiveDetail(){const x=archivesDemo.find(a=>a.id===ui.id)||archivesDemo[0];return '<div class="container">'+crumb([['archives','宫廷档案'],['archiveDetail',x.title]])+'<div class="pagehead"><div><span class="eyebrow">ARCHIVE RECORD</span><h1>'+esc(x.title)+'</h1><p>档案示例 · '+esc(x.source)+' · '+esc(x.reign)+'</p></div><div class="actions">'+btn(account.archiveSaved.includes(x.id)?'已收藏':'收藏档案','archive-favorite','soft')+'</div></div><div class="card wide-section"><h3>基本信息</h3>'+kv('资料类型','档案示例')+kv('来源',esc(x.source))+kv('年号',esc(x.reign))+kv('摘要',esc(x.description))+'</div><div class="card wide-section"><h3>档案正文</h3>'+(account.member?'<p class="rule">示例正文：此处用于演示档案的文字阅读和字段排版，具体内容接入已授权档案后展示。</p>':'<p class="rule">会员可阅读授权档案全文。</p>'+btn('查看会员权益','membership','soft'))+'</div></div>'}

detail=function(){const w=works.find(x=>x.id===ui.id)||works[0],imgs=galleries[w.id]||[{src:w.image,label:'整体'}];if(ui.galleryObject!==w.id){ui.galleryObject=w.id;ui.galleryIndex=0;ui.detailTab='basic'}let n=Math.min(ui.galleryIndex||0,imgs.length-1),photo=imgs[n],metadata=ui.detailTab==='metadata';return '<div class="container">'+crumb([['collections','全球馆藏'],['detail',w.title]])+'<div class="detail-layout"><div><div class="detail-image gallery-stage"><button class="gallery-main" data-action="gallery-view" aria-label="放大当前图片"><img src="'+esc(photo.src)+'" alt="'+esc(w.title+' '+photo.label)+'"></button>'+(imgs.length>1?'<button class="gallery-arrow prev" data-action="gallery-prev" aria-label="上一张图片">‹</button><button class="gallery-arrow next" data-action="gallery-next" aria-label="下一张图片">›</button><span class="gallery-count">'+(n+1)+' / '+imgs.length+'</span>':'')+'</div><div class="gallery-thumbs">'+imgs.map((im,i)=>'<button class="gallery-thumb '+(i===n?'active':'')+'" data-action="gallery-pick" data-index="'+i+'" aria-label="查看'+esc(im.label)+'"><img src="'+esc(im.src)+'" alt=""><span>'+esc(im.label)+'</span></button>').join('')+'</div></div><div class="card detail-info detail-info-panel" tabindex="0" aria-label="藏品详细信息"><span class="eyebrow">馆藏详情</span><h1>'+esc(w.title)+'</h1><p class="english">'+esc(w.english)+'</p><div class="detail-actions top-actions-detail">'+btn(account.saved.includes(w.id)?'已收藏':'收藏','save-work',account.saved.includes(w.id)?'active':'soft','data-id="'+w.id+'"')+btn('分享','share-detail')+btn('图片下载','download-open','primary')+'</div><div class="detail-tabs" role="tablist" aria-label="藏品信息"><button role="tab" aria-selected="'+(!metadata)+'" class="'+(!metadata?'active':'')+'" data-action="detail-info-tab" data-value="basic">基本信息</button><button role="tab" aria-selected="'+metadata+'" class="'+(metadata?'active':'')+'" data-action="detail-info-tab" data-value="metadata">元数据</button></div>'+(metadata?(account.member?'<div class="detail-fields">'+kv('原始名称',esc(w.english))+kv('收藏机构',esc(w.institution))+kv('馆藏编号',esc(w.accession||'原始记录中核对'))+kv('原始记录','<a href="'+esc(w.source)+'" target="_blank" rel="noopener">查看馆藏原始记录</a>')+'</div>':'<div class="empty compact"><h3>开通会员查看原始元数据</h3>'+btn('查看会员权益','membership','soft')+'</div>'):'<div class="detail-fields">'+kv('名称',esc(w.title))+kv('年代',esc(w.period))+kv('分类',esc(w.type))+kv('国家/地区',esc(w.country))+kv('收藏机构',esc(w.institution))+kv('馆藏编号',esc(w.accession||'原始记录中核对'))+kv('图像来源','<a href="'+esc(w.source)+'" target="_blank" rel="noopener">查看馆藏原始记录</a>')+'</div>')+'<p class="rule detail-note">资料以馆藏机构原始记录为准。AI 辅助翻译内容请核对元数据。</p></div></div><section class="section"><div class="section-title"><h2>继续浏览</h2></div><div class="collections">'+works.filter(x=>x.id!==w.id).slice(0,4).map(card).join('')+'</div></section></div>'};

const oldEventList=eventList;
eventList=function(type){return oldEventList(type).replaceAll('<span class="tag green">近期</span><h3>艺术品春季征集送拍（示例）','<span class="tag green">示例</span><h3>艺术品春季征集送拍（示例）').replaceAll('<span class="tag green">近期</span><h3>瓷器及工艺品送拍咨询（示例）','<span class="tag green">示例</span><h3>瓷器及工艺品送拍咨询（示例）').replaceAll('<span class="tag green">近期</span><h3>书画藏品征集专场（示例）','<span class="tag green">示例</span><h3>书画藏品征集专场（示例）')};
const oldFavorites=favorites;
favorites=function(){if(ui.favoriteTab!=='档案')return oldFavorites();let rows=archivesDemo.filter(x=>account.archiveSaved.includes(x.id));let h=oldFavorites();let after=h.indexOf('</div></div>',h.indexOf('data-action="favorite-tab"'));if(after<0)return h;return '<div class="container">'+crumb([['account','我的'],['favorites','我的收藏']])+'<div class="pagehead"><div><h1>我的收藏</h1><p>跨端收藏将在接入账号服务后同步。</p></div></div><div class="toolbar"><div class="left">'+['藏品','档案','图书','活动'].map(t=>'<button class="pill '+(t==='档案'?'active':'')+'" data-action="favorite-tab" data-value="'+t+'">'+t+'</button>').join('')+'</div></div>'+(rows.length?'<div class="card">'+rows.map(x=>'<div class="list-row" data-go="archiveDetail" data-id="'+x.id+'"><div class="flex"><h3>'+esc(x.title)+'</h3><p>'+esc(x.source)+' · 示例</p></div>查看详情 ›</div>').join('')+'</div>':empty('暂无收藏的档案','在档案详情点击收藏即可保存。','archives','浏览档案'))+'</div>'};

let authMode='scan',authStep='entry',smsSent=false;
function showAuth(){
 let scan=authMode==='scan';
 let body='<div class="auth-tabs"><button class="'+(scan?'active':'')+'" data-action="auth-mode" data-value="scan">小程序扫码</button><button class="'+(!scan?'active':'')+'" data-action="auth-mode" data-value="phone">手机号验证码</button></div>';
 if(scan&&authStep==='entry')body+='<div class="auth-scan"><div class="auth-qr" aria-label="二维码示意"><span>二维码示意</span></div><h3>使用元藏小程序扫码</h3><p>扫码确认后绑定手机号，使用同一个元藏账号。</p>'+btn('模拟扫码确认','auth-scan','soft')+'</div>';
 else body+='<div class="auth-form"><h3>'+(scan?'绑定手机号':'手机号登录 / 注册')+'</h3><p>'+(scan?'扫码确认后，完成手机号验证。':'未注册的手机号验证后自动注册。')+'</p><label>手机号<input id="auth-phone" type="tel" inputmode="numeric" maxlength="11" placeholder="请输入手机号" value="'+esc(ui.authPhone||'')+'"></label><label>验证码<div class="code-row"><input id="auth-code" inputmode="numeric" maxlength="6" placeholder="请输入 6 位验证码"><button type="button" class="btn soft" data-action="auth-code">'+(smsSent?'重新获取':'获取验证码')+'</button></div></label><p class="auth-demo">'+(smsSent?'演示验证码：123456':'原型演示，无需真实发送短信。')+'</p></div>';
 body+='<label class="auth-consent"><input type="checkbox" id="auth-consent" '+(ui.authConsent?'checked':'')+'> 我已阅读并同意用户协议与隐私政策</label>';
 let foot=(!scan||authStep==='bind')?btn('登录 / 注册','auth-submit','primary'):'';
 modal('登录 / 注册',body,foot,true);
}
login=function(){authMode='scan';authStep='entry';smsSent=false;ui.authConsent=false;ui.authPhone='';showAuth()};
const baseRender=render;
render=function(){if(ui.page==='archiveDetail'){root.innerHTML='<div class="shell">'+header()+'<main>'+archiveDetail()+'</main>'+footer()+'</div>';document.title='档案详情 · 元藏 PC Web 原型';return}baseRender()};

document.addEventListener('toggle',e=>{if(!e.target.matches('details[data-group]'))return;ui.facetClosed=ui.facetClosed||[];let k=e.target.dataset.group;ui.facetClosed=ui.facetClosed.filter(x=>x!==k);if(!e.target.open)ui.facetClosed.push(k)},true);
document.addEventListener('change',e=>{
 if(e.target.matches('[data-multi]')){let f=multiState(),arr=f[e.target.dataset.multi],v=e.target.value;f[e.target.dataset.multi]=e.target.checked?[...new Set([...arr,v])]:arr.filter(x=>x!==v);render()}
 if(e.target.matches('[name=pc-quality]')){multiState().quality=e.target.value;render()}
 if(e.target.id==='archive-source'){ui.archiveSource=e.target.value;render()}
 if(e.target.id==='archive-reign'){ui.archiveReign=e.target.value;render()}
 if(e.target.id==='auth-consent')ui.authConsent=e.target.checked;
},true);
document.addEventListener('submit',e=>{if(e.target.id==='archive-search'){e.preventDefault();e.stopImmediatePropagation();ui.archiveQuery=new FormData(e.target).get('q').trim();render()}},true);
document.addEventListener('click',async e=>{const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action;if(!['clear-multi','remove-facet','clear-quality','archive-clear','archive-favorite','gallery-pick','gallery-prev','gallery-next','gallery-view','detail-info-tab','share-detail','auth-mode','auth-scan','auth-code','auth-submit'].includes(a))return;e.preventDefault();e.stopImmediatePropagation();
 if(a==='clear-multi'){ui.multiFilters=null;account.query='';persist();render()}
 if(a==='remove-facet'){let f=multiState();f[el.dataset.key]=f[el.dataset.key].filter(x=>x!==el.dataset.value);render()}
 if(a==='clear-quality'){multiState().quality='全部';render()}
 if(a==='archive-clear'){ui.archiveQuery='';ui.archiveSource=ui.archiveReign='全部';render()}
 if(a==='archive-favorite'){if(!account.logged){login();return}toggle(account.archiveSaved,ui.id)}
 if(a==='detail-info-tab'){ui.detailTab=el.dataset.value;render()}
 if(a.startsWith('gallery-')){let imgs=galleries[ui.id]||[{src:(works.find(w=>w.id===ui.id)||works[0]).image,label:'整体'}];if(a==='gallery-view'){viewer();let im=document.querySelector('#viewer-image');if(im)im.src=imgs[ui.galleryIndex||0].src;return}ui.galleryIndex=a==='gallery-pick'?Number(el.dataset.index):((ui.galleryIndex||0)+(a==='gallery-next'?1:-1)+imgs.length)%imgs.length;render()}
 if(a==='share-detail'){const url=location.href;modal('分享藏品','<p class="rule">复制链接后，可以将此藏品分享给其他人。</p><div class="share-link">'+esc(url)+'</div>',btn('复制链接','copy-detail-url','primary'));return}
 if(a==='auth-mode'){authMode=el.dataset.value;authStep='entry';smsSent=false;showAuth()}
 if(a==='auth-scan'){ui.authConsent=!!document.querySelector('#auth-consent')?.checked;if(!ui.authConsent){notice('请先阅读并同意用户协议与隐私政策');return}authStep='bind';showAuth()}
 if(a==='auth-code'){let phone=document.querySelector('#auth-phone')?.value.trim();ui.authConsent=!!document.querySelector('#auth-consent')?.checked;ui.authPhone=phone;if(!/^1\d{10}$/.test(phone)){notice('请输入正确的 11 位手机号');return}smsSent=true;showAuth()}
 if(a==='auth-submit'){let phone=document.querySelector('#auth-phone')?.value.trim(),code=document.querySelector('#auth-code')?.value.trim();ui.authConsent=!!document.querySelector('#auth-consent')?.checked;if(!ui.authConsent){notice('请先阅读并同意用户协议与隐私政策');return}if(!/^1\d{10}$/.test(phone)){notice('请输入正确的 11 位手机号');return}if(!smsSent||code!=='123456'){notice('请输入演示验证码 123456');return}account.logged=true;account.phoneMasked=phone.slice(0,3)+'****'+phone.slice(-4);persist();closeModal();render();notice('演示登录成功')}
},true);
document.addEventListener('click',async e=>{let b=e.target.closest('[data-action="copy-detail-url"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();try{await navigator.clipboard.writeText(location.href);notice('链接已复制')}catch{notice('请复制地址栏中的链接')}},true);
render();

