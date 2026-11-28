import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Loading, MessagePlugin } from 'tdesign-react';
import type { SopRun, Viewer } from '../types';
import { RunHeader } from '../components/RunHeader';
import { StepList } from '../components/StepList';
import { StepDetail } from '../components/StepDetail';
import { computeProgress, resolveCurrentStep, stepOrdinal } from '../utils/progress';
import { isReadOnly, readOnlyReason } from '../utils/permissions';
import { completeStep, fetchRunDetail, fetchViewer, startStep, toggleChecklistItem } from '../mock/service';

export interface SopRunPageProps {
  /** 测试与截图脚本可注入身份，绕过 mock 登录态；真实环境不传。 */
  viewerOverride?: Viewer;
}

export function SopRunPage({ viewerOverride }: SopRunPageProps) {
  const { runId = '' } = useParams<{ runId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const taskParam = searchParams.get('task');

  const [run, setRun] = useState<SopRun | null>(null);
  const [viewer, setViewer] = useState<Viewer | null>(viewerOverride ?? null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const activeViewer = viewerOverride ?? (await fetchViewer());
        const detail = await fetchRunDetail(runId, activeViewer);
        if (!alive) return;
        setViewer(detail.viewer);
        setRun(detail.run);
        setError(null);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : '加载失败');
      }
    })();
    return () => {
      alive = false;
    };
  }, [runId, viewerOverride]);

  const progress = useMemo(() => (run ? computeProgress(run) : null), [run]);
  const currentStep = useMemo(() => (run ? resolveCurrentStep(run, taskParam) : null), [run, taskParam]);
  const readonly = run ? isReadOnly(run, viewer) : false;
  const reason = run ? readOnlyReason(run, viewer) : '';

  const selectStep = useCallback(
    (stepId: string) => {
      const next = new URLSearchParams(searchParams);
      next.set('task', stepId);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const applyResult = useCallback((next: SopRun, message: string) => {
    setRun(next);
    MessagePlugin.success(message);
  }, []);

  const handleToggleCheck = useCallback(
    async (itemId: string, checked: boolean) => {
      if (!run || !currentStep || readonly) return;
      // 勾选不进入全局 busy：允许连续勾选多个检查项，状态以服务端返回为准。
      try {
        const result = await toggleChecklistItem(run.id, currentStep.id, itemId, checked);
        setRun(result.run);
      } catch (err) {
        MessagePlugin.error(err instanceof Error ? err.message : '操作失败');
      }
    },
    [run, currentStep, readonly],
  );

  const handleStart = useCallback(async () => {
    if (!run || !currentStep || readonly) return;
    setBusy(true);
    try {
      const result = await startStep(run.id, currentStep.id);
      applyResult(result.run, result.message);
    } catch (err) {
      MessagePlugin.error(err instanceof Error ? err.message : '操作失败');
    } finally {
      setBusy(false);
    }
  }, [run, currentStep, readonly, applyResult]);

  const handleComplete = useCallback(async () => {
    if (!run || !currentStep || readonly) return;
    setBusy(true);
    try {
      const result = await completeStep(run.id, currentStep.id);
      applyResult(result.run, result.message);
    } catch (err) {
      MessagePlugin.error(err instanceof Error ? err.message : '操作失败');
    } finally {
      setBusy(false);
    }
  }, [run, currentStep, readonly, applyResult]);

  if (error) {
    return (
      <div className="page page--error" data-testid="page-error">
        <h1>无法打开该 SOP 实例</h1>
        <p>{error}</p>
        <p className="page--error__hint">可用实例：run-1001（进行中）、run-1002（全部完成）</p>
      </div>
    );
  }

  if (!run || !progress || !currentStep) {
    return (
      <div className="page page--loading" data-testid="page-loading">
        <Loading loading text="正在加载 SOP 实例" />
      </div>
    );
  }

  return (
    <div className="page" data-testid="sop-run-page" data-readonly={readonly}>
      <nav className="page__crumb" aria-label="面包屑">
        知识库与 SOP 工作台 / SOP 执行 / {run.template.name}
      </nav>
      <RunHeader run={run} progress={progress} />
      <main className="page__body">
        <StepList run={run} currentStepId={currentStep.id} readonly={readonly} onSelect={selectStep} />
        <StepDetail
          step={currentStep}
          ordinal={stepOrdinal(run, currentStep.id)}
          total={progress.total}
          readonly={readonly}
          readonlyReason={reason}
          busy={busy}
          onToggleCheck={handleToggleCheck}
          onStart={handleStart}
          onComplete={handleComplete}
        />
      </main>
    </div>
  );
}
