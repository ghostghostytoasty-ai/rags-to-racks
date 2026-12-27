// Runs only when the website is published (.github/workflows/pages.yml), never for the phone apps:
//   node tools/stamp.cjs <folder> <version>
// Every file gets the version in its address, so a browser can never mix old and new files.
const fs=require('fs'),path=require('path');
function stamp(dir,v){if(!/^[0-9a-f]{7,40}$/.test(v))throw new Error('bad version: '+v);
 const f=path.join(dir,'index.html'),a=fs.readFileSync(f,'utf8');let n=0;
 const b=a.replace(/(\b(?:src|href)=")((?:js|css|fonts|art)\/[^"?]+)"/g,(m,p,u)=>(n++,`${p}${u}?v=${v}"`)).replace('<meta name="build" content="">',`<meta name="build" content="${v}">`);
 if(!n||!b.includes(`content="${v}"`))throw new Error('index.html looks different, nothing was stamped');
 fs.writeFileSync(f,b);fs.writeFileSync(path.join(dir,'version.txt'),v+'\n');return n}
module.exports={stamp};
if(require.main===module)console.log(stamp(process.argv[2],process.argv[3])+' files stamped');
