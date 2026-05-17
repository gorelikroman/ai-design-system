# DoktorABC Design System

> Демонстрация: как организовать дизайн-систему для консистентной AI-driven разработки.

React + TypeScript design system: 12 components, 150+ design tokens, 16+ rules, Figma plugins.

**Включает всё что нужно:**
- ✅ Components (`design-kit/`)
- ✅ Design Tokens (`tokens.css`)
- ✅ Rules for AI (`guidelines/rules/`)
- ✅ Figma Plugins (lint)
- ✅ Examples (Quiz, SignIn forms)
- ✅ Interactive Rules Viewer

---

## 🚀 Quick Start

```bash
npm install
npm run dev
# → http://localhost:5173/          Rules Viewer
# → http://localhost:5173/#app=quiz Quiz Example
# → http://localhost:5173/#app=signin SignIn Example
```

---

## 📚 Documentation

**Start here:**
1. [ARCHITECTURE.md](./ARCHITECTURE.md) — System overview & flow
2. [AI_BUILDER_GUIDE.md](./AI_BUILDER_GUIDE.md) — For AI builders (Claude, Make, etc.)
3. [GITHUB_DEMO_REPO_CHECKLIST.md](./GITHUB_DEMO_REPO_CHECKLIST.md) — How to create demo repo

**For development:**
- [Guidelines.md](./guidelines/Guidelines.md) — Design system principles
- [src/styles/tokens.css](./src/styles/tokens.css) — All tokens

---

## 📋 Context Map — For Any AI Service

**Start from this file.** Then load files based on your task.

### 0. System Rules (load FIRST in every service)
- `RULES.md` — Hard constraints: allowed components, tokens, forbidden patterns. Paste as system prompt or attach as first context file.

### 1. Design Tokens (source of truth)
- `src/styles/tokens.css` — All CSS variables: BRAND → ALIAS → MAPPED
- `src/styles/fonts.css` — Poppins + Roboto font-face declarations
- `src/styles/theme.css` — Base styles, Tailwind integration

### 2. React Components (production code)
- `src/app/components/design-kit/*.tsx` — 11 components
- `src/app/components/design-kit/index.ts` — Barrel export

### 3. Figma Make EJS Templates (for Figma Make only)
- `figma-make-context/components/*.ejs` — EJS source blueprints
- `figma-make-context/tailwind.config.js` — Token → Tailwind class mapping

### 4. Documentation
- `docs/components.md` — Full component API (props, types, sizes)
- `docs/typography.md` — 48 text styles with tables
- `docs/tokens.md` — Token architecture, colors, spacing, radius
- `docs/integration.md` — How to copy kit into another project

### 5. Design Rules (AI form generation)
- `.github/copilot-instructions.md` — Global design system constraints
- `.github/instructions/ui-forms.instructions.md` — Form-specific rules
- `.github/prompts/generate-form.prompt.md` — Prompt for form generation
- `guidelines/rules/*.md` — Individual rule cards (16 rules)

---

## 📋 Context Map — For Any AI Service

**Load these files based on your task:**

### 📖 For Understanding System (always load first)
- [ARCHITECTURE.md](./ARCHITECTURE.md) — How it all works together
- [AI_BUILDER_GUIDE.md](./AI_BUILDER_GUIDE.md) — How to use for AI generation

### 🎨 Core Design System Files
- `src/styles/tokens.css` — All CSS variables (single source of truth)
- `src/app/components/design-kit/` — 12 React components
- `guidelines/rules/` — 16+ rules for AI
- [guidelines/Guidelines.md](./guidelines/Guidelines.md) — System principles

### 💻 Reference Examples
- `src/app/App.tsx` — Quiz form example (multi-step, validation)
- `src/app/SignInApp.tsx` — SignIn form example (simple, responsive)

### 🔧 For Specific Use Cases

| Use Case | Load these |
|----------|-----------|
| **Generate React form with AI** | `AI_BUILDER_GUIDE.md` + `src/app/components/design-kit/` + `src/styles/tokens.css` + `guidelines/rules/` + examples |
| **Figma Make components** | `figma-make-context/` + `src/styles/tokens.css` |
| **Check Figma design** | `figma-plugin/` (install in Figma) |
| **Check live website** | `browser-plugin/` (install in browser) |
| **Setup new project** | `GITHUB_DEMO_REPO_CHECKLIST.md` |
| **Understand architecture** | `ARCHITECTURE.md` |

---

## 📂 Project Structure

```
src/
├── app/
│   ├── App.tsx                           # Example: Quiz form
│   ├── SignInApp.tsx                     # Example: Sign In form  
│   └── components/design-kit/            # 12 production components
│       ├── MainButton.tsx
│       ├── MainInput.tsx
│       ├── MainDropdown.tsx
│       ├── MainCheckbox.tsx
│       ├── MainRadio.tsx
│       ├── MainSwitcher.tsx
│       ├── MainAccordion.tsx
│       ├── MainBreadcrumbs.tsx
│       ├── MainProgressBar.tsx
│       ├── IconButton.tsx
│       ├── Image.tsx
│       └── index.ts                      # Barrel export
│
├── rules/                                # Interactive Rules Viewer
│   ├── RulesApp.tsx
│   ├── parser.ts
│   └── rules.css
│
├── styles/
│   ├── tokens.css                        # 150+ design tokens (SINGLE SOURCE OF TRUTH)
│   ├── fonts.css                         # Font imports
│   ├── theme.css                         # Base styles
│   ├── tailwind.css                      # Tailwind config
│   └── index.css
│
└── main.tsx                              # Routing: Rules Viewer / Quiz / SignIn

guidelines/
├── Guidelines.md                         # System principles
└── rules/                                # 16+ rule cards (for AI builders)
    ├── RULE_FORM-DS-001.md
    ├── RULE_FORM-DS-002.md
    ├── RULE_FORM-SPACING-*.md
    ├── RULE_FORM-RESPONSIVE-*.md
    ├── RULE_FORM-A11Y-001.md
    └── ... (16 rules total)

figma-plugin/                             # Figma Design Lint Plugin
├── src/
│   ├── code.ts                           # Main plugin logic
│   ├── checks/                           # Validation checks
│   └── tokens.ts                         # Design tokens
└── manifest.json

browser-plugin/                           # Browser Extension (live site validation)
├── src/
│   ├── content.ts                        # Content script
│   ├── popup.ts                          # UI
│   └── tokens.ts                         # Design tokens
└── manifest.json

figma-code-connect/                       # Figma Code Connect Mappings
├── *.figma.tsx                           # Component mappings
└── figma.config.json

figma-make-context/                       # Figma Make Component Templates
├── components/
│   ├── main-button.ejs
│   ├── main-input.ejs
│   └── ... (EJS templates)
└── tailwind.config.js

ARCHITECTURE.md                           # 📖 System design & flow (READ THIS)
AI_BUILDER_GUIDE.md                       # 📖 How to use for AI generation
GITHUB_DEMO_REPO_CHECKLIST.md            # 📋 Checklist for demo repo creation

---

## Quick Start

```tsx
import { MainButton, MainInput, MainCheckbox } from './components/design-kit';

export default function App() {
  return (
    <div className="p-6 space-y-4">
      <MainInput label="Email" type="email" placeholder="your@email.com" />
      <MainCheckbox label="I agree to terms" />
      <MainButton text="Submit" color="primary" style="solid" />
    </div>
  );
}
```

---

## Design System

**Token hierarchy** (never bypass):
```
BRAND (raw hex, px)  →  ALIAS (semantic)  →  MAPPED (component-level)
```

**Key variables:**
```css
var(--mapped-surface-background)   /* Page background */
var(--mapped-surface-card)         /* Card background */
var(--mapped-text-primary)         /* Main text */
var(--mapped-text-secondary)       /* Secondary text */
var(--mapped-border-subtle)        /* Light border */
var(--size-gap-16)                 /* Standard spacing */
var(--size-radius-m)               /* Standard radius (12px) */
```

**Colors:** Primary (green), Secondary (light green), Neutral (gray), Error (red), Warning (orange), Info (blue).

**Typography:** 48 styles — Display (3), Headings (6), Body (5), Labels (4), Buttons (3), Meta (2). Pattern: `--text-{style}-{family|size|weight|line-height}`.

---

## Tech Stack

React, TypeScript, Tailwind CSS v4, CSS Variables, Poppins + Roboto (Google Fonts).

---

## 📖 Learn More

- **Token Architecture**: See `/src/styles/tokens.css` comments
- **Component Props**: See **[USAGE_GUIDE.md](./USAGE_GUIDE.md)**
- **Examples**: See **[QUICK_START.md](./QUICK_START.md)**
- **Typography**: See **[TEXT_STYLES_GUIDE.md](./TEXT_STYLES_GUIDE.md)**

---

## 🎯 Common Use Cases

### Login Form
```tsx
import { MainButton, MainInput, MainCheckbox } from './components/design-kit';

<div className="max-w-sm mx-auto space-y-4">
  <MainInput label="Email" type="email" />
  <MainInput label="Password" type="password" />
  <MainCheckbox label="Remember me" />
  <MainButton text="Sign In" color="primary" style="solid" className="w-full" />
</div>
```

### Settings Panel
```tsx
import { MainSwitcher, MainDropdown } from './components/design-kit';

<div className="space-y-4">
  <MainSwitcher label="Enable notifications" />
  <MainSwitcher label="Dark mode" />
  <MainDropdown 
    label="Language"
    values={['English', 'Русский']}
  />
</div>
```

### Card Grid
```tsx
import { MainButton, Image } from './components/design-kit';

<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  {items.map(item => (
    <div key={item.id} className="p-6 rounded-lg" 
         style={{ background: 'var(--mapped-surface-card)' }}>
      <Image src={item.image} alt={item.title} width={400} height={300} />
      <h3 className="text-[22px] my-4">{item.title}</h3>
      <MainButton text="Learn More" color="primary" style="outline" />
    </div>
  ))}
</div>
```

---

## 🚀 Next Steps

1. **Read** [QUICK_START.md](./QUICK_START.md) - Get started in 3 minutes
2. **Explore** components in `/src/app/components/design-kit/`
3. **Browse** [USAGE_GUIDE.md](./USAGE_GUIDE.md) for API reference
4. **Learn** typography system in [TEXT_STYLES_GUIDE.md](./TEXT_STYLES_GUIDE.md)
5. **Start building** your application!

---

**Ready to Build! 🎨✨**

_11 components | 48 text styles | Full design token system | TypeScript | Accessible | Production-ready_