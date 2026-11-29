const ramp = (value: number, start: number, end: number) => Math.max(0, Math.min(1, (value-start)/(end-start)))
const smooth = (value: number) => value * value * (3 - 2 * value)

export function outageLighting(progress: number) {
  const falling = ramp(progress,.15,.30)
  const returning = smooth(ramp(progress,.75,1))
  const oscillation = Math.sin(falling * Math.PI * 4) * Math.sin(falling * Math.PI) * .075
  const darkness = Math.min(1,Math.max(0,smooth(falling) + oscillation)) * (1-returning)
  const lamp = smooth(ramp(progress,.50,.64)) * (1-smooth(ramp(progress,.85,1)))
  const hardware = smooth(ramp(progress,.27,.37)) * (1-smooth(ramp(progress,.81,.99)))
  const message = smooth(ramp(progress,.55,.64)) * (1-smooth(ramp(progress,.72,.77)))
  const closing = smooth(ramp(progress,.81,.88)) * (1-smooth(ramp(progress,.95,1)))
  return { darkness,lamp,hardware,message,closing,returning,
    pulse:ramp(progress,.45,.58), edge:ramp(progress,.75,.99),
    edgeLight:Math.sin(ramp(progress,.75,.99)*Math.PI),
  }
}
