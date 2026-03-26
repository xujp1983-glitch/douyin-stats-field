import { basekit, FieldType, field, FieldComponent, FieldCode, NumberFormatter } from '@lark-opdev/block-basekit-server-api';

const { t } = field;

// API 配置 - 从环境变量读取 API Key
const API_CONFIG = {
  baseUrl: 'https://apione.apibyte.cn',
  apiKey: process.env.APIBYTE_API_KEY || '', // 环境变量: APIBYTE_API_KEY
};

// 添加请求域名白名单
basekit.addDomainList(['apibyte.cn', 'apione.apibyte.cn', 'douyinpic.com', 'p3.douyinpic.com']);

basekit.addField({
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
      component: FieldComponent.Input,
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
    type: FieldType.Object,
    extra: {
      icon: {
        light: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/chatbot.svg',
      },
      properties: [
        {
          key: 'id',
          isGroupByKey: true,
          type: FieldType.Text,
          label: 'ID',
          hidden: true,
        },
        {
          key: 'title',
          type: FieldType.Text,
          label: t('output_title'),
          primary: true,
        },
        {
          key: 'cover',
          type: FieldType.Text,
          label: t('output_cover'),
        },
        {
          key: 'publish_time',
          type: FieldType.Text,
          label: t('output_publish_time'),
        },
        {
          key: 'play_count',
          type: FieldType.Number,
          label: t('output_play_count'),
          extra: {
            formatter: NumberFormatter.DIGITAL_THOUSANDS,
          },
        },
        {
          key: 'like_count',
          type: FieldType.Number,
          label: t('output_like_count'),
          extra: {
            formatter: NumberFormatter.DIGITAL_THOUSANDS,
          },
        },
        {
          key: 'comment_count',
          type: FieldType.Number,
          label: t('output_comment_count'),
          extra: {
            formatter: NumberFormatter.DIGITAL_THOUSANDS,
          },
        },
        {
          key: 'bgm_author',
          type: FieldType.Text,
          label: t('output_bgm_author'),
        },
        {
          key: 'bgm_cover',
          type: FieldType.Text,
          label: t('output_bgm_cover'),
        },
      ],
    },
  },

  // 执行函数
  execute: async (formItemParams: { douyinUrl: string }, context) => {
    const { douyinUrl = '' } = formItemParams;

    // 日志工具函数
    function debugLog(arg: any, showContext = false) {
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
    const fetch: <T = Object>(...arg: Parameters<typeof context.fetch>) => Promise<T | { code: number, error: any, [p: string]: any }> = async (url, init, authId) => {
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
      } catch (e) {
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
          code: FieldCode.Success,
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
      const response = await fetch<{
        code: number;
        msg: string;
        data?: {
          type: string;
          title?: string;
          cover?: string;
          publish_date?: string;
          author?: {
            nickname?: string;
            unique_id?: string;
            avatar?: string;
          };
          statistics?: {
            play_count?: number;
            digg_count?: number;
            comment_count?: number;
            share_count?: number;
            collect_count?: number;
          };
          music?: {
            author?: string;
            cover?: string;
            url?: string;
          };
        };
        time?: number;
      }>(apiUrl, {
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
          code: FieldCode.Success,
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
        code: FieldCode.Success,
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

    } catch (e) {
      console.log('====error', String(e));
      debugLog({
        '===999 异常错误': String(e)
      });
      return {
        code: FieldCode.Error,
      }
    }
  },
});

export default basekit;
