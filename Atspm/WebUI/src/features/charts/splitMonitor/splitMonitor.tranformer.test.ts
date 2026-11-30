// #region license
// Copyright 2026 Utah Departement of Transportation
// for WebUI - splitMonitor.tranformer.test.ts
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
import { ChartType } from '@/features/charts/common/types'
import transformSplitMonitorData from './splitMonitor.tranformer'
import type { RawSplitMonitorData } from './types'

it('shows Unknowns only in the legend for a phase with unknown terminations', () => {
  const timestamp = '2026-11-18T06:15:00'
  const phaseWithoutUnknowns: RawSplitMonitorData = {
    locationIdentifier: '7137',
    locationDescription: 'Test intersection',
    start: '2026-11-18T06:00:00',
    end: '2026-11-18T19:00:00',
    phaseNumber: 2,
    phaseDescription: 'Phase 2',
    yAxisDefault: '100',
    percentileSplit: 85,
    plans: [],
    programmedSplits: [],
    gapOuts: [{ timestamp, value: 25 }],
    maxOuts: [],
    forceOffs: [],
    unknowns: [],
    peds: [],
  }

  const result = transformSplitMonitorData({
    type: ChartType.SplitMonitor,
    data: [
      phaseWithoutUnknowns,
      {
        ...phaseWithoutUnknowns,
        phaseNumber: 4,
        phaseDescription: 'Phase 4',
        unknowns: [{ timestamp, value: 42 }],
      },
    ],
  })

  const [{ chart: withoutUnknowns }, { chart: withUnknowns }] =
    result.data.charts
  const unknownsEntry = { name: 'Unknowns' }

  expect(withoutUnknowns.legend).toMatchObject({
    data: expect.arrayContaining([{ name: 'Gap Outs' }]),
  })
  expect(withoutUnknowns.legend).toMatchObject({
    data: expect.not.arrayContaining([unknownsEntry]),
  })
  expect(withUnknowns.legend).toMatchObject({
    data: expect.arrayContaining([unknownsEntry]),
  })
  expect(withUnknowns.series).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'Unknowns', data: [[timestamp, '42.00']] }),
    ])
  )
})
