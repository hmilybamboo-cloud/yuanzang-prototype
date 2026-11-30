export const importColumns = [
  ['编号','id'],['资讯类型','type'],['标题','title'],['拍卖公司','company'],['专场名称','session'],['地区','region'],
  ['拍卖开始','start'],['拍卖结束','end'],['预展开始','previewStart'],['预展结束','previewEnd'],['征集截止','deadline'],
  ['常年征集','standing'],['拍卖地点','venue'],['预展地点','previewVenue'],['时区','timezone'],['联系信息','contact'],
  ['来源链接','sourceUrl'],['文号','documentNo'],['正文','body'],
];
export function normalizeImported(row) {
  const result={};
  for(const [label,key] of importColumns)result[key]=String(row[key]??row[label]??'').trim();
  result.standing=['是','true','1'].includes(result.standing.toLowerCase());
  result.timezone ||= 'Asia/Shanghai';result.operation='normal';
  return result;
}

export async function parseImportFile(file) {
  if(file.size>5*1024*1024)throw Error('文件超过 5 MB，请拆分后上传。');
  if(/\.json$/i.test(file.name)){
    const data=JSON.parse(await file.text());const rows=Array.isArray(data)?data:data.records;
    if(!Array.isArray(rows))throw Error('JSON 需包含 records 数组。');
    return rows.map(row=>({...normalizeImported(row),sourceId:String(row.sourceId||''),collectedAt:row.collectedAt||'',evidence:row.evidence||{}}));
  }
  if(!/\.xlsx$/i.test(file.name))throw Error('请选择 .xlsx 或 .json 文件。');
  const buffer=await file.arrayBuffer(),view=new DataView(buffer),decoder=new TextDecoder();
  let end=-1;
  for(let index=view.byteLength-22;index>=Math.max(0,view.byteLength-65557);index--)if(view.getUint32(index,true)===0x06054b50){end=index;break;}
  if(end<0)throw Error('无法读取 Excel 文件，请另存为 .xlsx。');
  const count=view.getUint16(end+10,true),offset=view.getUint32(end+16,true);
  if(count>500)throw Error('工作簿文件项过多，请简化后重试。');
  let cursor=offset,total=0;const entries=new Map();
  for(let i=0;i<count;i++){
    if(view.getUint32(cursor,true)!==0x02014b50)throw Error('工作簿结构损坏。');
    const method=view.getUint16(cursor+10,true),packed=view.getUint32(cursor+20,true),size=view.getUint32(cursor+24,true),nameLength=view.getUint16(cursor+28,true),extra=view.getUint16(cursor+30,true),comment=view.getUint16(cursor+32,true),local=view.getUint32(cursor+42,true);
    const name=decoder.decode(new Uint8Array(buffer,cursor+46,nameLength));cursor+=46+nameLength+extra+comment;
    if(!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(name))continue;
    total+=size;if(total>12*1024*1024)throw Error('工作簿解压后过大，请拆分。');
    const start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true);
    if(start+packed>buffer.byteLength)throw Error('Excel 文件损坏。');
    const bytes=new Uint8Array(buffer,start,packed);
    if(method!==0&&method!==8)throw Error('不支持该工作簿压缩格式。');
    let contents;
    if(method===0)contents=bytes;
    else{
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      const pieces=[];let length=0;
      for(;;){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>size||length>12*1024*1024){await reader.cancel();throw Error('工作簿内容过大。');}pieces.push(value);}
      contents=new Uint8Array(length);let position=0;for(const piece of pieces){contents.set(piece,position);position+=piece.length;}
    }
    entries.set(name,decoder.decode(contents));
  }
  const xml=name=>{
    const source=entries.get(name);if(!source||/<!DOCTYPE/i.test(source))throw Error('Excel 内容无法读取。');
    const doc=new DOMParser().parseFromString(source,'application/xml');if(doc.querySelector('parsererror'))throw Error('Excel XML 内容损坏。');return doc;
  };
  const elements=(node,name)=>[...node.getElementsByTagNameNS('*',name)];
  const texts=node=>elements(node,'t').map(item=>item.textContent).join('');
  const strings=entries.has('xl/sharedStrings.xml')?elements(xml('xl/sharedStrings.xml'),'si').map(texts):[];
  const sheet=elements(xml('xl/workbook.xml'),'sheet')[0],id=[...(sheet?.attributes||[])].find(attribute=>attribute.localName==='id')?.value;
  const relation=elements(xml('xl/_rels/workbook.xml.rels'),'Relationship').find(item=>item.getAttribute('Id')===id);
  const target=relation?.getAttribute('Target');if(!target||relation.getAttribute('TargetMode')==='External')throw Error('没有可读取的工作表。');
  const sheetPath=new URL(target,'https://workbook.invalid/xl/workbook.xml').pathname.slice(1);
  const rows=elements(xml(sheetPath),'row').map(row=>{
    const cells={};elements(row,'c').forEach(cell=>{
      const column=cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0];if(!column)return;
      const value=elements(cell,'v')[0]?.textContent||'',type=cell.getAttribute('t');
      cells[column]=type==='s'?strings[Number(value)]??'':type==='inlineStr'?texts(cell):value;
    });return cells;
  }).filter(row=>Object.values(row).some(value=>value.trim()));
  const headers=rows.shift();if(!headers||!rows.length)throw Error('工作表中没有资讯数据。');
  const names=Object.values(headers).map(value=>value.trim());
  for(const name of ['资讯类型','标题','拍卖公司','地区','来源链接','正文'])if(names.filter(label=>label===name).length!==1)throw Error(`请检查表头「${name}」。`);
  return rows.map(row=>normalizeImported(Object.fromEntries(Object.entries(headers).map(([column,label])=>[label.trim(),row[column]||'']))));
}
