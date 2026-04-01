# ProxyHub 设计规范 (Design Specification)

<div align="center">

**高端 · 科技感 · 专业**

基于 Dark Mode OLED + Glassmorphism + Aurora Gradient 的现代设计系统

</div>

---

## 1. 设计理念

### 1.1 核心风格

| 属性 | 选型 | 说明 |
|------|------|------|
| **主风格** | Dark Mode OLED | 深邃的科技感，OLED 优化，护眼高对比 |
| **辅助风格** | Glassmorphism | 毛玻璃质感，层次分明，现代高端 |
| **装饰风格** | Aurora Gradient | 极光渐变背景，增加视觉层次与活力 |
| **整体调性** | Tech + Premium | 专业、可信赖、高效、现代 |

### 1.2 设计原则

```
┌─────────────────────────────────────────────────────────────┐
│                     DESIGN PRINCIPLES                       │
├─────────────────────────────────────────────────────────────┤
│  🎯 CLARITY      信息层次清晰，重点突出，一目了然            │
│  ⚡ EFFICIENCY   操作路径最短，反馈即时，流畅无阻            │
│  🔮 PREMIUM      视觉精致，细节考究，高端质感                │
│  🌙 COMFORT      深色护眼，对比适度，长时间使用不疲劳        │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 色彩系统 (Color System)

### 2.1 主色板

```css
:root {
  /* ═══════════════════════════════════════════════════════
     BASE COLORS - 基础色彩
     ═══════════════════════════════════════════════════════ */
  
  /* 背景层级 */
  --color-bg-base: #0A0E1A;           /* 最深背景 - 页面底层 */
  --color-bg-elevated: #0F1629;       /* 次级背景 - 卡片/面板 */
  --color-bg-surface: #1A2035;        /* 表面背景 - 交互元素 */
  --color-bg-hover: #242B42;          /* 悬停背景 */
  
  /* 主题色 */
  --color-primary: #6366F1;           /* 主色 - 靛蓝紫 */
  --color-primary-light: #818CF8;     /* 主色亮 */
  --color-primary-dark: #4F46E5;      /* 主色暗 */
  --color-primary-glow: rgba(99, 102, 241, 0.4);
  
  /* 强调色 */
  --color-accent: #22D3EE;            /* 强调色 - 青色 */
  --color-accent-glow: rgba(34, 211, 238, 0.3);
  
  /* 状态色 */
  --color-success: #10B981;           /* 成功 - 翡翠绿 */
  --color-success-bg: rgba(16, 185, 129, 0.15);
  --color-warning: #F59E0B;           /* 警告 - 琥珀橙 */
  --color-warning-bg: rgba(245, 158, 11, 0.15);
  --color-error: #EF4444;             /* 错误 - 珊瑚红 */
  --color-error-bg: rgba(239, 68, 68, 0.15);
  --color-info: #3B82F6;              /* 信息 - 天蓝 */
  --color-info-bg: rgba(59, 130, 246, 0.15);
  
  /* 文字色 */
  --color-text-primary: #F8FAFC;      /* 主文字 - 近白 */
  --color-text-secondary: #94A3B8;    /* 次文字 - 灰蓝 */
  --color-text-tertiary: #64748B;     /* 辅助文字 */
  --color-text-disabled: #475569;     /* 禁用文字 */
  
  /* 边框 */
  --color-border: rgba(148, 163, 184, 0.1);
  --color-border-hover: rgba(148, 163, 184, 0.2);
  --color-border-focus: rgba(99, 102, 241, 0.5);
}
```

### 2.2 渐变系统

```css
:root {
  /* ═══════════════════════════════════════════════════════
     GRADIENTS - 渐变效果
     ═══════════════════════════════════════════════════════ */
  
  /* 主渐变 - 用于按钮、标签、重点元素 */
  --gradient-primary: linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%);
  
  /* 强调渐变 - 用于特殊高亮 */
  --gradient-accent: linear-gradient(135deg, #22D3EE 0%, #6366F1 100%);
  
  /* 成功渐变 */
  --gradient-success: linear-gradient(135deg, #10B981 0%, #34D399 100%);
  
  /* 极光渐变 - 用于背景装饰 */
  --gradient-aurora: radial-gradient(
    ellipse 80% 50% at 50% -20%,
    rgba(99, 102, 241, 0.3) 0%,
    rgba(139, 92, 246, 0.15) 45%,
    transparent 70%
  );
  
  /* 卡片背景渐变 */
  --gradient-card: linear-gradient(
    145deg,
    rgba(26, 32, 53, 0.8) 0%,
    rgba(15, 22, 41, 0.9) 100%
  );
  
  /* 侧边栏渐变 */
  --gradient-sidebar: linear-gradient(
    180deg,
    #0F1629 0%,
    #0A0E1A 100%
  );
}
```

### 2.3 色彩示意图

```
┌─────────────────────────────────────────────────────────────┐
│                      COLOR PALETTE                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  BACKGROUNDS                                                │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
│  │#0A0E1A │ │#0F1629 │ │#1A2035 │ │#242B42 │              │
│  │ Base   │ │Elevated│ │Surface │ │ Hover  │              │
│  └────────┘ └────────┘ └────────┘ └────────┘              │
│                                                             │
│  PRIMARY & ACCENT                                           │
│  ┌────────┐ ┌────────┐ ┌────────┐                         │
│  │#6366F1 │ │#8B5CF6 │ │#22D3EE │                         │
│  │Primary │ │ Purple │ │ Accent │                         │
│  └────────┘ └────────┘ └────────┘                         │
│                                                             │
│  STATUS                                                     │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
│  │#10B981 │ │#F59E0B │ │#EF4444 │ │#3B82F6 │              │
│  │Success │ │Warning │ │ Error  │ │  Info  │              │
│  └────────┘ └────────┘ └────────┘ └────────┘              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. 字体系统 (Typography)

### 3.1 字体选型

| 用途 | 字体 | 备选 |
|------|------|------|
| **代码/数据** | Fira Code | JetBrains Mono, Source Code Pro |
| **标题** | Inter | SF Pro Display, Outfit |
| **正文** | Inter | SF Pro Text, -apple-system |
| **中文** | PingFang SC | Noto Sans SC, Microsoft YaHei |

### 3.2 字体引入

```css
@import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@300;400;500;600;700&display=swap');

:root {
  --font-mono: 'Fira Code', 'JetBrains Mono', monospace;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif;
}
```

### 3.3 字体规范

```css
:root {
  /* ═══════════════════════════════════════════════════════
     TYPOGRAPHY SCALE - 字体尺寸
     ═══════════════════════════════════════════════════════ */
  
  /* 标题 */
  --text-4xl: 2.25rem;    /* 36px - 页面大标题 */
  --text-3xl: 1.875rem;   /* 30px - 区块标题 */
  --text-2xl: 1.5rem;     /* 24px - 卡片标题 */
  --text-xl: 1.25rem;     /* 20px - 子标题 */
  --text-lg: 1.125rem;    /* 18px - 强调文本 */
  
  /* 正文 */
  --text-base: 1rem;      /* 16px - 正文 */
  --text-sm: 0.875rem;    /* 14px - 辅助文本 */
  --text-xs: 0.75rem;     /* 12px - 标签/注释 */
  
  /* 行高 */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;
  
  /* 字重 */
  --font-light: 300;
  --font-regular: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
}
```

### 3.4 文字层级示例

```
┌─────────────────────────────────────────────────────────────┐
│                    TYPOGRAPHY HIERARCHY                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  H1  36px / Bold / #F8FAFC                                  │
│  ═══════════════════════════════                            │
│  Dashboard Overview                                         │
│                                                             │
│  H2  24px / Semibold / #F8FAFC                              │
│  ───────────────────────────                                │
│  Active Connections                                         │
│                                                             │
│  Body  16px / Regular / #94A3B8                             │
│  System is running normally with 128 active connections.    │
│                                                             │
│  Code  14px / Fira Code / #22D3EE                           │
│  192.168.1.1:7890                                           │
│                                                             │
│  Caption  12px / Regular / #64748B                          │
│  Last updated 2 minutes ago                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. 间距系统 (Spacing)

### 4.1 间距规范

```css
:root {
  /* ═══════════════════════════════════════════════════════
     SPACING SCALE - 间距比例 (基于 4px)
     ═══════════════════════════════════════════════════════ */
  
  --space-0: 0;
  --space-1: 0.25rem;     /* 4px */
  --space-2: 0.5rem;      /* 8px */
  --space-3: 0.75rem;     /* 12px */
  --space-4: 1rem;        /* 16px */
  --space-5: 1.25rem;     /* 20px */
  --space-6: 1.5rem;      /* 24px */
  --space-8: 2rem;        /* 32px */
  --space-10: 2.5rem;     /* 40px */
  --space-12: 3rem;       /* 48px */
  --space-16: 4rem;       /* 64px */
  --space-20: 5rem;       /* 80px */
}
```

### 4.2 布局间距

```
┌─────────────────────────────────────────────────────────────┐
│                      LAYOUT SPACING                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  PAGE PADDING:           24px (--space-6)                   │
│  SECTION GAP:            32px (--space-8)                   │
│  CARD PADDING:           24px (--space-6)                   │
│  CARD GAP:               16px (--space-4)                   │
│  FORM FIELD GAP:         16px (--space-4)                   │
│  BUTTON PADDING:         12px 24px                          │
│  INPUT PADDING:          12px 16px                          │
│  TABLE CELL PADDING:     12px 16px                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. 圆角系统 (Border Radius)

```css
:root {
  /* ═══════════════════════════════════════════════════════
     BORDER RADIUS - 圆角规范
     ═══════════════════════════════════════════════════════ */
  
  --radius-none: 0;
  --radius-sm: 4px;       /* 小元素: 标签、徽章 */
  --radius-md: 8px;       /* 中元素: 按钮、输入框 */
  --radius-lg: 12px;      /* 大元素: 卡片、面板 */
  --radius-xl: 16px;      /* 超大元素: 模态框、弹窗 */
  --radius-2xl: 24px;     /* 特殊元素: 大卡片 */
  --radius-full: 9999px;  /* 圆形: 头像、徽章 */
}
```

---

## 6. 阴影系统 (Shadows)

```css
:root {
  /* ═══════════════════════════════════════════════════════
     SHADOWS - 阴影效果 (深色模式优化)
     ═══════════════════════════════════════════════════════ */
  
  /* 基础阴影 */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.5);
  
  /* 发光阴影 */
  --shadow-glow-primary: 0 0 20px rgba(99, 102, 241, 0.4);
  --shadow-glow-accent: 0 0 20px rgba(34, 211, 238, 0.3);
  --shadow-glow-success: 0 0 20px rgba(16, 185, 129, 0.3);
  
  /* 内阴影 */
  --shadow-inner: inset 0 2px 4px rgba(0, 0, 0, 0.3);
  
  /* 卡片阴影 */
  --shadow-card: 0 4px 20px rgba(0, 0, 0, 0.4);
  --shadow-card-hover: 0 8px 30px rgba(0, 0, 0, 0.5);
}
```

---

## 7. 毛玻璃效果 (Glassmorphism)

### 7.1 毛玻璃变体

```css
:root {
  /* ═══════════════════════════════════════════════════════
     GLASSMORPHISM - 毛玻璃效果
     ═══════════════════════════════════════════════════════ */
  
  /* 轻度模糊 - 下拉菜单、提示框 */
  --glass-light: 
    background: rgba(15, 22, 41, 0.7);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(148, 163, 184, 0.1);
  
  /* 标准模糊 - 卡片、面板 */
  --glass-standard:
    background: rgba(15, 22, 41, 0.8);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(148, 163, 184, 0.1);
  
  /* 重度模糊 - 模态框、侧边栏 */
  --glass-heavy:
    background: rgba(10, 14, 26, 0.9);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(148, 163, 184, 0.15);
}
```

### 7.2 毛玻璃卡片示例

```css
.glass-card {
  background: rgba(15, 22, 41, 0.8);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(148, 163, 184, 0.1);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.glass-card:hover {
  border-color: rgba(99, 102, 241, 0.3);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5),
              0 0 20px rgba(99, 102, 241, 0.1);
  transform: translateY(-2px);
}
```

---

## 8. 动效系统 (Motion)

### 8.1 过渡时间

```css
:root {
  /* ═══════════════════════════════════════════════════════
     TRANSITIONS - 过渡动画
     ═══════════════════════════════════════════════════════ */
  
  --transition-fast: 150ms ease;      /* 微交互: 按钮、链接 */
  --transition-normal: 250ms ease;    /* 标准: 卡片、面板 */
  --transition-slow: 350ms ease;      /* 复杂: 展开、收起 */
  --transition-slower: 500ms ease;    /* 页面: 路由切换 */
  
  /* 缓动函数 */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-expo: cubic-bezier(0.87, 0, 0.13, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### 8.2 动画效果

```css
/* 淡入 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 上滑淡入 */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 脉冲发光 */
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(99, 102, 241, 0.4); }
  50% { box-shadow: 0 0 30px rgba(99, 102, 241, 0.6); }
}

/* 数字跳动 */
@keyframes countUp {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* 骨架屏闪烁 */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton {
  background: linear-gradient(
    90deg,
    rgba(26, 32, 53, 1) 25%,
    rgba(36, 43, 66, 1) 50%,
    rgba(26, 32, 53, 1) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
```

### 8.3 悬停效果

```css
/* 卡片悬停 */
.card-hover {
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-card-hover);
}

/* 按钮悬停 - 发光效果 */
.btn-glow:hover {
  box-shadow: 0 0 20px var(--color-primary-glow);
}

/* 链接悬停 - 颜色渐变 */
.link-hover {
  transition: color 0.15s ease;
}
.link-hover:hover {
  color: var(--color-accent);
}
```

---

## 9. 组件规范 (Components)

### 9.1 按钮 (Buttons)

```
┌─────────────────────────────────────────────────────────────┐
│                        BUTTONS                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  PRIMARY (主要操作)                                          │
│  ┌────────────────────────┐                                 │
│  │   ◉  Create User       │  背景: --gradient-primary       │
│  └────────────────────────┘  文字: #FFFFFF                  │
│                              圆角: 8px                       │
│                              阴影: --shadow-glow-primary     │
│                                                             │
│  SECONDARY (次要操作)                                        │
│  ┌────────────────────────┐                                 │
│  │      Cancel            │  背景: transparent              │
│  └────────────────────────┘  边框: --color-border           │
│                              文字: --color-text-secondary    │
│                                                             │
│  DANGER (危险操作)                                           │
│  ┌────────────────────────┐                                 │
│  │   ⚠  Delete            │  背景: --color-error-bg         │
│  └────────────────────────┘  文字: --color-error            │
│                                                             │
│  SIZE VARIANTS                                              │
│  ┌──────┐ ┌──────────┐ ┌──────────────┐                    │
│  │ SM   │ │   MD     │ │     LG       │                    │
│  │ 32px │ │   40px   │ │     48px     │                    │
│  └──────┘ └──────────┘ └──────────────┘                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 9.2 卡片 (Cards)

```
┌─────────────────────────────────────────────────────────────┐
│                         CARDS                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  STAT CARD (统计卡片)                                        │
│  ┌─────────────────────────────────────────┐                │
│  │  ↗                               icon   │                │
│  │                                         │                │
│  │  1,284                                  │                │
│  │  ════════                               │                │
│  │  Active Users                           │                │
│  │                                         │                │
│  │  ┌────┐ +12.5% from last week          │                │
│  │  │ ▲  │                                 │                │
│  │  └────┘                                 │                │
│  └─────────────────────────────────────────┘                │
│  背景: --gradient-card + glassmorphism                       │
│  边框: 1px solid rgba(148, 163, 184, 0.1)                    │
│  圆角: 16px                                                  │
│  内边距: 24px                                                │
│                                                             │
│  DATA CARD (数据卡片)                                        │
│  ┌─────────────────────────────────────────┐                │
│  │  Node Status                     •••    │  Header        │
│  ├─────────────────────────────────────────┤                │
│  │                                         │                │
│  │  🟢 Tokyo-01        23ms    ████████   │  Content       │
│  │  🟢 Singapore-02    45ms    ██████░░   │                │
│  │  🔴 London-03       ---     ░░░░░░░░   │                │
│  │                                         │                │
│  └─────────────────────────────────────────┘                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 9.3 表格 (Tables)

```css
/* 表格样式 */
.data-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.data-table th {
  background: var(--color-bg-surface);
  color: var(--color-text-secondary);
  font-weight: 500;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
}

.data-table td {
  padding: 16px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-primary);
}

.data-table tr:hover td {
  background: var(--color-bg-hover);
}

/* 表格行状态 */
.data-table tr.active td {
  background: rgba(99, 102, 241, 0.1);
  border-left: 3px solid var(--color-primary);
}
```

### 9.4 表单 (Forms)

```
┌─────────────────────────────────────────────────────────────┐
│                         FORMS                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  INPUT (输入框)                                              │
│  ┌─────────────────────────────────────────┐                │
│  │  Username                               │  Label         │
│  ├─────────────────────────────────────────┤                │
│  │  [icon]  Enter username...              │  Input         │
│  └─────────────────────────────────────────┘                │
│  背景: var(--color-bg-surface)                               │
│  边框: 1px solid var(--color-border)                         │
│  聚焦边框: var(--color-primary)                              │
│  圆角: 8px                                                   │
│  高度: 44px                                                  │
│                                                             │
│  SELECT (选择器)                                             │
│  ┌─────────────────────────────────────────┐                │
│  │  Protocol                          ▼    │                │
│  └─────────────────────────────────────────┘                │
│                                                             │
│  SWITCH (开关)                                               │
│  ┌────────────────┐                                         │
│  │  ●━━━━━━━━━━○  │  关闭状态: --color-bg-surface           │
│  └────────────────┘  开启状态: --color-success              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 9.5 状态标签 (Tags)

```css
/* 状态标签 */
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.tag-success {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.tag-warning {
  background: var(--color-warning-bg);
  color: var(--color-warning);
}

.tag-error {
  background: var(--color-error-bg);
  color: var(--color-error);
}

.tag-info {
  background: var(--color-info-bg);
  color: var(--color-info);
}

/* 带脉冲的在线状态 */
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-success);
  position: relative;
}

.status-dot::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: 50%;
  background: var(--color-success);
  animation: pulse 2s infinite;
  opacity: 0.4;
}
```

---

## 10. 图标规范 (Icons)

### 10.1 图标库选择

| 优先级 | 图标库 | 用途 |
|--------|--------|------|
| 1 | **Lucide React** | 主要图标库，线条风格，现代简洁 |
| 2 | Heroicons | 备选，Tailwind 官方 |
| 3 | Simple Icons | 品牌图标（Logo） |

### 10.2 图标规范

```css
:root {
  /* 图标尺寸 */
  --icon-xs: 14px;
  --icon-sm: 16px;
  --icon-md: 20px;
  --icon-lg: 24px;
  --icon-xl: 32px;
  
  /* 图标颜色 */
  --icon-default: var(--color-text-secondary);
  --icon-active: var(--color-primary);
  --icon-muted: var(--color-text-tertiary);
}
```

### 10.3 图标使用示例

```tsx
import { 
  Users, 
  Globe, 
  Settings, 
  Activity,
  ChevronRight,
  Plus,
  Trash2,
  Edit3
} from 'lucide-react';

// ✅ 正确用法
<Users className="w-5 h-5 text-slate-400" />

// ❌ 禁止使用 Emoji 作为图标
// 🚫 ❌ 👤 ⚙️
```

---

## 11. 布局规范 (Layout)

### 11.1 页面布局

```
┌─────────────────────────────────────────────────────────────┐
│  SIDEBAR        │  HEADER                                   │
│  240px          │  64px height                              │
│                 ├─────────────────────────────────────────────
│  ┌───────────┐  │  MAIN CONTENT                             │
│  │ Logo      │  │                                           │
│  ├───────────┤  │  ┌─────────────────────────────────────┐  │
│  │ Dashboard │  │  │                                     │  │
│  │ Users     │  │  │                                     │  │
│  │ Proxies   │  │  │                                     │  │
│  │ Rules     │  │  │        CONTENT AREA                 │  │
│  │ Settings  │  │  │        max-width: 1400px            │  │
│  ├───────────┤  │  │        padding: 24px                │  │
│  │           │  │  │                                     │  │
│  │ Collapse  │  │  │                                     │  │
│  └───────────┘  │  └─────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 11.2 响应式断点

```css
:root {
  --breakpoint-sm: 640px;   /* 手机横屏 */
  --breakpoint-md: 768px;   /* 平板竖屏 */
  --breakpoint-lg: 1024px;  /* 平板横屏 */
  --breakpoint-xl: 1280px;  /* 小桌面 */
  --breakpoint-2xl: 1536px; /* 大桌面 */
}
```

---

## 12. Ant Design 主题配置

### 12.1 ConfigProvider 配置

```tsx
import { ConfigProvider, theme } from 'antd';

const customTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    // 主色调
    colorPrimary: '#6366F1',
    colorPrimaryHover: '#818CF8',
    colorPrimaryActive: '#4F46E5',
    
    // 背景色
    colorBgContainer: '#0F1629',
    colorBgElevated: '#1A2035',
    colorBgLayout: '#0A0E1A',
    colorBgSpotlight: '#242B42',
    
    // 文字色
    colorText: '#F8FAFC',
    colorTextSecondary: '#94A3B8',
    colorTextTertiary: '#64748B',
    colorTextDisabled: '#475569',
    
    // 边框
    colorBorder: 'rgba(148, 163, 184, 0.1)',
    colorBorderSecondary: 'rgba(148, 163, 184, 0.05)',
    
    // 状态色
    colorSuccess: '#10B981',
    colorWarning: '#F59E0B',
    colorError: '#EF4444',
    colorInfo: '#3B82F6',
    
    // 圆角
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 4,
    
    // 字体
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif",
    fontFamilyCode: "'Fira Code', monospace",
    
    // 控件尺寸
    controlHeight: 44,
    controlHeightLG: 52,
    controlHeightSM: 36,
    
    // 间距
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    paddingXS: 8,
    
    // 阴影
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
    boxShadowSecondary: '0 2px 8px rgba(0, 0, 0, 0.3)',
  },
  components: {
    Card: {
      colorBgContainer: 'rgba(15, 22, 41, 0.8)',
      borderRadiusLG: 16,
    },
    Button: {
      colorPrimaryHover: '#818CF8',
      primaryShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
    },
    Table: {
      colorBgContainer: 'transparent',
      headerBg: '#1A2035',
      rowHoverBg: '#242B42',
    },
    Menu: {
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(99, 102, 241, 0.15)',
      darkItemHoverBg: 'rgba(99, 102, 241, 0.1)',
    },
    Input: {
      colorBgContainer: '#1A2035',
      activeBorderColor: '#6366F1',
      hoverBorderColor: 'rgba(99, 102, 241, 0.5)',
    },
    Select: {
      colorBgContainer: '#1A2035',
      colorBgElevated: '#1A2035',
    },
    Modal: {
      colorBgElevated: '#0F1629',
      borderRadiusLG: 16,
    },
    Message: {
      colorBgElevated: '#1A2035',
    },
  },
};

// 使用
<ConfigProvider theme={customTheme}>
  <App />
</ConfigProvider>
```

---

## 13. 设计交付检查清单

### 13.1 视觉检查

- [ ] 使用 SVG 图标（Lucide），无 Emoji 图标
- [ ] 所有图标统一尺寸和线条粗细
- [ ] 悬停状态不会导致布局抖动
- [ ] 品牌 Logo 正确（如有）

### 13.2 交互检查

- [ ] 所有可点击元素有 `cursor-pointer`
- [ ] 悬停状态有明确视觉反馈
- [ ] 过渡动画平滑（150-300ms）
- [ ] 键盘导航可见的聚焦状态

### 13.3 深色模式检查

- [ ] 文字与背景对比度 ≥ 4.5:1
- [ ] 毛玻璃元素在深色背景上可见
- [ ] 边框在深色模式下可见
- [ ] 状态色在深色背景上辨识度良好

### 13.4 响应式检查

- [ ] 375px 移动端正常显示
- [ ] 768px 平板端布局合理
- [ ] 1024px 桌面端正常
- [ ] 1440px 大屏适配良好
- [ ] 无水平滚动条

### 13.5 无障碍检查

- [ ] 图片有 alt 文本
- [ ] 表单输入有标签
- [ ] 颜色不是唯一的指示方式
- [ ] 尊重 `prefers-reduced-motion`

---

## 14. 页面设计预览

### 14.1 登录页

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│              ┌─────────────────────────────┐                │
│              │                             │                │
│     ⬢        │      AURORA GRADIENT        │      ⬢        │
│              │       BACKGROUND            │                │
│              │                             │                │
│              └─────────────────────────────┘                │
│                                                             │
│              ┌─────────────────────────────┐                │
│              │     🌐  ProxyHub            │                │
│              │                             │                │
│              │   ┌───────────────────┐     │                │
│              │   │ Username          │     │                │
│              │   └───────────────────┘     │                │
│              │   ┌───────────────────┐     │                │
│              │   │ Password          │     │                │
│              │   └───────────────────┘     │                │
│              │                             │                │
│              │   ┌───────────────────┐     │                │
│              │   │     Sign In       │     │                │
│              │   └───────────────────┘     │                │
│              │                             │                │
│              └─────────────────────────────┘                │
│                     GLASS CARD                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 14.2 仪表盘

```
┌─────────────────────────────────────────────────────────────┐
│ SIDEBAR │ ProxyHub                     🔔  👤 Admin    │
├─────────┼───────────────────────────────────────────────────┤
│         │                                                   │
│ 📊 Dash │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ 👥 Users│  │  128    │ │   45    │ │   12    │ │ 1.2GB   │ │
│ 🌐 Proxy│  │ Users   │ │ Proxies │ │ Rules   │ │Traffic  │ │
│ 🔀 Rules│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ │
│ ⚙ Set  │                                                   │
│         │  ┌─────────────────────┐ ┌─────────────────────┐  │
│         │  │  TRAFFIC CHART      │ │  CONNECTION MAP     │  │
│         │  │  ════════════       │ │  ════════════       │  │
│         │  │       📈            │ │       🗺️            │  │
│         │  │                     │ │                     │  │
│         │  └─────────────────────┘ └─────────────────────┘  │
│         │                                                   │
│         │  ┌─────────────────────────────────────────────┐  │
│         │  │  RECENT ACTIVITIES                          │  │
│         │  ├─────────────────────────────────────────────┤  │
│         │  │  🟢 User alice connected     2 min ago      │  │
│         │  │  🔵 Proxy Tokyo-01 tested    5 min ago      │  │
│         │  │  🟡 Config reloaded          10 min ago     │  │
│         │  └─────────────────────────────────────────────┘  │
│         │                                                   │
└─────────┴───────────────────────────────────────────────────┘
```

---

**文档版本**: v1.0  
**创建日期**: 2026-03-03  
**状态**: 已批准
