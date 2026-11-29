import { useEffect, useRef } from 'react'

// Simplified coastline rings in longitude/latitude for the rotating educational illustration.
const land = [
  [[-168,64],[-141,70],[-128,73],[-101,76],[-80,72],[-60,57],[-54,51],[-69,45],[-78,32],[-81,26],[-91,29],[-98,26],[-88,18],[-83,9],[-79,8],[-82,16],[-100,20],[-110,24],[-117,33],[-124,48],[-140,58],[-158,58]],
  [[-81,10],[-71,12],[-62,9],[-50,4],[-35,-7],[-41,-20],[-51,-27],[-59,-39],[-68,-55],[-74,-48],[-72,-35],[-78,-17],[-81,-4]],
  [[-73,61],[-49,59],[-22,71],[-19,78],[-44,84],[-67,79]],
  [[-11,37],[3,44],[16,43],[29,43],[39,46],[38,55],[29,62],[20,72],[38,75],[62,73],[82,76],[110,74],[136,71],[163,67],[179,64],[164,57],[142,53],[128,38],[122,25],[112,19],[108,10],[104,1],[97,7],[98,17],[90,24],[81,8],[75,12],[68,25],[52,26],[53,14],[43,13],[37,25],[33,34],[23,36],[11,37],[7,43],[-4,42]],
  [[-17,14],[-11,29],[-3,36],[13,37],[31,31],[35,22],[43,11],[51,11],[42,-6],[39,-15],[30,-31],[18,-35],[12,-25],[10,-10],[4,3],[-9,5]],
  [[112,-22],[115,-33],[128,-35],[138,-34],[150,-39],[154,-29],[150,-20],[143,-11],[137,-16],[126,-14]],
  [[96,5],[108,-2],[119,-5],[132,-3],[141,-3],[153,-8],[144,-11],[138,-8],[118,-9],[107,-7]],
  [[-11,50],[-8,58],[-3,59],[1,53],[1,50]],
  [[129,32],[135,35],[140,40],[144,45],[142,35],[136,32]],
  [[48,-13],[51,-15],[46,-26],[43,-24],[44,-19]],
  [[166,-47],[170,-45],[176,-39],[178,-35],[178,-43]],
  [[-180,-70],[-130,-72],[-73,-66],[-45,-75],[0,-71],[61,-67],[95,-65],[145,-68],[180,-70],[180,-89],[-180,-89]],
]

function inside(x: number, y: number, ring: number[][]) {
  let hit = false
  for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [ax,ay] = ring[i]
    const [bx,by] = ring[j]
    if ((ay > y) !== (by > y) && x < (bx-ax)*(y-ay)/(by-ay)+ax) hit = !hit
  }
  return hit
}

const radians = Math.PI/180
const dots = Array.from({ length: 57 }, (_, row) => {
  const lat = -84+row*3
  const circle = Math.cos(lat*radians)
  const count = Math.ceil(circle*119)
  return Array.from({ length: count }, (_,column) => {
    const lon = -180+(column+row%2*.45)*360/count
    return { latitude: Math.sin(lat*radians), circle, longitude: lon*radians, land: land.some(ring => inside(lon,lat,ring)) }
  })
}).flat()

export function Globe({ visible, progress }: { visible: boolean; progress: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const angle = useRef(-.72)
  useEffect(() => {
    const node = canvas.current
    const context = node?.getContext('2d')
    if (!node || !context) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const small = matchMedia('(max-width: 600px)')
    const size = small.matches ? 420 : 660
    node.width = node.height = size
    let frame = 0
    let last = 0
    const center = size/2
    const radius = size*.345
    const shade = context.createRadialGradient(center*.73,center*.63,0,center,center,radius)
    shade.addColorStop(0,'#285974')
    shade.addColorStop(.59,'#112d40')
    shade.addColorStop(1,'#040e18')
    function draw() {
      if (!context) return
      context.clearRect(0,0,size,size)
      context.fillStyle = shade
      context.beginPath()
      context.arc(center,center,radius,0,Math.PI*2)
      context.fill()
      for (let index=0;index<dots.length;index+=1) {
        if (small.matches && index%3 === 0) continue
        const { longitude, circle, latitude, land: ground } = dots[index]
        const time = longitude-angle.current
        const ox = Math.sin(time)*circle
        const oz = Math.cos(time)*circle
        const depth = oz*.958 + latitude*.286
        if (depth <= 0) continue
        const height = latitude*.958 - oz*.286
        const alpha = .21 + depth*.73
        context.fillStyle = ground ? 'rgba(126,241,173,'+alpha+')' : 'rgba(123,186,224,'+(alpha*.31)+')'
        const width = (size/660)*(ground ? 2.65 : 1.32)*(.65+.35*depth)
        context.fillRect(center+ox*radius,center-height*radius,width,width)
      }
    }
    function tick(now: number) {
      if (now-last > 34) {
        angle.current += .0027
        draw()
        last = now
      }
      frame = requestAnimationFrame(tick)
    }
    draw()
    const update = () => {
      cancelAnimationFrame(frame)
      if (visible && !reduced.matches) frame = requestAnimationFrame(tick)
      else draw()
    }
    update()
    reduced.addEventListener('change',update)
    return () => {
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change',update)
    }
  }, [visible])
  return <div className={'globe-visual'+(visible?' is-visible':'')}>
    <canvas ref={canvas} role="img" aria-label="Globo terrestre giratório com continentes iluminados e órbitas de energia" />
    <i className="globe-orbit" aria-hidden="true" /><i className="globe-orbit" aria-hidden="true" />
    <svg className="globe-trees" viewBox="0 0 400 400" aria-hidden="true">
      {[[-1,35],[12,72],[2,95],[19,122],[5,147]].map(([offset,angle],i) => {
        const radians = angle*Math.PI/180
        const scale = Math.max(.24, Math.min(1, .25+progress*1.9-i*.08))
        return <g key={angle} transform={'translate('+(200+Math.cos(radians)*146)+' '+(200+Math.sin(radians)*146)+') rotate('+(angle-90+offset)+') scale('+scale+')'}><path d="M0 0V24" stroke="#94ceab" strokeWidth="2" /><path d="m0 22-10-10h6l-8-8h24l-8 8h6z" fill="#5acb9a" transform="translate(0 32) rotate(180)" /></g>
      })}
    </svg>
  </div>
}
