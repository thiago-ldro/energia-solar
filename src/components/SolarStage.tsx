import { memo, useId, useState, type CSSProperties, type PointerEvent } from 'react'
import { Plus } from 'lucide-react'
import type { Solid, Stage, XYZ } from './solarScenes.ts'

const WIDTH = 800
const HEIGHT = 478

type Spot = { label: string; href?: string }
type Props = {
  stage: Stage
  label: string
  visible: boolean
  rotation?: number
  zoom?: number
  color?: string
  progress?: number
  spots?: readonly Spot[]
  active?: number
  onSelect?: (index: number) => void
}

export const SolarStage = memo(function SolarStage({ stage, label, visible, rotation = 0, zoom = 69, color, progress, spots, active, onSelect }: Props) {
  const id = useId()
  const [tilt,setTilt] = useState(0)
  const angle = .65 + rotation + tilt
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const project = ([x,y,z]: XYZ) => ({
    x: WIDTH/2 + (x*cos-z*sin)*zoom,
    y: HEIGHT*.65 + ((x*sin+z*cos)*.54-y*.84)*zoom,
    depth: (x*sin+z*cos)*.84+y*.54,
  })
  const points = (face: XYZ[]) => face.map(point => {
    const { x,y } = project(point)
    return x.toFixed(2)+','+y.toFixed(2)
  }).join(' ')
  const shape = ({ position: [x,y,z], size: [w,h,d] }: Solid) => [
    [[x+w,y,z],[x+w,y,z+d],[x+w,y+h,z+d],[x+w,y+h,z]],
    [[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]],
    [[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],
  ] as XYZ[][]
  const faces = stage.solids.flatMap((solid,i) => {
    const [width,height,length] = solid.size
    const top = solid.position[1]+height
    const ground = top <= .075 || (top <= .21 && width >= 3.7 && length >= 2.8)
    return shape(solid).map((face,side) => ({
      solid, face, side, key: i+'-'+side,
      depth: face.reduce((sum,p) => sum + project(p).depth,0)/4 - (ground ? 12 : 0),
    }))
  }).sort((a,b) => a.depth-b.depth)
  const day = progress === undefined ? 1 : Math.max(0,Math.sin(Math.PI*progress/.74))
  const dark = progress !== undefined && progress >= .74
  const sunlight = progress === undefined ? 0 : Math.min(1,progress/.74)
  const style = { '--scene-sky': color, '--sunlight': day } as CSSProperties
  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    setTilt(((event.clientX - box.left) / box.width - .5)*.23)
  }
  return <div className={'solar-stage' + (visible ? ' is-visible' : '')} style={style} onPointerMove={follow} onPointerLeave={() => setTilt(0)}>
    <svg viewBox={'0 0 '+WIDTH+' '+HEIGHT} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id+'-panel'} x1="0%" x2="100%" y1="0%" y2="100%"><stop stopColor="#4e7ca7"/><stop offset=".42" stopColor="#162f53"/><stop offset=".61" stopColor="#456b91"/><stop offset="1" stopColor="#0e2344"/></linearGradient>
        <linearGradient id={id+'-wire'}><stop stopColor="#71d9ff"/><stop offset="1" stopColor="#e7f9ff"/></linearGradient>
        <radialGradient id={id+'-sun'}><stop stopColor="#fff6bb" /><stop offset=".28" stopColor="#ffb958" stopOpacity=".75"/><stop offset="1" stopColor="#ff922f" stopOpacity="0"/></radialGradient>
        <filter id={id+'-light'} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      {progress !== undefined && <g aria-hidden="true">
        {dark ? <g opacity={Math.min(1,.3+(progress-.74)*4)}>
          {Array.from({length:36},(_,i) => <circle key={i} cx={51+i*101%706} cy={25+i*31%168} r={i%5===0 ? 1.35 : .76} fill="#d6edff" opacity={.34+i%5*.135}/>)}
          <circle cx={658-(progress-.74)*440} cy={55+(1-progress)*131} r="17" fill="#c6dbf4" filter={'url(#'+id+'-light)'}/>
        </g> : <>
          <circle cx={90+sunlight*620} cy={214-Math.sin(Math.PI*sunlight)*148} r="73" fill={'url(#'+id+'-sun)'}/>
          <circle cx={90+sunlight*620} cy={214-Math.sin(Math.PI*sunlight)*148} r="19" fill="#fff3b6"/>
        </>}
      </g>}
      <ellipse cx="405" cy="344" rx="282" ry="92" fill="#000" opacity=".24" />
      <g aria-hidden="true" opacity=".27" className="stage-grid">
        {Array.from({length: 17},(_,i) => {
          const value = (i-8)*.55
          return <g key={i}><polyline points={points([[value,-.30,-4.4],[value,-.30,4.4]])}/><polyline points={points([[-4.4,-.30,value],[4.4,-.30,value]])}/></g>
        })}
      </g>
      <g style={{ filter: progress === undefined ? undefined : 'brightness('+(.43+day*.59)+')' }}>
      {faces.map(({ solid, face, side, key }) => {
        const [[x,y,z], [w,h,d]] = [solid.position, solid.size]
        const top = solid.solar && side === 2
        return <g key={key}>
          <polygon points={points(face)} fill={top ? 'url(#'+id+'-panel)' : solid.color} className={'stage-face face-'+side}
            stroke={solid.solar ? '#a4c3d6' : '#bed0d4'} strokeOpacity={solid.solar ? '.8' : '.11'}
            filter={solid.light ? 'url(#'+id+'-light)' : undefined}/>
          {top && <g fill="none" stroke="#c0dcf1" strokeWidth=".54" strokeOpacity=".67">
            {[.2,.4,.6,.8].map(cell => <polyline key={cell} points={points([[x+.02,y+h,z+d*cell],[x+w-.02,y+h,z+d*cell]])}/>)}
            {[.16,.33,.5,.66,.83].map(cell => <polyline key={cell} strokeOpacity={cell===.5 ? .68 : .28} points={points([[x+w*cell,y+h,z+.01],[x+w*cell,y+h,z+d-.01]])}/>)}
          </g>}
        </g>
      })}
      </g>
      {stage.cables.map(({points: path,strength,color: cableColor},i) => <g key={i} opacity={.28+.72*strength}>
        <polyline points={points(path)} className="stage-cable" stroke={cableColor ?? '#61c9ff'} />
        {strength > .13 && <polyline points={points(path)} className="stage-pulse" stroke={cableColor ?? '#b5eaff'} pathLength="1" filter={'url(#'+id+'-light)'} style={{ animationDelay: -i*.48+'s' }}/>}
        <circle cx={project(path[path.length-1]).x} cy={project(path[path.length-1]).y} r={strength*2.3} fill={cableColor ?? '#c8f3ff'}/>
      </g>)}
    </svg>
    {spots?.map((spot,i) => {
      const { x,y } = project(stage.hotspots[i])
      const location = { left: (x/WIDTH*100)+'%', top: (y/HEIGHT*100)+'%' }
      if (spot.href) return <a key={spot.label} className="scene-spot" href={spot.href} style={location} aria-label={spot.label} onFocus={() => onSelect?.(i)} onPointerEnter={() => onSelect?.(i)}><Plus size={17} aria-hidden="true" /></a>
      return <button type="button" key={spot.label} className="scene-spot" style={location} aria-pressed={active===i} aria-label={spot.label} onClick={() => onSelect?.(i)}><Plus size={17} aria-hidden="true" /></button>
    })}
  </div>
})
