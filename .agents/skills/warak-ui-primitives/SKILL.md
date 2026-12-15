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

## 5. Scrolling Screens: Fixed Glassy Header, Glassy Section Tabs & Floating Navbar (Substack-style)

**Rule:** On any screen whose content scrolls, the header stays fixed at the top with a subtle always-on frosted glass blur and feathered gradient fade on scroll (no bottom border line). Section tabs belong **inside the header** using `GlassTabs`, header action buttons are separated circular glass buttons (`GlassIconButton`), and the bottom `TabBar` floats as a rounded glass pill with unread activity dots.

- Put **`ScreenHeader`** (`@/components/screen-header`) **outside** the `Animated.ScrollView` / `Animated.FlatList`, as its first sibling inside `<Screen>`.
- Call **`useHeaderScroll(withTabs)`** from `@/components/screen-header` to get `{ scrollY, scrollHandler, headerSpace }` (pass `true` when rendering `bottom={<GlassTabs ... />}`).
- Use **`GlassIconButton`** (`@/components/glass`) for separated header buttons (back, search, bell, `+`, filters) and **`GlassTabs`** inside `ScreenHeader`'s `bottom` prop for page section tabs/filters.
- Attach `onScroll={scrollHandler}` and `scrollEventThrottle={16}` to `<Animated.ScrollView>` (from `react-native-reanimated`), and reserve `paddingTop: headerSpace` in `contentContainerStyle` (plus `scrollIndicatorInsets={{ top: headerSpace }}`).
- Applied on **Accueil** (`home-screen.tsx`), **Explorer** (`explorer-screen.tsx`), **Clubs** (`clubs-screen.tsx`), **Notifications** (`notifications-screen.tsx`), **Livre** (`book-detail-screen.tsx`), and **Avis** (`review-screen.tsx`). Follow the same pattern on every new scrolling screen.

```tsx
import Animated from 'react-native-reanimated';
import { GlassIconButton, GlassTabs } from '@/components/glass';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';

const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(true);

<Screen halo="top">
  {/* Fixed header: separated glass buttons + glassy section tabs attached to header. */}
  <ScreenHeader
    scrollY={scrollY}
    style={{ justifyContent: 'space-between' }}
    bottom={<GlassTabs tabs={tabs} value={tab} onChange={setTab} />}
  >
    <Text variant="title" accessibilityRole="header">Clubs</Text>
    <GlassIconButton icon={Plus} color={colors.lavender} accessibilityLabel="Créer un club" onPress={onCreate} />
  </ScreenHeader>

  <Animated.ScrollView
    onScroll={scrollHandler}
    scrollEventThrottle={16}
    scrollIndicatorInsets={{ top: headerSpace }}
    contentContainerStyle={{ paddingTop: headerSpace + 10, paddingBottom: tabBarSpace + 24 }}
  >
    {/* search, lists, cards… */}
  </Animated.ScrollView>
</Screen>
```

❌ Do not put the header or section tabs inside the `ScrollView`: they scroll away with the content.
❌ Do not leave `ScreenHeader` static on vertically scrolling screens without `scrollY` and `paddingTop: headerSpace`: content will clip harshly instead of sliding smoothly behind the glass header.

---

## 6. Checklist Before Opening a PR

1. **No hand-coded primitives** — did you check `reactnativereusables.com` and run `npx @react-native-reusables/cli@latest add <component>` before writing custom UI?
2. **Use `cva` variants** for style variations rather than duplicating components.
3. **Use `cn()`** for all `className` composition.
4. **Fixed glassy header on scrolling screens** — is `ScreenHeader` wired with `useHeaderScroll()` (`scrollY`, `scrollHandler`, `headerSpace`) and `<Animated.ScrollView>`?
5. **Run `npx tsc --noEmit`** and confirm 0 TypeScript errors.
