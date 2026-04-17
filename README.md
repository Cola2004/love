# Carrie's Little Birthday Universe

一个适合移动端的单页生日互动网页：欢迎页、剧透页、线条小狗跳一跳、随机惊喜收集、成功转场、3D 生日蛋糕吹蜡烛、悄悄话结尾。

## 运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
npm run preview
```

## Vercel 部署

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- Node 版本建议选较新的 LTS

## 可自定义内容

优先修改这些文件：

- `src/shared/constants.ts`：主文案、奖励卡、鼓励语、台阶位置
- `src/components/SecretLetter.tsx`：结尾信件
- `src/components/BirthdayCakeScene.tsx`：蛋糕场景文案
- `src/App.css`：整体风格、颜色、玻璃拟态、布局细节
