# Server 环境配置说明

## 环境配置文件

服务器支持通过环境配置文件管理不同环境的配置。配置文件位于 `packages/server/` 目录下。

### 配置文件加载顺序

根据命令行参数 `--env` 指定的环境类型，系统会按以下顺序加载配置文件（后面的配置会覆盖前面的）：

1. `.env` - 基础配置
2. `.env.{env}` - 环境特定配置（如 `.env.dev`, `.env.prod`）
3. `.env.{env}.local` - 本地覆盖配置（不会被提交到版本控制）

例如，当使用 `--env=dev` 时，会依次加载：
- `.env`
- `.env.dev`
- `.env.dev.local`

### 配置项说明

在环境配置文件中，可以设置以下配置项：

```bash
# Bilibili API Token（可选）
BILIBILI_TOKEN=your_token_here

# 服务器端口（可选，默认使用 shared 包中的 ServerPort）
PORT=3010
```

### 使用方法

#### 命令行方式

```bash
# 开发环境（默认）
node dist/index.js --env=dev
# 或使用简写
node dist/index.js -e dev

# 生产环境
node dist/index.js --env=prod

# 测试环境
node dist/index.js --env=test

# 本地环境
node dist/index.js --env=local
```

#### npm 脚本方式

```bash
# 开发模式（带 watch）
pnpm dev

# 直接启动
pnpm start:dev    # 开发环境
pnpm start:prod   # 生产环境
pnpm start:test   # 测试环境
pnpm start:local  # 本地环境
```

### 配置示例

#### .env（基础配置）
```bash
# 基础配置，所有环境共享
PORT=3010
```

#### .env.dev（开发环境）
```bash
# 开发环境配置
BILIBILI_TOKEN=dev_token_here
PORT=3010
```

#### .env.prod（生产环境）
```bash
# 生产环境配置
BILIBILI_TOKEN=prod_token_here
PORT=3010
```

#### .env.dev.local（本地覆盖，不提交到版本控制）
```bash
# 本地开发环境的个人配置
BILIBILI_TOKEN=my_local_token
```

### 注意事项

1. `.env.*.local` 文件应该添加到 `.gitignore` 中，避免提交敏感信息
2. 环境变量名使用大写，如 `BILIBILI_TOKEN`、`PORT`
3. 如果配置文件不存在，会跳过并继续加载下一个
4. 环境变量（通过系统环境变量设置）的优先级最高，会覆盖配置文件中的值

### 在代码中使用配置

```typescript
import { getConfig } from './config/index.js'

// 获取配置值
const token = getConfig('BILIBILI_TOKEN')
const port = getConfig('PORT')
```

