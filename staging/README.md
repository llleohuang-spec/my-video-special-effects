# staging · 待入库草稿

工作台侧自行开发的新动效先放这里，**不属于正式库**。

## 规则

- 一个动效一组：`<component>.tsx`（Remotion 组件）+ `<id>.json`（与 `registry.effects` 条目同构的元数据）。
- 这里的内容**不会**被 `registry.json` 引用；`tests/checks/validate-compat.mjs` 的 CMP-20 校验隔离（正式条目不得指向 `staging/`，staging 文件不得出现在 `registry.effects`）。
- 目录可以为空；空目录不代表有未完成的入库任务。

## 入库流程

1. 补齐 `purpose` / `notFor` / `params` / `intensity` / `duration` / `license` / `source` / `tested`。
2. 写 `effects/<category>/<id>.md`。
3. 组件移入 `components/`，元数据并入 `registry.effects`（`category` 必须在 `registry.categories` 里）。
4. `npm run check` 双 PASS 后再提交。
