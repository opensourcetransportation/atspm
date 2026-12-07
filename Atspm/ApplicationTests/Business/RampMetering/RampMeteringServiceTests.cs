#region license
// Copyright 2026 Utah Departement of Transportation
// for ApplicationTests - Utah.Udot.Atspm.Business.RampMetering.Tests/RampMeteringServiceTests.cs
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
#endregion

using System;
using System.Linq;
using Utah.Udot.Atspm.Data.Models;
using Utah.Udot.Atspm.Data.Models.EventLogModels;
using Utah.Udot.Atspm.Data.Models.MeasureOptions;
using Xunit;

namespace Utah.Udot.Atspm.Business.RampMetering.Tests
{
    public class RampMeteringServiceTests
    {
        [Fact]
        public void GetChartData_PreservesTenthsOfAPercentInMainlineAverageOccupancy()
        {
            var start = new DateTime(2026, 11, 18, 6, 0, 0);
            var location = new Location { LocationIdentifier = "2122" };
            var options = new RampMeteringOptions { Start = start, End = start.AddHours(3) };
            var events = new short[] { 27, 23, 24, 28 }
                .Select((value, index) => new IndianaEvent
                {
                    LocationIdentifier = location.LocationIdentifier,
                    Timestamp = start.AddMinutes(index),
                    EventCode = 1372,
                    EventParam = value,
                })
                .ToArray();

            var result = new RampMeteringService().GetChartData(location, options, events);

            Assert.Equal(new[] { 2.7, 2.3, 2.4, 2.8 }, result.MainlineAvgOcc.Select(point => point.Value));
        }
    }
}
