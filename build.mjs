import { build } from 'esbuild'
import { readFileSync,writeFileSync,mkdirSync,readdirSync } from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const photos=Object.fromEntries(readdirSync('photos').filter(n=>n.endsWith('.jpg')).map(name=>[name.slice(0,-4),'data:image/jpeg;base64,'+readFileSync('photos/'+name).toString('base64')]))
const { outputFiles }=await build({entryPoints:['src/app.js'],bundle:true,minify:true,write:false,format:'iife',define:{STILLS:JSON.stringify(photos)}})
const html=read('src/index.html').replace('/*style*/',()=>read('src/style.css')).replace('/*script*/',()=>outputFiles[0].text).replace('<!--license-->',()=>'<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/The Thatched House.html',html)
