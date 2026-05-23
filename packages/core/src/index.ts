// Public API.
//
// The `Gantt` component consumes a Project, runs the scheduling engine,
// and renders through SVAR's free-tier React component per ADR-002.
// Replace usages of the previous placeholder export at your earliest
// convenience — it's still here only because the spike story references it.

export type { ProjectStats } from './analysis.js';
export { getCriticalPath, getProjectStats } from './analysis.js';
export type { TaskBaselineVariance } from './baseline.js';
export {
  captureBaseline,
  getTaskBaselineVariance,
  getTaskBaselineVarianceAll,
} from './baseline.js';
// NZ public holidays + default calendar (v0.3)
export type { NZDefaultCalendarOptions, NZRegion } from './calendars/nz-holidays.js';
export { nzDefaultCalendar, nzPublicHolidays } from './calendars/nz-holidays.js';
// Editing model (v0.4 — ADR-006)
export type { EditCommand } from './editing/commands.js';
export { EditError } from './editing/errors.js';
export {
  createTask,
  deleteLink,
  deleteTask,
  linkTasks,
  renameTask,
  setTaskDuration,
  setTaskProgress,
  setTaskStart,
  updateLink,
  updateTask,
} from './editing/factories.js';
export type { EditableProject } from './editing/use-editable-project.js';
export { useEditableProject } from './editing/use-editable-project.js';
export type {
  GanttHandle,
  PdfExportOptions,
  PngExportOptions,
  XlsxColumn,
  XlsxExportOptions,
} from './export/types.js';
export type { GanttColumn, GanttMarker, GanttProps } from './Gantt.js';
// Public component
export { Gantt } from './Gantt.js';
export { parseMspdi } from './mspdi/parse.js';
export { serializeMspdi } from './mspdi/serialize.js';
// MSPDI XML interop (v0.2 — Tasks + Links + Calendars + Resources + Assignments + Baselines all shipped)
export type { DroppedField, MspdiParseResult, MspdiSerializeOptions } from './mspdi/types.js';
// ADR-002 confirmation spike — kept until the spike story is retired
export { SpikeGantt } from './SpikeGantt.js';
// Scheduling engine
export { schedule } from './schedule.js';
export { topologicalSort } from './topological-sort.js';
// Data model
export type {
  Assignment,
  AssignmentId,
  Baseline,
  BaselineIndex,
  BaselineTaskSnapshot,
  Calendar,
  CalendarException,
  CalendarId,
  Constraint,
  ConstraintType,
  DayOfWeek,
  DependencyType,
  Link,
  LinkId,
  Project,
  Resource,
  ResourceId,
  ScheduleMode,
  Task,
  TaskComputed,
  TaskId,
  TaskType,
  WorkInterval,
} from './types.js';
export {
  addWorkingMinutes,
  getDayWorkingMinutes,
  isWorkingDay,
  snapToNextWorkingMoment,
  snapToPreviousWorkingMoment,
  subtractWorkingMinutes,
  workingMinutesBetween,
} from './working-time.js';
