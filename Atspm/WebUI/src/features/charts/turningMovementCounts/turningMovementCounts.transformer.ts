// #region license
// Copyright 2026 Utah Departement of Transportation
// for WebUI - turningMovementCounts.transformer.ts
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//http://www.apache.org/licenses/LICENSE-2.
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
// #endregion
import {
  createDataZoom,
  createDisplayProps,
  createGrid,
  createInfoString,
  createLegend,
  createPlans,
  createSeries,
  createTitle,
  createToolbox,
  createTooltip,
  createXAxis,
  createYAxis,
  formatExportFileName,
  transformSeriesData,
} from '@/features/charts/common/transformers'
import { ChartType } from '@/features/charts/common/types'
import {
  ColumnGroup,
  Labels,
  TableRow,
  TransformedChartResponse,
} from '@/features/charts/types'
import {
  Color,
  SolidLineSeriesSymbol,
  formatChartDateTimeRange,
} from '@/features/charts/utils'
import { addHours, format, isSameDay } from 'date-fns'
import { EChartsOption, SeriesOption } from 'echarts'
import {
  compareTurningMovementDirections,
  getAvailableTurningMovementDirections,
  normalizeTurningMovementDirection,
} from './directions'
import { compareMovementTypeLabels } from './movementTypes'
import {
  RawTurningMovementCountsData,
  RawTurningMovementCountsResponse,
} from './types'

export default function transformTurningMovementCountsData(
  response: RawTurningMovementCountsResponse
): TransformedChartResponse {
  const charts = response.data.charts
    .slice()
    .sort((a, b) => {
      const directionDiff = compareTurningMovementDirections(
        a.direction,
        b.direction
      )
      if (directionDiff !== 0) return directionDiff

      return compareMovementTypeLabels(a.movementType, b.movementType)
    })
    .map((data) => ({
      chart: transformData(data),
    }))

  // The peak-hour summary describes vehicles, independently of the other table tabs.
  const vehicleTable = response.data.table.filter(
    (row) => row.laneType === 'Vehicle'
  )
  const includeDates = response.data.charts.some(
    (chart) =>
      !isSameDay(
        new Date(chart.start),
        new Date(new Date(chart.end).getTime() - 1)
      )
  )
  const directions = getAvailableTurningMovementDirections(
    vehicleTable.map((row) => row.direction)
  )
  const movementTypes = buildMovementTypeMap(vehicleTable, directions)
  const labels = buildLabels(directions, movementTypes, includeDates)

  const peakRow = buildPeakHourRow(
    vehicleTable,
    response.data.peakHour,
    directions,
    movementTypes,
    includeDates
  )
  const displayProps = createTableDisplayProps(response.data.charts)

  return {
    type: ChartType.TurningMovementCounts,
    data: {
      displayProps,
      labels,
      table: response.data.table,
      charts,
      peakHour:
        response.data.peakHour && peakRow
          ? {
              peakHourFactor: response.data.peakHourFactor,
              peakHourData: [peakRow],
            }
          : null,
    },
  }
}

function createTableDisplayProps(charts: RawTurningMovementCountsData[]) {
  const firstChart = charts[0]

  if (!firstChart) {
    return createDisplayProps({ exportFileName: 'Turning_Movement_Counts' })
  }

  return createDisplayProps({
    exportFileName: formatExportFileName(
      `Turning Movement Counts ${firstChart.locationDescription}`,
      firstChart.start,
      firstChart.end
    ),
  })
}

function transformData(data: RawTurningMovementCountsData): EChartsOption {
  const {
    lanes,
    plans,
    peakHour,
    peakHourFactor,
    peakHourVolume,
    laneUtilizationFactor,
  } = data
  const totalHourlyVolumes = data.totalHourlyVolumes ?? []

  const info = createInfoString(
    ['Total Volume: ', `${data.totalVolume.toLocaleString()}`],
    ['Peak Hour: ', peakHour ?? 'N/A'],
    ['Peak Hour Volume: ', formatNullableNumber(peakHourVolume)],
    ['Peak Hour Factor: ', formatNullableNumber(peakHourFactor, 2)],
    ['fLU: ', formatNullableNumber(laneUtilizationFactor, 2)]
  )

  const titleHeader = `Turning Movement Counts\n${data.locationDescription} - ${data.direction} ${data.movementType} - ${data.laneType}`
  const dateRange = formatChartDateTimeRange(data.start, data.end)

  const title = createTitle({
    title: [
      'Turning Movement Counts',
      `${data.direction} ${data.movementType} - ${data.laneType}`,
    ],
    location: data.locationDescription,
    dateRange,
    info,
  })

  const xAxis = createXAxis(data.start, data.end)
  const yAxis = createYAxis(true, { name: 'Volume Per Hour' })

  const grid = createGrid({
    top: 170,
    left: 70,
    right: 190,
  })

  const legendData = [] as { name: string; icon: string }[]

  lanes.forEach((lane) => {
    legendData.push({
      name:
        lane.laneNumber == null ? 'Unassigned lane' : `Lane ${lane.laneNumber}`,
      icon: SolidLineSeriesSymbol,
    })
  })

  const legend = createLegend({
    top: grid.top,
    data: [
      { name: 'Total Volume', icon: SolidLineSeriesSymbol },
      ...legendData,
    ],
  })

  const dataZoom = createDataZoom([
    {
      type: 'slider',
      orient: 'vertical',
      right: grid.right - 40,
      yAxisIndex: 0,
    },
  ])

  const toolbox = createToolbox(
    {
      title: formatExportFileName(titleHeader, data.start, data.end),
      dateRange,
    },
    data.locationIdentifier,
    ChartType.TurningMovementCounts
  )

  const tooltip = createTooltip()

  const colorValues = Object.values(Color)

  const series: SeriesOption[] = []

  if (lanes.length > 1) {
    series.push(
      ...createSeries({
        name: `Total Volume`,
        data: transformSeriesData(totalHourlyVolumes),
        type: 'line',
        binStepLineToggle: true,
        color: Color.Red,
        tooltip: {
          valueFormatter: (val) => `${Math.round(val as number)} vph`,
        },
      })
    )
  }

  lanes.forEach((lane, i) => {
    series.push(
      ...createSeries({
        name:
          lane.laneNumber == null
            ? 'Unassigned lane'
            : `Lane ${lane.laneNumber}`,
        data: transformSeriesData(lane.volume),
        type: 'line',
        binStepLineToggle: true,
        color: colorValues[i % colorValues.length],
        tooltip: {
          valueFormatter: (val) => `${Math.round(val as number)} vph`,
        },
      })
    )
  })

  const plansSeries = createPlans(plans, yAxis.length)

  const displayProps = createDisplayProps({
    description: `${data.direction}${data.movementType}`,
  })

  const chartOptions: EChartsOption = {
    title,
    xAxis,
    yAxis,
    grid,
    legend,
    dataZoom,
    toolbox,
    tooltip,
    series: [...series, plansSeries],
    displayProps,
  }

  return chartOptions
}

function formatNullableNumber(
  value: number | null | undefined,
  decimals?: number
) {
  if (value == null) {
    return 'N/A'
  }

  return decimals == null ? value.toLocaleString() : value.toFixed(decimals)
}

function formatTime(timestamp: string | Date, includeDates = false) {
  return format(
    new Date(timestamp),
    includeDates ? 'yyyy-MM-dd HH:mm' : 'HH:mm'
  )
}

function buildMovementTypeMap(
  table: RawTurningMovementCountsResponse['data']['table'],
  directions: string[]
) {
  const map: Record<string, string[]> = {}
  directions.forEach((dir) => {
    const set = new Set(
      table
        .filter((d) => normalizeTurningMovementDirection(d.direction) === dir)
        .map((d) => d.movementType)
    )
    map[dir] = Array.from(set).sort(compareMovementTypeLabels)
  })
  return map
}

function buildLabels(
  directions: string[],
  movementTypes: Record<string, string[]>,
  includeDates: boolean
): Labels {
  const columnGroups: ColumnGroup[] = [
    { title: null, columns: [includeDates ? 'Date / Time' : 'Hour'] },
  ]

  directions.forEach((dir) => {
    columnGroups.push({
      title: dir,
      columns: [...movementTypes[dir], 'Total'],
    })
  })

  columnGroups.push({ title: null, columns: ['Bin Total'] })

  const flatColumns = columnGroups.flatMap((g) => g.columns)
  return { columnGroups, flatColumns }
}

function buildPeakHourRow(
  rawTable: RawTurningMovementCountsResponse['data']['table'],
  peakHour: { key: string; value: number } | null,
  directions: string[],
  movementTypes: Record<string, string[]>,
  includeDates: boolean
): TableRow | null {
  if (!peakHour?.key) return null

  const valueAtPH = (dir: string, mt: string) =>
    rawTable
      .filter(
        (r) =>
          normalizeTurningMovementDirection(r.direction) === dir &&
          r.movementType === mt
      )
      .reduce((sum, r) => sum + (r.peakHourVolume?.value ?? 0), 0)

  const start = new Date(peakHour.key)
  const desc = `${formatTime(start, includeDates)} - ${formatTime(addHours(start, 1), includeDates)}`

  const row: TableRow = [desc]
  let binTotal = 0

  directions.forEach((dir) => {
    let dirSum = 0
    movementTypes[dir].forEach((mt) => {
      const v = valueAtPH(dir, mt)
      row.push(v)
      dirSum += v
    })
    row.push(dirSum)
    binTotal += dirSum
  })

  row.push(binTotal)
  return row
}
