/**
 * AI模块主入口
 */
import { browser } from 'wxt/browser';
import * as summarizer from './summarizer';

const STORAGE_KEY = 'aiConfig';

/**
 * 加载AI配置
 */
export async function loadAIConfig() {
  const result = await browser.storage.sync.get(STORAGE_KEY);
  return {
    ...summarizer.defaultSummarizerConfig,
    ...(result[STORAGE_KEY] || {}),
  };
}

/**
 * 保存AI配置
 */
export async function saveAIConfig(config: summarizer.SummarizerConfig) {
  await browser.storage.sync.set({ [STORAGE_KEY]: config });
}

// 导出摘要相关功能
export * from './summarizer';
