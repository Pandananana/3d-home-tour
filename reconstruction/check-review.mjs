import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('checks',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1380,height:805}})
 const errors=[]
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{if(req.url().startsWith('http'))errors.push('network')})
 await page.goto(pathToFileURL('review/index.html').href)
 console.log(await page.evaluate(()=>[document.querySelector('video').duration,document.querySelector('video').error?.message]))
 await page.waitForFunction(()=>document.querySelector('video').readyState>1,{},{timeout:5000})
 await page.screenshot({path:'checks/compare.jpg'})
 const buttons=await page.locator('section button').all()
 for(let b of buttons){
  await b.click()
  await page.waitForFunction(()=>!document.querySelector('video').seeking)
  if(!await page.isDisabled('#old')){
   await page.click('#old')
   await page.waitForFunction(()=>document.querySelector('#plan').naturalWidth===1470)
   await page.click('#new')
  }
 }
 await page.click('#before')
 await page.click('#after')
 await page.evaluate(()=>document.querySelector('video').play())
 await page.waitForTimeout(800)
 assert(await page.evaluate(()=>document.querySelector('video').currentTime>202.4))
 await page.screenshot({path:'checks/compare2.jpg'})
 assert.deepEqual(errors,[])
 console.log('Passed playback, '+buttons.length+' chapter seeks and plan switching.')
}finally{await browser.close()}
