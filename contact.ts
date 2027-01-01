import * as T from 'three'

// The atlas has no visible floor. Project the lowest vertices onto a small
// horizontal plane to ground the heel and the forefoot in the overview.
// The height field only depends on the visible geometry, never on the camera.
const width=224,height=384,units=104,x0=-.84,z0=-1.16

function soften(src:Float32Array,radius:number){
  const tmp=new Float32Array(src.length)
  const dst=src.slice()
  const kernel=1/(2*radius+1)
  // Three box blurs approximate a Gaussian. The projection has a blank border.
  for(let pass=0;pass<3;pass++){
    for(let y=0;y<height;y++){
      const base=y*width
      let sum=0
      for(let x=-radius;x<width;x++){
        if(x+radius<width)sum+=dst[base+x+radius]
        if(x>radius)sum-=dst[base+x-radius-1]
        if(x>=0)tmp[base+x]=sum*kernel
      }
    }
    for(let x=0;x<width;x++){
      let sum=0
      for(let y=-radius;y<height;y++){
        if(y+radius<height)sum+=tmp[(y+radius)*width+x]
        if(y>radius)sum-=tmp[(y-radius-1)*width+x]
        if(y>=0)dst[y*width+x]=sum*kernel
      }
    }
  }
  return dst
}

export function footprint(shapes:T.BufferGeometry[],floor:number){
  const coverage=new Float32Array(width*height)
  for(const geo of shapes){
    const p=geo.getAttribute('position')
    for(let i=0;i<p.count;i++){
      const lift=p.getY(i)-floor
      if(lift>.46)continue
      const x=Math.round((p.getX(i)-x0)*units)
      const y=Math.round((p.getZ(i)-z0)*units)
      if(x<2||x>=width-2||y<2||y>=height-2)continue
      const density=Math.exp(-Math.max(0,lift)*6)
      for(let dy=-2;dy<=2;dy++){
        const row=(y+dy)*width+x
        for(let j=row-2;j<=row+2;j++)coverage[j]=Math.max(coverage[j],density)
      }
    }
  }
  const near=soften(coverage,5),far=soften(coverage,17)
  const texels=new Uint8Array(coverage.length*4)
  for(let i=0;i<near.length;i++){
    const j=i*4
    texels[j]=texels[j+1]=texels[j+2]=255
    texels[j+3]=Math.round(255*Math.min(1,near[i]*.54+far[i]*.8))
  }
  return texels
}

export function contactShadow(){
  const pixels=new Uint8Array(width*height*4)
  const tex=new T.DataTexture(pixels,width,height)
  tex.magFilter=tex.minFilter=T.LinearFilter
  const mat=new T.MeshBasicMaterial({map:tex,color:0x233d44,transparent:true,depthWrite:false})
  const geo=new T.PlaneGeometry(width/units,height/units)
  const plane=new T.Mesh(geo,mat)
  plane.rotation.x=-Math.PI/2
  plane.position.set(x0+width/(2*units),0,z0+height/(2*units))
  plane.renderOrder=-1
  plane.visible=false
  let prev=''
  return {
    plane,
    update(shapes:T.BufferGeometry[],skin:boolean,opacity:number){
      plane.visible=shapes.length>0&&opacity>.005
      if(!plane.visible)return
      mat.opacity=opacity
      const key=shapes.map(g=>g.id).join(',')
      if(prev===key)return
      const floor=skin?-.735:-.64
      plane.position.y=floor
      pixels.set(footprint(shapes,floor))
      tex.needsUpdate=true
      prev=key
    },
    dispose(){tex.dispose();geo.dispose();mat.dispose()}
  }
}
