// Supported Express API surface for isolated browser practice. Real Node export uses Express.
export function createExpressRuntime(log = () => {}) {
  let app;
  function router() {
    const stack = [];
    const api = { stack };
    for (const method of ['get','post','put','patch','delete','all']) api[method] = (path,...handlers) => { stack.push({method:method.toUpperCase(),path,handlers:handlers.flat()}); return api; };
    api.use = (path,...handlers) => { if (typeof path !== 'string') { handlers.unshift(path); path='/'; } stack.push({path,handlers:handlers.flat(),middleware:true}); return api; };
    api.listen = (_port,callback) => { app=api; callback?.(); return {close(){}}; };
    api.set = () => api;
    api.disable = () => api;
    return api;
  }
  const express = () => router();
  express.Router = router;
  express.json = () => (_req,_res,next) => next();
  express.urlencoded = express.json;
  function matchRoute(pattern,path,prefix) {
    const clean = value => value.replace(/\/+$/,'') || '/';
    if (pattern === '*' || pattern === '/{*splat}') return {params:{},consumed:''};
    const parts=clean(pattern).split('/').filter(Boolean), actual=clean(path).split('/').filter(Boolean);
    if ((!prefix && parts.length !== actual.length) || parts.length > actual.length) return null;
    const params={};
    for(let i=0;i<parts.length;i++) { if(parts[i].startsWith(':')) params[parts[i].slice(1)]=decodeURIComponent(actual[i]); else if(parts[i]!==actual[i]) return null; }
    return {params,consumed:parts.length ? '/'+actual.slice(0,parts.length).join('/') : ''};
  }
  async function request({method='GET',url='/',body,headers={}}) {
    if (!app) throw new Error('ยังไม่มี app.listen(...) ใน src/app.js');
    const parsed=new URL(url,'http://practice.local');
    const req={method:method.toUpperCase(),originalUrl:parsed.pathname+parsed.search,url:parsed.pathname+parsed.search,path:parsed.pathname,query:Object.fromEntries(parsed.searchParams),params:{},body,headers:Object.fromEntries(Object.entries(headers).map(([k,v])=>[k.toLowerCase(),v])),get(key){return this.headers[key.toLowerCase()];},is(type){return (this.get('content-type')||'').includes(type);}};
    let text='',finished=false;
    const responseHeaders={};
    const res={statusCode:200,locals:{},status(code){this.statusCode=code;return this;},set(key,value){responseHeaders[key.toLowerCase()]=value;return this;},header(key,value){return this.set(key,value);},get(key){return responseHeaders[key.toLowerCase()];},json(value){this.set('content-type','application/json; charset=utf-8');text=JSON.stringify(value);finished=true;return this;},send(value){if(typeof value==='object') return this.json(value);text=String(value??'');finished=true;return this;},end(value){text=value===undefined?'':String(value);finished=true;return this;},sendStatus(code){return this.status(code).send(String(code));}};
    Object.defineProperty(res,'headersSent',{get:()=>finished});
    async function dispatch(target,activeError) {
      for(const layer of target.stack) {
        if(finished) return {error:activeError};
        if(layer.method && layer.method!=='ALL' && layer.method!==req.method) continue;
        const match=matchRoute(layer.path,req.path,layer.middleware);
        if(!match) continue;
        const oldPath=req.path,oldUrl=req.url,oldParams=req.params;
        req.params={...req.params,...match.params};
        if(layer.middleware && match.consumed) {req.path=req.path.slice(match.consumed.length)||'/';req.url=req.path+parsed.search;}
        for(const handler of layer.handlers) {
          if(finished) break;
          if(handler?.stack) {const result=await dispatch(handler,activeError);activeError=result.error;continue;}
          if(typeof handler!=='function') throw new Error('Route handler ต้องเป็น function');
          if(activeError && handler.length!==4 || !activeError && handler.length===4) continue;
          let called=false,nextError;
          const next=err=>{called=true;nextError=err;};
          try {await (handler.length===4 ? handler(activeError,req,res,next) : handler(req,res,next));}
          catch(err) {called=true;nextError=err;}
          if(called) activeError=nextError;
          else if(!finished) throw new Error('Handler ไม่ส่ง Response และไม่เรียก next()');
        }
        req.path=oldPath;req.url=oldUrl;req.params=oldParams;
      }
      return {error:activeError};
    }
    const {error}=await dispatch(app);
    if(!finished) {res.statusCode=error?.statusCode||500;if(!error)res.statusCode=404;responseHeaders['content-type']='text/html';text=error?.message||'Not Found';}
    if(res.statusCode===204 || req.method==='HEAD')text='';
    const status=res.statusCode;
    return {status,headers:responseHeaders,text,json:()=>JSON.parse(text),body:text};
  }
  return {express,request};
}
