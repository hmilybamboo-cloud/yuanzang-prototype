import {arts,themeConfigs,fragments,books} from './discovery-data.mjs?v=20261201';
import {scripts,librarySubjects,paintingTree,filterSchemas,fragmentMeta} from './discovery-taxonomy.mjs?v=20261201-org';
import {escapeHtml as e} from './auction-model.mjs';

export function installDiscoveryOrganization({pages,actions,titles,navigate,render,ui,btn,icon,state,search,fragmentCard,fragmentImage,cover,bookRow,collectionBooks,sheet,openModal,closeModal,renderModal}){
 Object.assign(state,{major:'',minor:'',script:'',librarySubject:'全部图书',libraryDrawer:true,filters:{},draftFilters:{}});
 const baseTheme=pages.theme,baseWall=pages.themeWall;
 const metadata=f=>({...arts[f.art],...fragmentMeta(f)});
 const inCategory=f=>f.theme===state.theme&&(!state.major||fragmentMeta(f).major===state.major)&&(!state.minor||fragmentMeta(f).minor===state.minor)&&(!state.script||fragmentMeta(f).script===state.script);
 const queryMatches=f=>`${f.title} ${f.group} ${arts[f.art].title} ${f.tags} ${arts[f.art].author} ${fragmentMeta(f).script}`.includes(state.query.trim());
 const schema=()=>filterSchemas[state.theme]||[];
 const options=field=>field.options||[...new Set(fragments.filter(f=>f.theme===state.theme).map(f=>metadata(f)[field.key]||'未标注'))];
 const selectedCount=()=>Object.values(state.filters).reduce((count,values)=>count+values.length,0);
 const filtered=()=>fragments.filter(f=>inCategory(f)&&queryMatches(f)&&(state.group==='全部'||f.group===state.group)&&schema().every(field=>{
  const chosen=state.filters[field.key]||[];if(!chosen.length)return true;
  const value=metadata(f)[field.key]||'未标注';return Array.isArray(value)?value.some(v=>chosen.includes(v)):chosen.includes(value);
 }));
 const majorNode=()=>paintingTree.find(node=>node.name===state.major);
 const categoryText=()=>state.theme==='writing'?(state.script||'全部书体'):(state.minor||state.major||'全部图像');
 const categoryVisual=(node,small=false)=>node.image?`<img src="${node.image}" alt="${node.name}" class="${small?'small':''}">`:`<span class="category-glyph" aria-hidden="true">${node.glyph||node.name.slice(0,1)}</span>`;
 const openTheme=key=>{
  if(!themeConfigs[key])return;
  Object.assign(state,{theme:key,major:'',minor:'',script:'',group:'全部',query:'',period:'全部',filters:{},draftFilters:{}});
  titles.theme=titles.themeWall=themeConfigs[key].title;navigate('theme');
 };
 for(const key of Object.keys(themeConfigs))actions['theme-'+key]=()=>openTheme(key);
 actions['theme-home']=element=>openTheme(element.dataset.theme);
 pages.theme=()=>{
  if(state.theme==='motifs')return baseTheme();
  const t=themeConfigs[state.theme];
  const intro=`<div class="theme-intro"><p class="eyebrow">${t.path}</p><h1>${t.title}</h1><p class="caption">${t.intro}</p></div>${search('theme-search',state.query,state.theme==='writing'?'检索书体、作者或作品名称':'检索画面元素、作者或作品名称')}`;
  if(state.theme==='writing')return `<div class="page writing-catalog">${intro}<div class="section-head"><h3>按书体浏览</h3><span class="caption">8 种书体</span></div><div class="script-category-list">${scripts.map((name,index)=>{const list=fragments.filter(f=>f.theme==='writing'&&fragmentMeta(f).script===name);return btn(`<span class="script-name-art" aria-hidden="true">${name}</span><span class="flex"><strong>${name}</strong><small>${list.length?list.length+' 幅图像':'浏览此类书写图像'}</small></span>${icon('chevron')}`,'writing-script','category-long-card',`data-script="${name}"`);}).join('')}</div></div>`;
  return `<div class="page painting-catalog">${intro}<div class="section-head"><h3>画面元素目录</h3><span class="caption">按主题逐级浏览</span></div><div class="painting-category-tree" aria-label="画谱大分类图文树">${paintingTree.map(node=>`<section class="category-tree-node">${btn(`<span class="tree-cover">${categoryVisual(node)}</span><span class="flex"><strong>${node.name}</strong><small>${node.intro}</small></span>${icon('chevron')}`,'painting-major','category-tree-root',`data-major="${node.name}"`)}<div class="category-tree-branches">${node.children.map(child=>`<span>${child.name}</span>`).join('')}</div></section>`).join('')}</div></div>`;
 };
 pages.themeCategories=()=>{
  const node=majorNode();if(!node)return pages.theme();
  return `<div class="page painting-subcategories"><p class="caption">画谱 › ${node.name}</p><div class="theme-intro small-gap"><h1>${node.name}</h1><p class="caption">${node.intro}</p></div><div class="section-head"><h3>选择小分类</h3><span class="caption">${node.children.length} 类</span></div><div class="subcategory-long-list">${node.children.map(child=>{const matches=fragments.filter(f=>f.theme==='painting'&&fragmentMeta(f).major===node.name&&fragmentMeta(f).minor===child.name);return btn(`<span class="subcategory-cover">${matches.length?fragmentImage(matches[0]):categoryVisual({name:child.name,glyph:child.name.slice(0,1)})}</span><span class="flex"><strong>${child.name}</strong><small>${child.intro}</small><small>${matches.length?matches.length+' 幅图像':'进入图墙查看'}</small></span>${icon('chevron')}`,'painting-minor','category-long-card',`data-minor="${child.name}"`);}).join('')}</div></div>`;
 };
 pages.themeWall=()=>{
  if(state.theme==='motifs')return baseWall();
  const t=themeConfigs[state.theme],rows=filtered(),category=categoryText();
  const periods=[...new Set(rows.map(f=>arts[f.art].period))].sort((a,b)=>{if(a==='年代待考')return 1;if(b==='年代待考')return -1;return ((a==='明'?1368:1644)-(b==='明'?1368:1644))*(state.reverse?-1:1);});
  const subjects=state.theme==='painting'?(majorNode()?.children.find(child=>child.name===state.minor)?.subjects||[]):[];
  const crumbs=[t.title,state.major,state.minor,state.script].filter(Boolean).join(' › ');
  const chips=schema().flatMap(field=>(state.filters[field.key]||[]).map(value=>btn(`${e(value)} ×`,'theme-filter-remove','tag',`data-key="${field.key}" data-value="${e(value)}" aria-label="移除${e(value)}筛选"`))).join('');
  return `<div class="page theme-wall-page organized-wall"><div class="theme-wall-heading"><p class="caption">${crumbs}</p><h2>${category}</h2></div>${search('wall-search',state.query,'检索主题、作者或作品名称')}${subjects.length>1?`<div class="discovery-chip-row">${['全部',...subjects].map(group=>btn(group,'wall-group',state.group===group?'active':'',`data-group="${group}"`)).join('')}</div>`:''}<div class="wall-toolbar"><div class="view-switch" role="group" aria-label="浏览方式">${btn('图片墙','wall-view',state.view==='wall'?'active':'','data-view="wall"')}${btn('时间轴','wall-view',state.view==='timeline'?'active':'','data-view="timeline"')}</div>${btn(`${icon('filter')}筛选${selectedCount()?`<small>${selectedCount()}</small>`:''}`,'theme-filters','organized-filter-button')}${state.view==='timeline'?btn(state.reverse?'由近及远 ↓':'由远及近 ↑','wall-order','inline-link'):''}</div>${chips?`<div class="selected-tags">${chips}</div>`:''}<div class="row between"><span class="caption">${rows.length} 幅图像</span>${btn('清除筛选','wall-reset','inline-link')}</div>${!rows.length?`<div class="empty"><h3>${state.query||selectedCount()||state.group!=='全部'?'暂无匹配图像':'此分类暂未收录图像'}</h3><p class="caption">${state.query||selectedCount()||state.group!=='全部'?'可以调整关键词或筛选条件。':'可返回目录，浏览其他分类。'}</p>${state.query||selectedCount()||state.group!=='全部'?btn('清除筛选','wall-reset','secondary gap'):btn('返回分类目录','theme-directory','secondary gap')}</div>`:state.view==='wall'?`<div class="fragment-grid gap">${rows.map(fragmentCard).join('')}</div>`:`<div class="image-timeline">${periods.map(period=>`<section class="timeline-period"><div class="timeline-period-title"><span class="timeline-dot"></span><h3>${period}</h3><small>${rows.filter(f=>arts[f.art].period===period).length} 幅</small></div>${period==='年代待考'?'<p class="caption">原始著录存在跨朝代或不确定断代。</p>':''}<div class="fragment-grid">${rows.filter(f=>arts[f.art].period===period).map(fragmentCard).join('')}</div></section>`).join('')}</div>`}</div>`;
 };
 actions['painting-major']=element=>{const name=element.dataset.major;if(!paintingTree.some(node=>node.name===name))return;state.major=name;state.minor='';state.group='全部';titles.themeCategories=name;navigate('themeCategories');};
 actions['painting-minor']=element=>{const name=element.dataset.minor;if(!majorNode()?.children.some(child=>child.name===name))return;Object.assign(state,{minor:name,group:'全部',query:'',filters:{}});navigate('themeWall');};
 actions['writing-script']=element=>{if(!scripts.includes(element.dataset.script))return;Object.assign(state,{script:element.dataset.script,group:'全部',query:'',filters:{}});navigate('themeWall');};
 actions['theme-directory']=()=>{const previous=ui.stack.at(-1)?.page;if(previous==='theme'||previous==='themeCategories')actions.back();else navigate(state.theme==='painting'&&state.major?'themeCategories':'theme',true);};
 actions['theme-all']=()=>{Object.assign(state,{major:'',minor:'',script:'',group:'全部'});navigate('themeWall');};
 actions['theme-word']=element=>{Object.assign(state,{major:'',minor:'',script:'',group:'全部',query:element.dataset.word});navigate('themeWall');};
 actions['wall-reset']=()=>{state.group='全部';state.query='';state.period='全部';state.filters={};render();};
 actions['theme-filters']=()=>{state.draftFilters=structuredClone(state.filters);openModal('theme-filters');};
 actions['theme-filter-toggle']=element=>{
  const {key,value}=element.dataset,field=schema().find(field=>field.key===key);if(!field||!options(field).includes(value))return;
  const selected=state.draftFilters[key]||[];state.draftFilters[key]=selected.includes(value)?selected.filter(item=>item!==value):[...selected,value];renderModal();
 };
 actions['theme-filter-reset']=()=>{state.draftFilters={};renderModal();};
 actions['theme-filter-apply']=()=>{state.filters=structuredClone(state.draftFilters);closeModal();render();};
 actions['theme-filter-remove']=element=>{const {key,value}=element.dataset;state.filters[key]=(state.filters[key]||[]).filter(item=>item!==value);render();};
 // The subject drawer is independent of collection/single-book presentation type.
 const collectionRow=()=>btn(`${cover('馆藏图像资料集','collection',true)}<span class="flex"><span class="tag">图书集合 · 2 册</span><strong>馆藏图像资料集</strong><small class="caption">松石与书写 · 分册阅读</small></span>${icon('chevron')}`,'book-collection','library-book-row');
 const libraryEntries=()=>[
  {kind:'图书集合',subject:'书画',title:'馆藏图像资料集',keywords:'馆藏图像资料集 松石 书写',html:collectionRow()},
  ...books.map(book=>({kind:'独立图书',subject:book.category,title:book.title,keywords:book.title+' '+book.description,html:bookRow(book)})),
 ].filter(row=>(state.librarySubject==='全部图书'||row.subject===state.librarySubject)&&(state.libraryCategory==='全部'||row.kind===state.libraryCategory)&&row.keywords.includes(state.libraryQuery.trim()));
 pages.library=()=>{
  const entries=libraryEntries();
  return `<div class="page library-with-drawer"><div class="row between library-top-heading"><div><p class="eyebrow">阅读与研究</p><h1>元藏图书馆</h1></div>${btn(`${icon('filter')}分类`,'library-drawer-toggle','secondary small button-with-icon',`aria-expanded="${state.libraryDrawer}" aria-controls="library-category-drawer"`)}</div>${search('library-search',state.libraryQuery,'检索书名或集合名称')}<div class="library-drawer-layout ${state.libraryDrawer?'drawer-open':'drawer-closed'}">${state.libraryDrawer?`<aside class="library-subject-drawer" id="library-category-drawer" aria-label="图书分类"><h2>分类</h2>${librarySubjects.map(subject=>btn(subject,'library-subject',state.librarySubject===subject?'active':'',`data-subject="${subject}" aria-pressed="${state.librarySubject===subject}"`)).join('')}</aside>`:''}<section class="library-results" aria-label="图书列表"><div class="library-results-head"><h2>${state.librarySubject}</h2><small>${entries.length} 项</small></div><div class="library-type-tabs" role="tablist" aria-label="图书组织形式">${['全部','图书集合','独立图书'].map(category=>btn(category,'library-category',state.libraryCategory===category?'active':'',`data-category="${category}" role="tab" aria-selected="${state.libraryCategory===category}"`)).join('')}</div>${entries.length?entries.map(entry=>entry.html).join(''):`<div class="empty"><h3>暂无符合条件的图书</h3><p class="caption">换个分类或关键词再试。</p>${btn('清除筛选','library-reset','secondary gap')}</div>`}</section></div></div>`;
 };
 actions['library-drawer-toggle']=()=>{state.libraryDrawer=!state.libraryDrawer;render();};
 actions['library-subject']=element=>{if(!librarySubjects.includes(element.dataset.subject))return;state.librarySubject=element.dataset.subject;render();};
 actions['library-reset']=()=>{Object.assign(state,{librarySubject:'全部图书',libraryCategory:'全部',libraryQuery:''});render();};
 return {
  filterSheet(){return sheet(`${themeConfigs[state.theme].title}筛选`,schema().map(field=>`<section class="theme-filter-section"><h3>${field.label}</h3><div class="theme-filter-options">${options(field).map(value=>btn(e(value),'theme-filter-toggle',(state.draftFilters[field.key]||[]).includes(value)?'active':'',`data-key="${field.key}" data-value="${e(value)}" aria-pressed="${(state.draftFilters[field.key]||[]).includes(value)}"`)).join('')}</div></section>`).join('')+'<p class="caption gap">按馆藏著录信息筛选，未标注的内容单独归类。</p>',`<div class="button-row">${btn('重置','theme-filter-reset','secondary')}${btn('确定筛选','theme-filter-apply')}</div>`);},
 };
}
