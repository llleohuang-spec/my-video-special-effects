# Focus 路 Kinetic Typography

Remotion 澶嶅埢椤圭洰锛?8 绉?kinetic typography锛堝姩鎬佸瓧浣擄級鍔ㄧ敾锛?920x1080 / 30fps / 540 甯с€?
## 鎶€鏈爤

- Remotion 4.x + React 19 + TypeScript
- 绾唬鐮佸悎鎴愶紝涓嶄緷璧栧閮ㄧ礌鏉愶紙鍥惧舰鍏ㄩ儴鐢辩粍浠剁粯鍒讹級

## 瀹夎

```bash
npm install
```

## 杩愯

```bash
npm run dev        # 鐩存帴棰勮娓叉煋
npm run studio     # 鎵撳紑 Remotion Studio 闈㈡澘
```

## 娓叉煋

```bash
npm run render     # 杈撳嚭鍒?out/focus-kinetic.mp4
npm run still      # 杈撳嚭鍗曞抚闈欏抚
npm run typecheck  # TypeScript 绫诲瀷妫€鏌?```

Windows 涓嬭嫢鍚庡彴鍚姩 Chrome 澶辫触锛堣矾寰勫惈绌烘牸瑙ｆ瀽寮傚父锛夛紝鍙樉寮忔寚瀹氭祻瑙堝櫒锛?
```bash
npx remotion render FocusKinetic out/focus-kinetic.mp4 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

## 缁撴瀯

```
src/
  index.ts                 鍏ュ彛锛屾敞鍐?Root
  Root.tsx                 Composition 娉ㄥ唽锛?920x1080, 30fps, 540 甯э級
  FocusKinetic.tsx         涓绘椂闂磋酱锛屼覆鑱斿叏閮?scene
  theme.ts                 閰嶈壊銆佸瓧浣撱€佺紦鍔ㄥ父閲?  scenes/index.tsx         鍚勯暅澶村疄鐜帮紙寮€鍦?/ 鐜舰瀛?/ 鍏抽敭璇?/ 缁撳熬锛?  components/
    SceneShell.tsx         闀滃ご瀹瑰櫒涓庡畨鍏ㄨ竟璺?    SplitText.tsx          閫愬瓧鍏ュ満鍔ㄧ敾
    icons.tsx              鐭㈤噺鍥炬爣锛堟枃浠跺す銆佸渾鐩樼瓑锛?remotion.config.ts         娓叉煋閰嶇疆
```

## 璇存槑

- 杈撳嚭鐩綍 `out/`銆佷緷璧栫洰褰?`node_modules/` 宸茶 `.gitignore` 蹇界暐銆?- 鏃犱换浣曠鏈夊嚟璇佹垨绛惧悕閾炬帴鍐欏叆浠撳簱銆?
