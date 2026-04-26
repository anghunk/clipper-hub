<template>
  <div class="config-form">
    <div class="form-group">
      <label class="switch-label">
        <input
          type="checkbox"
          :checked="config.enabled"
          @change="updateEnabled"
          class="switch-input"
        />
        <span class="switch-slider"></span>
        <span class="switch-text">{{ t('options.enableFeishu') }}</span>
      </label>
    </div>

    <div class="form-group">
      <label>{{ t('options.feishu.webhookUrl') }}</label>
      <input
        type="text"
        :value="config.webhookUrl"
        @input="updateWebhookUrl"
        :placeholder="t('options.feishu.webhookUrlPlaceholder')"
      />
      <small>{{ t('options.feishu.webhookUrlHint') }}</small>
    </div>

    <div class="form-group">
      <label>{{ t('options.feishu.secret') }}</label>
      <input
        type="text"
        :value="config.secret || ''"
        @input="updateSecret"
        :placeholder="t('options.feishu.secretPlaceholder')"
      />
      <small>{{ t('options.feishu.secretHint') }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const config = defineModel<{
  enabled: boolean;
  webhookUrl: string;
  secret?: string;
}>('config', { required: true });

function updateEnabled(event: Event) {
  const target = event.target as HTMLInputElement;
  config.value = { ...config.value, enabled: target.checked };
}

function updateWebhookUrl(event: Event) {
  const target = event.target as HTMLInputElement;
  config.value = { ...config.value, webhookUrl: target.value };
}

function updateSecret(event: Event) {
  const target = event.target as HTMLInputElement;
  config.value = { ...config.value, secret: target.value };
}
</script>
