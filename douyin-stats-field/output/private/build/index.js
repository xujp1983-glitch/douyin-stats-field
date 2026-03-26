"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const block_basekit_server_api_1 = require("@lark-opdev/block-basekit-server-api");
const { t } = block_basekit_server_api_1.field;
// API 配置 - 从环境变量读取 API Key
const API_CONFIG = {
    baseUrl: 'https://apione.apibyte.cn',
    apiKey: process.env.APIBYTE_API_KEY || '', // 环境变量: APIBYTE_API_KEY
};
// 添加请求域名白名单
block_basekit_server_api_1.basekit.addDomainList(['apibyte.cn', 'apione.apibyte.cn', 'douyinpic.com', 'p3.douyinpic.com']);
block_basekit_server_api_1.basekit.addField({
    // 定义捷径的i18n语言资源
    i18n: {
        messages: {
            'zh-CN': {
                'field_title': '抖音视频数据统计',
                'field_description': '解析抖音视频链接，获取播放量、点赞数等数据',
                'input_url': '抖音视频链接',
                'input_url_placeholder': '请输入抖音视频链接',
                'input_url_help': '支持 v.douyin.com 短链和完整链接',
                'output_title': '视频标题',
                'output_cover': '视频封面',
                'output_publish_time': '发布时间',
                'output_play_count': '播放量',
                'output_like_count': '点赞数',
                'output_comment_count': '评论数',
                'output_bgm_author': 'BGM作者',
                'output_bgm_cover': 'BGM封面',
                'error_invalid_url': '链接格式无效',
                'error_api_failed': 'API调用失败',
                'error_no_data': '未获取到数据',
            },
            'en-US': {
                'field_title': 'Douyin Video Stats',
                'field_description': 'Parse Douyin video link to get play count, likes, etc.',
                'input_url': 'Douyin Video Link',
                'input_url_placeholder': 'Enter Douyin video link',
                'input_url_help': 'Supports v.douyin.com short links and full links',
                'output_title': 'Video Title',
                'output_cover': 'Video Cover URL',
                'output_publish_time': 'Publish Time',
                'output_play_count': 'Play Count',
                'output_like_count': 'Like Count',
                'output_comment_count': 'Comment Count',
                'output_bgm_author': 'BGM Author',
                'output_bgm_cover': 'BGM Cover URL',
                'error_invalid_url': 'Invalid link format',
                'error_api_failed': 'API call failed',
                'error_no_data': 'No data retrieved',
            },
        }
    },
    // 定义捷径的入参 - 表单UI
    formItems: [
        {
            key: 'douyinUrl',
            label: t('input_url'),
            component: block_basekit_server_api_1.FieldComponent.Input,
            props: {
                placeholder: t('input_url_placeholder'),
                mode: 'input',
            },
            validator: {
                required: true,
            },
        },
    ],
    // 定义捷径的返回结果类型
    // 注意：Object 字段的属性只支持 Text, Number, SingleSelect, MultiSelect, DateTime, Checkbox
    resultType: {
        type: block_basekit_server_api_1.FieldType.Object,
        extra: {
            icon: {
                light: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/chatbot.svg',
            },
            properties: [
                {
                    key: 'id',
                    isGroupByKey: true,
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: 'ID',
                    hidden: true,
                },
                {
                    key: 'title',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('output_title'),
                    primary: true,
                },
                {
                    key: 'cover',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('output_cover'),
                },
                {
                    key: 'publish_time',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('output_publish_time'),
                },
                {
                    key: 'play_count',
                    type: block_basekit_server_api_1.FieldType.Number,
                    label: t('output_play_count'),
                    extra: {
                        formatter: block_basekit_server_api_1.NumberFormatter.DIGITAL_THOUSANDS,
                    },
                },
                {
                    key: 'like_count',
                    type: block_basekit_server_api_1.FieldType.Number,
                    label: t('output_like_count'),
                    extra: {
                        formatter: block_basekit_server_api_1.NumberFormatter.DIGITAL_THOUSANDS,
                    },
                },
                {
                    key: 'comment_count',
                    type: block_basekit_server_api_1.FieldType.Number,
                    label: t('output_comment_count'),
                    extra: {
                        formatter: block_basekit_server_api_1.NumberFormatter.DIGITAL_THOUSANDS,
                    },
                },
                {
                    key: 'bgm_author',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('output_bgm_author'),
                },
                {
                    key: 'bgm_cover',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('output_bgm_cover'),
                },
            ],
        },
    },
    // 执行函数
    execute: async (formItemParams, context) => {
        const { douyinUrl = '' } = formItemParams;
        // 日志工具函数
        function debugLog(arg, showContext = false) {
            // @ts-ignore
            if (!showContext) {
                console.log(JSON.stringify({ arg, logID: context.logID }), '\n');
                return;
            }
            console.log(JSON.stringify({
                formItemParams,
                context,
                arg
            }), '\n');
        }
        // 入口日志
        debugLog('===== Douyin Stats Start ===== v1.0.0', true);
        // 封装 fetch 函数
        const fetch = async (url, init, authId) => {
            try {
                const res = await context.fetch(url, init, authId);
                const resText = await res.text();
                debugLog({
                    [`===fetch res: ${url}`]: {
                        url,
                        resText: resText.slice(0, 4000),
                    }
                });
                return JSON.parse(resText);
            }
            catch (e) {
                debugLog({
                    [`===fetch error: ${url}`]: {
                        url,
                        error: e
                    }
                });
                return {
                    code: -1,
                    error: e
                };
            }
        };
        try {
            // 1. 验证链接
            if (!douyinUrl || typeof douyinUrl !== 'string') {
                return {
                    code: block_basekit_server_api_1.FieldCode.Success,
                    data: {
                        id: 'error',
                        title: t('error_invalid_url'),
                        cover: '',
                        publish_time: '',
                        play_count: 0,
                        like_count: 0,
                        comment_count: 0,
                        bgm_author: '',
                        bgm_cover: '',
                    }
                };
            }
            // 2. 构造 API 请求 URL
            const apiUrl = `${API_CONFIG.baseUrl}/douyinparse?url=${encodeURIComponent(douyinUrl)}&key=${API_CONFIG.apiKey}`;
            debugLog({ '=== API URL': apiUrl });
            // 3. 调用 API
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            debugLog({ '=== API Response': response });
            // 4. 处理响应
            if (response.code !== 200 || !response.data) {
                const errorMsg = response.msg || t('error_api_failed');
                return {
                    code: block_basekit_server_api_1.FieldCode.Success,
                    data: {
                        id: 'error',
                        title: errorMsg,
                        cover: '',
                        publish_time: '',
                        play_count: 0,
                        like_count: 0,
                        comment_count: 0,
                        bgm_author: '',
                        bgm_cover: '',
                    }
                };
            }
            const data = response.data;
            // 5. 返回成功数据
            return {
                code: block_basekit_server_api_1.FieldCode.Success,
                data: {
                    id: douyinUrl,
                    title: data.title || '',
                    cover: data.cover || '',
                    publish_time: data.publish_date || '',
                    play_count: data.statistics?.play_count || 0,
                    like_count: data.statistics?.digg_count || 0,
                    comment_count: data.statistics?.comment_count || 0,
                    bgm_author: data.music?.author || '',
                    bgm_cover: data.music?.cover || '',
                }
            };
        }
        catch (e) {
            console.log('====error', String(e));
            debugLog({
                '===999 异常错误': String(e)
            });
            return {
                code: block_basekit_server_api_1.FieldCode.Error,
            };
        }
    },
});
exports.default = block_basekit_server_api_1.basekit;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSxtRkFBNkg7QUFFN0gsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLGdDQUFLLENBQUM7QUFFcEIsMkJBQTJCO0FBQzNCLE1BQU0sVUFBVSxHQUFHO0lBQ2pCLE9BQU8sRUFBRSwyQkFBMkI7SUFDcEMsTUFBTSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsZUFBZSxJQUFJLEVBQUUsRUFBRSx3QkFBd0I7Q0FDcEUsQ0FBQztBQUVGLFlBQVk7QUFDWixrQ0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLFlBQVksRUFBRSxtQkFBbUIsRUFBRSxlQUFlLEVBQUUsa0JBQWtCLENBQUMsQ0FBQyxDQUFDO0FBRWhHLGtDQUFPLENBQUMsUUFBUSxDQUFDO0lBQ2YsZ0JBQWdCO0lBQ2hCLElBQUksRUFBRTtRQUNKLFFBQVEsRUFBRTtZQUNSLE9BQU8sRUFBRTtnQkFDUCxhQUFhLEVBQUUsVUFBVTtnQkFDekIsbUJBQW1CLEVBQUUsdUJBQXVCO2dCQUM1QyxXQUFXLEVBQUUsUUFBUTtnQkFDckIsdUJBQXVCLEVBQUUsV0FBVztnQkFDcEMsZ0JBQWdCLEVBQUUseUJBQXlCO2dCQUMzQyxjQUFjLEVBQUUsTUFBTTtnQkFDdEIsY0FBYyxFQUFFLE1BQU07Z0JBQ3RCLHFCQUFxQixFQUFFLE1BQU07Z0JBQzdCLG1CQUFtQixFQUFFLEtBQUs7Z0JBQzFCLG1CQUFtQixFQUFFLEtBQUs7Z0JBQzFCLHNCQUFzQixFQUFFLEtBQUs7Z0JBQzdCLG1CQUFtQixFQUFFLE9BQU87Z0JBQzVCLGtCQUFrQixFQUFFLE9BQU87Z0JBQzNCLG1CQUFtQixFQUFFLFFBQVE7Z0JBQzdCLGtCQUFrQixFQUFFLFNBQVM7Z0JBQzdCLGVBQWUsRUFBRSxRQUFRO2FBQzFCO1lBQ0QsT0FBTyxFQUFFO2dCQUNQLGFBQWEsRUFBRSxvQkFBb0I7Z0JBQ25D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