#region license
// Copyright 2026 Utah Departement of Transportation
// for InfrastructureTests - Utah.Udot.ATSPM.InfrastructureTests.WorkflowSteps/SignalTimingPlanProviderTests.cs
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

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using System;
using System.Linq;
using Utah.Udot.Atspm.Data;
using Utah.Udot.Atspm.SqlDatabaseProvider;
using Xunit;

namespace Utah.Udot.ATSPM.InfrastructureTests.WorkflowSteps
{
    /// <summary>
    /// Verifies <see cref="AggregationContext"/> DDL generation and timing-plan reconciliation query translation across supported database providers.
    /// </summary>
    public class SignalTimingPlanProviderTests
    {
        /// <summary>
        /// Verifies that each supported database provider generates valid computed-column DDL for <see cref="Atspm.Data.Models.SignalTimingPlan.Valid"/>
        /// and translates the single-query window reconciliation LINQ expression without error.
        /// </summary>
        /// <param name="provider">The database provider name under test.</param>
        /// <param name="expectedComputedSql">The provider-specific computed column expression expected in the generated DDL.</param>
        [Theory]
        [InlineData("PostgreSql", "(\"End\" > \"Start\")")]
        [InlineData("SqlServer", "CAST(CASE WHEN [End] > [Start] THEN 1 ELSE 0 END AS bit)")]
        [InlineData("MySql", "`End` > `Start`")]
        [InlineData("Sqlite", "\"End\" > \"Start\"")]
        public void AggregationContext_GeneratesValidComputedColumnAndTranslatesReconciliationQuery(string provider, string expectedComputedSql)
        {
            using var context = CreateContext(provider);

            var createScript = context.Database.GenerateCreateScript();
            Assert.Contains(expectedComputedSql, createScript);

            if (provider == "SqlServer")
            {
                Assert.DoesNotContain("AS ([End] > [Start])", createScript);
            }

            var minStart = new DateTime(2026, 7, 14, 0, 0, 0);
            var maxStart = new DateTime(2026, 7, 15, 0, 0, 0);
            var locationPlans = context.SignalTimingPlans.Where(w => w.LocationIdentifier == "7115");

            var querySql = locationPlans
                .Where(w => w.Start >= minStart && w.Start < maxStart)
                .Concat(locationPlans.Where(w => w.Start < minStart).OrderByDescending(w => w.Start).Take(1))
                .Concat(locationPlans.Where(w => w.Start >= maxStart).OrderBy(w => w.Start).Take(1))
                .ToQueryString();

            Assert.Contains("UNION ALL", querySql, StringComparison.OrdinalIgnoreCase);
        }

        /// <summary>
        /// Verifies that the SQL Server 5_3 migration generates the scalar bit computed column for SignalTimingPlans.Valid.
        /// </summary>
        [Fact]
        public void SqlServerMigration_5_3_GeneratesValidComputedColumn()
        {
            var options = new DbContextOptionsBuilder<AggregationContext>()
                .UseSqlServer("Server=localhost;Database=timing_plan_test", o => o.MigrationsAssembly(SqlServerProvider.Migration))
                .Options;

            using var context = new AggregationContext(options);
            var migrator = context.GetService<IMigrator>();
            var script = migrator.GenerateScript(fromMigration: Migration.InitialDatabase, toMigration: "20260507203906_5_3");

            Assert.Contains("CAST(CASE WHEN [End] > [Start] THEN 1 ELSE 0 END AS bit)", script);
            Assert.DoesNotContain("AS ([End] > [Start])", script);
        }

        private static AggregationContext CreateContext(string provider)
        {
            var builder = new DbContextOptionsBuilder<AggregationContext>();

            switch (provider)
            {
                case "PostgreSql":
                    builder.UseNpgsql("Host=localhost;Database=timing_plan_test");
                    break;
                case "SqlServer":
                    builder.UseSqlServer("Server=localhost;Database=timing_plan_test");
                    break;
                case "MySql":
                    builder.UseMySql("Server=localhost;Database=timing_plan_test", new MySqlServerVersion(new Version(8, 0)));
                    break;
                case "Sqlite":
                    builder.UseSqlite("Data Source=:memory:");
                    break;
                default:
                    throw new ArgumentOutOfRangeException(nameof(provider), provider, null);
            }

            return new AggregationContext(builder.Options);
        }
    }
}
