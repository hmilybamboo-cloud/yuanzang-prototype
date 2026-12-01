export const scripts=['大篆','小篆','隶书','魏碑','楷书','行楷','行书','草书'];
export const librarySubjects=['全部图书','陶瓷','书画','拍卖图录','考古研究','文博综合'];
export const paintingTree=[
 {name:'植物',glyph:'木',image:'assets/discovery/met-51856.jpg',intro:'从树木、花叶到草木蔬果。',children:[{name:'树木',intro:'松树、柳树、柏树、梧桐',subjects:['松树','柳树','柏树','梧桐']},{name:'兰竹',intro:'兰草、竹子与枝叶',subjects:['兰草','竹子']},{name:'花卉',intro:'梅花、牡丹、荷花等花卉',subjects:['梅花','牡丹','荷花']},{name:'草木蔬果',intro:'草木、果实与田园植物',subjects:['草木','蔬果']}]},
 {name:'动物',glyph:'禽',intro:'禽鸟、走兽与鱼虫。',children:[{name:'禽鸟',intro:'飞禽与水鸟',subjects:['禽鸟']},{name:'走兽',intro:'马、鹿、牛等动物',subjects:['走兽']},{name:'鱼虫',intro:'鱼、昆虫与水中生物',subjects:['鱼虫']}]},
 {name:'人物',glyph:'人',intro:'人物形象与画中故事。',children:[{name:'人物形象',intro:'画面中的人物与姿态',subjects:['人物']},{name:'故事场景',intro:'以人物活动组织的画面',subjects:['故事']}]},
 {name:'山水',glyph:'山',image:'assets/discovery/met-41488.jpg',intro:'山石、水岸、云气与空间。',children:[{name:'山石',intro:'山体、岩石与坡岸',subjects:['山石']},{name:'云水',intro:'水面、云雾与溪流',subjects:['云水']}]},
 {name:'建筑',glyph:'亭',intro:'楼阁、亭台与桥梁。',children:[{name:'楼阁亭台',intro:'建筑及其空间关系',subjects:['楼阁','亭台']},{name:'桥梁道路',intro:'桥梁、道路与渡口',subjects:['桥梁','道路']}]},
 {name:'器物',glyph:'器',intro:'家具、文玩与生活器用。',children:[{name:'家具陈设',intro:'桌椅、屏风与室内陈设',subjects:['家具']},{name:'文玩乐器',intro:'文房、清玩与乐器',subjects:['文玩','乐器']}]},
];
export const filterSchemas={
 painting:[{key:'period',label:'朝代',options:['宋','元','明','清','近现代','年代待考']},{key:'school',label:'流派',options:['吴门画派','浙派','松江画派','新安画派','未标注']},{key:'author',label:'作者'},{key:'technique',label:'技法',options:['水墨','设色','工笔','写意','没骨','未标注']}],
 writing:[{key:'period',label:'朝代',options:['先秦','秦','汉','魏晋南北朝','隋','唐','宋','元','明','清','近现代','年代待考']},{key:'carrier',label:'载体',options:['碑帖','法书','创作']},{key:'binding',label:'装帧',options:['手卷','立轴','册页','扇面','对联','单页','未标注']},{key:'author',label:'作者'}],
};
export const fragmentMeta=f=>({
 major:f.theme==='painting'?(f.group==='松树'?'植物':'山水'):'',
 minor:f.theme==='painting'?(f.group==='松树'?'树木':'山石'):'',
 school:'未标注',
 technique:f.theme==='painting'?(f.art==='pines'?['设色']:['水墨']):[],
 script:f.theme==='writing'?'楷书':'',
 carrier:f.theme==='writing'?'法书':'',
 binding:f.theme==='writing'?'扇面':'',
});
