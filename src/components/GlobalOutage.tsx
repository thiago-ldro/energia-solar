import { useEffect, useId, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { outageLighting } from './outageLighting.ts'
import type { OutageLayout, createOutageModels } from './outageModels.ts'
import './global-outage.css'

gsap.registerPlugin(ScrollTrigger)

type Models = ReturnType<typeof createOutageModels>
const stopOffsets = [0,.38,.65,.84,1]
const stopShades = [0,.02,.19,.61,1]

export function GlobalOutage({ range }: { range: RefObject<HTMLDivElement | null> }) {
  const id = useId()
  const [skipped,setSkipped] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const darkness = useRef<SVGSVGElement>(null)
  const cables = useRef<SVGSVGElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const gradient = useRef<SVGRadialGradientElement>(null)
  const incoming = useRef<SVGPathElement>(null)
  const output = useRef<SVGPathElement>(null)
  const pulse = useRef<SVGCircleElement>(null)
  const edge = useRef<SVGRectElement>(null)
  const fallback = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const area = range.current
    const scene = root.current
    if (!area || !scene || skipped) return
    const modes = gsap.matchMedia()
    modes.add('(prefers-reduced-motion: no-preference)', () => {
      let renderer: Models | undefined
      let active = true
      let loading = false
      let frame = 0
      let layout: OutageLayout
      let setupFrame = 0
      const state = { progress:0 }

      function updateLayout() {
        const width = window.innerWidth
        const height = window.innerHeight
        const compact = width <= 720
        const scale = Math.min(compact ? .71 : 1.25,Math.max(.45,width/1080))
        layout = {
          width,height,scale,
          panel:{ x:width*(compact ? .20 : .17), y:height*.76 },
          battery:{ x:width*(compact ? .45 : .31), y:height*.79 },
          lamp:{ x:width*.52, y:height*(compact ? .29 : .31) },
        }
        const viewBox = '0 0 '+width+' '+height
        darkness.current?.setAttribute('viewBox',viewBox)
        cables.current?.setAttribute('viewBox',viewBox)
        fallback.current?.setAttribute('viewBox',viewBox)
        edge.current?.setAttribute('width',String(width-4))
        edge.current?.setAttribute('height',String(height-4))
        draw()
      }

      function draw() {
        if (!scene || !layout) return
        const progress = state.progress
        scene.dataset.progress = progress.toFixed(3)
        const { darkness: amount,lamp,hardware,message,closing,pulse: arrival,returning,edge: recovery,edgeLight } = outageLighting(progress)
        scene.dataset.active = String(progress >= .10 && progress < .999)
        const { width,height,scale,panel,battery } = layout
        const lightX = layout.lamp.x + Math.sin(progress*13)*Math.min(13,width*.019)
        const lightY = layout.lamp.y
        const radius = Math.min(width*.76, height*.63) * (.28+.72*lamp) + returning*Math.max(width,height)*.48
        scene.style.setProperty('--outage-alpha',String(amount))
        scene.style.setProperty('--outage-light',String(lamp*amount))
        scene.style.setProperty('--outage-hardware',String(hardware))
        scene.style.setProperty('--outage-message',String(message))
        scene.style.setProperty('--outage-closing',String(closing))
        scene.style.setProperty('--outage-x',lightX+'px')
        scene.style.setProperty('--outage-y',lightY+'px')
        scene.style.setProperty('--outage-radius',radius+'px')

        if (scene.dataset.active !== 'true') return
        const field = gradient.current
        field?.setAttribute('cx',String(lightX))
        field?.setAttribute('cy',String(lightY))
        field?.setAttribute('r',String(radius))
        const lightOpening = Math.min(1,lamp+returning)
        Array.from(field?.children ?? []).forEach((stop,i) => {
          const shade = Math.round(255*(1-lightOpening*(1-stopShades[i])))
          stop.setAttribute('stop-color','rgb('+shade+' '+shade+' '+shade+')')
        })

        const sourceX = battery.x + 20*scale
        const sourceY = battery.y - 42*scale
        const joinY = height*.14
        const lampInput = lightY - 46*scale
        incoming.current?.setAttribute('d','M '+(panel.x+56*scale)+' '+(panel.y+13*scale)+' Q '+(panel.x+75*scale)+' '+(battery.y+66*scale)+' '+battery.x+' '+(battery.y+39*scale))
        const line = output.current
        line?.setAttribute('d','M '+sourceX+' '+sourceY+' V '+joinY+' H '+lightX+' V '+lampInput)
        if (line && pulse.current) {
          const restoringPulse = progress > .75 && progress < .82
          const travel = restoringPulse ? (progress-.75)/.07 : arrival
          const position = line.getPointAtLength(line.getTotalLength()*travel)
          pulse.current.setAttribute('cx',String(position.x))
          pulse.current.setAttribute('cy',String(position.y))
          pulse.current.setAttribute('opacity',String((restoringPulse || progress > .45 && progress < .55) ? Math.sin(travel*Math.PI)*.95 : 0))
        }
        edge.current?.setAttribute('stroke-dashoffset',String(1-recovery))
        edge.current?.setAttribute('opacity',String(edgeLight*.82))
        fallback.current?.querySelector('[data-panel]')?.setAttribute('transform','translate('+panel.x+' '+panel.y+') scale('+scale+')')
        fallback.current?.querySelector('[data-battery]')?.setAttribute('transform','translate('+battery.x+' '+battery.y+') scale('+scale+')')
        fallback.current?.querySelector('[data-lamp]')?.setAttribute('transform','translate('+lightX+' '+lightY+') scale('+scale+')')
        if (hardware > .002) renderer?.draw({ ...layout,lamp:{ x:lightX,y:lightY } },lamp,progress)
      }

      function loadModels() {
        if (loading) return
        loading = true
        void import('./outageModels.ts').then(({ createOutageModels }) => {
          if (!active || !canvas.current) return
          renderer = createOutageModels(canvas.current)
          scene?.setAttribute('data-webgl','true')
          draw()
        }).catch(() => { scene?.removeAttribute('data-webgl') })
      }

      updateLayout()
      const tween = gsap.to(state,{
        progress:1,ease:'none',onUpdate:draw,
        scrollTrigger:{ trigger:area,start:'top 66%',end:'bottom 18%',scrub:true,onEnter:loadModels,onEnterBack:loadModels },
      })
      const observe = new ResizeObserver(() => {
        cancelAnimationFrame(setupFrame)
        setupFrame = requestAnimationFrame(() => {
          updateLayout()
          ScrollTrigger.refresh()
        })
      })
      observe.observe(area)
      observe.observe(document.documentElement)
      const resize = () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(updateLayout)
      }
      window.addEventListener('resize',resize)
      if (tween.scrollTrigger?.isActive) loadModels()
      return () => {
        active = false
        cancelAnimationFrame(frame)
        cancelAnimationFrame(setupFrame)
        observe.disconnect()
        window.removeEventListener('resize',resize)
        tween.scrollTrigger?.kill()
        tween.kill()
        renderer?.dispose()
        scene?.removeAttribute('data-webgl')
        scene?.removeAttribute('data-active')
        scene?.removeAttribute('data-progress')
      }
    })
    return () => modes.revert()
  },[range,skipped])

  return createPortal(<div className="outage-viewport" ref={root}>
    <div className="outage-story" aria-hidden="true">
      <div className="outage-story-main">
        <p className="outage-title">Quando tudo apaga, sua energia pode continuar.</p>
        <p>Com um sistema solar equipado com armazenamento e backup, você pode manter equipamentos essenciais funcionando mesmo durante uma interrupção no fornecimento de energia.</p>
      </div>
      <p className="outage-story-end outage-title">Mais do que economia. Energia para quando você precisa.</p>
    </div>
    <svg ref={darkness} className="outage-darkness" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <radialGradient ref={gradient} id={id+'-light'} gradientUnits="userSpaceOnUse">
          {stopOffsets.map(offset => <stop key={offset} offset={offset} stopColor="white" />)}
        </radialGradient>
        <mask id={id+'-dark'} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect width="100%" height="100%" fill={'url(#'+id+'-light)'} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="#020204" mask={'url(#'+id+'-dark)'} />
    </svg>
    <div className="outage-scatter" aria-hidden="true" />
    <svg ref={cables} className="outage-cables" aria-hidden="true" preserveAspectRatio="none">
      <path ref={incoming} stroke="#688d9b" strokeWidth="2" fill="none" />
      <path ref={output} stroke="#a58767" strokeWidth="1.5" fill="none" />
      <circle ref={pulse} r="4" fill="#ffe4a2" />
      <rect className="outage-edge" ref={edge} x="2" y="2" rx="10" pathLength="1" />
    </svg>
    <canvas ref={canvas} className="outage-models" aria-hidden="true" />
    <svg ref={fallback} className="outage-fallback" aria-hidden="true">
      <g data-panel="">
        <rect x="-66" y="-39" width="132" height="78" rx="3" fill="#192e45" stroke="#7995ac" />
        <path d="M-33 -39V39 M0 -39V39 M33 -39V39 M-66 -13H66 M-66 13H66" stroke="#658197" />
      </g>
      <g data-battery="">
        <rect x="-33" y="-44" width="66" height="88" rx="7" fill="#253340" stroke="#708697" />
        <rect x="-22" y="-22" width="44" height="13" rx="3" fill="#0b2222" />
        <path d="M-16 -15h31" stroke="#8ef6ba" strokeWidth="4" strokeDasharray="5 3" />
      </g>
      <g data-lamp="">
        <circle className="outage-fallback-bulb" r="14" fill="#fff3c7" />
        <path d="M-11 -38H11L39 -6Q0 9-39 -6Z" fill="#7a5536" stroke="#c09063" />
      </g>
    </svg>
    <div className="outage-dust" aria-hidden="true">
      {Array.from({ length:16 },(_,i) => <i key={i} style={{ left:(6+i*37%91)+'%',top:(5+i*53%88)+'%',animationDelay:-i*.41+'s' }} />)}
    </div>
    <button className="outage-skip" type="button" onClick={() => {
      setSkipped(true)
      areaHeading(range.current)?.focus({ preventScroll:true })
    }}>Pular animação</button>
  </div>,document.body)
}

function areaHeading(element: HTMLDivElement | null) {
  return element?.querySelector<HTMLElement>('#cycle-title')
}
