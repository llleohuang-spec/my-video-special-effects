# 数字滚动

- **ID**：`counter`
- **分类**：数据（`data`）
- **组件**：`components/Counter.tsx` → `Counter`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

按帧滚动的数值，可带前后缀与小数位。

适合：
- 参数变化
- 读数
- 比例结果

不适合：
- 需要精确阅读的长数字
- 没有数据来源的装饰数字

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `from/to` | number | — |  |
| `decimals` | number | 0 |  |
| `prefix/suffix` | string | — |  |
| `startFrame` | number | — |  |

## 节奏

- 推荐时长：0.6–3 秒
- 运动强度：low
- 运动曲线：interpolate
- 音乐卡点：数字落定可对齐重拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/counter.png`
