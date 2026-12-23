import { build } from 'esbuild'
import sharp from 'sharp'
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
  const dir='dist/'+path
  mkdirSync(skov?dir+'/photos':dir,{recursive:true})
  // Only numbered originals from the listing may enter the public bundles.
  const listing=skov?JSON.parse(read('src/skovkobbel/listing.json')):{}
  const photos=[],embedded=[]
  for(const [number,[title,stop]] of Object.entries(listing)){
    if(!/^\d+$/.test(number))throw Error('Expected a listing photo number')
    const original='photos/skovkobbel/'+number+'.jpg'
    const src='photos/'+number+'.webp',thumb='photos/'+number+'-small.webp'
    await Promise.all([
      sharp(original).webp({quality:82}).toFile(dir+'/'+src),
      sharp(original).resize({width:480}).webp({quality:74}).toFile(dir+'/'+thumb)
    ])
    photos.push({title,stop,src,thumb})
    embedded.push({title,stop,src:image(original)})
  }
  const {outputFiles}=await build({
    entryPoints:['src/app.js'],bundle:true,minify:true,write:false,format:'iife',
    alias:{'#tour':resolve('src/'+module+'.js')}
  })
  let page=read('src/index.html').replaceAll('The Thatched House',name)
  if(skov)page=page.replace('<body>','<body class="skov">')
    .replace('</nav>',read('src/skovkobbel/nav.html')+'</nav>')
    .replace('<aside>',read('src/skovkobbel/map.html')+'<aside>')
    .replace(/<h1>Skovkobbel 2<\/h1>[\s\S]*?<\/dialog>/,read('src/skovkobbel/about.html')+'</dialog>')
    .replace(/<svg [^>]*class="mark".*?<\/svg>/,read('src/skovkobbel/mark.svg'))
  const mark=page.match(/<svg [^>]*class="mark".*?<\/svg>/)[0]
  const html=page.replace('<!--loading-mark-->',mark).replace('/*style*/',()=>read('src/style.css'))
    .replace('<!--license-->',()=>'<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->')
  // The site can start before any photo downloads. Only single-file exports
  // carry the entire gallery inside the script.
  const script=items=>'const LISTING_PHOTOS='+JSON.stringify(items)+';\n'+outputFiles[0].text
  writeFileSync(dir+'/tour.js',script(photos))
  writeFileSync(dir+'/index.html',html
    .replace('id="brand">','id="brand"><a href="../index.html" title="All homes" aria-label="All homes"></a>')
    .replace('<!--viewer-->','<script defer src="tour.js" onerror="showLoadError()"></script>'))
  writeFileSync('dist/'+file+'.html',html.replace('<!--viewer-->',()=>'<script>'+script(embedded)+'</script>'))
  await sharp(house.cover).resize({width:960,withoutEnlargement:true}).webp({quality:78}).toFile(dir+'/cover.webp')
  landing=landing.replace('COVER-'+path,path+'/cover.webp')
}
writeFileSync('dist/index.html',landing)

// This local review refers to unedited videos and stays outside dist.
const review=await build({entryPoints:['review/skovkobbel.js'],bundle:true,minify:true,write:false,format:'iife'})
writeFileSync('review/skovkobbel.html',read('review/skovkobbel-source.html')
  .replace('/*script*/',()=>review.outputFiles[0].text)
  .replace('<!--license-->',()=>'<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->'))
