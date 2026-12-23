import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

export async function testSkovkobbel(browser){
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());errors.push(msg.text())}})
  page.on('request',r=>{if(r.url().startsWith('http'))errors.push('network: '+r.url())})
  page.setDefaultTimeout(10000)
  async function screenshot(name){
    await page.waitForTimeout(180)
    await page.screenshot({path:'checks/skov-'+name+'.jpg',quality:91})
  }
  await page.goto(pathToFileURL('dist/index.html').href)
  await screenshot('homes')
  await page.click('a[href^="skovkobbel"]')
  await page.waitForSelector('nav button[aria-pressed=true]')
  const tabs=page.locator('nav button')
  assert.equal(await tabs.count(),6)
  assert.equal(await page.locator('#labels, .pin').count(),0)
  for(const phone of [false,true]){
    if(phone)await page.setViewportSize({width:390,height:844})
    for(let i=0;i<6;i++){
      await tabs.nth(i).click()
      await screenshot((phone?'phone':'view')+i)
      if(!phone){
        if(i===3){
          await page.click('#roof')
          assert.equal(await page.getAttribute('#roof','aria-pressed'),'true')
          await screenshot('inside')
        }
        if(i===5)assert.equal(await page.isVisible('#legend'),false)
        if(i===4){
          assert.equal(await page.innerText('#legend'),'Walking route')
          await page.click('#walk')
          assert.equal(await page.getAttribute('#walk','aria-pressed'),'true')
        }
        await page.click('#top')
        await screenshot('top'+i)
        if(i===4)await page.click('#walk')
      }
    }
  }
  await tabs.nth(2).click()
  await page.click('#start')
  await screenshot('phoneTour')
  await page.click('#preview')
  await screenshot('phonePhoto')
  await page.keyboard.press('Escape')
  await page.click('#finish')
  await page.setViewportSize({width:844,height:390})
  await tabs.nth(4).click()
  await screenshot('landscape')
  await page.setViewportSize({width:1280,height:800})
  await tabs.first().click()
  await page.mouse.move(800,350)
  await page.mouse.down()
  await page.mouse.move(297,311)
  await page.mouse.up()
  await screenshot('north')
  await page.click('#reset')
  await page.click('#start')
  for(let i=0;i<40;i++){
    const label=await page.textContent('#card small')
    assert(label.includes(String(i+1).padStart(2,'0')+' / 40'))
    await page.locator('#card img').evaluate(el=>el.decode())
    assert.equal(await page.locator('.pin').count(),0)
    if(i>=25&&i<=29)assert.equal(await page.getAttribute('#roof','aria-pressed'),String(i>25&&i<29))
    await screenshot('stop'+i)
    await page.click('#next')
  }
  await page.click('#preview')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>document.querySelector('#card h2').textContent==='Courtyard')
  await page.click('#finish')
  await page.click('#photos')
  assert.equal(await page.locator('#grid img').count(),40)
  await screenshot('gallery')
  await page.keyboard.press('Escape')
  await page.click('#brand a')
  await page.click('a[href^="lillebaeltvej"]')
  await page.waitForSelector('nav button[aria-pressed=true]')
  assert.equal(await tabs.count(),3)
  await page.goto(pathToFileURL('dist/Skovkobbel 2.html').href)
  await page.waitForSelector('nav button[aria-pressed=true]')
  assert.equal(await page.locator('#brand a').count(),0)
  assert.deepEqual(errors,[])
  console.log('Passed Skovkobbel 2, all six views, 40 stops, gallery, offline file and home links.')
  await page.close()
}
