# STYLEGUIDE PROPOSAL 1: "Refined Minimalism"
## Slate + Blue/Purple Accents

### AESTHETIC DIRECTION
**Tone:** Sophisticated, focused, editorial—like a high-end streaming service dashboard. Brutalist restraint with refined typography. Every element earns its place. The interface disappears; the content (cast connections) is the star.

---

## COLOR PALETTE

### Primary Palette
- **Background (Hero):** `#0f172a` (Slate-950) — Deep, almost black
- **Surface (Cards/Panels):** `#1e293b` (Slate-800) — Just enough contrast
- **Surface Secondary:** `#334155` (Slate-700) — For subtle layering
- **Text (Primary):** `#f1f5f9` (Slate-100) — High contrast white
- **Text (Secondary):** `#cbd5e1` (Slate-300) — For supporting text
- **Text (Tertiary):** `#94a3b8` (Slate-400) — For labels/hints

### Accent Colors (Restrained Use)
- **Primary Accent:** `#3b82f6` (Blue-500) — Used sparingly for CTAs
- **Secondary Accent:** `#a855f7` (Purple-500) — For hover/active states
- **Success/Valid:** `#10b981` (Emerald-500) — Minimal, purposeful
- **Error/Attention:** `#ef4444` (Red-500) — High visibility when needed

### Visual Details
- **Subtle Border:** `#475569` (Slate-600) — Divides without shouting
- **Focus Ring:** `#60a5fa` (Blue-400) — Accessibility-first, beautiful

---

## TYPOGRAPHY

### Font Pairing
**Display/Headings:** `Playfair Display` (Serif, elegant)
- Weight: 700 for H1, 600 for H2, 500 for H3
- Letter-spacing: -0.02em (tightens luxurious serif)
- Line-height: 1.2 (confident, editorial)
- Use Case: Page title, section headers, featured names

**Body/Interface:** `Inter` (Sans-serif, refined)
- Weight: 400 for body, 600 for labels, 500 for UI buttons
- Letter-spacing: 0 (neutral, professional)
- Line-height: 1.6 for body copy, 1.5 for UI labels
- Use Case: Search inputs, result text, descriptions, buttons

**Monospace:** `Fira Code` (Technical elements)
- Weight: 500
- Use Case: TMDB IDs, year/season info, technical metadata

### Typography Scale
```
H1 (Page Title):     32px, Playfair Display 700, line-height 1.2
H2 (Section):        24px, Playfair Display 600, line-height 1.3
H3 (Category):       18px, Playfair Display 500, line-height 1.4
Body (Large):        16px, Inter 400, line-height 1.6
Body (Regular):      14px, Inter 400, line-height 1.6
Label/UI:            12px, Inter 600, line-height 1.5, letter-spacing 0.05em
Caption:             12px, Inter 400, line-height 1.5, color: slate-400
```

---

## COMPONENT STYLE SYSTEM

### Search Inputs
- **Background:** `#334155` (Slate-700)
- **Border:** `1px solid #475569` (Slate-600)
- **Border Radius:** `4px` (sharp, minimal)
- **Focus State:** Border becomes `#3b82f6` (Blue), no box-shadow
- **Padding:** `12px 14px` (breathing room, not cramped)
- **Font:** Inter 400, 14px, `#f1f5f9`
- **Placeholder:** `#94a3b8` (Slate-400), italic

### Buttons
**Primary CTA (Search, Compare):**
- Background: `#3b82f6` (Blue-500)
- Hover: `#2563eb` (Blue-600)
- Active: `#1d4ed8` (Blue-700)
- Text: White, Inter 600, 14px
- Padding: `10px 20px`
- Border radius: `4px`
- Transition: `background-color 150ms ease`

**Secondary (Clear, Reset):**
- Background: `#475569` (Slate-600)
- Hover: `#64748b` (Slate-500)
- Text: `#f1f5f9`, Inter 600, 14px
- Padding: `10px 20px`

### Cards (Result Items)
- **Background:** `#1e293b` (Slate-800)
- **Border:** `1px solid #334155` (Slate-700)
- **Border Radius:** `6px`
- **Padding:** `16px`
- **Shadow:** `0 4px 6px rgba(0,0,0,0.3)` (subtle depth)
- **Hover:** Border color becomes `#475569`, subtle scale 1.02
- **Transition:** All 200ms ease

### Category Badges
- **Background:** `#334155` (Slate-700)
- **Text:** `#cbd5e1` (Slate-300), Inter 600, 11px
- **Padding:** `4px 8px`
- **Border Radius:** `3px`
- **Letter-spacing:** `0.05em`

### Loading Spinner
- **Color:** `#3b82f6` (Blue-500)
- **Style:** Minimal circular stroke, 2px weight
- **Size:** 32px diameter
- **Animation:** Smooth 1s rotation, linear, infinite

---

## LAYOUT PRINCIPLES

### Grid & Spacing
- **Base Unit:** 4px (allows precise, restrained spacing)
- **Container Max-width:** 1280px
- **Padding (Desktop):** 48px sides
- **Padding (Mobile):** 16px sides
- **Gap (Cards Grid):** 20px

### Spacing Scale
```
xs: 4px    (micro-spacing, borders)
sm: 8px    (input padding, small gaps)
md: 16px   (standard padding, card spacing)
lg: 24px   (section spacing)
xl: 32px   (major section spacing)
2xl: 48px  (page padding, hero spacing)
```

### Visual Hierarchy Through Restraint
- Most elements use **no accent color**
- Accents reserved for **actionable elements only** (buttons, links)
- Category labels use muted slate, not bright colors
- Empty states & secondary content fade to slate-400/slate-500

---

## DISTINCTIVE DETAILS

### 1. Micro-interactions
- **Button Press:** Slight inset shadow on click (depth feedback)
- **Card Hover:** Subtle border color shift + 2px scale (gentle engagement)
- **Loading:** Pulsing opacity on spinner + subtle scale breathing
- **Success Feedback:** Brief flash (opacity pulse) when results load

### 2. Visual Hierarchy Through Typography
- Names in results use **Playfair Display** (serif elegance)
- Roles/characters stay in **Inter** (readable, supporting)
- Creates visual rhythm without color distraction

### 3. Negative Space
- Generous padding around inputs (not cramped)
- Result cards have breathing room between items
- Don't fill every pixel; let the interface breathe

### 4. Focus States
- Clear, visible focus rings (`#60a5fa` Blue-400, 2px)
- Accessible AND beautiful
- Consistent across all interactive elements

### 5. Subtle Texture (Optional Layer)
- Faint noise overlay on dark backgrounds (0.5% opacity)
- Creates depth without distraction
- Film-like quality, premium feel

---

## MOTION & ANIMATION

### Page Load
```
1. Background fades in (0-200ms)
2. Title slides down + fades (100-400ms, staggered)
3. Search inputs appear (200-500ms, staggered)
4. Cards fade in sequentially (300-800ms+, staggered)
```

### Interactions
- **All Transitions:** 150-200ms ease (quick, responsive)
- **Hover States:** Scale 1.02, border color shift
- **Focus Rings:** 2px solid, no blur
- **Loading State:** Smooth infinite rotation, no stuttering

---

## ACCESSIBILITY & USABILITY

### Color Contrast
- All text meets WCAG AAA standards
- Accent colors remain visible for colorblind users
- Never rely on color alone for meaning

### Typography
- Line-height ≥ 1.6 for readability
- Font sizes never below 12px UI text
- Playfair Display used sparingly (headers only, not long text blocks)

### Interactive Elements
- Minimum 44px touch target size (mobile)
- Clear focus indicators
- Keyboard navigation supported

---

## WHAT MAKES THIS MEMORABLE

✨ **The Distinction:**
- Serif headings (Playfair Display) feel curated, premium, editorial
- Restrained color palette (only blue/purple when needed)
- Typography carries visual hierarchy, not colors
- Feels like a refined streaming platform, not a generic dashboard
- Every detail serves purpose; nothing is decorative clutter

This aesthetic works because it gets out of the way of the content (cast connections) while feeling intentional and premium. The user focuses on *finding the connections*, not on flashy UI.

---

## USAGE EXAMPLES

### Search Section
```
┌─────────────────────────────────────────┐
│  CROSSOVER EVENT                        │
│  Find shared cast & crew                │
├─────────────────────────────────────────┤
│                                         │
│  Project A              Project B       │
│  ┌──────────────┐    ┌──────────────┐  │
│  │ Search...    │    │ Search...    │  │
│  └──────────────┘    └──────────────┘  │
│                                         │
│  [COMPARE] [CLEAR]                      │
│                                         │
└─────────────────────────────────────────┘
```

### Results Section
```
┌─────────────────────────────────────────┐
│  SHARED CAST                            │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────────────────────────┐  │
│  │ ACTOR NAME          [cast]       │  │
│  │ Character A → Character B        │  │
│  │                                  │  │
│  │ Year Range: 2004-2022            │  │
│  └──────────────────────────────────┘  │
│                                         │
│  ┌──────────────────────────────────┐  │
│  │ ANOTHER ACTOR       [cast]       │  │
│  │ Role A → Role B                  │  │
│  └──────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

---

## REFERENCE INSPIRATION
- Apple's Streaming Service UIs (restrained, typography-focused)
- Criterion Collection design language (serif headers, editorial)
- High-end portfolio sites (generous spacing, refined typography)
