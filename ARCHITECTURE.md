# 🏗 Design System Architecture

Это документ описывает как всё работает вместе.

## 🎯 Цель системы

**Обеспечить консистентную разработку с AI.**

Проблема: Когда разработкой занимается человек + Figma плагины + Claude Copilot + Figma Make — результаты часто несогласованны.

Решение: Единая система правил + компонентов + токенов, которую знают все участники.

---

## 🔄 Архитектура (токены → правила → компоненты → примеры)

```
┌─────────────────────────────────────────────────────────────────┐
│                    TOKENS (SINGLE SOURCE OF TRUTH)              │
│              src/styles/tokens.css (150+ переменных)             │
└──────┬────────────────────────────────────┬────────────────────┘
       │                                    │
       ▼                                    ▼
┌────────────────────┐        ┌──────────────────────┐
│   COMPONENTS       │        │   RULES              │
│ (12 компонентов)   │        │ (16+ правил)         │
├────────────────────┤        ├──────────────────────┤
│ - MainButton       │        │ RULE_FORM-DS-001     │
│ - MainInput        │        │ (use design-kit)     │
│ - MainDropdown     │        │                      │
│ - MainCheckbox     │        │ RULE_FORM-SPACING-*  │
│ - MainRadio        │        │ (use tokens only)    │
│ - MainSwitcher     │        │                      │
│ - MainAccordion    │        │ RULE_FORM-RESPONSIVE │
│ - MainBreadcrumbs  │        │ (768px breakpoint)   │
│ - MainProgressBar  │        │                      │
│ - IconButton       │        │ RULE_FORM-A11Y-*     │
│ - Image            │        │ (accessibility)      │
└─────────┬──────────┘        └──────────┬───────────┘
          │                              │
          └──────────────┬───────────────┘
                         ▼
                ┌─────────────────────┐
                │    EXAMPLES         │
                ├─────────────────────┤
                │ src/app/App.tsx     │
                │ (Quiz form — shows  │
                │  components + rules)│
                │                     │
                │ src/app/SignInApp   │
                │ (Sign In form —     │
                │  simple example)    │
                └─────────────────────┘
```

---

## 🛠️ Workflow: Человек + AI + Figma

### 1️⃣ Дизайнер создаёт в Figma

```
┌─ Figma File ──────────────────┐
│                               │
│  Sign In Screen               │
│  ├─ Logo [image]              │
│  ├─ Title [text]              │
│  ├─ Input [component]         │
│  └─ Button [component]        │
│                               │
│  Uses tokens:                 │
│  - var(--size-gap-16)         │
│  - var(--alias-primary-400)   │
│  - var(--size-radius-8)       │
└───────────────┬───────────────┘
                │
                ▼
        ┌──────────────────┐
        │ Figma Plugin     │
        │ (Lint & Check)   │
        ├──────────────────┤
        │ ✓ Colors OK      │
        │ ✓ Spacing OK     │
        │ ✗ Font: Invalid  │
        └──────────────────┘
```

### 2️⃣ AI/Claude генерирует код

```
📝 Prompt для Claude:
───────────────────

"Реализуй эту форму:
- Используй компоненты из: src/app/components/design-kit/
- Все styling через: src/styles/tokens.css
- Следуй правилам: guidelines/rules/RULE_FORM-*.md
- Особенно: mobile-first, 768px breakpoint, touch > 44px"

Загружу контекст:
1. AI_BUILDER_GUIDE.md (инструкции)
2. guidelines/rules/ (16 правил)
3. src/styles/tokens.css (токены)
4. src/app/components/design-kit/ (компоненты)
```

### 3️⃣ Результат: консистентный код

```tsx
// src/app/SignInApp.tsx
// Автоматически:
// ✓ Использует MainInput, MainButton
// ✓ Spacing: var(--size-gap-16)
// ✓ Colors: var(--mapped-bg-primary)
// ✓ Responsive: grid-cols-1 lg:grid-cols-2
// ✓ Touch: 44px минимум

export function SignInApp() {
  return (
    <form style={{ gap: 'var(--size-gap-16)' }}>
      <MainInput placeholder="Email" inputId="email" />
      <MainButton variant="primary">Login</MainButton>
    </form>
  );
}
```

### 4️⃣ Проверка: Browser Plugin

```
┌─ Live Website ─────────────┐
│                            │
│ [Sign In Form]             │
│ ├─ Input: #ff0000 ✗        │  Browser Plugin:
│ │  (not in tokens)         │  - Проверяет все цвета
│ ├─ Button: #00734a ✓       │  - Проверяет spacing
│ └─ Gap: 15px ✗             │  - Проверяет radius
│    (not token value)       │  - Проверяет font
│                            │
└────────────────────────────┘
```

---

## 📊 Flow: от Figma до Production

```
FIGMA DESIGN                DEVELOPMENT                 PRODUCTION
════════════════════════════════════════════════════════════════════

Figma File
   │
   │ (Figma Lint Plugin проверяет)
   │ ✓ Colors ✓ Spacing ✓ Radius ✓ Typography
   │
   ▼
Code Spec
(YAML/JSON с component names)
   │
   │ Claude/Make генерирует:
   │ "MainButton" → import { MainButton } from '@/design-kit'
   │ "var(--size-gap-16)" → gap: 'var(--size-gap-16)'
   │
   ▼
React Code
(with all rules applied)
   │
   │ npm run build
   │ npm run lint:types
   │
   ▼
Live Site
   │
   │ Browser Plugin проверяет
   │ (все ещё соответствует токенам?)
   │
   ▼
PRODUCTION ✓
```

---

## 🎮 Интерактивный Workflow

### Для разработчика (локально):

```
1. npm run dev
   → http://localhost:5173/ — Rules Viewer (видишь все правила)
   → http://localhost:5173/#app=quiz — Quiz Example (пример)
   → http://localhost:5173/#app=signin — SignIn Example (пример)

2. Нужна новая форма? 
   → Посмотри пример: src/app/SignInApp.tsx
   → Скопируй структуру
   → Используй компоненты из design-kit/
   → Токены из tokens.css

3. npm run build
   → Проверяет TypeScript
   → Собирает production bundle

4. Готово к пушу
```

### Для AI (Figma Make/Claude):

```
1. Загрузи контекст:
   - AI_BUILDER_GUIDE.md (инструкции)
   - guidelines/rules/ (все правила)
   - src/styles/tokens.css (все токены)
   - src/app/components/design-kit/ (все компоненты)
   - src/app/App.tsx (пример Quiz)
   - src/app/SignInApp.tsx (пример SignIn)

2. Prompt:
   "Используй контекст. Реализуй эту форму следуя всем правилам.
    Используй только компоненты design-kit.
    Spacing, colors, radius только через tokens.css."

3. Результат:
   Copy-paste в код → работает сразу
```

---

## 💾 Файлы: что где

| Файл/Папка | Что это | Для кого |
|---|---|---|
| `src/styles/tokens.css` | 150+ переменных (токены) | Все |
| `src/app/components/design-kit/` | 12 React компонентов | Разработчики + AI |
| `guidelines/rules/` | 16+ правил (MD файлы) | Разработчики + AI |
| `AI_BUILDER_GUIDE.md` | Инструкции для AI | AI (Claude, Make, etc.) |
| `src/app/App.tsx` | Пример 1: Quiz форма | Разработчики + AI |
| `src/app/SignInApp.tsx` | Пример 2: SignIn форма | Разработчики + AI |
| `src/rules/RulesApp.tsx` | Viewer для правил (UI) | Разработчики |
| `figma-plugin/` | Figma lint плагин | Дизайнеры |
| `browser-plugin/` | Browser lint расширение | QA/Разработчики |
| `figma-code-connect/` | Figma Code Connect | Figma + Code |
| `figma-make-context/` | Контекст для Make | Figma Make |

---

## 🔗 Связи между файлами

```
tokens.css
├── используется в components/design-kit/*.tsx
├── используется в правилах (references)
├── используется в figma-plugin/ (ALLOWED_*)
├── используется в browser-plugin/ (ALLOWED_*)
└── используется в tailwind.config.js (figma-make-context)

guidelines/rules/*.md
├── читаются Rules Viewer'ом (src/rules/)
├── загружаются в AI контекст
└── используются figma-plugin для проверки

src/app/components/design-kit/*.tsx
├── используются в App.tsx (пример)
├── используются в SignInApp.tsx (пример)
├── загружаются в AI контекст
└── маппятся в figma-code-connect/

App.tsx & SignInApp.tsx
├── примеры использования компонентов
├── демонстрируют следование правилам
├── используются как template для новых форм
└── загружаются в AI контекст как reference
```

---

## 🎯 Success Criteria

Система работает если:

- ✅ `npm run dev` запускается без ошибок
- ✅ Rules Viewer показывает все правила
- ✅ Примеры (Quiz, SignIn) работают и соответствуют правилам
- ✅ `npm run build` passes без ошибок
- ✅ AI может генерировать код, который соответствует всем правилам
- ✅ Figma Plugin находит нарушения (и не находит их в правильном коде)
- ✅ Browser Plugin проверяет live-сайт
- ✅ Новые разработчики могут начать с примеров за 5 минут
- ✅ Новые токены/компоненты/правила легко добавить

---

## 🚀 Как расширять систему

### Добавить новый компонент?
```
1. Создай: src/app/components/design-kit/MyNewComponent.tsx
2. Используй только: tokens.css переменные
3. Экспортируй из: src/app/components/design-kit/index.ts
4. Используй в примере: src/app/App.tsx или src/app/SignInApp.tsx
5. Обнови: AI_BUILDER_GUIDE.md
```

### Добавить новое правило?
```
1. Создай: guidelines/rules/RULE_MY-NEW-RULE.md
   (используй RULE_CARD_TEMPLATE.md как base)
2. Добавь валидацию:
   - figma-plugin/src/checks/my-check.ts
   - browser-plugin/src/content.ts
3. Обнови: guidelines/Guidelines.md
```

### Добавить новый токен?
```
1. Добавь в: src/styles/tokens.css
2. Обнови: figma-plugin/src/tokens.ts (ALLOWED_*)
3. Обнови: browser-plugin/src/tokens.ts (ALLOWED_*)
4. Обнови: figma-make-context/tailwind.config.js
5. Используй в компонентах
```

---

## 📞 Дебаг

**Правило не срабатывает в Figma Plugin:**
1. Проверь: figma-plugin/src/checks/*.ts
2. Проверь: figma-plugin/src/tokens.ts (ALLOWED_*)
3. Перезагрузи плагин в Figma

**AI генерирует код с нарушениями:**
1. Проверь: загружены ли все правила в контекст?
2. Проверь: AI инструкции (AI_BUILDER_GUIDE.md) ясны?
3. Проверь: примеры (App.tsx, SignInApp.tsx) правильные?

**Browser Plugin не работает:**
1. Проверь: браузер расширение установлено
2. Проверь: сайт использует правильные CSS переменные
3. Проверь: browser-plugin/src/tokens.ts (ALLOWED_*)

---

**Вопросы?** Открой Rules Viewer: `http://localhost:5173/` и посмотри все правила там.
