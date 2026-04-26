/**
 * 平台接口定义
 * 所有第三方平台都需要实现这个接口
 */

// 发送消息的结果
export interface SendResult {
	success: boolean;
	message?: string;
	error?: string;
}

// 平台配置基类
export interface PlatformConfig {
	enabled: boolean;
}

// Telegram 平台配置
export interface TelegramConfig extends PlatformConfig {
	botToken: string;
	channelId: string;
}

// Discord 平台配置
export interface DiscordConfig extends PlatformConfig {
	webhookUrl: string;
}

// Notion 平台配置
export interface NotionConfig extends PlatformConfig {
	integrationToken: string;
	databaseId: string;
	titleProperty?: string; // 标题属性名称（默认：'Name'）
	contentProperty?: string; // 内容属性名称（默认：'Content'）
	sourceProperty?: string; // 来源属性名称（默认：'Source'）
}

// 飞书平台配置
export interface FeishuConfig extends PlatformConfig {
	webhookUrl: string;
	secret?: string; // 签名密钥（可选，用于安全校验）
}

// 微信平台配置（企业微信机器人）
export interface WechatConfig extends PlatformConfig {
	webhookUrl: string;
	// 企业微信机器人 Webhook URL 格式：
	// https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxxxxx
}

// 所有平台配置的联合类型
export type AllPlatformConfigs = {
	telegram: TelegramConfig;
	discord: DiscordConfig;
	notion: NotionConfig;
	feishu: FeishuConfig;
	wechat: WechatConfig;
};

// 平台类型
export type PlatformType = keyof AllPlatformConfigs;

// 平台元信息
export interface PlatformMeta {
	id: PlatformType;
	name: string;
	icon: string;
	description: string;
}

// 平台接口 - 所有平台必须实现
export interface Platform {
	// 平台元信息
	readonly meta: PlatformMeta;

	// 发送文本消息
	sendMessage(text: string, config: PlatformConfig): Promise<SendResult>;

	// 测试连接
	testConnection(config: PlatformConfig): Promise<SendResult>;

	// 验证配置是否完整
	validateConfig(config: PlatformConfig): boolean;
}

// 获取环境变量默认配置（不存储到 storage，仅作为运行时默认值）
export function getEnvDefaultConfigs(): AllPlatformConfigs {
	return {
		telegram: {
			enabled: import.meta.env.VITE_TELEGRAM_ENABLED === 'true',
			botToken: import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '',
			channelId: import.meta.env.VITE_TELEGRAM_CHANNEL_ID || '',
		},
		discord: {
			enabled: import.meta.env.VITE_DISCORD_ENABLED === 'true',
			webhookUrl: import.meta.env.VITE_DISCORD_WEBHOOK_URL || '',
		},
		notion: {
			enabled: import.meta.env.VITE_NOTION_ENABLED === 'true',
			integrationToken: import.meta.env.VITE_NOTION_INTEGRATION_TOKEN || '',
			databaseId: import.meta.env.VITE_NOTION_DATABASE_ID || '',
			titleProperty: '标题',
			contentProperty: '内容',
			sourceProperty: '来源',
		},
		feishu: {
			enabled: import.meta.env.VITE_FEISHU_ENABLED === 'true',
			webhookUrl: import.meta.env.VITE_FEISHU_WEBHOOK_URL || '',
			secret: import.meta.env.VITE_FEISHU_SECRET || '',
		},
		wechat: {
			enabled: import.meta.env.VITE_WECHAT_ENABLED === 'true',
			webhookUrl: import.meta.env.VITE_WECHAT_WEBHOOK_URL || '',
		},
	};
}

// 默认配置（空配置，不使用环境变量）
export const defaultConfigs: AllPlatformConfigs = {
	telegram: {
		enabled: false,
		botToken: '',
		channelId: '',
	},
	discord: {
		enabled: false,
		webhookUrl: '',
	},
	notion: {
		enabled: false,
		integrationToken: '',
		databaseId: '',
		titleProperty: '标题',
		contentProperty: '内容',
		sourceProperty: '来源',
	},
	feishu: {
		enabled: false,
		webhookUrl: '',
		secret: '',
	},
	wechat: {
		enabled: false,
		webhookUrl: '',
	},
};
