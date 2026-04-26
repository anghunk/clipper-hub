/**
 * 飞书平台实现
 * 通过群机器人 Webhook 发送消息到飞书群聊
 */
import type { Platform, PlatformMeta, SendResult, FeishuConfig, PlatformConfig } from './types';

export class FeishuPlatform implements Platform {
	readonly meta: PlatformMeta = {
		id: 'feishu',
		name: '飞书',
		icon: '🐦',
		description: 'platforms.feishu.description',
	};

	validateConfig(config: PlatformConfig): boolean {
		const feishuConfig = config as FeishuConfig;
		return !!(feishuConfig.webhookUrl && this.isValidWebhookUrl(feishuConfig.webhookUrl));
	}

	private isValidWebhookUrl(url: string): boolean {
		// 飞书 Webhook URL 格式:
		// https://open.feishu.cn/open-apis/bot/v2/hook/{hook_id}
		// 或者 Lark 格式:
		// https://open.larksuite.com/open-apis/bot/v2/hook/{hook_id}
		const webhookPattern = /^https:\/\/(open\.feishu\.cn|open\.larksuite\.com)\/open-apis\/bot\/v2\/hook\/[\w-]+$/;
		return webhookPattern.test(url);
	}

	/**
	 * 计算飞书签名
	 * 签名算法：
	 * 1. 把 timestamp + "\n" + 密钥 当做签名字符串
	 * 2. 使用 HmacSHA256 算法计算签名
	 * 3. 进行 Base64 编码
	 */
	private async generateSignature(secret: string): Promise<{ timestamp: string; sign: string }> {
		const timestamp = Math.floor(Date.now() / 1000).toString();
		const stringToSign = `${timestamp}\n${secret}`;

		// 使用 Web Crypto API 计算 HMAC-SHA256
		const encoder = new TextEncoder();
		const keyData = encoder.encode(secret);
		const data = encoder.encode(stringToSign);

		const key = await crypto.subtle.importKey(
			'raw',
			keyData,
			{ name: 'HMAC', hash: 'SHA-256' },
			false,
			['sign'],
		);

		const signature = await crypto.subtle.sign('HMAC', key, data);
		const signatureArray = Array.from(new Uint8Array(signature));
		const signatureBytes = new Uint8Array(signatureArray);

		// Base64 编码
		const sign = btoa(String.fromCharCode.apply(null, Array.from(signatureBytes)));

		return { timestamp, sign };
	}

	async sendMessage(text: string, config: PlatformConfig): Promise<SendResult> {
		const feishuConfig = config as FeishuConfig;

		if (!this.validateConfig(feishuConfig)) {
			return {
				success: false,
				error: '请先配置有效的飞书 Webhook URL',
			};
		}

		// 构建飞书消息体
		const payload: any = {
			msg_type: 'text',
			content: {
				text: text,
			},
		};

		// 如果配置了 secret，添加签名
		if (feishuConfig.secret?.trim()) {
			try {
				const { timestamp, sign } = await this.generateSignature(feishuConfig.secret.trim());
				payload.timestamp = timestamp;
				payload.sign = sign;
			} catch (error: any) {
				console.warn('生成签名失败，跳过签名验证:', error);
			}
		}

		try {
			const response = await fetch(feishuConfig.webhookUrl, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});

			const result = await response.json();

			if (result.code === 0 || result.StatusCode === 0) {
				return {
					success: true,
					message: '消息已发送到飞书',
				};
			} else {
				let errorMsg = '未知错误';
				if (result.msg) {
					errorMsg = result.msg;
				} else if (result.code) {
					errorMsg = `错误代码: ${result.code}`;
				}
				return {
					success: false,
					error: errorMsg,
				};
			}
		} catch (error: any) {
			return {
				success: false,
				error: error.message || '网络错误或无法连接到飞书 API',
			};
		}
	}

	async testConnection(config: PlatformConfig): Promise<SendResult> {
		const feishuConfig = config as FeishuConfig;

		if (!this.validateConfig(feishuConfig)) {
			return {
				success: false,
				error: '请先填写有效的飞书 Webhook URL',
			};
		}

		return this.sendMessage('🔗 连接测试成功!\n这是来自 Clipper Hub 的测试消息。', feishuConfig);
	}
}

// 导出单例
export const feishuPlatform = new FeishuPlatform();
