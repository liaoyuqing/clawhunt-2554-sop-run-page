/** 步骤状态：与需求一致，六种状态互斥。 */
export type StepStatus = 'todo' | 'in_progress' | 'done' | 'skipped' | 'blocked' | 'cancelled';

export const STEP_STATUSES: readonly StepStatus[] = [
  'todo',
  'in_progress',
  'done',
  'skipped',
  'blocked',
  'cancelled',
] as const;

/** 实例整体状态。 */
export type RunStatus = 'in_progress' | 'completed' | 'cancelled';

export interface Person {
  id: string;
  name: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  /** 必填项在页面上带红色星号，且未勾选时禁止完成。 */
  required: boolean;
  checked: boolean;
}

export interface SopStep {
  id: string;
  /** 步骤编号，如 S1-2。 */
  code: string;
  title: string;
  status: StepStatus;
  /** ISO 8601 截止时间；null 表示无截止时间。 */
  dueAt: string | null;
  /** 步骤指引，富文本（受限 HTML）。 */
  guideHtml: string;
  checklist: ChecklistItem[];
}

export interface SopStage {
  id: string;
  title: string;
  steps: SopStep[];
}

export interface SopTemplate {
  id: string;
  name: string;
  version: string;
}

export interface BusinessObject {
  id: string;
  name: string;
  /** 业务对象负责人（不是 SOP 执行人）。 */
  owner: Person;
  category: string;
}

export interface SopRun {
  id: string;
  template: SopTemplate;
  status: RunStatus;
  businessObject: BusinessObject;
  /** 执行人：唯一有权操作该实例的人。 */
  executor: Person;
  /** 被委托人：与执行人同权。 */
  delegatees: Person[];
  startedAt: string;
  dueAt: string;
  stages: SopStage[];
}

export interface Viewer {
  id: string;
  name: string;
  title: string;
}
