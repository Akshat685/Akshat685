// Optional Playwright checks of the Markdown layout and SVG animation timeline.
const {chromium} = require('playwright')
const {marked} = require('marked')
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const output = path.join(root, 'docs/screenshots')
const file = name => pathToFileURL(path.join(root, name)).href

async function check() {
  const browser = await chromium.launch({channel: process.env.CHANNEL || 'chrome'})
  try {
    const page = await browser.newPage({viewport:{width:375,height:760}})
    const md = fs.readFileSync(path.join(root,'README.md'),'utf8')
      .replace(/https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/refs\/heads\/main\/([\w-]+\.svg)\?v=[a-f0-9]{12}/g,'$1')
    // No requests to counters or external hosts from QA.
    const html = marked.parse(md).replace(/<picture>[^]*?<\/picture>/g,
      block => block.includes('srcset="https:') ? '' : block)
    await page.goto(file('preview/index.html')+'?w=375&theme=dark')
    await page.setContent(`<base href="${file('README.md')}">
      <style>body{margin:0;font:16px/1.5 "Segoe UI",Arial,sans-serif;color:#20252b}
      img{max-width:100%;height:auto}a{color:#0969da}
      @media(prefers-color-scheme:dark){body{background:#0d1117;color:#f0f6fc}a{color:#58a6ff}}
      p,details{margin:0 0 16px}h2{font-weight:600;font-size:24px;line-height:1.25;padding-bottom:8px;border-bottom:1px solid #818b983f;margin:24px 0 16px}summary{cursor:pointer}
      </style>${html}`)
    for (const width of [320,375,768,830,846]) {
      await page.setViewportSize({width,height:760})
      for (const theme of ['light','dark']) {
        await page.emulateMedia({colorScheme:theme})
        await page.waitForFunction(light => [...document.images].every(i =>
          i.complete && i.naturalWidth && i.currentSrc.endsWith('-light.svg') === light
        ),theme==='light',{timeout:5000})
        const sizes = await page.evaluate(() => {
          const cards=Array.from(document.querySelectorAll('a picture img'))
          const rows=new Set(cards.map(card=>Math.round(card.getBoundingClientRect().top)))
          return [document.images.length,document.body.scrollWidth,cards.length,rows.size]
        })
        assert.deepEqual(sizes,[14,width,5,width>=768?3:5])
        if ([375,768,830].includes(width)) {
          await page.screenshot({fullPage:true,path:path.join(output,`readme-${theme}-${width}.png`)})
        }
        if(width===846 && theme==='dark'){
          for(const item of await page.locator('summary').all()) await item.click()
          assert.equal(await page.locator('details[open]').count(),2)
          await page.screenshot({fullPage:true,path:path.join(output,'expanded-dark-846.png')})
          for(const item of await page.locator('summary').all()) await item.click()
        }
        console.log('README',width,theme,sizes)
      }
    }
    await page.setViewportSize({width:660,height:195})
    await page.goto(file('banner.svg'))
    for (const [time,index] of [[0,0],[7,1],[13,2],[18,0]]) {
      const widths = await page.evaluate(t=>{
        const svg=document.querySelector('svg')
        svg.pauseAnimations()
        svg.setCurrentTime(t)
        return [...svg.querySelectorAll('clipPath rect')].map(r=>r.width.animVal.value)
      },time)
      console.log('Paused at',time,widths)
      assert(widths[index]>0 && widths.filter(Boolean).length===1)
      if (time!==18) await page.screenshot({path:path.join(output,`role-${time}.png`)})
    }
    await page.emulateMedia({reducedMotion:'reduce'})
    const visible = await page.evaluate(() => ['.motion','.still','.lift'].map(selector=>{
      const s=getComputedStyle(document.querySelector(selector))
      return [s.display,s.animationName]
    }))
    console.log('Reduced motion',visible)
    assert.equal(visible[0][0],'none')
    assert.equal(visible[1][0],'inline')
    assert.equal(visible[2][1],'none')
    await page.goto(file('preview/index.html')+'?w=375&theme=dark')
    const hero = page.locator('img').first()
    const a=await hero.screenshot()
    await page.waitForTimeout(7000)
    const b=await hero.screenshot()
    assert(a.equals(b),'Reduced-motion hero should remain static')
    console.log('Reduced-motion img stable at seven seconds')
  } finally {await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
