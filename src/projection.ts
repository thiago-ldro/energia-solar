// Monetary inputs and outputs use integer cents. Generation uses kWh.
export const assumptions = {
  calendarYear: 2026,
  tariff: 1,
  fixedCharge: 25,
  minimumKwh: 50,
  yieldPerKw: 115,
  sizingShare: 0.95,
  directUse: 0.35,
  wireBTariff: 0.24,
  installedPricePerKw: 4000,
  annualMaintenance: 0.01,
  annualDegradation: 0.005,
  emissions: null as { kgPerKwh: number; source: string } | null,
}

export const horizons = [5, 10, 20, 25] as const

export type Scenario = {
  bill: number
  consumption?: number
  install?: number
  tariff?: number
  fixedCharge?: number
  minimumKwh?: number
  yieldPerKw?: number
  directUse?: number
  wireBTariff?: number
}

export function wireBShare(year: number) {
  if (year >= 2029) return 1
  return Math.max(0, (year - 2022) * .15)
}

export function project(input: Scenario) {
  const fixedCharge = Math.min(input.bill, (input.fixedCharge ?? assumptions.fixedCharge) * 100)
  const variableBill = (input.bill - fixedCharge) / 100
  const consumption = input.consumption || variableBill / (input.tariff || assumptions.tariff)
  const tariff = input.tariff || (consumption ? variableBill / consumption : assumptions.tariff)
  const yieldPerKw = input.yieldPerKw || assumptions.yieldPerKw
  const capacity = consumption * assumptions.sizingShare / yieldPerKw
  const installation = input.install ?? Math.round(capacity * assumptions.installedPricePerKw * 100)
  const minimumKwh = input.minimumKwh ?? assumptions.minimumKwh
  const directUse = input.directUse ?? assumptions.directUse
  const wireBTariff = Math.min(tariff, input.wireBTariff ?? assumptions.wireBTariff)
  const minimum = Math.min(input.bill, fixedCharge + Math.round(minimumKwh * tariff * 100))
  const maintenance = Math.round(installation * assumptions.annualMaintenance)
  const points = [{ year: 0, grid: 0, solar: installation, net: -installation, avoided: 0 }]
  let payback: number | null = null
  let remaining = input.bill

  for (let year = 1; year <= 25; year++) {
    const previous = points[year - 1]
    const generation = capacity * yieldPerKw * (1 - assumptions.annualDegradation) ** (year - 1)
    const selfConsumed = Math.min(consumption, generation * directUse)
    const injected = Math.max(0, generation - selfConsumed)
    const compensated = Math.min(injected, consumption - selfConsumed)
    const imported = consumption - selfConsumed
    const creditTariff = tariff - wireBTariff * wireBShare(assumptions.calendarYear + year - 1)
    const energyCharge = Math.max(0, imported * tariff - compensated * creditTariff)
    const bill = Math.min(input.bill, Math.max(minimum, fixedCharge + Math.round(energyCharge * 100)))
    if (year === 1) remaining = bill

    const grid = previous.grid + input.bill * 12
    const solar = previous.solar + bill * 12 + maintenance
    const net = grid - solar
    if (payback === null && net >= 0 && net > previous.net) {
      payback = year - 1 - previous.net / (net - previous.net)
    }
    points.push({ year, grid, solar, net, avoided: previous.avoided + (selfConsumed + compensated) * 12 })
  }

  return {
    capacity, consumption, tariff, installation, maintenance, minimum, remaining, payback, points,
    generated: capacity * yieldPerKw,
    imported: Math.max(0, consumption - capacity * yieldPerKw * directUse),
    monthly: input.bill - remaining,
    annual: (input.bill - remaining) * 12,
  }
}

export type Projection = ReturnType<typeof project>
