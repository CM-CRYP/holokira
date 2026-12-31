// Local, values-only import of the first worksheet. No macros or external relationships.
export async function readWorkbook(file){
 if(file.size>12000000)throw Error('Classeur supérieur à 12 Mo')
 const buffer=await file.arrayBuffer(),v=new DataView(buffer)
 const u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true)
 const files=new Map(),decode=new TextDecoder()
 let end=file.size-22
 while(end>0&&u32(end)!==0x06054b50)end--
 if(!end)throw Error('Classeur non reconnu')
 let offset=u32(end+16)
 for(let n=u16(end+10);n;n--){
 if(u32(offset)!==0x02014b50)throw Error('Archive invalide')
 const len=u16(offset+28),name=decode.decode(buffer.slice(offset+46,offset+46+len))
 files.set(name,[u32(offset+42),u32(offset+20),u16(offset+10)])
 offset+=46+len+u16(offset+30)+u16(offset+32)
 }
 async function xml(name){
 const [pos,size,method]=files.get(name)||[]
 if(pos==null||![0,8].includes(method))throw Error('Feuille illisible')
 const start=pos+30+u16(pos+26)+u16(pos+28)
 let stream=new Blob([buffer.slice(start,start+size)]).stream()
 if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
 let bytes=0
 const str=await new Response(stream.pipeThrough(new TransformStream({transform(chunk,c){
 bytes+=chunk.length;if(bytes>8000000)throw Error('Feuille trop grande');c.enqueue(chunk)
 }}))).text()
 if(/<!DOCTYPE/i.test(str))throw Error('XML non accepté')
 const doc=new DOMParser().parseFromString(str,'application/xml')
 if(doc.querySelector('parsererror'))throw Error('XML invalide')
 return doc
 }
 const strings=files.has('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),x=>x.textContent):[]
 const sheet=await xml('xl/worksheets/sheet1.xml')
 const lines=Array.from(sheet.querySelectorAll('sheetData row'))
 if(lines.length>5001)throw Error('Maximum 5 000 fiches')
 return lines.map(row=>{
 const cells=[]
 for(const cell of row.querySelectorAll('c')){
 const i=Array.from(cell.getAttribute('r').match(/^[A-Z]+/)[0]).reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1
 if(i>100)throw Error('Trop de colonnes')
 const val=cell.querySelector('v')?.textContent||''
 const t=cell.getAttribute('t')
 cells[i]=t==='s'?strings[Number(val)]:t==='inlineStr'?cell.textContent:val
 }
 return cells
 })
}
