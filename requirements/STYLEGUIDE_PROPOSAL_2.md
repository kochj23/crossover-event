# STYLEGUIDE PROPOSAL 2: "Neon Cyberpunk"
## Dark + Vibrant Neon Gradients

### AESTHETIC DIRECTION
**Tone:** High-energy, futuristic, bold—like a dystopian tech interface or sci-fi dashboard. Neon glows, electric colors, gradients, and motion create a sense of technological power. The app feels *alive* and hyper-modern. This is for users who want their interface to feel cutting-edge and visually striking.

---

## COLOR PALETTE

### Primary Foundation
- **Background (Deep Space):** `#0a0e27` (Near-black, deep indigo undertone)
- **Surface (Panels):** `#1a1a3e` (Dark purple-black)
- **Surface Secondary:** `#2a2a5e` (Deeper purple)
- **Text (Primary):** `#f0f4ff` (Off-white with blue cast)
- **Text (Secondary):** `#b0c4ff` (Bright slate-blue)

### NEON ACCENT PALETTE (Used Generously)
- **Neon Cyan:** `#00f7ff` (Vibrant, electric cyan)
- **Neon Magenta:** `#ff006e` (Hot pink-magenta)
- **Neon Purple:** `#d946ef` (Electric purple)
- **Neon Lime:** `#84ff00` (Toxic lime green)
- **Neon Orange:** `#ff6b00` (Electric orange)

### Gradient Combinations (Layered Use)
```
Primary Gradient: Cyan (#00f7ff) → Magenta (#ff006e)
Secondary Gradient: Purple (#d946ef) → Cyan (#00f7ff)
Tertiary Gradient: Magenta (#ff006e) → Orange (#ff6b00)
Accent Gradient: Lime (#84ff00) → Cyan (#00f7ff)
```

### Special Effects Colors
- **Glow:** `#00f7ff` with blur filter (20px, 0.8 opacity)
- **Scan Lines:** `#00f700` at 2% opacity (creates CRT effect)
- **Error State:** Neon Magenta `#ff006e`
- **Success State:** Neon Lime `#84ff00`

---

## TYPOGRAPHY

### Font Pairing
**Display/Headings:** `IBM Plex Mono` (Bold, tech aesthetic)
- Weight: 700 for titles, 600 for subheaders
- Letter-spacing: 0.1em (wide, futuristic)
- Text-transform: Uppercase on H1 (commanding)
- Use Case: Main title, category headers

**Accent Headings:** `Space Grotesk` (Geometric, sharp)
- Weight: 600-700
- Letter-spacing: 0.05em
- Use Case: Section titles, emphasis text

**Body/UI:** `Jetbrains Mono` (Modern mono, code-like)
- Weight: 400 for body, 600 for UI
- Letter-spacing: 0.02em
- Font-variant: tabular-nums (technical precision)
- Use Case: Everything else—search, results, descriptions

### Typography Scale
```
H1 (Main Title):     48px, IBM Plex Mono 700, uppercase, letter-spacing 0.1em
H2 (Section):        28px, Space Grotesk 600, letter-spacing 0.05em
H3 (Category):       20px, Space Grotesk 600, letter-spacing 0.05em
Body (Results):      15px, Jetbrains Mono 400, line-height 1.6
Label/UI:            13px, Jetbrains Mono 600, letter-spacing 0.05em
Caption (Meta):      11px, Jetbrains Mono 400, line-height 1.4
```

---

## COMPONENT STYLE SYSTEM

### Search Inputs
- **Background:** `#1a1a3e` (Dark purple-black)
- **Border:** `2px solid` with gradient: Cyan (#00f7ff) to Magenta (#ff006e)
- **Border Radius:** `0px` (sharp angles, cyberpunk)
- **Focus State:** Border glows (box-shadow: `0 0 20px #00f7ff`)
- **Padding:** `14px 16px`
- **Font:** Jetbrains Mono 400, 15px, `#f0f4ff`
- **Placeholder:** `#6b8cff` (Muted blue), italic
- **Cursor:** Neon cyan (custom cursor property)

### Buttons
**Primary CTA (Search, Compare):**
- Background: Gradient Cyan (#00f7ff) → Magenta (#ff006e)
- Text: `#0a0e27`, Jetbrains Mono 600, 14px
- Padding: `12px 24px`
- Border: None
- Border-radius: `0px` (sharp, geometric)
- Box-shadow: `0 0 20px rgba(0,247,255,0.5)` (glowing effect)
- Hover: Box-shadow intensifies, text glows slightly
- Transition: All 200ms ease

**Secondary (Clear, Cancel):**
- Background: Transparent
- Border: `2px solid #d946ef` (Neon Purple)
- Text: `#d946ef`, Jetbrains Mono 600
- Hover: Box-shadow: `0 0 15px rgba(217,70,239,0.6)`

**Danger (Remove):**
- Border: `2px solid #ff006e` (Neon Magenta)
- Hover: Box-shadow: `0 0 15px rgba(255,0,110,0.6)`

### Cards (Result Items)
- **Background:** `#1a1a3e` with subtle scan-line pattern
- **Border:** `1px solid #00f7ff` (Neon Cyan)
- **Border Radius:** `0px` (sharp, cyberpunk)
- **Padding:** `20px`
- **Shadow:**
  - Default: `0 0 10px rgba(0,247,255,0.2)`
  - Hover: `0 0 30px rgba(0,247,255,0.5)` (amplified glow)
- **Transition:** All 250ms ease
- **Background Gradient (Subtle):** `linear-gradient(135deg, #1a1a3e, #2a1a4e)` (slight purple tint)

### Category Badges
- **Display:** Uppercase, monospaced
- **Font:** Jetbrains Mono 600, 12px, letter-spacing 0.1em
- **Categories (Each Has Own Neon Color):**
  - **Cast:** Neon Cyan `#00f7ff`
  - **Crew:** Neon Purple `#d946ef`
  - **Directors:** Neon Lime `#84ff00`
  - **Writers:** Neon Magenta `#ff006e`
- **Background:** Transparent or darkened with matching color at 10% opacity
- **Padding:** `6px 10px`
- **Border Radius:** `0px`
- **Text-shadow:** `0 0 10px` in matching neon color (creates glow)

### Loading Spinner
- **Style:** Polygon/geometric shape (not circular)
- **Colors:** Gradient rotating through all neon colors
- **Size:** 48px
- **Animation:** 2s rotation, linear, infinite
- **Glow:** Box-shadow with cyan and magenta alternating

### Status Indicators
- **Success:** Neon Lime `#84ff00` with glow
- **Error:** Neon Magenta `#ff006e` with glow
- **Loading:** Neon Cyan `#00f7ff` with pulsing glow

---

## LAYOUT PRINCIPLES

### Grid & Spacing
- **Base Unit:** 8px (bold, generous spacing)
- **Container Max-width:** 1400px
- **Padding (Desktop):** 64px sides
- **Padding (Mobile):** 20px sides
- **Gap (Cards Grid):** 24px

### Spacing Scale
```
xs: 4px    (micro details)
sm: 8px    (tight spacing)
md: 16px   (standard padding)
lg: 24px   (section spacing)
xl: 40px   (major sections)
2xl: 64px  (page padding)
```

### Visual Hierarchy Through Color & Glow
- Accents use neon colors generously (not restrained)
- Hover states amplify glow effects
- Results cards separated by neon borders
- Color coding for categories (each gets unique neon)

---

## DISTINCTIVE DETAILS

### 1. Neon Glows & Shadows
- All interactive elements glow on hover
- Text inside accent areas has subtle text-shadow in matching color
- Borders create neon outlines instead of subtle lines
- Multiple layers of glow create depth

### 2. CRT Monitor Effect (Optional Atmospheric Layer)
- Subtle horizontal scan lines overlay (2% opacity)
- Screen flicker on load (brief, 100ms, disorienting in best way)
- Slight chromatic aberration on text (red/cyan offset, minimal)

### 3. Geometric, Angular Design
- No rounded corners (all 0px border-radius except accessibility)
- Sharp lines and 90-degree angles
- Diagonal gradients and flows
- Creates tension and energy

### 4. Gradient Everywhere (But Cohesive)
- Input borders: gradient
- Button backgrounds: gradients
- Card borders: single neon color
- Accents use complementary gradient pairs

### 5. Uppercase Typography
- Section headers fully uppercase
- Category labels uppercase with letter-spacing
- Creates commanding, technical presence

### 6. Data Display Aesthetic
- Information presented like a technical readout
- Monospace fonts for precision
- Glowing text on dark background (like old terminals)
- Creates sense of real-time data visualization

---

## MOTION & ANIMATION

### Page Load
```
1. Background scan-lines flicker briefly (50-100ms)
2. Title fades in with letter-spacing animation (0-300ms)
3. Border glows pulse in (100-400ms, staggered)
4. Input fields glow borders in sequence (200-600ms)
5. Cards slide up + glow in (300-900ms+, staggered)
```

### Interactions
- **Button Hover:** Glow intensifies, slight scale 1.05
- **Card Hover:** Border glow brightens, shadow extends
- **Focus States:** Heavy glowing border, neon cyan, 3px
- **Loading Animation:** Rotating gradient spinner with pulsing glow
- **Success Feedback:** Bright neon lime flash + text scale pulse

### Continuous Effects
- Subtle pulsing on glows (0.5s cycle, 10% opacity variation)
- Scan lines fade in/out smoothly
- Background occasionally shimmers (very subtle, 0.2% opacity)

---

## ACCESSIBILITY & USABILITY

### High Contrast
- Neon colors on dark background = extreme contrast
- Text highly readable even with color blindness
- Focus rings extremely obvious (glowing borders)

### Motion & Seizure Safety
- No strobing effects faster than 3Hz
- Flickering kept brief and subtle
- Optional: Provide reduced-motion mode (tone down animations)

### Font Readability
- Monospace fonts chosen for clarity
- Line-height increased for screens with motion
- No overly complex letter-spacing that hurts readability

---

## WHAT MAKES THIS MEMORABLE

⚡ **The Distinction:**
- Neon gradients on dark backgrounds create otherworldly energy
- Every interaction glows and responds (feels alive)
- Uppercase monospace typography feels technical and commanding
- Geometric, angular design (no roundedness) creates tension
- Color-coded categories make patterns instantly recognizable
- Scan lines and CRT effects add nostalgic sci-fi atmosphere
- Feels like you're hacking into a futuristic database

This aesthetic works for users who want their interface to feel *cutting-edge, energetic, and alive*. It's bold but not chaotic. Every glow, gradient, and angle serves a purpose.

---

## USAGE EXAMPLES

### Search Section
```
╔════════════════════════════════════════╗
║  CROSSOVER EVENT                       ║  (with cyan glow)
║  > FIND SHARED CAST & CREW              ║
╠════════════════════════════════════════╣
║                                        ║
║  PROJECT A            PROJECT B        ║
║  ╔════════════════╗  ╔════════════════╗║
║  ║ Search...      ║  ║ Search...      ║║ (cyan borders, glow)
║  ╚════════════════╝  ╚════════════════╝║
║                                        ║
║  [COMPARE] [CLEAR]                     ║ (gradient buttons, glow)
║                                        ║
╚════════════════════════════════════════╝
```

### Results Section
```
┌────────────────────────────────────────┐
│  SHARED CAST          [cyan glow]       │
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ ACTOR NAME         [cyan badge]  │  │
│  │ Character A → Character B        │  │
│  │ > Year Range: 2004-2022          │  │
│  └──────────────────────────────────┘  │ (glowing border)
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ ANOTHER ACTOR      [cyan badge]  │  │
│  │ Role A → Role B                  │  │
│  └──────────────────────────────────┘  │
│                                        │
└────────────────────────────────────────┘
```

---

## REFERENCE INSPIRATION
- Blade Runner 2049 UI
- Synthwave aesthetic
- Retro-futuristic terminal interfaces
- Cyberpunk 2077 menu design
- 1980s neon club aesthetics reimagined for digital
