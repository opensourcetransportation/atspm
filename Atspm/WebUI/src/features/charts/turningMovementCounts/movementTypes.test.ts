import {
  compareMovementTypeLabels,
  getMovementTypeIconByLabel,
} from './movementTypes'

describe('Turning Movement Counts movement type labels', () => {
  it.each([
    'Unknown',
    'Left',
    'Thru-Left',
    'Thru',
    'Thru-Right',
    'Right',
    'Left-Thru-Right',
    'Crosswalk',
  ])('finds the icon for %s', (label) => {
    expect(getMovementTypeIconByLabel(label)).not.toBeNull()
  })

  it('shows no icon for the combined Thru + Thru-Right column', () => {
    expect(getMovementTypeIconByLabel('Thru + Thru-Right')).toBeNull()
  })

  it('puts labels it does not know last, alphabetically', () => {
    expect(
      ['Zebra', 'Unknown', 'Apple', 'Left'].sort(compareMovementTypeLabels)
    ).toEqual(['Left', 'Unknown', 'Apple', 'Zebra'])
  })
})
