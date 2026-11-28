import { Button, Checkbox, MessagePlugin, Tag } from 'tdesign-react';
import type { SopStep } from '../types';
import { StatusIcon } from './StatusIcon';
import { formatDateTime } from '../utils/time';
import { sanitizeGuideHtml } from '../utils/sanitize';

export interface StepDetailProps {
  step: SopStep;
  ordinal: number;
  total: number;
  readonly: boolean;
  readonlyReason: string;
  busy: boolean;
  onToggleCheck: (itemId: string, checked: boolean) => void;
  onStart: () => void;
  onComplete: () => void;
}

/**
 * 中间：当前步骤指引（富文本）、检查项（必填带星号）、「开始」与「完成本步骤」按钮。
 *
 * 只读时所有操作控件 disabled —— 这是 AC2 的直接实现位置（aria-disabled 与 disabled 同时给）。
 */
export function StepDetail({
  step,
  ordinal,
  total,
  readonly,
  readonlyReason,
  busy,
  onToggleCheck,
  onStart,
  onComplete,
}: StepDetailProps) {
  const requiredMissing = step.checklist.filter((item) => item.required && !item.checked);
  const canComplete = !readonly && step.status === 'in_progress' && requiredMissing.length === 0 && !busy;
  const canStart = !readonly && (step.status === 'todo' || step.status === 'blocked') && !busy;
  const guideHtml = sanitizeGuideHtml(step.guideHtml);

  return (
    <article className="step-detail" data-testid="step-detail" data-step-id={step.id} data-readonly={readonly}>
      <div className="step-detail__head">
        <div className="step-detail__title-row">
          <h2 className="step-detail__title" data-testid="current-step-title">
            {step.title}
          </h2>
          <StatusIcon status={step.status} />
          <Tag variant="outline" theme="default">
            第 {ordinal} / {total} 步
          </Tag>
        </div>
        <div className="step-detail__meta">
          <span data-testid="current-step-code">步骤编号 {step.code}</span>
          <span data-testid="current-step-due">截止 {formatDateTime(step.dueAt)}</span>
        </div>
      </div>

      {readonly ? (
        <div className="readonly-banner" role="status" data-testid="readonly-banner">
          <strong>只读视图</strong>
          <span>{readonlyReason}</span>
        </div>
      ) : null}

      <section className="guide" aria-label="步骤指引">
        <h3 className="section-title">步骤指引</h3>
        <div
          className="guide__content rich-text"
          data-testid="step-guide"
          // 白名单清洗后的受限 HTML，见 src/utils/sanitize.ts
          dangerouslySetInnerHTML={{ __html: guideHtml }}
        />
      </section>

      <section className="checklist" aria-label="检查项">
        <h3 className="section-title">
          检查项
          <span className="checklist__hint">
            （<span className="required-mark">*</span> 为必填，未勾选不可完成本步骤）
          </span>
        </h3>
        <ul className="checklist__list">
          {step.checklist.map((item) => (
            <li className="checklist__item" key={item.id} data-testid={`checklist-item-${item.id}`}>
              <Checkbox
                checked={item.checked}
                disabled={readonly || busy}
                data-testid={`checklist-box-${item.id}`}
                onChange={(checked) => onToggleCheck(item.id, Boolean(checked))}
              >
                <span className="checklist__label">
                  {item.required ? (
                    <span className="required-mark" data-testid={`required-mark-${item.id}`} aria-label="必填">
                      *
                    </span>
                  ) : null}
                  {item.label}
                </span>
              </Checkbox>
            </li>
          ))}
        </ul>
      </section>

      <footer className="step-detail__actions">
        {requiredMissing.length > 0 ? (
          <div className="action-hint" data-testid="required-hint">
            还有 {requiredMissing.length} 项必填检查项未勾选：{requiredMissing.map((item) => item.label).join('、')}
          </div>
        ) : null}
        <div className="action-buttons">
          <Button
            theme="default"
            data-testid="start-button"
            data-action="start-step"
            disabled={!canStart}
            onClick={onStart}
          >
            开始
          </Button>
          <Button
            theme="primary"
            data-testid="complete-button"
            data-action="complete-step"
            disabled={!canComplete}
            onClick={onComplete}
          >
            完成本步骤
          </Button>
          <Button
            theme="default"
            data-testid="block-button"
            data-action="block-step"
            disabled={readonly || busy}
            onClick={() => {
              MessagePlugin.info('受阻登记为待接接口，见 README「Mock 对接点」第 5 条');
            }}
          >
            标记受阻
          </Button>
        </div>
      </footer>
    </article>
  );
}
