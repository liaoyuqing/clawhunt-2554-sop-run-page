import { describe, expect, it } from 'vitest';
import { sanitizeGuideHtml } from './sanitize';

describe('富文本指引白名单清洗', () => {
  it('保留排版类标签', () => {
    const html = sanitizeGuideHtml('<h3>标题</h3><p>段落<strong>强调</strong></p><ul><li>项</li></ul>');
    expect(html).toContain('<h3>标题</h3>');
    expect(html).toContain('<strong>强调</strong>');
    expect(html).toContain('<li>项</li>');
  });

  it('剥离 script 标签与其内容', () => {
    const html = sanitizeGuideHtml('<p>正文</p><script>alert(1)</script>');
    expect(html).not.toContain('script');
    expect(html).not.toContain('alert');
    expect(html).toContain('正文');
  });

  it('剥离事件属性与内联样式', () => {
    const html = sanitizeGuideHtml('<p onclick="steal()" style="color:red">正文</p>');
    expect(html).not.toContain('onclick');
    expect(html).not.toContain('style=');
    expect(html).toContain('正文');
  });

  it('剥离 iframe 与外部链接', () => {
    const html = sanitizeGuideHtml('<iframe src="//evil.example"></iframe><a href="//evil.example">链接</a>');
    expect(html).not.toContain('iframe');
    expect(html).not.toContain('<a');
    expect(html).toContain('链接');
  });

  it('空输入返回空串', () => {
    expect(sanitizeGuideHtml('')).toBe('');
  });
});
