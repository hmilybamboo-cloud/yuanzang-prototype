import {escapeHtml as e} from './auction-model.mjs';
import {imageAllowance,reserveImageSearch,settleImageSearch} from './image-quota.mjs?v=access1';

const descriptorCache = new Map();
function loadImage(url) {
  return new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('图片加载失败，请重试。'));image.src=url;
  });
}
function imageDescriptor(image) {
  const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;
  const context=canvas.getContext('2d',{willReadFrequently:true});context.fillStyle='#fff';context.fillRect(0,0,32,32);context.drawImage(image,0,0,32,32);
  const pixels=context.getImageData(0,0,32,32).data, gray=[],histogram=Array(24).fill(0);
  for(let i=0;i<pixels.length;i+=4){
    gray.push((pixels[i]*.299+pixels[i+1]*.587+pixels[i+2]*.114)/255);
    for(let channel=0;channel<3;channel++)histogram[channel*8+Math.min(7,Math.floor(pixels[i+channel]/32))]+=1/1024;
  }
  const mean=gray.reduce((sum,x)=>sum+x,0)/gray.length;
  const variance=gray.reduce((sum,x)=>sum+(x-mean)**2,0)/gray.length;
  return {gray,histogram,variance};
}
function visualDistance(first,second) {
  const tones=first.histogram.reduce((sum,value,index)=>sum+Math.abs(value-second.histogram[index]),0)/6;
  const layout=first.gray.reduce((sum,value,index)=>sum+Math.abs(value-second.gray[index]),0)/1024;
  return tones*.45+layout*.55;
}

export function installVisualSearch({pages,actions,titles,navigate,render,toast,ui,btn,icon,filterData,getAccount,ensureLogin,accessWall,sheet,openModal,closeModal,renderModal}) {
  const state={image:'',cropImage:'',crop:{x:0,y:0,w:1,h:1},error:'',loading:false,records:[],results:[],filter:{category:[],dynasty:[],country:[],institution:[],quality:'不限'},recordId:'',generation:0};
  let descriptor;
  const dataUrl=()=>new URL('./museum-records.json',import.meta.url);
  const imageUrlFor=record=>new URL(record.image,import.meta.url).href;
  async function collections() {
    if(state.records.length)return state.records;
    const response=await fetch(dataUrl());if(!response.ok)throw Error('暂时无法获取馆藏，请稍后重试。');
    state.records=await response.json();return state.records;
  }
  titles.imageSearch='以图搜馆藏';titles.imageCrop='选择主体区域';titles.imageResults='相似馆藏';titles.imageRecord='馆藏详情';
  function allowanceCard(){
    const account=getAccount(),quota=imageAllowance(account);
    if(!account.logged)return '<div class="notice gap">登录后可使用以图搜馆藏。</div>';
    return `<div class="visual-allowance"><span>今日剩余 <strong>${quota.remaining}</strong> 次 / ${quota.limit} 次</span><small>${account.member?'元藏会员':'普通用户'}${quota.reserved?' · 正在检索':''}</small></div>
      ${quota.remaining===0?`<p class="image-error">今日以图搜索次数已用完，明日 0 点恢复。</p>${!account.member?btn('开通会员，每日可用 50 次','plans','secondary block'):''}`:''}`;
  }
  const membership=pages.membership,benefits=pages.benefits;
  const quotaSection=()=>`<section class="panel gap" aria-label="以图搜索额度"><h3>以图搜索额度</h3>${allowanceCard()}<p class="caption">每日 0 点恢复；检索成功后计次，筛选和查看详情不重复计次。</p></section>`;
  pages.membership=()=>membership().replace('<div id="membership-image-quota"></div>',`<section class="member-quota-block" aria-label="以图搜索额度"><h4>以图搜图</h4>${allowanceCard()}<p class="caption">每日 0 点恢复；检索成功后计次，筛选和查看详情不重复计次。</p></section>`);
  pages.benefits=()=>benefits().replace('</div><div class="sticky-action">',`${quotaSection()}</div><div class="sticky-action">`);
  const uploadLabels=()=>`<div class="button-row"><label class="image-pick-label" for="visual-file">从相册选择</label><label class="image-pick-label secondary" for="visual-camera">拍照检索</label></div>
    <input class="image-file" id="visual-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="上传检索图片"><input class="image-file" id="visual-camera" type="file" accept="image/*" capture="environment" aria-label="拍照检索">`;
  pages.imageSearch=()=>`<div class="page"><div class="lead">以图搜馆藏</div>${allowanceCard()}<section class="image-upload-zone">${icon('image')}<h2>从一张图，找到相似馆藏</h2><p>选择图片后直接检索，可在结果页调整主体区域。</p>${uploadLabels()}</section>
    <div class="image-error" role="alert">${e(state.error)}</div><p class="image-tip">支持 JPG、PNG、WebP，单张不超过 10 MB。普通用户每日可用 3 次，每次最多展示 20 条结果；会员每日可用 50 次。</p>
    <div class="divider"></div><h3>试试这些馆藏图片</h3><div class="image-try">${[['42229','瓶'],['42515','鸡缸杯'],['49358','碗']].map(([id,name])=>btn(`<img src="marks/assets/met-${id}-0.webp" alt="${name}">`,'visual-try','',`data-id="${id}" aria-label="用${name}检索"`)).join('')}</div></div>`;

  pages.imageCrop=()=>!state.image?pages.imageSearch():`<div class="page"><h2>选择主体区域</h2><p class="caption small-gap">在图片上拖动，框选器物或局部纹饰。</p><div class="crop-stage" id="crop-stage"><img src="${e(state.image)}" alt="待检索图片" draggable="false"><div class="crop-box" style="left:${state.crop.x*100}%;top:${state.crop.y*100}%;width:${state.crop.w*100}%;height:${state.crop.h*100}%"></div></div>
    <div class="button-row">${btn('整张图片','visual-full','secondary')}${btn('聚焦中心','visual-center','secondary')}${btn('重新选图','image-search','secondary')}</div><div class="image-error" role="alert">${e(state.error)}</div><p class="caption gap">确认后检索馆藏信息，可继续按现有馆藏体系筛选。</p></div><div class="sticky-action">${btn('确认区域，查找馆藏','visual-run')}</div>`;

  const permittedResults=()=>getAccount().member?state.results:state.results.slice(0,20);
  const qualityRank={缩略图:0,标清:1,高清:2};
  const visibleResults=()=>permittedResults().filter(record=>Object.entries(state.filter).every(([key,value])=>{
    if(key==='quality')return value==='不限'||(qualityRank[record.quality]??-1)>=(value==='仅看高清'?2:1);
    return !value.length||value.includes(record[key]);
  }));
  const filterKeys={'分类':'category','朝代时期':'dynasty','国家/地区':'country','馆藏机构':'institution'};
  const dictionary=()=>({'分类':filterData['分类'],'朝代时期':filterData['朝代时期'],'国家/地区':['美国'],'馆藏机构':['The Metropolitan Museum of Art']});
  function filterBar(){
    const count=Object.values(filterKeys).reduce((total,key)=>total+state.filter[key].length,0);
    return `<div class="visual-result-toolbar" aria-label="馆藏结果筛选">${btn(`${icon('filter')}筛选${count?`<small>${count}</small>`:''}`,'filters',`visual-filter-pill${count?' active':''}`,'data-section="分类"')}${[['标清及以上','标清及以上'],['仅看高清','仅高清']].map(([value,label])=>`<label class="visual-quality"><input type="checkbox" data-visual-quality="${value}" ${state.filter.quality===value?'checked':''}><span>${label}</span></label>`).join('')}</div>`;
  }
  const selectedTags=()=>`<div class="selected-tags">${Object.values(filterKeys).flatMap(key=>state.filter[key].map(value=>btn(`${e(value)} ×`,'visual-remove-filter','secondary small',`data-key="${key}" data-value="${e(value)}" aria-label="移除${e(value)}"`))).join('')}</div>`;
  pages.imageResults=()=>{
    if(state.loading)return `<div class="page feature-loading"><div class="spinner"></div><h3>正在查找相似馆藏</h3><p>保留当前图片，稍候即可查看结果。</p></div>`;
    if(state.error)return `<div class="page empty"><h3>暂时无法完成检索</h3><p class="image-error">${e(state.error)}</p>${imageAllowance(getAccount()).remaining===0&&!getAccount().member?btn('查看会员权益','benefits','secondary block gap'):''}${btn('重新检索','visual-run','primary block gap')}${btn('重新选图','image-search','secondary block gap')}</div>`;
    const results=visibleResults();
    return `<div class="page"><div class="visual-query"><img class="crop-preview" src="${e(state.cropImage)}" alt="当前检索区域"><div><h3>相似馆藏</h3><small>按图像相关程度排列</small></div>${btn('调整区域','visual-edit','secondary small')}</div>${filterBar()}${selectedTags()}
      <div class="row between"><span class="caption">找到 ${results.length} 件馆藏</span>${btn('清除筛选','visual-reset','inline-link')}</div>
      ${!getAccount().member?'<p class="caption">普通用户每次最多展示 20 条结果。开通会员可查看完整结果。</p>':''}<div class="image-error" role="alert"></div>${results.length?`<div class="card-grid gap">${results.map(record=>`<button type="button" class="museum-card" data-action="visual-record" data-id="${record.id}"><img src="${e(imageUrlFor(record))}" alt="${e(record.title)}" loading="lazy"><div class="body"><strong class="clamp2">${e(record.title)}</strong><p class="clamp2">${e(record.institution)}</p><span class="tag">${e(record.dynasty)}</span> <span class="tag">${e(record.category)}</span>${record.quality?` <span class="tag">${record.quality}</span>`:''}</div></button>`).join('')}</div>`:
      `<div class="empty"><h3>暂无符合条件的馆藏</h3><p class="caption">清除筛选或换个区域再试。</p>${btn('清除筛选','visual-reset','secondary gap')}</div>`}<p class="caption gap">相似结果可作检索线索，藏品资料以馆藏原始记录为准。</p>${btn('重新选图','image-search','secondary block gap')}</div>`;
  };
  pages.imageRecord=()=>{
    const record=state.records.find(item=>item.id===state.recordId);
    if(!record)return `<div class="page empty"><h3>暂时无法读取藏品</h3>${btn('返回检索','visual-results','secondary')}</div>`;
    const kv=(label,value)=>`<div class="kv"><span>${label}</span><span>${e(value)}</span></div>`;
    return `<article class="page museum-record"><img class="museum-record-img" src="${e(imageUrlFor(record))}" alt="${e(record.title)}"><h1>${e(record.title)}</h1><p class="caption">${e(record.english)}</p><div class="panel gap">${kv('馆藏机构',record.institution)}${kv('馆藏编号',record.accession)}${kv('分类',record.category)}${kv('朝代',record.dynasty)}${kv('所在国家',record.country)}${kv('图像许可','Open Access / Public Domain')}</div><p class="caption gap">完整著录、断代与研究资料请核对馆藏机构的原始记录。</p><a class="museum-source" href="${record.sourceUrl}" target="_blank" rel="noopener noreferrer">查看馆藏原始记录 ↗</a>${btn('用这张图继续检索','visual-try','primary block gap',`data-id="${record.id}"`)}</article>`;
  };

  async function useFile(file) {
    if(!file)return;
    if(!ensureLogin({kind:'image-search'}))return;
    const generation=++state.generation;
    state.error='';state.loading=false;
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>10*1024*1024){state.error='请选择 10 MB 以内的 JPG、PNG 或 WebP 图片。';refreshUpload();return;}
    let bitmap;
    try {
      bitmap=await createImageBitmap(file);
      if(bitmap.width*bitmap.height>40000000)throw Error('图片分辨率过高，请缩小后再试。');
      const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const image=canvas.toDataURL('image/jpeg',.88);
      if(generation!==state.generation)return;
      state.image=image;state.crop={x:0,y:0,w:1,h:1};await run();
    }catch(error){state.error=error.message||'无法读取图片，请重新选择。';refreshUpload();}
    finally{bitmap?.close();}
  }
  function canSearch(retry){
    if(!ensureLogin({kind:'image-search'}))return false;
    const account=getAccount(),quota=imageAllowance(account);
    if(quota.remaining>0)return true;
    if(quota.reserved){toast('请等待本次检索完成');return false}
    return accessWall(account.member?'imageFull':'image',retry);
  }
  async function run() {
    if(state.loading)return;
    if(!canSearch(run))return;
    if(!state.image){actions['image-search']();return;}
    closeModal();
    if(navigator.onLine===false){state.error='网络连接已断开，请恢复网络后重试。';navigate('imageResults');return;}
    const generation=++state.generation;
    const account=getAccount();let ticket,success=false;
    state.error='';state.loading=true;
    if(ui.page!=='imageResults')navigate('imageResults');else render();
    try {
      ticket=await reserveImageSearch(account);
      const image=await loadImage(state.image),box=state.crop;
      const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
      const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,256,256);
      context.drawImage(image,box.x*image.width,box.y*image.height,box.w*image.width,box.h*image.height,0,0,256,256);
      descriptor=imageDescriptor(canvas);
      if(descriptor.variance<.0008)throw Error('当前区域细节不足，请选取清晰的器物或纹饰。');
      state.cropImage=canvas.toDataURL('image/jpeg',.85);
      const items=await collections();
      const results=await Promise.all(items.map(async record=>{
        if(!descriptorCache.has(record.id))descriptorCache.set(record.id,loadImage(imageUrlFor(record)).then(imageDescriptor).catch(error=>{descriptorCache.delete(record.id);throw error;}));
        return {...record,distance:visualDistance(descriptor,await descriptorCache.get(record.id))};
      }));
      if(generation!==state.generation||ui.page!=='imageResults')return;
      state.results=results.sort((a,b)=>a.distance-b.distance);
      success=true;
    }catch(error){if(generation===state.generation)state.error=error.message;}
    finally{
      try{await settleImageSearch(account,ticket,success);}catch{state.error='无法保存本次检索记录，请检查浏览器存储设置。';}
      if(generation===state.generation){state.loading=false;if(ui.page==='imageResults')render();}
    }
  }
  function refreshUpload(){if(ui.modal?.type==='image-upload')renderModal();else render();}
  actions['image-search']=()=>{state.generation++;state.loading=false;state.error='';if(canSearch(actions['image-search']))openModal('image-upload');};
  actions['visual-filter-section']=element=>{ui.filterSection=element.dataset.section;ui.filterQuery='';renderModal();};
  actions['visual-remove-filter']=element=>{const key=element.dataset.key;if(!Object.values(filterKeys).includes(key))return;state.filter[key]=state.filter[key].filter(value=>value!==element.dataset.value);render();};
  actions['visual-pick-album']=()=>document.getElementById('visual-file')?.click();
  actions['visual-pick-camera']=()=>document.getElementById('visual-camera')?.click();
  actions['visual-edit']=()=>navigate('imageCrop');
  actions['visual-full']=()=>{state.crop={x:0,y:0,w:1,h:1};state.error='';render();};
  actions['visual-center']=()=>{state.crop={x:.15,y:.15,w:.7,h:.7};state.error='';render();};
  actions['visual-run']=run;
  actions['visual-reset']=()=>{Object.keys(state.filter).forEach(key=>state.filter[key]=key==='quality'?'不限':[]);render();};
  actions['visual-record']=element=>{const id=Number(element.dataset.id);if(!permittedResults().some(record=>record.id===id))return;state.recordId=id;navigate('imageRecord');};
  actions['visual-results']=()=>navigate('imageResults');
  actions['visual-try']=async element=>{
    const generation=++state.generation;
    state.loading=false;
    try{
      const records=await collections(),record=records.find(item=>String(item.id)===element.dataset.id);if(!record)return;
      if(generation!==state.generation)return;
      state.image=imageUrlFor(record);state.error='';state.crop={x:0,y:0,w:1,h:1};await run();
    }catch(error){toast(error.message);}
  };
  document.addEventListener('change',event=>{
    if(event.target.id==='visual-file'||event.target.id==='visual-camera')useFile(event.target.files[0]);
    if(event.target.dataset.visualQuality){state.filter.quality=event.target.checked?event.target.dataset.visualQuality:'不限';render();}
  });
  let pointerStart;
  function position(event,stage){const box=stage.getBoundingClientRect();return {x:Math.max(0,Math.min(1,(event.clientX-box.left)/box.width)),y:Math.max(0,Math.min(1,(event.clientY-box.top)/box.height))};}
  document.addEventListener('pointerdown',event=>{
    const stage=event.target.closest('#crop-stage');if(!stage||event.button!==0)return;
    event.preventDefault();stage.setPointerCapture(event.pointerId);pointerStart=position(event,stage);
  });
  document.addEventListener('pointermove',event=>{
    const stage=event.target.closest('#crop-stage');if(!stage||!pointerStart)return;
    const current=position(event,stage),x=Math.min(pointerStart.x,current.x),y=Math.min(pointerStart.y,current.y);
    state.crop={x,y,w:Math.max(.03,Math.abs(current.x-pointerStart.x)),h:Math.max(.03,Math.abs(current.y-pointerStart.y))};
    state.crop.w=Math.min(state.crop.w,1-x);state.crop.h=Math.min(state.crop.h,1-y);
    const box=stage.querySelector('.crop-box');Object.assign(box.style,{left:x*100+'%',top:y*100+'%',width:state.crop.w*100+'%',height:state.crop.h*100+'%'});
  });
  document.addEventListener('pointerup',()=>{pointerStart=null;});
  document.addEventListener('pointercancel',()=>{pointerStart=null;});
  return {
    uploadSheet(){
      return sheet('以图搜馆藏',`<div class="visual-upload-intro"><h3>从一张图，找到相似馆藏</h3><p class="caption">默认检索整张图片，可在结果页调整区域。</p><p class="caption">每日可搜图 ${imageAllowance(getAccount()).limit} 次，检索成功后计次。</p></div><div class="visual-upload-choices"><button type="button" class="visual-upload-choice" data-action="visual-pick-album">${icon('image')}<strong>从相册选择</strong><small>选择已有图片</small></button><button type="button" class="visual-upload-choice" data-action="visual-pick-camera"><span class="camera-glyph" aria-hidden="true"></span><strong>拍照检索</strong><small>拍摄器物或纹饰</small></button></div><input class="image-file" id="visual-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="上传检索图片"><input class="image-file" id="visual-camera" type="file" accept="image/*" capture="environment" aria-label="拍照检索"><div class="image-error" role="alert">${e(state.error)}</div><p class="image-tip">支持 JPG、PNG、WebP，单张不超过 10 MB。</p>`,btn('取消','close','plain block')).replace('class="sheet"','class="sheet visual-upload-sheet"');
    },
    openFilters(section){
      ui.filterSection=section in filterKeys?section:'分类';ui.filterQuery='';
      ui.draftFilters=Object.values(filterKeys).flatMap(key=>state.filter[key]);
      openModal('filters');
    },
    filterSheet(){
      const section=ui.filterSection,values=dictionary()[section]||[],alpha=['国家/地区','馆藏机构'].includes(section);
      const option=value=>alpha?btn(`<span>${e(value)}</span><input type="checkbox" tabindex="-1" ${ui.draftFilters.includes(value)?'checked':''} aria-hidden="true">`,'filter-option','check-option',`data-value="${e(value)}"`):btn(e(value),'filter-option',ui.draftFilters.includes(value)?'active':'',`data-value="${e(value)}"`);
      const body=alpha?`<input id="filter-query" class="block" placeholder="搜索${section}" value="${e(ui.filterQuery)}" aria-label="搜索筛选项"><div class="gap">${values.filter(value=>value.toLowerCase().includes(ui.filterQuery.toLowerCase())).map(option).join('')||'<p class="caption gap">暂无匹配选项</p>'}</div>`:`<div class="filter-options">${values.map(option).join('')}</div>`;
      const tabs=`<div class="visual-filter-tabs">${Object.keys(filterKeys).map(label=>btn(label,'visual-filter-section',section===label?'active':'',`data-section="${label}"`)).join('')}</div>`;
      return sheet('筛选馆藏',tabs+body+`<p class="caption gap">已选 ${ui.draftFilters.length} 项 · 确认后应用</p>`,`<div class="button-row">${btn('重置本项','reset-filter','secondary')}${btn('查看结果','apply-filter')}</div>`);
    },
    toggleFilter(value){
      if(!ui.draftFilters.includes(value))ui.draftFilters.push(value);
      else ui.draftFilters=ui.draftFilters.filter(item=>item!==value);
      renderModal();
    },
    resetFilterSection(){ui.draftFilters=ui.draftFilters.filter(value=>!dictionary()[ui.filterSection].includes(value));renderModal();},
    applyFilters(){for(const [label,key] of Object.entries(filterKeys))state.filter[key]=dictionary()[label].filter(value=>ui.draftFilters.includes(value));},
  };
}
