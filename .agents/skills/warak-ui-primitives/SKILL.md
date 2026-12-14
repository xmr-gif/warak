---
name: warak-ui-primitives
description: Always prioritize installing and using ready-to-use components from https://reactnativereusables.com/ (via @rn-primitives + cva + uniwind) instead of hand-coding custom UI components, and keep screen headers fixed above scrolling content. Read this before creating or modifying any screen or UI component in Warak.
---

# Warak UI — React Native Reusables First

**Core Rule:** Always check and install ready-to-use components from **[reactnativereusables.com](https://reactnativereusables.com/)** before writing any custom UI code. Do **not** hand-code modals, switches, tabs, progress bars, checkboxes, selects, dialogs, badges, avatars, dividers, or buttons from scratch.

All UI components live in `src/components/ui/`, styled with `uniwind`, `class-variance-authority` (`cva`), and `cn()` (`@/lib/utils`), and backed by `@rn-primitives/*`.

---

## 1. Workflow: Install First, Never Hand-Code

Whenever you need a UI component (form control, overlay, feedback, navigation, or layout):

1. **Check `src/components/ui/`** first — it may already be installed.
2. **If missing, install it directly from React Native Reusables:**
   ```bash
   npx @react-native-reusables/cli@latest add <component>
   ```
   Examples:
   - Forms & inputs: `input`, `textarea`, `label`, `checkbox`, `radio-group`, `select`, `switch`, `toggle`, `toggle-group`
   - Overlays & menus: `dialog`, `alert-dialog`, `popover`, `dropdown-menu`, `context-menu`, `tooltip`, `hover-card`
   - Display & layout: `avatar`, `badge`, `card`, `separator`, `progress`, `skeleton`, `accordion`, `collapsible`, `tabs`, `aspect-ratio`
3. **Customize via `cva` variants & theme tokens**, not by rewriting the component's primitive behavior.

> Ensure new CLI-added files are placed in `src/components/ui/` (matching `components.json` alias `@/components/ui`).

---

## 2. Installed Components in `src/components/ui/`

Import from `@/components/ui/<component>` or `@/components/ui`:

| Component | Backing Primitive | Usage |
|---|---|---|
| `Avatar`, `AvatarImage`, `AvatarFallback` | `@rn-primitives/avatar` | User avatars with automatic fallback initials |
| `Badge` | `@rn-primitives/slot` + `cva` | Category tags, counts, status pills (`variant`: `default`, `secondary`, `destructive`, `outline`) |
| `Button` | `Pressable` + `cva` + `TextClassContext` | All buttons & CTAs (`variant` + `size` + `loading`) |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | `View` + `TextClassContext` | Surface containers (`bg-card border-border rounded-[20px]`) |
| `Icon` | `lucide-react-native` + `withUniwind` | Lucide icons inheriting `TextClassContext` color & `className` sizing |
| `Input` | `TextInput` + `cva` | Text inputs (`variant`: `default`, `error`) |
| `Label` | `@rn-primitives/label` | Accessible form labels linked to inputs/switches |
| `Progress` | `@rn-primitives/progress` + `reanimated` | Animated reading progress bars |
| `Separator` | `@rn-primitives/separator` | Horizontal & vertical dividers |
| `Switch` | `@rn-primitives/switch` | Boolean toggles (`checked`, `onCheckedChange`) |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | `@rn-primitives/tabs` | Segmented & tabbed views |
| `Text` | `@rn-primitives/slot` + `cva` + `TextClassContext` | Typography (`h1`–`h4`, `p`, `lead`, `large`, `small`, `muted`, `code`, `blockquote`) |

---

## 3. Variants & `TextClassContext` Pattern

Components use `cva` for variants and `TextClassContext` so nested `<Text>` and `<Icon>` automatically match the parent component's style:

```tsx
import { Badge, Button, Card, CardContent, Icon, Input, Label, Progress, Separator, Switch, Tabs, TabsList, TabsTrigger, Text } from '@/components/ui';
import { PenLine } from 'lucide-react-native';

// Button variants: default | secondary | outline | surface | ghost | destructive | link
// Button sizes:    default | md | sm | lg | icon | pill
<Button variant="default" size="default" onPress={onSubmit} loading={isLoading}>
  <Icon as={PenLine} className="size-5" />
  <Text>Écrire un avis</Text>
</Button>

// Switch + Label
<Label onPress={() => setChecked(!checked)}>Contient des spoilers</Label>
<Switch checked={checked} onCheckedChange={setChecked} />

// Badge variants: default | secondary | destructive | outline
<Badge variant="secondary">
  <Text>Science-fiction</Text>
</Badge>

// Separator
<Separator className="flex-1" />
```

When a component needs a new visual style (e.g. a new `Button`, `Badge`, or `Input` style), **add a variant to its `cva(...)` config** instead of creating a separate wrapper component or inline `StyleSheet`.

---

## 4. Root Setup & Theme Tokens

- **`App.tsx`** imports `./global.css` at the top and mounts `<PortalHost />` from `@rn-primitives/portal` inside `<NavigationContainer>` so all overlays (`Dialog`, `Select`, `Popover`, `DropdownMenu`, `Tooltip`) work on both native and web.
- **`global.css`** maps Warak's dark palette (`#08070D`, `#C9B8FF`, `#F4F2FB`, `#F472B6`) to semantic CSS variables (`--color-background`, `--color-foreground`, `--color-primary`, `--color-card`, `--color-border`, `--color-muted`, `--color-destructive`).
- Always prefer semantic Tailwind/Uniwind classes (`bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`) inside `src/components/ui/` and merge classes with `cn()` from `@/lib/utils`.

---

## 5. Scrolling Screens: Keep the Header Fixed

**Rule:** On any screen whose content scrolls, the screen header (title, avatar, top-right actions such as `+` or the bell) stays fixed at the top. Only the content below it scrolls.

- Put the header **outside** the `ScrollView` / `FlatList`, as its first sibling inside `<Screen>`.
- Build it with **`ScreenHeader`** (`@/components/screen-header`): it sits below the top safe area (notch, status bar), so a fixed header never ends up under the clock and battery.
- Everything else (search bar, tabs, filters, lists, sections) goes **inside** the `ScrollView`.
- Applied on **Accueil** (`home-screen.tsx`), **Explorer** (`explorer-screen.tsx`) and **Clubs** (`clubs-screen.tsx`). Follow the same pattern on every new scrolling screen.

```tsx
<Screen halo="top">
  {/* Fixed header: stays at the top while the content scrolls. */}
  <ScreenHeader style={{ justifyContent: 'space-between' }}>
    <Text variant="title" accessibilityRole="header">Clubs</Text>
    <IconButton icon={Plus} variant="accent" accessibilityLabel="Créer un club" onPress={onCreate} />
  </ScreenHeader>

  <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace + 24 }}>
    {/* search, tabs, lists… */}
  </ScrollView>
</Screen>
```

❌ Do not put the header inside the `ScrollView`: it scrolls away with the content.

---

## 6. Checklist Before Opening a PR

1. **No hand-coded primitives** — did you check `reactnativereusables.com` and run `npx @react-native-reusables/cli@latest add <component>` before writing custom UI?
2. **Use `cva` variants** for style variations rather than duplicating components.
3. **Use `cn()`** for all `className` composition.
4. **Fixed header on scrolling screens** — is the header outside the `ScrollView`, built with `ScreenHeader`?
5. **Run `npx tsc --noEmit`** and confirm 0 TypeScript errors.
