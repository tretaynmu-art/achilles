import {readFile, readdir, writeFile} from 'node:fs/promises'
import {zipSync} from 'fflate'
import {join,sep} from 'node:path'

const paths=await readdir('dist',{recursive:true,withFileTypes:true})
const files={}
for(const entry of paths){
  if(!entry.isFile())continue
  const path=join(entry.parentPath,entry.name)
  const key=path.split(sep).slice(1).join('/')
  files[key]=await readFile(path)
}
if(!files['index.html']||!files['source.zip']||!files['ankle.glb']) throw new Error('Run npm run build first.')
await writeFile('Anatomica-v6-web.zip',zipSync(files,{level:5}))
await writeFile('Anatomica-v6-source.zip',files['source.zip'])
console.log('Anatomica-v6-web.zip + Anatomica-v6-source.zip')
