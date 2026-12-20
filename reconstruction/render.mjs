import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'
const browser=await chromium.launch({channel:!existsSync(chromium.executablePath()) && existsSync('/Applications/Google Chrome.app')?'chrome':undefined,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1830,height:1260},reducedMotion:'reduce'})
  for(const [version,file] of [['old',process.argv[2]],['new','dist/The Thatched House.html']]){
    if(!file)continue
    await page.goto(pathToFileURL(file).href)
    await page.click('#labels')
    for(let l of [1,2]){
      await page.click('nav button:nth-child('+(l+1)+')')
      await page.click('#top')
      await page.waitForSelector('#top[aria-pressed="true"]')
      await page.screenshot({path:'review/'+version+l+'.png',clip:{x:180,y:343,width:1470,height:588}})
    }
  }
}finally{await browser.close()}
