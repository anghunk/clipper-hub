/**
 * AI文本摘要模块
 * 支持网页正文和选中长文本的自动提炼
 */

/**
 * 文本摘要配置
 */
export interface SummarizerConfig {
  enabled: boolean;
  maxLength: number;
  minLength: number;
}

/**
 * 默认配置
 */
export const defaultSummarizerConfig: SummarizerConfig = {
  enabled: true,
  maxLength: 300,
  minLength: 50,
};

/**
 * 提取网页正文
 * @param html 网页HTML内容
 * @returns 提取的正文文本
 */
export function extractMainContent(html: string): string {
  // 创建临时DOM元素
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  // 移除脚本和样式
  const scripts = tempDiv.querySelectorAll('script, style');
  scripts.forEach(script => script.remove());

  // 移除导航、侧边栏、页脚等非正文内容
  const nonContentSelectors = [
    'nav', 'footer', '.sidebar', '.nav', '.footer', '.header',
    '.menu', '.breadcrumb', '.pagination', '.comment', '.share',
    '.social', '.advertisement', '.ads', '.banner'
  ];
  nonContentSelectors.forEach(selector => {
    const elements = tempDiv.querySelectorAll(selector);
    elements.forEach(element => element.remove());
  });

  // 获取主要内容块
  const contentElements = tempDiv.querySelectorAll('article, main, .content, .article, .post');
  let mainContent = '';

  if (contentElements.length > 0) {
    // 如果有明确的内容块，使用第一个
    mainContent = contentElements[0].textContent || '';
  } else {
    // 否则使用整个页面文本
    mainContent = tempDiv.textContent || '';
  }

  // 清理文本
  return cleanText(mainContent);
}

/**
 * 清理文本
 * @param text 原始文本
 * @returns 清理后的文本
 */
function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ') // 替换多个空白字符为单个空格
    .replace(/^\s+|\s+$/g, '') // 移除首尾空白
    .replace(/\n+/g, '\n') // 替换多个换行为单个换行
    .trim();
}

/**
 * 文本摘要算法
 * @param text 原始文本
 * @param config 摘要配置
 * @returns 摘要文本
 */
export function summarizeText(text: string, config: SummarizerConfig): string {
  // 如果文本长度小于最小长度，直接返回原文本
  if (text.length <= config.minLength) {
    return text;
  }

  // 清理文本
  const cleanedText = cleanText(text);

  // 分割句子
  const sentences = cleanedText.split(/[.!?。！？]+/).filter(sentence => sentence.trim().length > 0);

  if (sentences.length <= 1) {
    // 如果只有一个句子，直接截取
    return cleanedText.substring(0, config.maxLength) + (cleanedText.length > config.maxLength ? '...' : '');
  }

  // 计算句子重要性分数
  const sentenceScores = sentences.map((sentence, index) => {
    let score = 0;
    
    // 位置分数：开头和结尾的句子更重要
    if (index === 0) score += 3;
    if (index === sentences.length - 1) score += 2;
    
    // 长度分数：中等长度的句子更重要
    const length = sentence.length;
    if (length > 10 && length < 100) score += 2;
    
    // 关键词分数：包含关键词的句子更重要
    const keywords = ['重要', '关键', '核心', '结论', '总结', '发现', '建议', '注意', '提醒'];
    keywords.forEach(keyword => {
      if (sentence.includes(keyword)) score += 1;
    });
    
    return { sentence, score, index };
  });

  // 按分数排序
  sentenceScores.sort((a, b) => b.score - a.score);

  // 选择前N个句子，确保长度不超过最大长度
  let summary = '';
  let selectedSentences: typeof sentenceScores = [];
  
  for (const item of sentenceScores) {
    if (summary.length + item.sentence.length <= config.maxLength) {
      summary += item.sentence + ' ';
      selectedSentences.push(item);
    } else {
      // 截取剩余长度
      const remainingLength = config.maxLength - summary.length;
      if (remainingLength > 0) {
        summary += item.sentence.substring(0, remainingLength) + '...';
      }
      break;
    }
  }

  // 按原始顺序排序
  selectedSentences.sort((a, b) => a.index - b.index);
  summary = selectedSentences.map(item => item.sentence).join(' ') + (summary.length > config.maxLength ? '...' : '');

  return summary.trim();
}

/**
 * 处理选中的文本，生成摘要
 * @param selectedText 选中的文本
 * @param config 摘要配置
 * @returns 处理后的文本（可能是摘要）
 */
export function processSelectedText(selectedText: string, config: SummarizerConfig): string {
  if (!config.enabled || selectedText.length <= config.minLength) {
    return selectedText;
  }
  return summarizeText(selectedText, config);
}

/**
 * 处理网页内容，生成摘要
 * @param html 网页HTML内容
 * @param config 摘要配置
 * @returns 摘要文本
 */
export function processPageContent(html: string, config: SummarizerConfig): string {
  if (!config.enabled) {
    return extractMainContent(html);
  }
  const mainContent = extractMainContent(html);
  return summarizeText(mainContent, config);
}
