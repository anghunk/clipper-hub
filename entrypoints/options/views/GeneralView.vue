<template>
  <div>
    <div class="content-header">
      <h2>{{ t('options.general.title') }}</h2>
      <p class="description">{{ t('options.general.description') }}</p>
    </div>

    <div class="config-form">
      <!-- AI 摘要设置 -->
      <div class="section">
        <h3>AI 文本摘要</h3>
        <div class="config-item">
          <div class="config-label">
            <span>启用 AI 摘要</span>
            <p class="config-hint">自动提炼网页正文和选中长文本的核心内容</p>
          </div>
          <div class="config-control">
            <el-switch v-model="aiConfig.enabled" />
          </div>
        </div>
        
        <div class="config-item" v-if="aiConfig.enabled">
          <div class="config-label">
            <span>摘要最大长度</span>
            <p class="config-hint">摘要的最大字符数</p>
          </div>
          <div class="config-control">
            <el-input-number v-model="aiConfig.maxLength" :min="100" :max="1000" :step="50" />
          </div>
        </div>
        
        <div class="config-item" v-if="aiConfig.enabled">
          <div class="config-label">
            <span>摘要最小长度</span>
            <p class="config-hint">触发摘要的最小文本长度</p>
          </div>
          <div class="config-control">
            <el-input-number v-model="aiConfig.minLength" :min="50" :max="500" :step="10" />
          </div>
        </div>
      </div>
      
      <!-- 语言设置 -->
      <div class="section">
        <h3>{{ t('options.general.language') }}</h3>
        <div class="config-item">
          <div class="config-label">
            <span>{{ t('options.general.language') }}</span>
          </div>
          <div class="config-control">
            <el-select v-model="language" @change="handleLanguageChange">
              <el-option value="auto" :label="t('options.general.followBrowser')" />
              <el-option value="zh-CN" :label="t('options.general.chinese')" />
              <el-option value="en-US" :label="t('options.general.english')" />
            </el-select>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { ElMessage } from 'element-plus';
import { browser } from 'wxt/browser';
import { loadAIConfig, saveAIConfig, type SummarizerConfig } from '@/lib/ai';

const { t, locale } = useI18n();
const browserAPI = browser;

// AI 配置
const aiConfig = ref<SummarizerConfig>({
  enabled: true,
  maxLength: 300,
  minLength: 50,
});

// 语言设置
const language = ref('auto');

// 加载设置
async function loadSettings() {
  try {
    // 加载 AI 配置
    const config = await loadAIConfig();
    aiConfig.value = config;
    
    // 加载语言设置
    const result = await browserAPI.storage.sync.get('language');
    language.value = (result.language as string) || 'auto';
  } catch (error) {
    console.error('加载设置失败:', error);
  }
}

// 保存 AI 配置
async function saveAIConfigSettings() {
  try {
    await saveAIConfig(aiConfig.value);
    ElMessage.success('AI 配置已保存');
  } catch (error) {
    console.error('保存 AI 配置失败:', error);
    ElMessage.error('保存失败，请重试');
  }
}

// 处理语言变更
function handleLanguageChange() {
  browserAPI.storage.sync.set({ language: language.value }).catch(error => {
    console.error('保存语言设置失败:', error);
  });
  
  if (language.value === 'auto') {
    // 跟随系统语言
    const browserLanguage = navigator.language;
    locale.value = browserLanguage.startsWith('zh') ? 'zh-CN' : 'en-US';
  } else {
    locale.value = language.value;
  }
}

// 监听 AI 配置变化
watch(
  aiConfig,
  () => {
    saveAIConfigSettings();
  },
  { deep: true }
);

onMounted(() => {
  loadSettings();
});
</script>

<style scoped>
.section {
  margin-bottom: 32px;
  padding: 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.section h3 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.config-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.config-label {
  flex: 1;
  margin-right: 20px;
}

.config-label span {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.config-hint {
  font-size: 12px;
  color: #999;
  margin: 0;
  line-height: 1.4;
}

.config-control {
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-text {
  font-size: 14px;
  color: #999;
  margin: 0;
}
</style>
