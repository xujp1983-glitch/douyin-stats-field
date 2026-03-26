# 抖音视频数据统计 - 飞书字段捷径插件

## 功能介绍

这是一个飞书多维表格字段捷径插件，用于解析抖音视频链接并获取视频数据统计信息。

### 支持的功能

- ✅ 解析抖音视频链接（支持短链 v.douyin.com 和完整链接）
- ✅ 获取视频标题、封面
- ✅ 获取发布时间
- ✅ 获取播放量、点赞数、评论数
- ✅ 获取 BGM 作者和封面

### 展示字段

| 字段名 | 类型 | 说明 |
|--------|------|------|
| 视频标题 | 文本 | 视频的标题 |
| 视频封面 | 文本 | 视频封面图片 URL |
| 发布时间 | 文本 | 视频发布时间 |
| 播放量 | 数字 | 视频播放次数（千分位格式） |
| 点赞数 | 数字 | 视频点赞次数（千分位格式） |
| 评论数 | 数字 | 视频评论次数（千分位格式） |
| BGM作者 | 文本 | 背景音乐作者 |
| BGM封面 | 文本 | 背景音乐封面 URL |

## 环境变量配置

### 必需的环境变量

| 变量名 | 说明 | 获取方式 |
|--------|------|---------|
| `APIBYTE_API_KEY` | apibyte.cn 平台的 API Key | 注册 [apibyte.cn](https://apibyte.cn) 获取 |

### 配置步骤

1. 注册 [apibyte.cn](https://apibyte.cn) 账号
2. 获取 API Key（基础会员免费）
3. 在提交插件表单时，填写环境变量配置：
   - 变量名：`APIBYTE_API_KEY`
   - 变量值：你的 API Key

## 快速开始

### 环境要求

- Node.js 14.16.0（与飞书 FaaS 线上环境一致）
- npm

### 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 设置环境变量（本地调试用）
export APIBYTE_API_KEY="你的API密钥"

# 3. 启动本地调试服务（8080端口）
npm run start
```

### 调试步骤

1. 复制 [FaaS 字段捷径调试模板](https://feishu.feishu.cn/base/DiQXbSLkSaGmwUsHkfJcAscunlh) 到你的飞书多维表格
2. 在侧边栏添加「字段捷径调试助手」插件
3. 确保本地服务运行在 8080 端口
4. 点击调试助手的「打开面板」按钮创建调试字段
5. 输入抖音链接进行测试

## 发布插件

### 第一步：上传代码到 GitHub

```bash
# 初始化 git
git init

# 添加远程仓库
git remote add origin https://github.com/你的用户名/douyin-stats-field.git

# 提交代码
git add .
git commit -m "feat: 抖音视频数据统计字段捷径插件"
git push -u origin main
```

### 第二步：打包

```bash
npm run pack
```

打包后的文件位于 `output/` 目录下。

### 第三步：提交表单

1. 打开官方表单：https://feishu.feishu.cn/share/base/form/shrcnwTXnFVAbMPOSeaOFwIAnbf
2. 填写插件信息
3. 上传 `output/output_xxx.zip` 文件
4. 填写 GitHub 仓库地址
5. **配置环境变量**：`APIBYTE_API_KEY` = 你的 API Key
6. 提交等待审核

## API 说明

### 数据来源

本插件使用 [apibyte.cn](https://apibyte.cn) 提供的抖音视频解析 API。

### API 调用限制

- 每日调用次数：100 次（基础会员）
- QPS 限制：5 次/秒

### 错误处理

| 错误类型 | 处理方式 |
|---------|---------|
| 链接格式无效 | 在字段中显示错误提示 |
| API 调用失败 | 显示具体错误原因 |
| API 超限 | 显示 API 限流错误 |

## 技术架构

```
飞书多维表格
    │
    ├── 用户输入抖音链接
    │
    ▼
飞书 FaaS 平台
    │
    ├── index.ts (execute 函数)
    │   ├── 读取环境变量 APIBYTE_API_KEY
    │   ├── 解析链接
    │   ├── 调用 apibyte.cn API
    │   └── 格式化返回数据
    │
    ▼
apibyte.cn API
    │
    └── 返回视频数据
```

## 注意事项

1. **必须配置环境变量** - 插件运行需要 `APIBYTE_API_KEY` 环境变量
2. **不能使用 axios** - 飞书沙箱环境不支持 axios，已使用 `context.fetch` 替代
3. **域名白名单** - 已通过 `basekit.addDomainList()` 添加 API 域名
4. **Node.js 版本** - 线上环境为 Node.js 14.16.0
5. **内网限制** - 无法访问公司内网资源
6. **超时限制** - 函数执行超时时间为 15 分钟

## 更新日志

### v1.0.0 (2024-03-26)

- 初始版本发布
- 支持抖音视频链接解析
- 支持 8 个数据字段展示
- API Key 改为环境变量配置

## 许可证

ISC
