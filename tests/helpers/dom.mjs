// Minimal event harness for our generated forms; does not emulate layout or a real browser.
export function createDomHarness(initial={}) {
 const storage=new Map(Object.entries(initial)),hosts={};
 class Element {
  constructor(tag='div',attrs={},root=null){
   this.tag=tag;this.attrs=attrs;this.root=root||this;this.dataset={};
   for(const [key,value] of Object.entries(attrs))if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;
   this.value=attrs.value||'';this.disabled=Object.hasOwn(attrs,'disabled');this.open=Object.hasOwn(attrs,'open');
   const classes=new Set((attrs.class||'').split(/\s+/));
   this.classList={add:c=>classes.add(c),toggle:(c,on)=>{if(on??!classes.has(c))classes.add(c);else classes.delete(c);},contains:c=>classes.has(c)};
   this.html='';this.cache=new Map();
  }
  set innerHTML(value){this.html=value;this.cache.clear();}
  get innerHTML(){return this.html;}
  setAttribute(key,value){this.attrs[key]=String(value);}
  getAttribute(key){return this.attrs[key];}
  focus(){doc.activeElement=this;}
  showModal(){this.open=true;}
  close(){this.open=false;}
  scrollIntoView(){}
  closest(selector){return this.root.querySelector(selector);}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  querySelectorAll(selector){
   const output=[];
   for(const m of this.html.matchAll(/<([a-z][\w-]*)([^<>]*)>/g)){
    const attrs={};
    for(const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';
    let matches=false;
    if(selector.startsWith('#'))matches=attrs.id===selector.slice(1);
    else if(selector.startsWith('.'))matches=(attrs.class||'').split(/\s+/).includes(selector.slice(1));
    else {
     const q=/^(\w+)?(?:\[([\w-]+)(?:="([^"]*)")?\])?$/.exec(selector);
     if(q)matches=(!q[1]||q[1]===m[1])&&(!q[2]||Object.hasOwn(attrs,q[2])&&(q[3]===undefined||attrs[q[2]]===q[3]));
    }
    if(!matches)continue;
    if(!this.cache.has(m.index))this.cache.set(m.index,new Element(m[1],attrs,this));
    output.push(this.cache.get(m.index));
   }
   return output;
  }
 }
 const doc={activeElement:null,querySelector(selector){
  if(hosts[selector])return hosts[selector];
  for(const host of Object.values(hosts)){const found=host.querySelector(selector);if(found)return found;}return null;
 }};
 hosts['#theory-content']=new Element();hosts['#lessons-content']=new Element();hosts['#final-lab-content']=new Element();
 hosts['#final-task-nav']=new Element();
 return {doc,hosts,storage,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
}
