/** 把 ISO 时间格式化为 YYYY-MM-DD HH:mm（按本机时区），空值返回 '未设置'。 */
export function formatDateTime(iso: string | null): string {
  if (!iso) return '未设置';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '未设置';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function isOverdue(dueAt: string | null, now: Date = new Date()): boolean {
  if (!dueAt) return false;
  const date = new Date(dueAt);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < now.getTime();
}
