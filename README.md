# Focus · Kinetic Typography

Remotion 复刻项目：18 秒 kinetic typography（动态字体）动画，1920x1080 / 30fps / 540 帧。

## 技术栈

- Remotion 4.x + React 19 + TypeScript
- 纯代码合成，不依赖外部素材（图形全部由组件绘制）

## 安装

```bash
npm install
```

## 运行

```bash
npm run dev        # 直接预览渲染
npm run studio     # 打开 Remotion Studio 面板
```

## 渲染

```bash
npm run render     # 输出到 out/focus-kinetic.mp4
npm run still      # 输出单帧静帧
npm run typecheck  # TypeScript 类型检查
```

Windows 下若后台启动 Chrome 失败（路径含空格解析异常），可显式指定浏览器：

```bash
npx remotion render FocusKinetic out/focus-kinetic.mp4 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

## 结构

```
src/
  index.ts                 入口，注册 Root
  Root.tsx                 Composition 注册（1920x1080, 30fps, 540 帧）
  FocusKinetic.tsx         主时间轴，串联全部 scene
  theme.ts                 配色、字体、缓动常量
  scenes/index.tsx         各镜头实现（开场 / 环形字 / 关键词 / 结尾）
  components/
    SceneShell.tsx         镜头容器与安全边距
    SplitText.tsx          逐字入场动画
    icons.tsx              矢量图标（文件夹、圆盘等）
remotion.config.ts         渲染配置
```

## 说明

- 输出目录 `out/`、依赖目录 `node_modules/` 已被 `.gitignore` 忽略。
- 无任何私有凭证或签名链接写入仓库。
