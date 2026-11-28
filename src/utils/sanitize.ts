const ALLOWED_TAGS = new Set([
  'H3', 'H4', 'P', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'CODE', 'BR',
  'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'BLOCKQUOTE', 'SPAN', 'DIV',
]);

const ALLOWED_ATTRS = new Set(['class']);

/**
 * 富文本指引的白名单清洗：只保留排版类标签，丢弃脚本、事件属性、内联样式与外链。
 * 指引内容来自模板维护人，仍按不可信内容处理，避免执行页变成注入面。
 */
export function sanitizeGuideHtml(raw: string): string {
  if (!raw) return '';
  const doc = new DOMParser().parseFromString(`<div id="__root">${raw}</div>`, 'text/html');
  const root = doc.getElementById('__root');
  if (!root) return '';

  const walk = (node: Element) => {
    for (const child of Array.from(node.children)) {
      if (!ALLOWED_TAGS.has(child.tagName)) {
        if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.tagName === 'IFRAME') {
          child.remove();
        } else {
          // 未在白名单里的标签：保留文本，去掉标签本身。
          child.replaceWith(...Array.from(child.childNodes));
        }
        continue;
      }
      for (const attr of Array.from(child.attributes)) {
        if (!ALLOWED_ATTRS.has(attr.name)) child.removeAttribute(attr.name);
      }
      walk(child);
    }
  };

  walk(root);
  return root.innerHTML;
}
