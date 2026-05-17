# Design System for AI Builders

> Заготовка для консистентной работы AI-driven разработки с дизайн-системой. Включает компоненты, правила, токены, и инструменты проверки.

## 📋 Структура

```
├── src/
│   ├── app/
│   │   ├── components/design-kit/     ← Компоненты системы
│   │   ├── App.tsx                     ← Пример: формы
│   │   └── SignInApp.tsx               ← Пример: sign-in
│   ├── rules/
│   │   ├── RulesApp.tsx                ← Интерфейс для правил
│   │   ├── parser.ts                   ← Парсер правил
│   │   └── rules.css
│   ├── styles/
│   │   ├── tokens.css                  ← Токены (цвета, spacing, radius)
│   │   ├── fonts.css
│   │   ├── theme.css
│   │   └── tailwind.css
│   └── main.tsx                        ← Роутинг между примерами
├── guidelines/
│   ├── Guidelines.md                   ← Основные правила системы
│   └── rules/                          ← Правила для AI & Figma плагинов
├── figma-plugin/                       ← Figma лint-плагин (проверяет правила)
├── browser-plugin/                     ← Browser расширение (проверяет live-сайт)
├── figma-code-connect/                 ← Figma Code Connect маппинги
└── figma-make-context/                 ← Контекст для Figma Make
```

## 🎯 Как использовать

### 1️⃣ Локально (разработка)

```bash
npm install
npm run dev
# → http://localhost:5173/
```

**Что видно:**
- `http://localhost:5173/` — Интерфейс правил (Rules Viewer)
- `http://localhost:5173/#app=quiz` — Пример: форма квиза
- `http://localhost:5173/#app=signin` — Пример: форма входа

### 2️⃣ Для AI Builder'ов (Figma Make, Claude, etc.)

#### A. Загрузите контекст компонентов

```
src/app/components/design-kit/
```

Файлы:
- `MainButton.tsx`
- `MainInput.tsx`
- `MainDropdown.tsx`
- `MainCheckbox.tsx`, `MainRadio.tsx`, `MainSwitcher.tsx`
- `MainAccordion.tsx`, `MainBreadcrumbs.tsx`
- `MainProgressBar.tsx`, `Image.tsx`

**Как использовать:**
```tsx
import { MainButton, MainInput } from '@/app/components/design-kit';

export function MyForm() {
  return (
    <form>
      <MainInput 
        placeholder="Email" 
        inputId="email"
      />
      <MainButton variant="primary">Send</MainButton>
    </form>
  );
}
```

#### B. Загрузите токены

```
src/styles/tokens.css
```

**Как применять:**
```css
/* Spacing */
gap: var(--size-gap-16);          /* 16px */
gap: var(--size-gap-vertical-sm); /* 26px desktop / 20px mobile */

/* Colors */
background: var(--mapped-bg-primary);  /* Semantic color */
color: var(--alias-primary-400);       /* Alias color */

/* Border radius */
border-radius: var(--size-radius-8);

/* Typography */
font-size: var(--text-body-md-size);
font-weight: var(--text-body-md-weight);
line-height: var(--text-body-md-line-height);
```

#### C. Загрузите правила

Все правила в `guidelines/rules/*.md`:

```
RULE_FORM-ACTIONS-001.md      — Иерархия кнопок (1 primary, 1-2 secondary)
RULE_FORM-ACTIONS-002.md      — Размер кнопок (full-width на мобиле)
RULE_FORM-A11Y-001.md         — Доступность (labels, inputId)
RULE_FORM-DS-001.md           — Только компоненты из design-kit
RULE_FORM-DS-002.md           — Только токены для цветов/spacing/radius
RULE_FORM-SPACING-001.md      — Spacing: только токены
RULE_FORM-SPACING-002.md      — Field gap: 16px (default), 12px (compact)
RULE_FORM-SPACING-003.md      — Section gap > field gap
RULE_FORM-SPACING-004.md      — Container padding: 24px desktop, 16px mobile
RULE_FORM-FIELDS-001.md       — Input: full-width мобиле, constrained desktop
RULE_FORM-RESPONSIVE-001.md   — Mobile-first, breakpoint 768px
RULE_FORM-RESPONSIVE-002.md   — Touch target: min 44×44px
RULE_FORM-RESPONSIVE-003.md   — Multi-column: grid-cols-1 lg:grid-cols-2
RULE_FORM-HEADER-RULES-001.md — Header внутри или вне формы (spec зависит)
RULE_FORM-SURFACE-001.md      — Surface: white/primary, radius 16/20px
RULE_FORM-CONTENT-001.md      — Контент: clear, actionable, concise
RULE_FORM-CONTENT-002.md      — Validation: inline, clear, helpful
```

**Как применять правила:**

Перед генерацией кода, скажите AI:

> "Используй компоненты из `src/app/components/design-kit`. Все spacing, colors, radius из `src/styles/tokens.css`. Следуй правилам из `guidelines/rules/`. Особенно внимание:
> - RULE_FORM-DS-001: только дизайн-кит компоненты
> - RULE_FORM-SPACING-*: только токены для spacing
> - RULE_FORM-RESPONSIVE-*: mobile-first, 768px breakpoint"

#### D. Используйте Figma плагины

1. **Figma Lint Plugin** (`figma-plugin/`)
   - Проверяет: цвета, типографию, radius, spacing, touch targets
   - Нажми "Run Lint" в Figma → видишь нарушения
   
2. **Browser Plugin** (`browser-plugin/`)
   - Проверяет live-сайт на соответствие токенам
   - Hover на элементах → видишь нарушения

---

## 🛠 Примеры реализации

### Пример 1: Простая форма

**Spec (от дизайнера/AI):**
```yaml
type: form
fields:
  - label: "Email"
    input: text
  - label: "Password"
    input: password
actions:
  - primary: "Login"
  - secondary: "Sign up"
```

**Применённые правила:**
- ✓ Компоненты: `MainInput`, `MainButton`
- ✓ Spacing: `var(--size-gap-16)` между полями, `var(--size-gap-vertical-sm)` перед кнопками
- ✓ Responsive: full-width на мобиле (`grid-cols-1 lg:grid-cols-2`)
- ✓ Кнопки: 1 primary, 1 secondary (RULE_FORM-ACTIONS-001)
- ✓ Touch target: > 44px (RULE_FORM-RESPONSIVE-002)

**Код:**
```tsx
// src/app/SignInApp.tsx — всё правило
```

### Пример 2: Quiz форма

**Spec:**
```yaml
type: quiz_form
steps:
  - question: "Выбери..."
    options: [radio buttons]
  - next_button: primary
```

**Код:**
```tsx
// src/app/App.tsx — все правила применены
```

---

## 🔧 Интеграция с Figma Make

### Contexxt для Make:

```
figma-make-context/
  ├── tailwind.config.js          ← Токены как Tailwind классы
  ├── components/
  │   ├── main-button.ejs         ← EJS шаблон кнопки
  │   ├── main-input.ejs
  │   ├── ...
  │   └── icon-button.ejs
```

**Как использовать:**
1. Откой Figma Make
2. Загрузи контекст из `figma-make-context/` + `src/styles/tokens.css`
3. Generate → получишь React код с правилами

---

## 📖 Структура правила

Каждое правило (`guidelines/rules/RULE_*.md`):

```markdown
# Rule Card

## Metadata
- rule_id: FORM-SPACING-001
- title: Описание правила
- priority: P0 (critical) → P3 (nice-to-have)
- severity: error | warning | info
- scope: forms | spacing | buttons

## Intent
- business_goal: ...
- ux_goal: ...

## Conditions (когда правило применяется)
- condition_1: ...

## Must
- must_1: Обязательно делай ТАК
- must_2: И ТАК

## Must Not
- must_not_1: НЕ делай ТАК
- must_not_2: И не ТАК

## Fallback
- fallback_if_conflict: Если конфликт, сделай ТАК
- fallback_if_missing_data: Если нет данных, используй ТАК

## Evidence
- source_component: Ссылка на компонент
- source_token: Ссылка на токен
- source_doc: Ссылка на документ

## Validation Mapping
- validator_check_id: ID для проверки
- expected_failure_message: Сообщение об ошибке
- autofix_policy: suggest-only | auto-fix

## Examples
- positive_example: Код ✓
- negative_example: Код ✗

## Approval
- proposed_by: Кто предложил
- reviewed_by: Кто проверил
- approved_by: Кто одобрил
```

---

## ✅ Для эффективной AI-работы

**Используй эту схему:**

1. **Загрузить контекст:**
   ```
   - guidelines/Guidelines.md (основные правила)
   - guidelines/rules/ (все правила для проверки)
   - src/styles/tokens.css (все токены)
   - src/app/components/design-kit/ (все компоненты)
   ```

2. **Задать инструкции AI:**
   > "При разработке форм:
   > - Используй только компоненты из `design-kit`
   > - Все styling через токены из `tokens.css`
   > - Проверяй соответствие `guidelines/rules/`
   > - Mobile-first, 768px breakpoint
   > - Touch targets > 44px
   > - Кнопки: иерархия (1 primary max)"

3. **Проверить результат:**
   - Lokally: `npm run dev` → `http://localhost:5173/`
   - Figma: Figma Lint Plugin
   - Live: Browser Plugin

---

## 🚀 Следующие шаги

- [ ] Добавить больше правил (по мере нужды)
- [ ] Расширить компоненты (date picker, комбо-бокс, etc.)
- [ ] Интегрировать Figma Variables для динамических токенов
- [ ] API для программного доступа к правилам
- [ ] CI/CD checks для валидации форм перед merge

---

**Вопросы?** Смотри примеры в `src/app/` или открой Rules Viewer: `http://localhost:5173/`
