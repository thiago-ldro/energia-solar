import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, PointLight, Scene, SphereGeometry,
  WebGLRenderer,
} from 'three'

type Point = { x: number; y: number }
export type OutageLayout = { width: number; height: number; panel: Point; battery: Point; lamp: Point; scale: number }

export function createOutageModels(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha:true, antialias:true, powerPreference:'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  const scene = new Scene()
  const camera = new OrthographicCamera(0,1,1,0,.1,1800)
  camera.position.z = 1000
  const ambient = new AmbientLight('#afc9ee',1.25)
  const rim = new DirectionalLight('#ffdb9e',2.35)
  rim.position.set(200,280,420)
  scene.add(ambient,rim)

  const metal = new MeshStandardMaterial({ color:'#59626d', roughness:.38, metalness:.46 })
  const graphite = new MeshStandardMaterial({ color:'#232c37', roughness:.7 })
  const cell = new MeshStandardMaterial({ color:'#17396c', roughness:.3, metalness:.23 })
  const enamel = new MeshStandardMaterial({ color:'#624129', roughness:.47, metalness:.3 })
  const charge = new MeshStandardMaterial({ color:'#60d8aa', emissive:'#46b685', emissiveIntensity:.7 })
  const bulb = new MeshStandardMaterial({ color:'#9f8064', emissive:'#ffd275', emissiveIntensity:0 })
  const socket = new MeshStandardMaterial({ color:'#75634e', roughness:.57 })
  const makeBox = (parent:Group,w:number,h:number,d:number,x:number,y:number,z:number,material:MeshStandardMaterial) => {
    const mesh = new Mesh(new BoxGeometry(w,h,d),material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
  }
  const panel = new Group()
  makeBox(panel,132,82,9,0,0,0,metal)
  makeBox(panel,124,75,4,0,0,5,graphite)
  for (let row=0;row<5;row++) for (let column=0;column<8;column++) {
    makeBox(panel,13.6,12.6,1.6,-52.5+column*15,28-row*14,8,cell)
  }
  panel.rotation.set(-.25,.36,-.22)

  const battery = new Group()
  makeBox(battery,66,88,37,0,0,0,metal)
  makeBox(battery,60,80,3,0,0,20,graphite)
  makeBox(battery,45,12,2,0,19,22,metal)
  for(let i=0;i<4;i++) makeBox(battery,8,6,2,-15+i*10,19,24,charge)
  for(let i=0;i<5;i++) makeBox(battery,37,1.5,1,0,-15-i*4,23,metal)
  battery.rotation.set(.09,-.39,-.03)

  const lamp = new Group()
  const shade = new Mesh(new CylinderGeometry(12,39,30,40,1,true),enamel)
  shade.position.y = 20
  enamel.side = 2
  lamp.add(shade)
  const fitting = new Mesh(new CylinderGeometry(7,8,13,16),socket)
  fitting.position.y = 39
  lamp.add(fitting)
  const globe = new Mesh(new SphereGeometry(14,28,20),bulb)
  globe.scale.y = 1.1
  lamp.add(globe)
  const pendant = new PointLight('#ffc471',0,550,1.4)
  lamp.add(pendant)
  scene.add(panel,battery,lamp)

  let lastWidth = 0
  let lastHeight = 0
  return {
    draw(layout:OutageLayout, light:number, progress:number) {
      const { width,height,scale } = layout
      if (lastWidth !== width || lastHeight !== height) {
        renderer.setSize(width,height,false)
        camera.right = width
        camera.top = height
        camera.updateProjectionMatrix()
        lastWidth = width
        lastHeight = height
      }
      for(const [group,point] of [[panel,layout.panel],[battery,layout.battery],[lamp,layout.lamp]] as const) {
        group.position.set(point.x,height-point.y,0)
        group.scale.setScalar(scale)
      }
      lamp.rotation.z = Math.sin(progress * 14) * .08
      battery.rotation.y = -.39 + progress * .23
      charge.emissiveIntensity = .37 + light*.8
      bulb.emissiveIntensity = light * 3.2
      pendant.intensity = light * 37
      renderer.render(scene,camera)
    },
    dispose() {
      scene.traverse(object => { if (object instanceof Mesh) object.geometry.dispose() })
      for(const material of [metal,graphite,cell,enamel,charge,bulb,socket]) material.dispose()
      renderer.dispose()
    },
  }
}
