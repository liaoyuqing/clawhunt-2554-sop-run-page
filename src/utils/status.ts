import type { StepStatus } from '../types';

export interface StatusMeta {
  label: string;
  color: string;
  /** 进度口径：只有 done 与 skipped 计入已完成。 */
  countsAsCompleted: boolean;
}

export const STATUS_META: Record<StepStatus, StatusMeta> = {
  todo: { label: '待办', color: '#8b93a7', countsAsCompleted: false },
  in_progress: { label: '进行中', color: '#1d5cf0', countsAsCompleted: false },
  done: { label: '完成', color: '#0f9b62', countsAsCompleted: true },
  skipped: { label: '跳过', color: '#0d9488', countsAsCompleted: true },
  blocked: { label: '受阻', color: '#d64b1f', countsAsCompleted: false },
  cancelled: { label: '取消', color: '#6b7280', countsAsCompleted: false },
};
