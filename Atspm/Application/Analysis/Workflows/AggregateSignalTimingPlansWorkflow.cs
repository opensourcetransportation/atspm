#region license
// Copyright 2026 Utah Departement of Transportation
// for Application - Utah.Udot.Atspm.Analysis.Workflows/AggregateSignalTimingPlansWorkflow.cs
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

using System.Threading.Tasks.Dataflow;
using Utah.Udot.Atspm.Data.Models.EventLogModels;

namespace Utah.Udot.Atspm.Analysis.Workflows
{
    /// <summary>
    /// A workflow that aggregates signal timing plan data from event logs.
    /// </summary>
    /// <remarks>
    /// This workflow filters incoming event logs to <see cref="IndianaEvent"/> instances
    /// and passes them to <see cref="GenerateSignalPlansStep"/> to produce <see cref="SignalTimingPlan"/> results.
    /// </remarks>
    public class AggregateSignalTimingPlansWorkflow : WorkflowBase<Tuple<Location, IEnumerable<EventLogModelBase>>, IEnumerable<SignalTimingPlan>>
    {
        private readonly ExecutionDataflowBlockOptions _executionBlockOptions;

        /// <summary>
        /// Initializes a new instance of the <see cref="AggregateSignalTimingPlansWorkflow"/> class
        /// with the specified workflow options.
        /// </summary>
        /// <param name="options">
        /// The workflow options used to configure execution, such as parallelism and cancellation.
        /// Defaults to a new <see cref="AggregationWorkflowOptions"/> instance if not provided.
        /// </param>
        public AggregateSignalTimingPlansWorkflow(AggregationWorkflowOptions options = default)
            : base(new DataflowBlockOptions() { CancellationToken = options?.CancellationToken ?? default })
        {
            var workflowOptions = options ?? new AggregationWorkflowOptions();
            _executionBlockOptions = new ExecutionDataflowBlockOptions()
            {
                CancellationToken = workflowOptions.CancellationToken,
                MaxDegreeOfParallelism = workflowOptions.MaxDegreeOfParallelism,
            };
        }

        /// <summary>
        /// Gets the step that filters event logs to only include <see cref="IndianaEvent"/> instances.
        /// </summary>
        public FilterEventsByTypeStep<IndianaEvent> FilterIndianaEvents { get; private set; }

        /// <summary>
        /// Gets the block that extracts the filtered <see cref="IndianaEvent"/> sequence from the location tuple.
        /// </summary>
        public TransformBlock<Tuple<Location, IEnumerable<IndianaEvent>>, IEnumerable<IndianaEvent>> ExtractIndianaEvents { get; private set; }

        /// <summary>
        /// Gets the step that generates <see cref="SignalTimingPlan"/> sequences from filtered Indiana events.
        /// </summary>
        public GenerateSignalPlansStep GenerateSignalPlansStep { get; private set; }

        /// <inheritdoc/>
        protected override void AddStepsToTracker()
        {
            Steps.Add(FilterIndianaEvents);
            Steps.Add(ExtractIndianaEvents);
            Steps.Add(GenerateSignalPlansStep);
        }

        /// <inheritdoc/>
        protected override void InstantiateSteps()
        {
            FilterIndianaEvents = new(_executionBlockOptions);
            ExtractIndianaEvents = new(t => t.Item2, _executionBlockOptions);
            GenerateSignalPlansStep = new(_executionBlockOptions);
        }

        /// <inheritdoc/>
        protected override void LinkSteps()
        {
            Input.LinkTo(FilterIndianaEvents, new DataflowLinkOptions() { PropagateCompletion = true });
            FilterIndianaEvents.LinkTo(ExtractIndianaEvents, new DataflowLinkOptions() { PropagateCompletion = true });
            ExtractIndianaEvents.LinkTo(GenerateSignalPlansStep, new DataflowLinkOptions() { PropagateCompletion = true });
            GenerateSignalPlansStep.LinkTo(Output, new DataflowLinkOptions() { PropagateCompletion = true });
        }
    }
}
