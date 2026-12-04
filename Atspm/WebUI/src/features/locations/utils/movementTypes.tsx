import { ConfigEnum, useConfigEnums } from '@/hooks/useConfigEnums'
import CallSplitOutlinedIcon from '@mui/icons-material/CallSplitOutlined'
import DirectionsWalkOutlinedIcon from '@mui/icons-material/DirectionsWalkOutlined'
import ForkLeftOutlinedIcon from '@mui/icons-material/ForkLeftOutlined'
import ForkRightOutlinedIcon from '@mui/icons-material/ForkRightOutlined'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import NotInterestedOutlinedIcon from '@mui/icons-material/NotInterestedOutlined'
import StraightOutlinedIcon from '@mui/icons-material/StraightOutlined'
import TurnLeftOutlinedIcon from '@mui/icons-material/TurnLeftOutlined'
import TurnRightOutlinedIcon from '@mui/icons-material/TurnRightOutlined'
import { ReactElement, useMemo } from 'react'

interface MovementTypeDisplay {
  label: string
  icon: ReactElement
}

// The backend owns the list of movement types; this only adds a label and an
// icon to each, keyed by the backend's name, in dropdown order.
export const movementTypeDisplay = new Map<string, MovementTypeDisplay>([
  ['NA', { label: 'Unknown', icon: <NotInterestedOutlinedIcon /> }],
  ['L', { label: 'Left', icon: <TurnLeftOutlinedIcon /> }],
  ['TL', { label: 'Thru-Left', icon: <ForkLeftOutlinedIcon /> }],
  ['T', { label: 'Thru', icon: <StraightOutlinedIcon /> }],
  ['TR', { label: 'Thru-Right', icon: <ForkRightOutlinedIcon /> }],
  ['R', { label: 'Right', icon: <TurnRightOutlinedIcon /> }],
  ['LTR', { label: 'Left-Thru-Right', icon: <CallSplitOutlinedIcon /> }],
  ['XWALK', { label: 'Crosswalk', icon: <DirectionsWalkOutlinedIcon /> }],
])

const displayOrder = [...movementTypeDisplay.keys()]

// A type the backend adds before it gets a label here still shows, by its name.
export const getMovementTypeDisplay = (name: string): MovementTypeDisplay =>
  movementTypeDisplay.get(name) ?? {
    label: name,
    icon: <HelpOutlineOutlinedIcon />,
  }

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
        ...getMovementTypeDisplay(member.name),
      }))
  }, [data])
}
