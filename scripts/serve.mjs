import {serveVideo} from './serve-video.mjs';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const types={'.mp4':'video/mp4','.jpg':'image/jpeg','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.sql':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.yaml':'text/plain; charset=utf-8'};
const port=Number(process.env.PORT||4173);
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');let name=decodeURIComponent(url.pathname);
    if(name==='/')name='/index.html';
    const target=path.resolve(root,'.'+name);
    if(!target.startsWith(root+path.sep)&&target!==path.join(root,'index.html')){res.writeHead(403);res.end();return;}
    if(name.split('/').some(p=>p.startsWith('.')&&p!=='.env.example')){res.writeHead(403);res.end();return;}
    const bytes=await fs.readFile(target);
    if(path.extname(target)==='.mp4'){serveVideo(req,res,bytes);return;}
    res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(bytes);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not Found');}
});
server.listen(port,'127.0.0.1',()=>console.log(`INT161 Lab: http://127.0.0.1:${port}`));
