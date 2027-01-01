import * as THREE from 'three'

// Сглаживание силуэта учебной модели. Исходные вершины остаются на месте.
export function refine(mesh:THREE.Mesh, group:string):void {
  if (group !== 'ligament' && group !== 'capsule') return
  const geo = mesh.geometry
  const { position, normal } = geo.attributes
  const index = geo.index
  if (!index || !position || !normal || position.count > 3000 ||
      Object.keys(geo.attributes).length !== 2 || geo.groups.length ||
      Object.keys(geo.morphAttributes).length) return

  const bounds = new THREE.Box3()
  const points:number[] = []
  const p = new THREE.Vector3(), q = new THREE.Vector3()
  const n = new THREE.Vector3(), m = new THREE.Vector3()
  const edge = new THREE.Vector3(), offset = new THREE.Vector3()
  for (let i=0; i<position.count; i++) {
    p.fromBufferAttribute(position,i)
    bounds.expandByPoint(p)
    points.push(p.x,p.y,p.z)
  }
  const midpoints = new Map<number, number>()
  function midpoint(a:number,b:number) {
    const key = Math.min(a,b)*position.count + Math.max(a,b)
    const existing = midpoints.get(key)
    if (existing !== undefined) return existing
    p.fromBufferAttribute(position,a)
    q.fromBufferAttribute(position,b)
    n.fromBufferAttribute(normal,a).normalize()
    m.fromBufferAttribute(normal,b).normalize()
    edge.subVectors(q,p)
    p.lerp(q,.5)
    // Середина кубической кривой Эрмита с проекцией ребра на касательные.
    // На резких перегибах и длинных рёбрах ограничиваем смещение.
    if (n.dot(m) > 0) {
      offset.copy(m).multiplyScalar(edge.dot(m)).addScaledVector(n,-edge.dot(n))
      offset.multiplyScalar(.125).clampLength(0,Math.min(.001,edge.length()*.065))
      p.add(offset).clamp(bounds.min,bounds.max)
    }
    const id = points.length/3
    points.push(p.x,p.y,p.z)
    midpoints.set(key,id)
    return id
  }
  const faces:number[] = []
  for (let i=0; i<index.count; i+=3) {
    const a=index.getX(i), b=index.getX(i+1), c=index.getX(i+2)
    const ab=midpoint(a,b), bc=midpoint(b,c), ca=midpoint(c,a)
    faces.push(a,ab,ca, ab,b,bc, ca,bc,c, ab,bc,ca)
  }
  geo.setIndex(faces)
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  geo.deleteAttribute('normal')
  geo.computeVertexNormals()
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
}
