/**
 * 微信平台实现
 * 通过企业微信机器人 Webhook 发送消息到企业微信群聊
 */
import type { Platform, PlatformMeta, SendResult, WechatConfig, PlatformConfig } from './types';

export class WechatPlatform implements Platform {
	readonly meta: PlatformMeta = {
		id: 'wechat',
		name: '企业微信',
		icon: '💬',
		description: 'platforms.wechat.description',
	};

	validateConfig(config: PlatformConfig): boolean {
		const wechatConfig = config as WechatConfig;
		return !!(wechatConfig.webhookUrl && this.isValidWebhookUrl(wechatConfig.webhookUrl));
	}

	private isValidWebhookUrl(url: string): boolean {
		// 企业微信机器人 Webhook URL 格式:
		// https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxxxxx
		const webhookPattern = /^https:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?key=[\w-]+$/;
		return webhookPattern.test(url);
	}

	async sendMessage(text: string, config: PlatformConfig): Promise<SendResult> {
		const wechatConfig = config as WechatConfig;

		if (!this.validateConfig(wechatConfig)) {
			return {
				success: false,
				error: '请先配置有效的企业微信 Webhook URL',
			};
		}

		// 构建企业微信消息体
		const payload: any = {
			msgtype: 'text',
			text: {
				content: text,
			},
		};

		try {
			const response = await fetch(wechatConfig.webhookUrl, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});

			const result = await response.json();

			if (result.errcode === 0) {
				return {
					success: true,
					message: '消息已发送到企业微信',
				};
			} else {
				let errorMsg = '未知错误';
				if (result.errmsg) {
					errorMsg = result.errmsg;
				} else if (result.errcode) {
					errorMsg = `错误代码: ${result.errcode}`;
				}
				return {
					success: false,
					error: errorMsg,
				};
			}
		} catch (error: any) {
			return {
				success: false,
				error: error.message || '网络错误或无法连接到企业微信 API',
			};
		}
	}

	async testConnection(config: PlatformConfig): Promise<SendResult> {
		const wechatConfig = config as WechatConfig;

		if (!this.validateConfig(wechatConfig)) {
			return {
				success: false,
				error: '请先填写有效的企业微信 Webhook URL',
			};
		}

		return this.sendMessage('🔗 连接测试成功!\n这是来自 Clipper Hub 的测试消息。', wechatConfig);
	}
}

// 导出单例
export const wechatPlatform = new WechatPlatform();
