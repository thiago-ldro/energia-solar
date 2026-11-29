export type XYZ = [number, number, number]
export type Solid = { position: XYZ; size: XYZ; color: string; solar?: boolean; light?: boolean }
export type Conduit = { points: XYZ[]; strength: number; color?: string }
export type Stage = { solids: Solid[]; cables: Conduit[]; hotspots: XYZ[] }

function model(): Stage {
  return { solids: [], cables: [], hotspots: [] }
}

function block(stage: Stage, color: string, position: XYZ, size: XYZ, style?: 'solar' | 'light') {
  stage.solids.push({ position, size, color, solar: style === 'solar', light: style === 'light' })
}

function wire(stage: Stage, points: XYZ[], strength: number, color?: string) {
  stage.cables.push({ points, strength, color })
}

function platform(stage: Stage, width: number, depth: number) {
  block(stage, '#172b3c', [-width/2,-.27,-depth/2], [width,.27,depth])
  block(stage, '#304954', [-width/2,-.03,-depth/2], [width,.03,depth])
}

function tree(stage: Stage, x: number, z: number, height = .72) {
  block(stage,'#61463e',[x-.04,0,z-.04],[.08,height,.08])
  block(stage,'#417458',[x-.19,height*.43,z-.19],[.38,height*.65,.38])
  block(stage,'#60986d',[x-.13,height*.9,z-.13],[.28,height*.37,.26])
}

function vehicle(stage: Stage, x: number, z: number, color: string) {
  block(stage,'#111b2a',[x-.025,.035,z+.12],[.54,.14,.16])
  block(stage,'#111b2a',[x-.025,.035,z+.57],[.54,.14,.15])
  block(stage,color,[x,.125,z],[.49,.17,.83])
  block(stage,'#547188',[x+.046,.29,z+.2],[.39,.143,.37])
  block(stage,'#e5f5ff',[x+.06,.21,z+.822],[.11,.045,.024],'light')
  block(stage,'#e5f5ff',[x+.32,.21,z+.822],[.11,.045,.024],'light')
}

function modules(stage: Stage, x: number, y: number, z: number, count: number, width: number, depth: number) {
  for (let i=0;i<count;i++) block(stage, '#2166a7', [x+i*(width+.056),y,z],[width,.044,depth],'solar')
}

export const devices = ['Iluminação', 'Televisão', 'Ar-condicionado', 'Geladeira', 'Computador', 'Carregador veicular']

export function house(kind: 'cutaway' | 'closed' | 'installation', amount: number, options: { solar?: boolean; battery?: boolean; nighttime?: boolean } = {}) {
  const stage = model()
  const { solar = true, battery = false, nighttime = false } = options
  const open = kind === 'cutaway'
  const part = kind === 'installation' ? amount * 6 : 6
  const light = nighttime ? '#f8ba59' : '#6e9db2'
  platform(stage,6.5,4.85)
  block(stage,'#49616b',[2,-.005,-1.02],[1.04,.028,2.99])
  block(stage,'#a59078',[-.32,.01,1.43],[.64,.029,.77])
  tree(stage,-2.6,-1.62,1.1)
  tree(stage,2.65,-1.74,.91)
  tree(stage,-2.63,1.33,.81)
  block(stage,'#63717c',[-2,.01,-1.68],[4,.148,3.24])
  block(stage,'#c2a98c',[-1.9,.16,-1.6],[3.82,.037,3.06])
  block(stage,'#b4b8b3',[-2,.16,-1.68],[4,.96,.12])
  block(stage,'#c6cec8',[-2,.16,-1.56],[.145,.96,3.08])
  if (!open) {
    block(stage,'#a9b5af',[-2,.16,1.39],[1,.96,.16])
    block(stage,light,[-1,.16,1.39],[2.87,.96,.115],nighttime ? 'light' : undefined)
    block(stage,light,[1.90,.16,-1.54],[.105,.96,2.92],nighttime ? 'light' : undefined)
    for (let i=0;i<5;i++) {
      block(stage,'#41515f',[-.98+i*.72,.16,1.49],[.038,.98,.036])
      block(stage,'#41515f',[1.99,.16,-1.46+i*.71],[.035,.98,.037])
    }
  } else {
    block(stage,'#8a9fa9',[.46,.2,-1.57],[.08,.72,1.09])
    block(stage,'#56687b',[-1.53,.19,.05],[1.19,.051,.96])
    block(stage,'#e0cab0',[-1.5,.23,.69],[1.20,.18,.44])
    block(stage,'#cfb69b',[-1.5,.36,1.02],[1.2,.23,.114])
    block(stage,'#a48163',[-1.35,.25,.12],[.84,.115,.4])
    block(stage,'#93856b',[.37,.56,.08],[.99,.059,.55])
    block(stage,'#435666',[.44,.2,.12],[.073,.36,.47])
    block(stage,'#435666',[1.2,.2,.12],[.073,.36,.47])
    const targets: XYZ[] = [[-1.37,1.13,.3],[-1.19,.70,-1.51],[.93,.97,-1.5],[1.64,.68,-1.01],[.86,.73,.32],[2.32,.39,.04]]
    const positions: XYZ[] = [[-1.48,1.07,.22],[-1.68,.46,-1.56],[.55,.89,-1.62],[1.44,.20,-1.21],[.61,.63,.26],[2.2,.08,-.07]]
    const sizes: XYZ[] = [[.23,.12,.18],[.95,.51,.058],[.77,.18,.16],[.43,.78,.43],[.46,.24,.055],[.24,.43,.2]]
    const colors = ['#ffe8a7','#81bdff','#b3efff','#9de7c1','#7cbcff','#6ff2af']
    const screens: XYZ[] = [[.18,.07,.13],[.84,.39,.025],[.65,.042,.025],[.058,.19,.021],[.39,.17,.012],[.15,.08,.028]]
    targets.forEach((target, i) => {
      const charged = amount > (i+1)/8
      block(stage, ['#7c7060','#1a2633','#d2d9d6','#8b9fa9','#293741','#3e5f65'][i],positions[i],sizes[i])
      block(stage,charged ? colors[i] : '#192939',[i===1 ? -1.62 : i===2 ? .60 : i===4 ? .645 : target[0]-.045,target[1]-(i===1 ? .19 : .03),target[2]+(i===3 ? .235 : 0)],screens[i],charged ? 'light' : undefined)
      wire(stage,[[-1.78,.54,-.2],[-1.68,.217,-.2],[target[0],.22,-.2],[target[0],.225,target[2]],target],charged ? 1 : .08)
    })
    vehicle(stage,2.39,.46,'#63859d')
  }
  const roofDepth = open ? 1.31 : 3.52
  if (part >= 2) {
    // Smaller faces keep the roof deck behind the modules at oblique viewing angles.
    for (let i=0;i<9;i++) {
      block(stage,'#425262',[-2.18+i*4.35/9,1.105,-1.78],[4.35/9,.14,roofDepth])
      block(stage,'#657681',[-2.11+i*4.22/9,1.245,-1.71],[4.22/9,.04,roofDepth-.15])
    }
  }
  const roofZ = open ? -1.58 : -1.2
  if (solar && part >= 3) {
    for (const d of [.12,.82]) block(stage,'#b3ccd5',[-1.7,1.30,roofZ+d],[3.1,.035,.055])
    for (let i=0;i<4;i++) {
      const drop = Math.min(1, Math.max(0, (part-3.35-i*.19)*3.1))
      if (drop > 0) modules(stage,-1.64+i*.76,1.344+(1-drop)*(1+i*.12),roofZ,1,.69,1.02)
    }
  }
  if (solar && part >= 4.7) {
    const live = kind === 'installation' ? Number(part >= 5.75) : nighttime ? 0 : Math.max(.14,amount)
    block(stage,'#adc5cc',[-1.93,.49,-.34],[.20,.4,.34])
    block(stage,live ? '#6bd9ff' : '#345364',[-1.725,.70,-.26],[.026,.076,.18],live ? 'light' : undefined)
    wire(stage,[[1.113,1.37,roofZ+.77],[1.33,1.37,roofZ+.77],[1.33,1.3,-.12],[-1.70,1.29,-.12],[-1.72,.80,-.17]],live,'#ffd063')
    if (!open && !nighttime) wire(stage,[[-1.72,.49,-.17],[-1.72,.13,1.58],[1.53,.11,1.58],[1.53,.39,1.52]],live,'#74efbb')
    if (battery) {
      block(stage,'#799797',[-1.43,.16,1.42],[.4,.55,.22])
      block(stage,'#70efbd',[-1.34,.42,1.641],[.22,.09,.016],'light')
      if (nighttime) wire(stage,[[-1.22,.44,1.56],[-1.22,.16,1.62],[1.53,.13,1.62],[1.53,.39,1.52]],1,'#7aefbd')
      else wire(stage,[[-1.83,.21,1.56],[-1.22,.21,1.56],[-1.22,.44,1.56]],.45,'#7aefbd')
    } else if (nighttime) {
      wire(stage,[[2.9,.09,2.17],[1.56,.09,2.17],[1.56,.39,1.60]],1,'#85bcff')
    }
  }
  return stage
}

export function system(progress: number, active: number) {
  const stage = model()
  platform(stage,5.65,3.70)
  const apart: XYZ[] = [[-2,1.83,-.81],[-2,1.03,-.78],[-.28,1.04,.92],[.92,1.27,-1.03],[1.25,.36,-.1],[.09,.62,1.10],[1.88,.65,.82]]
  const together: XYZ[] = [[-2,.75,-.81],[-2,.63,-.78],[-.31,.5,.57],[.90,.48,-.31],[1.38,.36,.31],[.73,.23,.98],[1.85,.25,.92]]
  const parts = apart.map((point,i) => point.map((value,j) => value + (together[i][j]-value)*progress) as XYZ)
  parts.forEach(([x,y,z], i) => {
    const selected = active === i
    if (i===0) modules(stage,x,y,z,2,.81,1.36)
    if (i===1) {
      block(stage,'#9eb6c6',[x,y,z+.07],[1.74,.075,.08])
      block(stage,'#9eb6c6',[x,y,z+.93],[1.74,.075,.08])
    }
    if (i===2) {
      wire(stage,[[x-.99,y+.04,z-.19],[x-.41,y+.04,z+.11],[x,y+.03,z],[x+.46,y+.02,z-.32],[x+.86,y-.06,z-.28]],1,'#ffc84d')
    }
    if (i===3) {
      block(stage,selected ? '#c7e6f0' : '#9cb3c2',[x,y,z],[.72,.23,.65])
      block(stage,'#65dfff',[x+.18,y+.236,z+.19],[.33,.027,.19],'light')
    }
    if (i===4) {
      block(stage,'#65798a',[x,y,z],[.62,.135,.48])
      for (let j=0;j<3;j++) block(stage,'#c8d7d8',[x+.062+j*.18,y+.136,z+.10],[.115,.077,.26])
    }
    if (i===5) {
      block(stage,'#9caeba',[x,y,z],[.51,.17,.56])
      block(stage,'#71eaa8',[x+.08,y+.17,z+.09],[.35,.029,.20],'light')
    }
    if (i===6) {
      block(stage,'#344f65',[x,y,z],[.72,.50,.61])
      block(stage,'#b2cdd6',[x+.067,y+.50,z+.083],[.59,.044,.45])
      block(stage,'#7aeec9',[x+.22,y+.546,z+.18],[.24,.015,.19],'light')
    }
    stage.hotspots.push([x+(i<2 ? .84 : .28), y+(i===6 ? .78 : .25),z+(i<2 ? .74 : .25)])
  })
  if (progress > .65) {
    const [x,y,z] = parts[3]
    wire(stage,[[parts[0][0]+1.32,parts[0][1]+.07,parts[0][2]+1.34],[-.46,.61,.63],[.32,.53,.46],[x+.36,y+.09,z+.65]],progress,'#ffc84d')
    wire(stage,[[x+.68,y+.08,z+.32],[1.66,.51,.18],[1.67,.49,.56],[.995,.42,1.06]],progress)
  }
  return stage
}

export function city(active: number) {
  const stage = model()
  platform(stage,8.15,5.7)
  block(stage,'#222f3d',[-4.04,0,.11],[8.08,.022,.67])
  block(stage,'#222f3d',[.17,0,-2.81],[.68,.025,5.62])
  for (let i=0;i<13;i++) block(stage,'#838176',[-3.88+i*.60,.025,.426],[.26,.002,.023])
  for (let i=0;i<9;i++) block(stage,'#838176',[.497,.025,-2.65+i*.61],[.022,.002,.27])
  const centers: XYZ[] = [[-2.48,0,1.43],[-1.66,0,-1.14],[2.44,0,-1.32],[2.46,0,1.66]]
  const colors = ['#80c6f8','#66dbff','#ffca63','#88efb8']
  centers.forEach(([x,,z],i) => {
    if (i===1) {
      for (const [dx,dz,height] of [[-.92,-.67,1.92],[.01,-.63,1.42],[-.46,.18,1.08]]) {
        block(stage,'#456e85',[x+dx,.04,z+dz],[.82,height,.72])
        for (let floor=.16;floor<height;floor+=.19) block(stage,'#9bb1b6',[x+dx-.02,floor,z+dz-.02],[.865,.035,.76])
        modules(stage,x+dx+.08,height+.046,z+dz+.09,1,.66,.55)
      }
    } else if (i===3) {
      block(stage,'#536a53',[x-1.27,.024,z-.62],[2.52,.035,1.29])
      for (let row=0;row<3;row++) modules(stage,x-1.15,.15+row*.035,z-.52+row*.38,3,.72,.27)
      tree(stage,x-1.18,z+.72,.51)
      tree(stage,x+1.15,z+.71,.46)
    } else {
      const width = i===0 ? 1.46 : 2.28
      block(stage,i===0 ? '#a5a499' : '#819ba6',[x-width/2,0,z-.61],[width,.73,1.24])
      block(stage,'#526773',[x-width/2-.068,.73,z-.69],[width+.136,.09,1.39])
      block(stage,'#6eabc7',[x-width*.34,.24,z+.632],[width*.68,.31,.02],active===i ? 'light' : undefined)
      modules(stage,x-width*.36,.835,z-.46,2,width*.34,.89)
      if (i===2) for (const dx of [-.85,.88]) block(stage,'#809bac',[x+dx,.76,z-.56],[.16,.70,.16])
      else tree(stage,x+1.03,z-.18,.7)
    }
    wire(stage,[[.52,.05,.42],[x*.8,.05,.42],[x,.05,.42],[x,.05,z],[x,i===1 ? .75 : .35,z]],active===i ? 1 : .55,colors[i])
    stage.hotspots.push([x,i===1 ? 2.12 : i===3 ? .56 : 1.30,z])
  })
  for (let i=0;i<7;i++) tree(stage,-3.64+i*1.14,-2.49,.51+i%3*.12)
  vehicle(stage,-1.2,.34,'#cba956')
  vehicle(stage,.33,-1.33,'#76a9ba')
  return stage
}
