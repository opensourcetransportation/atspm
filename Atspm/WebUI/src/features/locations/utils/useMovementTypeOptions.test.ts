import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import { renderHook } from '@testing-library/react'
import { useMovementTypeOptions } from './useMovementTypeOptions'

jest.mock('@/hooks/useConfigEnums', () => ({
  ConfigEnum: { MovementTypes: 'MovementTypes' },
  useConfigEnums: () => ({
    data: [
      { name: 'XWALK', value: 8 },
      { name: 'NEW', value: 9 },
      { name: 'T', value: 1 },
      { name: 'NA', value: 0 },
      { name: 'L', value: 3 },
    ],
  }),
}))

describe('useMovementTypeOptions', () => {
  it('lists the server types in label order, with types it does not know last', () => {
    const { result } = renderHook(() => useMovementTypeOptions())

    expect(
      result.current.map((option) => [
        option.value,
        option.number,
        option.label,
      ])
    ).toEqual([
      ['NA', 0, 'Unknown'],
      ['L', 3, 'Left'],
      ['T', 1, 'Thru'],
      ['XWALK', 8, 'Crosswalk'],
      ['NEW', 9, 'NEW'],
    ])
    expect(result.current[4].icon.type).toBe(HelpOutlineOutlinedIcon)
  })
})
