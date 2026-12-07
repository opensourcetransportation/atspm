import DirectionsWalkOutlinedIcon from '@mui/icons-material/DirectionsWalkOutlined'
import ForkLeftOutlinedIcon from '@mui/icons-material/ForkLeftOutlined'
import ForkRightOutlinedIcon from '@mui/icons-material/ForkRightOutlined'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import NotInterestedOutlinedIcon from '@mui/icons-material/NotInterestedOutlined'
import StraightOutlinedIcon from '@mui/icons-material/StraightOutlined'
import TurnLeftOutlinedIcon from '@mui/icons-material/TurnLeftOutlined'
import TurnRightOutlinedIcon from '@mui/icons-material/TurnRightOutlined'
import { SvgIcon, SvgIconProps } from '@mui/material'
import { ReactElement } from 'react'

// Material's Thru-Left and Thru-Right shapes on a shared center stem:
// one stem turning left, going straight and turning right.
const LeftThruRightIcon = (props: SvgIconProps) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <path
      transform="translate(-2 0)"
      d="M9.41 15.59 8 17l-4-4 4-4 1.41 1.41L7.83 12c1.51-.33 3.73.08 5.17 1.36V6.83l-1.59 1.59L10 7l4-4 4 4-1.41 1.41L15 6.83V21h-2v-4c-.73-2.58-3.07-3.47-5.17-3z"
    />
    <path
      transform="translate(2 0)"
      d="M14.59 15.59 16 17l4-4-4-4-1.41 1.41L16.17 12c-1.51-.33-3.73.08-5.17 1.36V6.83l1.59 1.59L14 7l-4-4-4 4 1.41 1.41L9 6.83V21h2v-4c.73-2.58 3.07-3.47 5.17-3z"
    />
  </SvgIcon>
)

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
  ['LTR', { label: 'Left-Thru-Right', icon: <LeftThruRightIcon /> }],
  ['XWALK', { label: 'Crosswalk', icon: <DirectionsWalkOutlinedIcon /> }],
])

// A type the backend adds before it gets a label here still shows, by its name.
export const getMovementTypeDisplay = (name: string): MovementTypeDisplay =>
  movementTypeDisplay.get(name) ?? {
    label: name,
    icon: <HelpOutlineOutlinedIcon />,
  }
