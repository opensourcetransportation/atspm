import {
  getMovementTypeDisplay,
  movementTypeDisplay,
} from '@/features/locations/utils/movementTypes'
import { ConfigEnum, useConfigEnums } from '@/hooks/useConfigEnums'
import { useMemo } from 'react'

const displayOrder = [...movementTypeDisplay.keys()]

// The server's movement types in the label list's order; types the list
// doesn't know go last, by number. value is the type's name, number what
// detectors store.
export function useMovementTypeOptions() {
  const { data } = useConfigEnums(ConfigEnum.MovementTypes)

  return useMemo(() => {
    const rank = (name: string) => {
      const index = displayOrder.indexOf(name)
      return index === -1 ? displayOrder.length : index
    }
    return [...(data ?? [])]
      .sort((a, b) => rank(a.name) - rank(b.name) || a.value - b.value)
      .map((member) => ({
        value: member.name,
        number: member.value,
        ...getMovementTypeDisplay(member.name),
      }))
  }, [data])
}
