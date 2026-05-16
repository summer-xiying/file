## 1. 架构设计
```mermaid
flowchart LR
    A["用户输入层"] --> B["React 应用层"]
    B --> C["状态与主题引擎"]
    B --> D["UI 控制层"]
    C --> E["regl 渲染层"]
    E --> F["WebGL Fragment Shader"]
    C --> G["氛围解析器"]
    G --> E
    D --> C
    E --> H["浏览器 GPU 管线"]
```

## 2. 技术说明
- 前端：React 18 + TypeScript + Vite + Tailwind CSS 3
- 渲染：regl + WebGL Fragment Shader，用于高性能分形计算与实时调色
- 状态管理：React Hooks + 轻量自定义状态模型，避免引入额外状态库
- 动画与过渡：CSS 动画 + `requestAnimationFrame` + 参数插值
- 交互：Pointer Events + Touch Events，统一桌面与移动端手势逻辑
- 数据层：纯前端本地参数驱动，无后端服务

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 分形宇宙探索主界面 |

## 4. 模块划分
| 模块 | 职责 |
|------|------|
| `AppShell` | 页面整体布局、品牌信息、浮动面板和状态栏 |
| `FractalCanvas` | 管理 `canvas` 生命周期、regl 初始化、渲染循环与分辨率更新 |
| `fractalRenderer` | 封装 WebGL draw command、uniform 更新和帧参数传递 |
| `universeThemeEngine` | 将中文 / 英文文本描述映射为颜色、迭代数、变形和噪声参数 |
| `interactionController` | 处理滚轮缩放、拖拽平移、双指缩放和边界状态 |
| `hudPanel` | 展示 FPS、缩放级别、当前主题、预设入口 |
| `starfieldLayer` | 渲染背景粒子与宇宙氛围装饰 |

## 5. 渲染与性能策略
- 分形计算放在 Fragment Shader 中完成，避免 CPU 逐像素计算。
- 使用双精度模拟策略：在 CPU 侧维护中心点、缩放与偏移，传入 shader 时拆分高低位或使用缩放归一化策略，提升深度缩放稳定性。
- 使用时间插值平滑过渡目标参数，避免主题切换和缩放时出现跳变。
- 依据设备像素比和帧耗时动态控制渲染分辨率，保证移动端流畅度。
- 每帧独立计算 FPS，提供实时监控信息。
- 缩放层级变化时，按缩放对数平滑调整迭代上限、色相偏移、细节噪声和扭曲强度，实现“越深入越有新细节”的效果。

## 6. 主题解析策略
### 6.1 输入处理
- 支持中文与英文关键字混合输入。
- 对输入文本做小写归一化、空白清理和关键词匹配。
- 建立主题词典，例如“星系 / galaxy”“珊瑚 / coral”“赛博朋克 / cyberpunk”等，并映射到视觉意图。

### 6.2 输出参数
- `paletteStops`：多段渐变颜色
- `iterationBoost`：额外迭代系数
- `bailout`：逃逸阈值微调
- `distortion`：轻微极坐标扭曲或噪声扰动
- `orbitMix`：色彩映射模式混合比
- `juliaSeed`：Julia 模式复参数

## 7. 数据模型
### 7.1 TypeScript 类型定义
```ts
type FractalMode = 'mandelbrot' | 'julia';

interface CameraState {
  center: [number, number];
  zoom: number;
  targetCenter: [number, number];
  targetZoom: number;
}

interface UniverseTheme {
  id: string;
  name: string;
  prompt: string;
  modeBias: FractalMode;
  palette: string[];
  iterationBase: number;
  iterationBoost: number;
  distortion: number;
  orbitMix: number;
  hueShift: number;
  juliaSeed: [number, number];
}
```

## 8. 工程约束
- 优先构建单页应用，不引入后端和额外部署依赖。
- 保持模块边界清晰，UI、交互、渲染、主题解析分离。
- 优先保证渲染稳定性与视觉质感，其次再扩展更多参数面板。
- 默认支持中文界面文案与中文输入。
