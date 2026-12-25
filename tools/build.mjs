import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',write:false,target:'es2020',loader:{'.json':'json'},charset:'utf8'});
const js=r.outputFiles[0].text.replaceAll('</script','<\\/script'),css=fs.readFileSync('src/ui/style.css','utf8');
const h=fs.readFileSync('src/index.html','utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js);fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',h);console.log('dist/index.html',(h.length/1024).toFixed(0)+' KB');
