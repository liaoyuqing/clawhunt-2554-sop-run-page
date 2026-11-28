import type { SopRun, Viewer } from '../types';

/**
 * 虚构测试数据。所有企业名、人名、地址均为编造，用于演示与测试；
 * 不包含任何真实企业或个人信息，也不出现客户名称。
 */

export const VIEWERS: Record<'operator' | 'delegatee' | 'outsider' | 'owner', Viewer> = {
  operator: { id: 'u-1024', name: '林澄', title: '会员运营专员' },
  delegatee: { id: 'u-1088', name: '周聿', title: '招商业务员（被委托人）' },
  outsider: { id: 'u-2048', name: '许南', title: '财务专员（无实例权限）' },
  owner: { id: 'u-3001', name: '闻笙', title: '业务对象负责人' },
};

const BUILTIN_RUNS: Record<string, SopRun> = {
  'run-1001': {
    id: 'run-1001',
    template: { id: 'tpl-member-onboarding', name: '会员企业入驻服务 SOP', version: 'v2.3.0' },
    status: 'in_progress',
    businessObject: {
      id: 'bo-5001',
      name: '岚屿智能装备（虚构）',
      owner: { id: 'u-3001', name: '闻笙' },
      category: '会员企业',
    },
    executor: { id: 'u-1024', name: '林澄' },
    delegatees: [{ id: 'u-1088', name: '周聿' }],
    startedAt: '2026-11-20T09:30:00+08:00',
    dueAt: '2026-11-30T18:00:00+08:00',
    stages: [
      {
        id: 'stage-1',
        title: '一、受理与建档',
        steps: [
          {
            id: 'step-101',
            code: 'S1-1',
            title: '核验会员准入材料',
            status: 'done',
            dueAt: '2026-11-21T18:00:00+08:00',
            guideHtml:
              '<h3>核验会员准入材料</h3><p>逐项核对会员提交的准入材料，确认与工商登记信息一致。</p><ul><li>营业执照副本（加盖公章的电子件）</li><li>法人或授权代表身份证明</li><li>会员等级申请表</li></ul><p><strong>注意：</strong>材料缺失时不得进入下一步，需在备注中登记缺失项。</p>',
            checklist: [
              { id: 'chk-101-1', label: '营业执照副本已归档', required: true, checked: true },
              { id: 'chk-101-2', label: '授权代表身份证明已归档', required: true, checked: true },
              { id: 'chk-101-3', label: '会员等级申请表已签署', required: false, checked: false },
            ],
          },
          {
            id: 'step-102',
            code: 'S1-2',
            title: '在会员台账建立组织档案',
            status: 'done',
            dueAt: '2026-11-22T18:00:00+08:00',
            guideHtml:
              '<h3>在会员台账建立组织档案</h3><p>按组织主数据规范录入会员企业与对接人信息，组织编码由系统自动生成。</p><ol><li>录入企业基础信息与所属行业</li><li>登记主对接人与备份对接人</li><li>关联会员等级与生效日期</li></ol>',
            checklist: [
              { id: 'chk-102-1', label: '组织档案已录入并保存', required: true, checked: true },
              { id: 'chk-102-2', label: '主对接人与备份对接人已登记', required: false, checked: true },
            ],
          },
          {
            id: 'step-103',
            code: 'S1-3',
            title: '发送入驻欢迎通知',
            status: 'skipped',
            dueAt: '2026-11-23T12:00:00+08:00',
            guideHtml:
              '<h3>发送入驻欢迎通知</h3><p>会员已加入既有服务群，本步骤按模板备注跳过，跳过原因需登记。</p>',
            checklist: [{ id: 'chk-103-1', label: '跳过原因已登记', required: true, checked: true }],
          },
        ],
      },
      {
        id: 'stage-2',
        title: '二、需求确认',
        steps: [
          {
            id: 'step-201',
            code: 'S2-1',
            title: '召开入驻需求确认会',
            status: 'done',
            dueAt: '2026-11-24T18:00:00+08:00',
            guideHtml:
              '<h3>召开入驻需求确认会</h3><p>与会员主对接人确认首期服务范围与资源诉求，形成会议纪要并回传。</p><blockquote>会议纪要在 1 个工作日内回传会员，由会员确认后才可推进。</blockquote>',
            checklist: [
              { id: 'chk-201-1', label: '会议纪要已上传', required: true, checked: true },
              { id: 'chk-201-2', label: '会员已书面确认纪要', required: true, checked: true },
            ],
          },
          {
            id: 'step-202',
            code: 'S2-2',
            title: '填写服务范围确认单',
            status: 'in_progress',
            dueAt: '2026-11-29T18:00:00+08:00',
            guideHtml:
              '<h3>填写服务范围确认单</h3><p>依据会议纪要填写<strong>服务范围确认单</strong>，逐项勾选首期交付的资源对接、活动场次与专属服务。</p><ul><li>服务期内资源对接不少于 <code>6</code> 场</li><li>专属活动场地使用不少于 <code>2</code> 场次</li><li>专属服务经理一对一，响应时限半个工作日</li></ul><p>确认单填写完成后勾选检查项，再点击「完成本步骤」。</p>',
            checklist: [
              { id: 'chk-202-1', label: '服务范围确认单已填写并回传', required: true, checked: false },
              { id: 'chk-202-2', label: '会员主对接人已确认服务范围', required: true, checked: false },
              { id: 'chk-202-3', label: '已同步服务经理排班', required: false, checked: false },
            ],
          },
          {
            id: 'step-203',
            code: 'S2-3',
            title: '确认首期资源对接清单',
            status: 'todo',
            dueAt: '2026-12-02T18:00:00+08:00',
            guideHtml:
              '<h3>确认首期资源对接清单</h3><p>从资源库筛选与会员行业匹配的招商线索，形成首期对接清单并交由负责人复核。</p>',
            checklist: [
              { id: 'chk-203-1', label: '首期对接清单已生成', required: true, checked: false },
              { id: 'chk-203-2', label: '负责人已复核清单', required: true, checked: false },
            ],
          },
        ],
      },
      {
        id: 'stage-3',
        title: '三、资源匹配与交付',
        steps: [
          {
            id: 'step-301',
            code: 'S3-1',
            title: '排期首场资源对接活动',
            status: 'blocked',
            dueAt: '2026-11-27T18:00:00+08:00',
            guideHtml:
              '<h3>排期首场资源对接活动</h3><p>会同活动运营确定场地与时间。</p><p><strong>受阻：</strong>会员方尚未确认场地档期，待会员回复后解除受阻。</p>',
            checklist: [
              { id: 'chk-301-1', label: '场地档期已确认', required: true, checked: false },
              { id: 'chk-301-2', label: '活动物料已下单', required: false, checked: false },
            ],
          },
          {
            id: 'step-302',
            code: 'S3-2',
            title: '组织首场招商路演',
            status: 'todo',
            dueAt: '2026-12-06T18:00:00+08:00',
            guideHtml:
              '<h3>组织首场招商路演</h3><p>路演前一周确认参会名单，路演后 3 个工作日内回传对接结果。</p>',
            checklist: [{ id: 'chk-302-1', label: '参会名单已确认', required: true, checked: false }],
          },
          {
            id: 'step-303',
            code: 'S3-3',
            title: '输出首期服务报告',
            status: 'cancelled',
            dueAt: '2026-12-08T18:00:00+08:00',
            guideHtml:
              '<h3>输出首期服务报告</h3><p>本步骤与季度报告合并，按模板备注取消。</p>',
            checklist: [{ id: 'chk-303-1', label: '取消原因已登记', required: true, checked: true }],
          },
        ],
      },
      {
        id: 'stage-4',
        title: '四、结项',
        steps: [
          {
            id: 'step-401',
            code: 'S4-1',
            title: '会员满意度回访',
            status: 'todo',
            dueAt: '2026-12-10T18:00:00+08:00',
            guideHtml: '<h3>会员满意度回访</h3><p>按季度回访模板执行，回收评分与改进建议。</p>',
            checklist: [{ id: 'chk-401-1', label: '回访记录已归档', required: true, checked: false }],
          },
        ],
      },
    ],
  },

  'run-1002': {
    id: 'run-1002',
    template: { id: 'tpl-quarter-review', name: '会员季度服务复盘 SOP', version: 'v1.8.2' },
    status: 'completed',
    businessObject: {
      id: 'bo-5002',
      name: '长隼新材料（虚构）',
      owner: { id: 'u-3001', name: '闻笙' },
      category: '会员企业',
    },
    executor: { id: 'u-1024', name: '林澄' },
    delegatees: [{ id: 'u-1088', name: '周聿' }],
    startedAt: '2026-10-08T09:00:00+08:00',
    dueAt: '2026-11-20T18:00:00+08:00',
    stages: [
      {
        id: 'stage-1',
        title: '一、数据准备',
        steps: [
          {
            id: 'step-1011',
            code: 'Q1-1',
            title: '导出季度服务数据',
            status: 'done',
            dueAt: '2026-10-15T18:00:00+08:00',
            guideHtml: '<h3>导出季度服务数据</h3><p>从服务台账导出本季度工单量与响应时长。</p>',
            checklist: [{ id: 'chk-1011-1', label: '数据导出完成', required: true, checked: true }],
          },
          {
            id: 'step-1012',
            code: 'Q1-2',
            title: '核对资源对接达成率',
            status: 'done',
            dueAt: '2026-10-20T18:00:00+08:00',
            guideHtml: '<h3>核对资源对接达成率</h3><p>核对承诺场次与实际完成场次。</p>',
            checklist: [{ id: 'chk-1012-1', label: '达成率已核对', required: true, checked: true }],
          },
        ],
      },
      {
        id: 'stage-2',
        title: '二、复盘会议',
        steps: [
          {
            id: 'step-1021',
            code: 'Q2-1',
            title: '组织季度复盘会',
            status: 'done',
            dueAt: '2026-11-05T18:00:00+08:00',
            guideHtml: '<h3>组织季度复盘会</h3><p>邀请会员主对接人与服务经理参会。</p>',
            checklist: [{ id: 'chk-1021-1', label: '复盘会已召开', required: true, checked: true }],
          },
          {
            id: 'step-1022',
            code: 'Q2-2',
            title: '输出复盘报告与改进项',
            status: 'skipped',
            dueAt: '2026-11-12T18:00:00+08:00',
            guideHtml: '<h3>输出复盘报告与改进项</h3><p>本季度并入年度报告，按备注跳过。</p>',
            checklist: [{ id: 'chk-1022-1', label: '跳过原因已登记', required: true, checked: true }],
          },
        ],
      },
      {
        id: 'stage-3',
        title: '三、结项归档',
        steps: [
          {
            id: 'step-1031',
            code: 'Q3-1',
            title: '归档复盘材料',
            status: 'done',
            dueAt: '2026-11-18T18:00:00+08:00',
            guideHtml: '<h3>归档复盘材料</h3><p>将报告、纪要与评分表归档至会员档案。</p>',
            checklist: [{ id: 'chk-1031-1', label: '材料已归档', required: true, checked: true }],
          },
          {
            id: 'step-1032',
            code: 'Q3-2',
            title: '向会员发送复盘结论',
            status: 'done',
            dueAt: '2026-11-19T18:00:00+08:00',
            guideHtml: '<h3>向会员发送复盘结论</h3><p>结论邮件与改进项同步发送会员。</p>',
            checklist: [{ id: 'chk-1032-1', label: '结论已发送会员', required: true, checked: true }],
          },
        ],
      },
    ],
  },
};

export const RUN_IDS = Object.keys(BUILTIN_RUNS);

/** 深拷贝，避免用例之间互相污染 mock 数据。 */
export function cloneRun(run: SopRun): SopRun {
  return JSON.parse(JSON.stringify(run)) as SopRun;
}

export function builtinRuns(): Record<string, SopRun> {
  return JSON.parse(JSON.stringify(BUILTIN_RUNS)) as Record<string, SopRun>;
}
