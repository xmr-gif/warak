---
name: warak-ui-primitives
description: Enforce unified React Native Reusables (@rn-primitives + cva + uniwind) UI primitives and Button variants across the Warak mobile app. Read this before creating or modifying any screen or UI component.
---

# Warak UI Primitives & Variants Guide

All UI components in **Warak** must use the unified primitives from **[reactnativereusables.com](https://reactnativereusables.com/)** located in `src/components/ui/`, built on top of `@rn-primitives/*`, `class-variance-authority` (`cva`), `uniwind`, and `cn()` (`@/lib/utils`).

**Never** build ad-hoc `Pressable` buttons, raw React Native `Switch` / `TextInput` / divider `View`s, or duplicate style objects when a primitive exists in `@/components/ui`.

---

## 1. Button & Variants (`@/components/ui/button`)

Always use `<Button>` with `variant` and `size` props (powered by `cva` `buttonVariants` and `TextClassContext`):

```tsx
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { PenLine } from 'lucide-react-native';

// Primary CTA (56pt lavender)
<Button variant="default" size="default" onPress={handleSubmit} loading={isLoading}>
  <Text>Se connecter</Text>
</Button>

// Secondary action
<Button variant="secondary" size="default" onPress={handleLogin}>
  <Text>J'ai déjà un compte</Text>
</Button>

// Surface button (e.g. Google OAuth)
<Button variant="surface" size="default" onPress={handleGoogle}>
  <Text>Continuer avec Google</Text>
</Button>

// Compact pill / follow button
<Button variant="outline" size="sm" onPress={toggleFollow}>
  <Text>Suivre</Text>
</Button>

// Button with icon (automatically inherits text color via TextClassContext)
<Button variant="default" size="default" onPress={onWriteReview}>
  <Icon as={PenLine} className="size-5" />
  <Text>Écrire un avis</Text>
</Button>

// Link / ghost text button
<Button variant="link" size="sm" className="h-auto px-0" onPress={goToRegister}>
  <Text>Créer un compte</Text>
</Button>
```

### Available `Button` variants & sizes

| Prop | Values |
|---|---|
| `variant` | `'default'` · `'secondary'` · `'outline'` · `'surface'` · `'ghost'` · `'destructive'` · `'link'` |
| `size` | `'default'` (56px) · `'md'` (44px) · `'sm'` (40px) · `'lg'` (56px wide) · `'icon'` (44x44 circle) · `'pill'` (44px pill) |
| Extra props | `loading?: boolean` · `disabled?: boolean` · `className?: string` |

> Need a new button style? Add a variant to `buttonVariants` and `buttonTextVariants` in `src/components/ui/button.tsx` instead of styling inline.

---

## 2. Unified UI Primitives Inventory (`src/components/ui/`)

You can import any of these from `@/components/ui/<name>` or `@/components/ui`:

| Component | Backing Primitive | Use Case |
|---|---|---|
| `Button` | `Pressable` + `cva` + `TextClassContext` | All buttons & CTAs |
| `Text` | `@rn-primitives/slot` + `cva` + `TextClassContext` | UI text, headings (`h1`–`h4`), muted text |
| `Icon` | `lucide-react-native` + `withUniwind` | Icons inheriting `TextClassContext` colors |
| `Avatar`, `AvatarImage`, `AvatarFallback` | `@rn-primitives/avatar` | User avatars with fallback initials |
| `Badge` | `@rn-primitives/slot` + `cva` | Category tags, status pills |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | `View` + `TextClassContext` | Surface containers (`bg-card border-border rounded-[20px]`) |
| `Input` | `TextInput` + `cva` (`default` / `error`) | Form inputs |
| `Label` | `@rn-primitives/label` | Accessible form field labels |
| `Progress` | `@rn-primitives/progress` + `reanimated` | Reading progress bars |
| `Separator` | `@rn-primitives/separator` | Horizontal / vertical dividers |
| `Switch` | `@rn-primitives/switch` | Boolean toggles (`checked`, `onCheckedChange`) |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | `@rn-primitives/tabs` | Segmented / tabbed views |

---

## 3. Adding New Primitives

All `@rn-primitives/*` packages and `components.json` are already configured. To add any missing component from React Native Reusables (e.g. `dialog`, `alert-dialog`, `select`, `checkbox`, `popover`):

```bash
npx @react-native-reusables/cli@latest add dialog
```

> Make sure new components land in `src/components/ui/` (matching `components.json` alias `@/components/ui` → `./src/components/ui/*`).

---

## 4. Root Requirements (`App.tsx` & `global.css`)

- `App.tsx` must import `./global.css` at the very top so Uniwind / Tailwind v4 tokens work across native & web.
- `<PortalHost />` from `@rn-primitives/portal` is mounted inside `<NavigationContainer>` in `App.tsx` so overlays (`Dialog`, `Select`, `Popover`, `DropdownMenu`) render properly.
- Semantic theme tokens (`--color-background`, `--color-foreground`, `--color-primary`, `--color-card`, `--color-border`, `--color-destructive`, etc.) are defined in `global.css` and mapped to Warak's dark palette (`#08070D`, `#C9B8FF`, `#F4F2FB`, `#F472B6`).

---

## 5. Rules for All Teammates

1. **No raw `Pressable` buttons** — use `<Button variant="..." size="...">` from `@/components/ui/button`.
2. **No raw RN `Switch` or hairline `View` dividers** — use `<Switch>` (`@/components/ui/switch`) and `<Separator>` (`@/components/ui/separator`).
3. **No hardcoded colors inside `ui/` primitives** — use Tailwind/Uniwind semantic tokens (`bg-primary`, `text-foreground`, `border-border`, `bg-card`, `text-muted-foreground`).
4. **Always use `cn()`** from `@/lib/utils` when merging `className` props.
5. **Run `npx tsc --noEmit`** before committing to ensure zero TypeScript errors.
