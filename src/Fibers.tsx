import {useEffect,useRef} from 'react'
import {X} from 'lucide-react'

export default function Fibers({degree,stage,progress,close}:{degree:number;stage:number;progress:number;close:()=>void}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const c=ref.current!.getContext('2d')!
    const damage=stage>=0||progress>=.48
    const regain=stage<0?0:[0,0,.03,.18,.36,.53,.66,.8,.93][stage]
    const wave=stage>=0?4:5-4*Math.sin(progress*Math.PI)**2
    c.fillStyle='#311f25';c.fillRect(0,0,500,190)
    if(damage){
      const glow=c.createRadialGradient(246,90,4,270,90,150)
      glow.addColorStop(0,`rgba(200,45,43,${.85*(1-regain)})`);glow.addColorStop(1,'#812f2600')
      c.fillStyle=glow;c.fillRect(0,0,500,190)
    }
    for(let i=0;i<140;i++){
      const broken=damage&&(degree===3||Math.abs(i-70)<(degree===1?9:37))
      const gap=(degree===1?8:degree===2?25:44)+10*Math.sin(i*42)
      const left=250-gap+8*Math.sin(i*1.14),right=250+gap+8*Math.cos(i)
      const y=(x:number)=>i*1.4+wave*Math.sin(x/22+i*.035)+2*Math.sin(i*8+x/62)
      function strand(a:number,b:number,newFiber=false){
        c.beginPath()
        for(let x=a;x<=b;x+=2){
          const dy=newFiber?(1-regain)*16*Math.sin(i+x/8):broken?10*Math.sin(i)*Math.exp(-Math.abs(x-250)/56):0
          c.lineTo(x,y(x)+dy)
        }
        c.lineWidth=newFiber?1+regain:2.6
        c.strokeStyle=newFiber?`rgba(85,242,219,${.65+regain*.34})`:`hsl(${29+4*Math.sin(i)} 50% ${60+19*Math.sin(i*3)+9*Math.sin(i*.27)}%)`
        c.stroke()
      }
      if(!broken){strand(0,500);continue}
      strand(0,left);strand(right,500)
      if((i*37%100)<regain*(degree===3?57:102))strand(left-3,right+3,true)
    }
  },[stage,progress,degree])
  return <div className="micro">
    <small>Связка · схема волокон<button aria-label="Закрыть увеличение" onClick={close}><X size={15}/></button></small>
    <canvas ref={ref} width={500} height={190}/>
    <span>{stage>=3?'Бирюзовый — новая ткань':stage<0&&progress<.48?'Натяжение пучков':['','Микронадрыв','Частичный разрыв','Полный разрыв'][degree]}</span>
  </div>
}
