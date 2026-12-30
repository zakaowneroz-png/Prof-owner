// سيرفر محلي: الفيلم + الخطوط + بلاطات الخرائط (مخزونة فـ cache/)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'cache');fs.mkdirSync(cache,{recursive:true});
const HOSTS=['tiles.maps.eox.at','server.arcgisonline.com'],TYPE={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
module.exports=()=>new Promise(ok=>{const s=http.createServer(async(q,r)=>{try{
  if(q.url.startsWith('/t/')){const u=q.url.slice(3);if(!HOSTS.includes(u.split('/')[0])){r.writeHead(403);return r.end()}
    const f=path.join(cache,crypto.createHash('sha1').update(u).digest('hex')+'.jpg');
    if(!fs.existsSync(f)){const x=await fetch('https://'+u);if(!x.ok){r.writeHead(x.status);return r.end()}const tmp=f+process.pid;fs.writeFileSync(tmp,Buffer.from(await x.arrayBuffer()));fs.renameSync(tmp,f)}
    r.writeHead(200,{'Content-Type':'image/jpeg'});return r.end(fs.readFileSync(f))}
  const p=q.url.split('?')[0],f=p.startsWith('/fonts/')?path.join(root,'../../brand/fonts',path.basename(p)):path.join(root,'film',path.basename(p==='/'?'index.html':p));
  r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}catch(e){r.writeHead(502);r.end(String(e.message))}});
  s.listen(0,'127.0.0.1',()=>ok({url:`http://127.0.0.1:${s.address().port}/`,close:()=>s.close()}))});
