// Screenshot helper. node tools/shot.cjs out.png "dev&floors=5&lv=30" [width height] [js to run] [wait ms]
// Serves www itself on a free port, prints page errors. Finishes in a few seconds.
const {chromium}=require('playwright-core'),http=require('http'),fs=require('fs'),path=require('path');
const [out,query='dev',w=402,h=874,js='',wait=1200]=process.argv.slice(2);const root=path.join(__dirname,'../www');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(e?'':d)})}).listen(0,async()=>{
 const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('PAGE ERROR',e.message,(e.stack||'').split('\n')[1]||''));p.on('console',m=>m.type()==='error'&&console.log('CONSOLE',m.text()));
 await p.goto(`http://localhost:${srv.address().port}/index.html?${query}&sat=${+h>800?62:20}&sab=${+h>800?34:0}`);await p.waitForTimeout(+wait);
 if(js){const r=await p.evaluate(js);if(r!==undefined)console.log(JSON.stringify(r));await p.waitForTimeout(+wait)}
 await p.screenshot({path:out});await b.close();srv.close()});
