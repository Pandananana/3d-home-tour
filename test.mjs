import {testSkovkobbel} from './test-skovkobbel.mjs'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { pathToFileURL } from 'node:url'
import { mkdirSync, existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
// Check the embedded files, including photos that may not be visible in the UI.
const jpeg=path=>readFileSync('photos/'+path+'.jpg').toString('base64')
const listing=Array.from({length:27},(_,i)=>jpeg('skovkobbel/'+(i+1)))
for(const [file,expected] of [
 ['index',[]],
 ['Skovkobbel 2',listing],['skovkobbel-2/index',[]],
 ['The Thatched House',[]],['lillebaeltvej-6/index',[]]
]){
 const html=readFileSync('dist/'+file+'.html','utf8')
 const images=Array.from(html.matchAll(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/g),m=>m[1])
 assert.equal(images.length,expected.length,file)
 for(const img of expected)assert(images.includes(img),'Unexpected photo source in '+file)
}
const web='dist/skovkobbel-2/'
const viewer=readFileSync(web+'tour.js','utf8')
assert(!viewer.includes('data:image/jpeg'))
assert(viewer.length+readFileSync(web+'index.html').length<1_000_000)
// Compare downsampled pixels to check the source of each lossy WebP.
async function checkPhoto(path,original,maxWidth){
 const meta=await sharp(path).metadata()
 assert.equal(meta.format,'webp')
 assert(meta.width<=maxWidth)
 const pixels=file=>sharp(file).resize(32,32,{fit:'fill',fastShrinkOnLoad:false}).raw().toBuffer()
 const [a,b]=await Promise.all([pixels(path),pixels(original)])
 const error=a.reduce((sum,value,i)=>sum+Math.abs(value-b[i]),0)/a.length
 assert(error<4,'Unexpected photo source for '+path)
}
await checkPhoto(web+'cover.webp','photos/skovkobbel/1.jpg',960)
await checkPhoto('dist/lillebaeltvej-6/cover.webp','photos/lillebaeltvej-model.jpg',960)
for(let i=1;i<=listing.length;i++){
 const source='photos/skovkobbel/'+i+'.jpg'
 for(const [suffix,width] of [['.webp',1600],['-small.webp',480]]){
   const path='photos/'+i+suffix
   assert(viewer.includes('"'+path+'"'))
   await checkPhoto(web+path,source,width)
 }
}
mkdirSync('checks',{recursive:true})
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,
  channel:!process.env.CHROMIUM_PATH && !existsSync(chromium.executablePath()) && existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined,
  args:['--enable-unsafe-swiftshader']
})
try{
 await testLoading(browser)
 await testSkovkobbel(browser)
 if(!process.argv.includes('--skovkobbel'))await testOriginal(browser)
}finally{await browser.close()}

async function testLoading(browser){
 const page=await browser.newPage({viewport:{width:390,height:844}})
 const images=[]
 let fail=true,release
 const pause=new Promise(resolve=>{release=resolve})
 await page.route('https://tour.test/**',async route=>{
   const file=new URL(route.request().url()).pathname.slice(1)
   if(file==='tour.js'&&fail){
     await pause
     return route.abort()
   }
   if(file.startsWith('photos/'))images.push(file)
   return route.fulfill({path:web+file})
 })
 await page.goto('https://tour.test/index.html',{waitUntil:'commit'})
 await page.waitForSelector('#loading .track')
 assert(!await page.isVisible('#inside'))
 await page.screenshot({path:'checks/loading.png'})
 release()
 await page.waitForSelector('#loading button')
 fail=false
 await page.click('#loading button')
 await page.waitForSelector('#inside')
 assert(!await page.isVisible('#loading'))
 assert.deepEqual(images,[])
 await page.click('#start')
 await page.locator('#preview img').evaluate(el=>el.decode())
 assert.deepEqual(images,['photos/17-small.webp'])
 await page.click('#preview')
 await page.locator('#lightbox img').evaluate(el=>el.decode())
 assert.deepEqual(images,['photos/17-small.webp','photos/17.webp'])
 await page.close()
 console.log('Passed delayed loading, retry, and on-demand listing photos.')
}

async function testOriginal(browser){
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e);console.error(e)})
 page.on('console',msg=>{if(msg.type()==='error'){console.log(msg.text());errors.push(msg.text())}})
 page.on('request',r=>{if(r.url().startsWith('http'))errors.push('network: '+r.url())})
 page.setDefaultTimeout(4000)
 await page.goto(pathToFileURL('dist/The Thatched House.html').href)
  await page.waitForSelector('#inside')
 const snap=async name=>{
   await page.waitForTimeout(270)
   await page.screenshot({path:'checks/'+name+'.jpg',quality:93})
 }
 await snap('home')
 await page.mouse.move(1150,420)
 await page.mouse.down()
 await page.mouse.move(820,453)
 await page.mouse.up()
 await snap('rear')
 await page.mouse.move(820,453)
 await page.mouse.down()
 await page.mouse.move(620,455)
 await page.mouse.up()
 await page.click('#minus')
 await snap('gardenEnd')
 await page.click('#plus')
 await page.mouse.move(620,455)
 await page.mouse.down()
 await page.mouse.move(530,380)
 await page.mouse.up()
 await snap('pathLow')
 assert(!await page.isVisible('#photos'))
 assert.equal(await page.locator('#plan,#top').count(),0)
 await page.click('#reset')
 await page.click('#start')
 for(let i=0;i<18;i++){
   const label=await page.textContent('#card small')
   assert(label.includes(String(i+1).padStart(2,'0')+' / 18'))
   assert(!await page.isVisible('#preview'))
   assert.equal(await page.isVisible('#browse'),false)
   await snap('stop'+i)
   await page.click('#next')
 }
 await page.click('#finish')
 await page.click('#inside')
 await snap('ground')
 await page.click('#upper')
 await snap('upper')
 await page.click('#more')
 await page.click('#tour')
 await snap('guided')
 assert(!await page.isVisible('#preview'))
 await page.click('#finish')
 await page.click('#leave')
 await page.setViewportSize({width:390,height:844})
 await snap('phone')
 await page.click('#start')
 await page.click('#next')
 await page.click('#next')
 assert.equal(await page.textContent('#card h2'),'Garden terrace')
 await snap('phoneGarden')
 await page.click('#finish')
 await page.click('#inside')
 await snap('phoneInside')
 assert.equal(await page.locator('#roomPhotos button').count(),0)
 await page.mouse.click(161,360)
 assert.equal(await page.getAttribute('#upper','aria-pressed'),'true')
 await page.click('#leave')
 await page.mouse.click(184,399)
 assert.equal(await page.getAttribute('#ground','aria-pressed'),'true')
 await page.click('#leave')
 await page.click('#more')
 await page.click('#info')
 assert(await page.isVisible('#about'))
 assert((await page.innerText('#about')).includes('19.25 × 8.20 m'))
 await page.keyboard.press('Escape')
 await page.emulateMedia({ reducedMotion:'no-preference' })
 await page.setViewportSize({width:1280,height:720})
 await page.click('#start')
 await page.waitForTimeout(850)
 await page.click('#next')
 await page.waitForTimeout(850)
 await snap('animated')
 assert.equal(await page.textContent('#card h2'),'Side terrace')
 assert.deepEqual(errors,[])
 console.log('Passed 18 3D stops, floor views, orbit, controls and photo provenance checks.')
}
