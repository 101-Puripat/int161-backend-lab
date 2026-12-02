// Minimal ZIP writer (stored entries) and reader; no network dependency.
const enc=new TextEncoder(),dec=new TextDecoder();
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return(crc^0xffffffff)>>>0;}
export function zipFiles(files){
  const chunks=[],central=[];let offset=0;
  for(const [name,content]of Object.entries(files)){
    const n=enc.encode(name),b=typeof content==='string'?enc.encode(content):content;
    const h=new Uint8Array(30+n.length),v=new DataView(h.buffer),crc=crc32(b);
    v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);h.set(n,30);chunks.push(h,b);
    const c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint32(16,crc,true);cv.setUint32(20,b.length,true);cv.setUint32(24,b.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);c.set(n,46);central.push(c);offset+=h.length+b.length;
  }
  const size=central.reduce((n,c)=>n+c.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);
  ev.setUint32(0,0x06054b50,true);ev.setUint16(8,central.length,true);ev.setUint16(10,central.length,true);ev.setUint32(12,size,true);ev.setUint32(16,offset,true);
  return new Blob([...chunks,...central,end],{type:'application/zip'});
}
export async function readZip(buffer){
  const bytes=new Uint8Array(buffer),v=new DataView(buffer);let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break;}
  if(end<0)throw new Error('ไฟล์ ZIP ไม่ถูกต้อง');
  const count=v.getUint16(end+10,true);let pos=v.getUint32(end+16,true),total=0;const files={};
  if(count>200)throw new Error('โปรเจกต์มีไฟล์มากเกินไป (สูงสุด 200 ไฟล์)');
  for(let i=0;i<count;i++){
    if(v.getUint32(pos,true)!==0x02014b50)throw new Error('ZIP directory ไม่ถูกต้อง');
    const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),compressed=v.getUint32(pos+20,true),size=v.getUint32(pos+24,true),n=v.getUint16(pos+28,true),extra=v.getUint16(pos+30,true),comment=v.getUint16(pos+32,true),local=v.getUint32(pos+42,true);
    const name=dec.decode(bytes.slice(pos+46,pos+46+n));pos+=46+n+extra+comment;
    if(name.endsWith('/'))continue;
    if(name.includes('..')||name.startsWith('/')||name.includes('\\'))throw new Error('ชื่อไฟล์ ZIP ไม่ปลอดภัย');
    total+=size;if(total>5_000_000)throw new Error('ไฟล์ ZIP ใหญ่เกิน 5 MB หลังแตกไฟล์');
    if(flags&1)throw new Error('ไม่รองรับ ZIP ที่เข้ารหัส');
    const start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),data=bytes.slice(start,start+compressed);
    let unpacked;
    if(method===0)unpacked=data;
    else if(method===8){const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));unpacked=new Uint8Array(await new Response(stream).arrayBuffer());}
    else throw new Error('ชนิด ZIP compression ไม่รองรับ');
    if(unpacked.length!==size||crc32(unpacked)!==v.getUint32(local+14,true)&&!(flags&8))throw new Error('ZIP checksum ไม่ถูกต้อง');
    files[name]=dec.decode(unpacked);
  }
  return files;
}
