// Optional local QA tool. No JavaScript is shipped inside profile images.
const {chromium, firefox, webkit} = require('playwright')
const {pathToFileURL} = require('node:url')
const path = require('node:path')
const fs = require('node:fs')
const output = path.resolve(__dirname, '../docs/screenshots')
const baseline = process.argv.includes('--baseline')
const engine = process.env.ENGINE || 'chromium'

async function capture() {
  const browser = await ({chromium, firefox, webkit})[engine].launch(
    engine === 'chromium' ? {channel:process.env.CHANNEL || 'chrome'} : {})
  console.log(engine, browser.version())
  try {
    await Promise.all([375,768,830].flatMap(width => ['dark','light'].map(async theme => {
      const page = await browser.newPage({viewport:{width,height:baseline ? 3000 : 760},colorScheme:theme})
      const url = pathToFileURL(path.resolve(__dirname,baseline?'baseline.html':'index.html'))
      url.search = `?w=${width}&theme=${theme}`+(baseline ? '&baseline' : '')
      await page.goto(url.href)
      if (!baseline) {
        const count = await page.locator('img').count()
        if (count !== 14) throw Error('Missing artwork')
        await page.waitForFunction(light=>[...document.images].every(i=>
          i.currentSrc.endsWith('-light.svg')===light),theme==='light')
      }
      await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())))
      const snap = label => page.locator('section').screenshot({
        path:path.join(output,`${label}-${theme}-${width}.png`)})
      if (!baseline && width===375 && theme==='dark') await snap('first')
      await page.waitForTimeout(baseline ? 13500 : 1600)
      await snap(baseline?'before':'after')
      if (!baseline) {
        const metrics = await page.evaluate(async () => {
          const times = []
          for (let i=0;i<=60;i++) {
            times.push(await new Promise(requestAnimationFrame))
            scrollTo(0,(document.body.scrollHeight-innerHeight)*i/60)
          }
          return [document.body.scrollWidth, Math.round(60000/(times[60]-times[0]))]
        })
        console.log(theme,width,'content width, scroll fps',metrics)
        if (metrics[0]>width) throw Error('Overflow')
        if (width===375) {
          await page.emulateMedia({reducedMotion:'reduce'})
          await page.reload()
          await page.waitForTimeout(800)
          await snap('reduced')
        }
      }
      await page.close()
    })))
    if (!baseline) {
      const page = await browser.newPage({viewport:{width:1000,height:740}})
      await page.goto(pathToFileURL(path.resolve(__dirname,'index.html')).href)
      await page.selectOption('#theme','light')
      await page.selectOption('#width','375')
      await page.click('#expand')
      await page.waitForFunction(()=>[...document.images].every(i=>i.currentSrc.endsWith('-light.svg') && i.naturalWidth))
      if(await page.locator('details[open]').count()!==2)throw Error('Preview expansion failed')
      if(await page.locator('section').evaluate(s=>s.clientWidth)!==375)throw Error('Phone preview width')
      await page.click('#expand')
      await page.selectOption('#width','846')
      await page.selectOption('#theme','dark')
      await page.waitForFunction(()=>[...document.images].every(i=>!i.currentSrc.endsWith('-light.svg') && i.naturalWidth))
      if(await page.locator('details[open]').count()!==0)throw Error('Preview collapse failed')
      console.log('Preview controls passed')
    }
  } finally { await browser.close() }
}
fs.mkdirSync(output,{recursive:true})
capture().catch(err => {console.error(err);process.exitCode=1})
