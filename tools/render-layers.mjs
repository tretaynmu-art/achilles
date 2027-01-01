// Reproduce menu illustrations from the licensed local GLB and the atlas renderer.
// Start Vite and pass its local URL. Requires the Playwright development dependency.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const server=new URL(process.argv[2]||'http://127.0.0.1:5173/')
if(!['localhost','127.0.0.1'].includes(server.hostname)) throw new Error('Use a local development server.')
const browser=await chromium.launch({
  executablePath:process.env.ANATOMICA_CHROMIUM,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader'],
})
try {
  const page=await browser.newPage({reducedMotion:'reduce'})
  await page.route('**/layer-studio',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto(new URL('/layer-studio',server).href)
  const illustrations=await page.evaluate(async()=>{
    const [{createScene},{keys,preset}]=await Promise.all([import('/src/scene.ts'),import('/src/model.ts')])
    const host=document.createElement('div')
    host.style.cssText='width:224px;height:224px'
    document.body.append(host)
    let api
    await new Promise((resolve,reject)=>{
      api=createScene(host,document.createElement('div'),()=>{},resolve,reject)
    })
    const canvas=host.querySelector('canvas')
    const results={}
    for (const layer of keys) {
      const levels=preset(layer)
      if(['nerve','vessel','ligament','cartilage','tendon','capsule'].includes(layer)) levels.bone=layer==='cartilage'?24:16
      api.update({mode:'atlas',labels:false,levels,hidden:[],axis:0,cut:35,healing:-1,motion:0,progress:0,spread:0})
      api.view(0,1.05)
      if(['ligament','capsule','cartilage'].includes(layer)) {
        api.focus()
        api.zoom(layer==='capsule'?1.5:1.04)
      }
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      const thumb=document.createElement('canvas')
      thumb.width=thumb.height=120
      const ctx=thumb.getContext('2d')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(canvas,0,0,120,120)
      results[layer]=thumb.toDataURL('image/webp',.94).split(',')[1]
    }
    api.destroy()
    return results
  })
  await mkdir('public/layers',{recursive:true})
  for (const [layer,base64] of Object.entries(illustrations)){
    await writeFile(`public/layers/${layer}.webp`,Buffer.from(base64,'base64'))
  }
} finally {
  await browser.close()
}
