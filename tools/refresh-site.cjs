// Run from the site root after editing banks, HTML, JS or CSS. No network access.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');
let page=read('learn.html'),worker=read('sw.js');
const ctx=vm.createContext({});ctx.window=ctx;
const evaluate=source=>vm.runInContext(source,ctx);
for(const k of ['zh','en','sci','soc','m5','m6','am_zh','am_cy'])evaluate(read('bank/'+k+'.js'));
for(const key of ['SUBJ','UCOL','L_FROM','runSources'])evaluate(page.match(new RegExp('^const '+key+'=.*','m'))[0]);
evaluate(page.slice(page.indexOf('function subjectUnits432'),page.indexOf('for(const u of bankIndex432.units)')));
const index=evaluate(`(()=>{
  const {BANK,M5,M6,AMZ,AMCY}=window;
  const types=list=>[...new Set(list.map(x=>x.t))];
  const units=SUBJ.flatMap(s=>subjectUnits432(s,BANK[s.k]||[])).map(({g,tools,...u})=>u);
  const signatures=Object.fromEntries(Object.entries({...BANK,m5:M5,m6:M6,am_cy:AMCY,am_zh:AMZ}).map(([k,v])=>[k,runSig(v)]));
  return {units,m5:types(M5),m6:types(M6),xz:types(AMZ.XZ.filter(it=>it?.q&&it.opts.includes(it.a))),
    read:AMZ.READ.map(p=>[p.t,p.qs.length]),cy:{start:AMCY.start,L:AMCY.L.map(({c})=>({c}))},signatures}
})()`);
if(!index.units.length||Object.keys(index.signatures).length!==8)throw Error('Incomplete bank index');
page=page.replace(/^const bankIndex432=.*$/m,()=> 'const bankIndex432='+JSON.stringify(index)+';');
page=page.replace(/\/\* rewards432 \*\/[\s\S]*?\/\* end rewards432 \*\//,()=> '/* rewards432 */\n'+read('xmas.js')+'\n'+read('xmas-bridge.js')+'\n/* end rewards432 */');
fs.writeFileSync('learn.html',page);
const files=evaluate(worker.slice(0,worker.indexOf('const SDK'))+';[...CORE,...PAGES]');
const gate=read('tools/game-gate.js').trim();
for(const p of files.filter(p=>p.endsWith('.html'))){
  const source=read(p);
  if(source.includes('<script data-gate436>')){
    fs.writeFileSync(p,source.replace(/<script data-gate436>[\s\S]*?<\/script>/,()=>'<script data-gate436>\n'+gate+'\n</script>'));
  }
}
const hashes={};
for(const p of files){
  if(!fs.existsSync(p))throw Error('Missing '+p);
  if(!/\.(js|css|html|webmanifest|json)$/.test(p))continue;
  hashes[p]=crypto.createHash('sha256').update(read(p).replace(/^\uFEFF/,'')).digest('base64')
}
worker=worker.replace(/\/\* digest \*\/[\s\S]*?\/\* end digest \*\//,()=> '/* digest */'+JSON.stringify(hashes,null,2)+'/* end digest */');
fs.writeFileSync('sw.js',worker);
console.log(index.units.length+' units, '+Object.keys(hashes).length+' versioned files');

