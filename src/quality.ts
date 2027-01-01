export type RenderQuality=0|1|2
export type RenderMode=RenderQuality|3
export const AUTO_QUALITY=3
const BATCH=12
const IDLE_MS=350

// Samples only redraws the app already requested. No extra animation loop.
export function createAdaptiveQuality(){
  let previous:number|undefined, count=0, total=0, fastWindows=0, cooldown=0
  let level:RenderQuality=1
  const clearWindow=()=>{count=0;total=0}
  return {
    reset(){previous=undefined;clearWindow();fastWindows=0;cooldown=0;level=1},
    sample(time:number):RenderQuality{
      const elapsed=previous===undefined?0:time-previous
      previous=time
      if(elapsed<=0||elapsed>IDLE_MS){clearWindow();fastWindows=0;return level}
      total+=elapsed
      if(++count<BATCH)return level
      const average=total/count
      clearWindow()
      if(cooldown){cooldown--;return level}
      if(average>=28){
        fastWindows=0
        if(level>0){level=level===2?1:0;cooldown=2}
      }else if(average<=18&&level<2){
        if(++fastWindows===3){level=level===0?1:2;fastWindows=0;cooldown=3}
      }else fastWindows=0
      return level
    }
  }
}
