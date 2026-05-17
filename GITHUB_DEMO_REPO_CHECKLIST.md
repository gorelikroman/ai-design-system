# 📋 Чек-лист: Создание демо-репо для GitHub

## Шаг 1: Подготовка локальной копии

```bash
# Клонируй текущий репо в новую папку
cp -r /Users/user/Yandex.Disk.localized/DoktorABC\ UI\ kit \
      /tmp/doktor-abc-design-system

cd /tmp/doktor-abc-design-system
```

## Шаг 2: Удалить UxBook и лишнее

### Удалить папки:
```bash
rm -rf src/uxbook/                    # ← UxBook viewer
rm -rf docs/                          # ← Старая документация
rm .claude/                           # ← Настройки Claude
```

### Удалить файлы:
```bash
rm .gitignore
rm RULES.md                           # ← Специфичный для текущего проекта
rm CHANGELOG.md
rm ATTRIBUTIONS.md
rm browser-plugin.crx
```

### Обновить package.json скрипты:

**Убрать:**
- `"dev": "vite"` → оставить как есть
- Убрать dev scripts связанные с quiz

**Оставить:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "npm run lint:design && npm run lint:types",
    "lint:design": "echo 'Run Figma plugin or browser extension for design lint'",
    "lint:types": "tsc --noEmit"
  }
}
```

## Шаг 3: Очистить конфиги

### .gitignore (создать новый):
```
node_modules/
dist/
.DS_Store
*.local
.env
.vscode/settings.json
figma-plugin/dist/
browser-plugin/dist/
```

### vite.config.ts (проверить):
- ✓ React plugin включен
- ✓ Tailwind plugin включен
- ✓ Alias `@` настроен
- ✓ NO custom dev server port (используем default 5173)

### tsconfig.json:
- ✓ `strict: true`
- ✓ paths: `{ "@/*": ["./src/*"] }`

## Шаг 4: Обновить README.md

**Заголовок:**
```markdown
# DoktorABC Design System

> Демонстрационный репозиторий: как организовать дизайн-систему для консистентной AI-driven разработки.

Включает: компоненты, правила, токены, Figma плагины, Code Connect маппинги, и примеры.
```

**Содержание:**
```markdown
## Quick Start

```bash
npm install
npm run dev
# → http://localhost:5173/ — Rules Viewer
# → http://localhost:5173/#app=quiz — Quiz Example
# → http://localhost:5173/#app=signin — Sign In Example
```

## 📚 Структура

- **Components** (`src/app/components/design-kit/`) — 11 базовых компонентов
- **Rules** (`guidelines/rules/`) — 16+ правил для AI builders
- **Tokens** (`src/styles/tokens.css`) — цвета, spacing, radius, typography
- **Examples** (`src/app/App.tsx`, `src/app/SignInApp.tsx`) — готовые примеры
- **Plugins** — Figma lint & browser extension

## 🤖 Для AI Builders

Загрузи этот контекст для Figma Make, Claude, etc.:

1. **Components:**
   ```
   src/app/components/design-kit/
   ```

2. **Tokens:**
   ```
   src/styles/tokens.css
   ```

3. **Rules:**
   ```
   guidelines/rules/
   AI_BUILDER_GUIDE.md
   ```

Инструкции: смотри [AI_BUILDER_GUIDE.md](./AI_BUILDER_GUIDE.md)

## 🛠 Plugins

- **Figma Plugin** (`figma-plugin/`) — линт Figma файлов на соответствие токенам
- **Browser Plugin** (`browser-plugin/`) — проверка live-сайтов
- **Figma Make** (`figma-make-context/`) — контекст для генерации компонентов
- **Code Connect** (`figma-code-connect/`) — Figma ↔ Code маппинги

## 📖 Examples

### Quiz Form
Показывает: multi-step form, validation, responsive layout

→ [src/app/App.tsx](src/app/App.tsx)
→ Preview: http://localhost:5173/#app=quiz

### Sign In Form
Показывает: simple form, token usage, component composition

→ [src/app/SignInApp.tsx](src/app/SignInApp.tsx)
→ Preview: http://localhost:5173/#app=signin

## 📝 Rules

Все правила в интерфейсе: http://localhost:5173/

**Основные:**
- Design Kit Only (RULE_FORM-DS-001)
- Tokens Only (RULE_FORM-DS-002)
- Spacing Rules (RULE_FORM-SPACING-*)
- Responsive (RULE_FORM-RESPONSIVE-*)
- Accessibility (RULE_FORM-A11Y-001)

## 🚀 Usage

### 1. Develop locally
```bash
npm run dev
```

### 2. Build for production
```bash
npm run build
```

### 3. Lint & validate
```bash
npm run lint:design  # Run Figma plugin or browser ext
npm run lint:types   # TypeScript check
```

## 📚 More Info

- [AI Builder Guide](./AI_BUILDER_GUIDE.md) — как использовать для AI
- [Guidelines](./guidelines/Guidelines.md) — основные принципы
- [Token Reference](./src/styles/tokens.css) — все токены

## 👥 Contributing

1. Add rules to `guidelines/rules/`
2. Update components in `src/app/components/design-kit/`
3. Add tokens to `src/styles/tokens.css`
4. Test locally: `npm run dev`

## 📄 License

MIT
```

## Шаг 5: Создать репо на GitHub

```bash
# Инициализировать git (если еще не)
git init
git config user.name "Your Name"
git config user.email "your@email.com"

# Добавить все
git add .
git commit -m "Initial commit: Design System with rules and components"

# Создать репо на GitHub через UI
# https://github.com/new
# → Название: doktor-abc-design-system
# → Description: "Design System demonstration for AI-driven development"
# → Public

# Добавить remote
git remote add origin https://github.com/YOUR_USERNAME/doktor-abc-design-system.git
git branch -M main
git push -u origin main
```

## Шаг 6: Дополнительная настройка в GitHub

### Settings → General
- ✓ Template repository: **ON** (для легкого клонирования)
- Default branch: `main`

### Settings → Pages (опционально)
- Develop with: GitHub Actions
- Deploy from: `dist/` folder

### .github/workflows/deploy.yml (опционально)
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - name: Deploy
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Шаг 7: Проверка

```bash
# Убедиться что всё работает
npm install
npm run build       # ✓ Собирается без ошибок
npm run dev         # ✓ Rules Viewer работает
                    # ✓ Examples работают
```

## ✅ Финальный чек-лист

- [ ] UxBook полностью удалён
- [ ] README обновлён (Quick Start, структура, примеры)
- [ ] AI_BUILDER_GUIDE.md на месте
- [ ] Все примеры работают
- [ ] `npm run build` passes
- [ ] `npm run dev` запускается
- [ ] Плагины работают (если нужны)
- [ ] Git репо создан и pushed на GitHub
- [ ] GitHub Settings настроены
- [ ] README в GitHub красивый (с badges, примерами)

---

**После создания репо:**

1. Дай ссылку друзьям/коллегам: "Вот как используется AI с дизайн-системой"
2. Используй как шаблон для новых проектов
3. Обновляй примеры и правила по мере развития системы
