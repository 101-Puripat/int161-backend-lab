// Bounded practice simulator. Production/ZIP uses real Prisma + MySQL and is tested separately.
export function createPrismaSimulator(seed){
 let state;const clone=x=>JSON.parse(JSON.stringify(x));const error=code=>{const e=new Error(code);e.code=code;throw e;};
 const reset=()=>{state=clone(seed);};reset();
 function relation(model,row,key){if(model==='products'&&key==='brand')return state.brands.find(b=>b.id===row.brandId)||null;if(model==='brands'&&key==='products')return state.products.filter(p=>p.brandId===row.id);return undefined;}
 function matches(model,row,where={}){
  return Object.entries(where).every(([key,value])=>{
   if(key==='AND')return (Array.isArray(value)?value:[value]).every(v=>matches(model,row,v));
   if(key==='OR')return value.some(v=>matches(model,row,v));
   if(key==='NOT')return !(Array.isArray(value)?value:[value]).some(v=>matches(model,row,v));
   const related=relation(model,row,key);
   if(Array.isArray(related))return Object.entries(value).every(([op,rule])=>op==='some'?related.some(v=>matches('products',v,rule)):op==='every'?related.every(v=>matches('products',v,rule)):op==='none'?!related.some(v=>matches('products',v,rule)):false);
   if(related!==undefined){const rule=value.is??value;return related!==null&&matches('brands',related,rule);}
   const actual=row[key];if(value===null||typeof value!=='object')return actual===value;
   return Object.entries(value).every(([op,v])=>{switch(op){case'equals':return actual===v;case'contains':return String(actual).toLowerCase().includes(String(v).toLowerCase());case'startsWith':return String(actual).startsWith(v);case'endsWith':return String(actual).endsWith(v);case'gt':return actual>v;case'gte':return actual>=v;case'lt':return actual<v;case'lte':return actual<=v;case'in':return v.includes(actual);case'not':return actual!==v;default:throw new Error('Simulator: unsupported filter '+op);}});
  });
 }
 function project(model,row,args={}){
  if(!row)return null;if(args.select&&args.include)throw new Error('select and include cannot share a level');
  const output=args.select?{}:clone(row);
  for(const [key,spec] of Object.entries(args.select||args.include||{})){
   if(!spec)continue;
   if(key==='_count'){output._count={products:state.products.filter(p=>p.brandId===row.id).length};continue;}
   const related=relation(model,row,key);
   if(related!==undefined){output[key]=Array.isArray(related)?related.filter(r=>matches('products',r,spec.where)).map(r=>project('products',r,spec===true?{}:spec)):project('brands',related,spec===true?{}:spec);}
   else if(Object.hasOwn(row,key))output[key]=row[key];else throw new Error('Simulator: unknown field '+key);
  }
  return output;
 }
 function model(name){return {
  async findMany(args={}){let rows=state[name].filter(row=>matches(name,row,args.where));
   const sort=Array.isArray(args.orderBy)?args.orderBy:args.orderBy?[args.orderBy]:[];
   rows.sort((a,b)=>{for(const s of sort)for(const [key,dir] of Object.entries(s)){const d=a[key]<b[key]?-1:a[key]>b[key]?1:0;if(d)return dir==='desc'?-d:d;}return 0;});
   let skip=args.skip??0;if(args.cursor){const index=rows.findIndex(r=>r.id===args.cursor.id);rows=index<0?[]:rows.slice(index);}
   if(!Number.isInteger(skip)||skip<0||args.take!==undefined&&(!Number.isInteger(args.take)||args.take<0))throw new Error('Invalid skip/take');
   return rows.slice(skip,args.take===undefined?undefined:skip+args.take).map(r=>project(name,r,args));
  },
  async findUnique(args){return project(name,state[name].find(r=>matches(name,r,args.where))||null,args);},
  async count(args={}){return state[name].filter(r=>matches(name,r,args.where)).length;},
  async create(args){const data=clone(args.data);if(name==='products'){if(state.products.some(p=>p.sku===data.sku))error('P2002');if(!state.brands.some(b=>b.id===data.brandId))error('P2003');}
   const row={...(name==='products'?{stock:0}:{}),...data,id:Math.max(0,...state[name].map(r=>r.id))+1};state[name].push(row);return project(name,row,args);},
  async update(args){const row=state[name].find(r=>matches(name,r,args.where));if(!row)error('P2025');
   if(name==='products'){if(args.data.sku!==undefined&&state.products.some(p=>p!==row&&p.sku===args.data.sku))error('P2002');if(args.data.brandId!==undefined&&!state.brands.some(b=>b.id===args.data.brandId))error('P2003');}
   Object.assign(row,clone(args.data));return project(name,row,args);},
  async delete(args){const row=state[name].find(r=>matches(name,r,args.where));if(!row)error('P2025');state[name]=state[name].filter(r=>r!==row);return project(name,row,args);}
 };}
 const prisma={brands:model('brands'),products:model('products'),$transaction:operations=>Promise.all(operations),$disconnect:async()=>{}};
 return {prisma,reset,snapshot:()=>clone(state)};
}
