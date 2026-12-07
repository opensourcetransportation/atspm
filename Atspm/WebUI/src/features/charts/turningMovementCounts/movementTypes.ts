import { movementTypeDisplay } from '@/features/locations/utils/movementTypes'

// The report sends each movement type by its label, plus "Thru + Thru-Right"
// when Thru and Thru-Right are counted together.
const THRU_AND_THRU_RIGHT = 'T+TR'

const nameByLabel = new Map<string, string>([
  ...[...movementTypeDisplay].map(
    ([name, { label }]) => [label, name] as [string, string]
  ),
  ['Thru + Thru-Right', THRU_AND_THRU_RIGHT],
])

const reportOrder = [
  'L',
  'TL',
  'T',
  THRU_AND_THRU_RIGHT,
  'TR',
  'R',
  'LTR',
  'XWALK',
  'NA',
]

export const getMovementTypeIconByLabel = (label: string) =>
  movementTypeDisplay.get(nameByLabel.get(label) ?? '')?.icon ?? null

// Report order; labels this list doesn't know go last, alphabetically.
export function compareMovementTypeLabels(a: string, b: string) {
  const rank = (label: string) => {
    const index = reportOrder.indexOf(nameByLabel.get(label) ?? '')
    return index === -1 ? reportOrder.length : index
  }
  return rank(a) - rank(b) || a.localeCompare(b)
}
