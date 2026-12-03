// Measure rendered text against its composed CSS background, including group opacity.
export async function inspectContrast(page,label,selector='body'){
 const result=await page.evaluate(selector=>{
  const root=document.querySelector(selector),issues=[];let checked=0;
  const rgba=value=>{const n=value.match(/[\d.]+/g)?.map(Number)||[];return {rgb:n.slice(0,3),a:n.length>3?n[3]:1};};
  const over=(front,back)=>{const a=front.a+back.a*(1-front.a);return {rgb:front.rgb.map((v,i)=>a?(v*front.a+back.rgb[i]*back.a*(1-front.a))/a:0),a};};
  const white={rgb:[255,255,255],a:1};
  const light=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  function test(el,text,override){
   if(!text||!/[\p{L}\p{N}]/u.test(text)||!el.getClientRects().length||el.closest('script,style,option,svg'))return;
   const style=getComputedStyle(el);if(style.visibility!=='visible')return;
   let front=rgba(override?.color||style.color),back={rgb:[0,0,0],a:0},opacity=1;
   for(let node=el;node;node=node.parentElement){const css=getComputedStyle(node),surface=rgba(css.backgroundColor);front=over(front,surface);back=over(back,surface);const o=Number(css.opacity);front.a*=o;back.a*=o;opacity*=o;}
   if(opacity===0)return;
   const fg=over(front,white).rgb,bg=over(back,white).rgb,l1=light(fg),l2=light(bg),ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
   const size=parseFloat(style.fontSize),weight=Number(style.fontWeight),disabled=Boolean(el.closest(':disabled,[aria-disabled="true"]'));
   const min=disabled||size>=24||size>=18.66&&weight>=700?3:4.5;checked++;
   if(ratio+.01<min)issues.push({element:el.tagName.toLowerCase()+(el.id?'#'+el.id:''),class:typeof el.className==='string'?el.className:'',text:text.trim().slice(0,90),ratio:Number(ratio.toFixed(2)),minimum:min,foreground:override?.color||style.color,background:bg.map(Math.round),disabled});
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode;test(node.parentElement,node.textContent);}
  for(const el of root.querySelectorAll('textarea,input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]),select')){
   if(el.tagName==='SELECT')test(el,el.selectedOptions[0]?.textContent);
   else if(el.value)test(el,el.value);
   else if(el.placeholder)test(el,el.placeholder,getComputedStyle(el,'::placeholder'));
  }
  return {checked,issues};
 },selector);
 return {label,...result};
}
