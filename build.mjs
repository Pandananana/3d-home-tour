import { build } from 'esbuild'
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const read=file=>readFileSync(file,'utf8')
const image=file=>'data:image/jpeg;base64,'+readFileSync(file).toString('base64')
const houses=[
  {name:'Skovkobbel 2',path:'skovkobbel-2',file:'Skovkobbel 2',module:'skovkobbel/tour',cover:'photos/skovkobbel/1.jpg',skov:true},
  {name:'Lillebæltvej 6',path:'lillebaeltvej-6',file:'The Thatched House',module:'lillebaeltvej',cover:'photos/lillebaeltvej-model.jpg'}
]
let landing=read('src/homes.html')
for(const house of houses){
  const {name,path,file,module,skov}=house
  // Only numbered originals from the listing may enter the public bundles.
  const listing=skov?JSON.parse(read('src/skovkobbel/listing.json')):{}
  const photos=Object.entries(listing).map(([number,[title,stop]])=>{
    if(!/^\d+$/.test(number))throw Error('Expected a listing photo number')
    return {title,stop,src:image('photos/skovkobbel/'+number+'.jpg')}
  })
  const {outputFiles}=await build({
    entryPoints:['src/app.js'],bundle:true,minify:true,write:false,format:'iife',
    alias:{'#tour':resolve('src/'+module+'.js')},define:{LISTING_PHOTOS:JSON.stringify(photos)}
  })
  let page=read('src/index.html').replaceAll('The Thatched House',name)
  if(skov)page=page.replace('<body>','<body class="skov">')
    .replace('</nav>',read('src/skovkobbel/nav.html')+'</nav>')
    .replace('<aside>',read('src/skovkobbel/map.html')+'<aside>')
    .replace(/<h1>Skovkobbel 2<\/h1>[\s\S]*?<\/dialog>/,read('src/skovkobbel/about.html')+'</dialog>')
    .replace(/<svg [^>]*class="mark".*?<\/svg>/,read('src/skovkobbel/mark.svg'))
  const html=page.replace('/*style*/',()=>read('src/style.css'))
    .replace('/*script*/',()=>outputFiles[0].text)
    .replace('<!--license-->',()=>'<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->')
  mkdirSync('dist/'+path,{recursive:true})
  writeFileSync('dist/'+file+'.html',html)
  writeFileSync('dist/'+path+'/index.html',html.replace('id="brand">','id="brand"><a href="../index.html" title="All homes" aria-label="All homes"></a>'))
  landing=landing.replace('COVER-'+path,()=>image(house.cover))
}
writeFileSync('dist/index.html',landing)

// This local review refers to unedited videos and stays outside dist.
const review=await build({entryPoints:['review/skovkobbel.js'],bundle:true,minify:true,write:false,format:'iife'})
writeFileSync('review/skovkobbel.html',read('review/skovkobbel-source.html')
  .replace('/*script*/',()=>review.outputFiles[0].text)
  .replace('<!--license-->',()=>'<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->'))
