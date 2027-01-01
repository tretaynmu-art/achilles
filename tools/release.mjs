import {readFile, readdir, writeFile, copyFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {NodeIO} from '@gltf-transform/core'
import {EXTMeshoptCompression} from '@gltf-transform/extensions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import {zipSync} from 'fflate'
import {createHash} from 'node:crypto'

// Keep the authoring GLB untouched. Compress only the distribution, without
// quantizing positions/normals or changing the order of the triangles.
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const source=await io.read('public/ankle.glb')
source.createExtension(EXTMeshoptCompression).setRequired(true)
const packed=await io.writeBinary(source)
const decoded=await io.readBinary(packed)
const before=source.getRoot().listNodes(), after=decoded.getRoot().listNodes()
assert.equal(before.length,130)
assert.equal(after.length,before.length)
for(const [i,node] of before.entries()){
  assert.deepEqual(node.getExtras(),after[i].getExtras())
  assert.deepEqual(node.getMatrix(),after[i].getMatrix())
  const original=node.getMesh().listPrimitives()
  const restored=after[i].getMesh().listPrimitives()
  assert.equal(original.length,restored.length)
  for(const [j,primitive] of original.entries()){
    const copy=restored[j]
    for(const semantic of primitive.listSemantics()){
      assert.deepEqual(primitive.getAttribute(semantic).getArray(),copy.getAttribute(semantic).getArray())
    }
    // Meshopt may cyclically rotate a triangle. Verify winding and all indices.
    const a=primitive.getIndices().getArray(), b=copy.getIndices().getArray()
    assert.equal(a.length,b.length)
    for(let k=0;k<a.length;k+=3){
      const equal=[0,1,2].some(t=>a[k]===b[k+t]&&a[k+1]===b[k+(t+1)%3]&&a[k+2]===b[k+(t+2)%3])
      if(!equal)throw new Error(`Triangle mismatch: ${i}:${j}:${k}`)
    }
  }
}
await writeFile('dist/ankle.glb',packed)
console.log(`Meshopt verified: ${after.length} objects, ${packed.length} bytes.`)
await copyFile('SOURCES.md','dist/SOURCES.md')
const offline=['index.html','ankle.glb','mark.svg','SOURCES.md','ankle-ct.jpg','sprain.jpg','atfl-mr.jpg','planes-mr.jpg']
for(const dir of ['layers','assets']){
  for(const file of await readdir(`dist/${dir}`)){
    if(/\.(?:woff2?|js|css|webp)$/.test(file))offline.push(`${dir}/${file}`)
  }
}
const revision=createHash('sha256')
for(const path of offline.sort())revision.update(path).update(await readFile(`dist/${path}`))
const worker=await readFile('tools/offline-worker.js','utf8')
const version=revision.update(worker).digest('hex').slice(0,20)
await writeFile('dist/atlas-offline.js',`const VERSION=${JSON.stringify(version)}, FILES=${JSON.stringify(offline)};\n${worker}`)

// Only project code and distributed teaching assets belong in the download.
const paths=[
  'package.json','package-lock.json','index.html','tsconfig.json','vite.config.ts',
  'eslint.config.mjs','playwright.config.mjs','tests.mjs','README.txt','SOURCES.md',
  'prepare.py','bake.mjs','finish.py','public/mark.svg','public/ankle.glb',
  'public/ankle-ct.jpg','public/sprain.jpg','public/atfl-mr.jpg','public/planes-mr.jpg',
]
for(const folder of ['src','checks','tools','public/layers']){
  for(const entry of await readdir(folder,{withFileTypes:true})){
    if(entry.isFile()&&/^[\w.-]+\.(?:tsx?|css|m?js|webp)$/.test(entry.name)) paths.push(`${folder}/${entry.name}`)
  }
}
const files=Object.fromEntries(await Promise.all(paths.map(async path=>[path,await readFile(path)])))
await writeFile('dist/source.zip',zipSync(files,{level:5}))
console.log(`Source archive: ${paths.length} files.`)
