# STYLEGUIDE PROPOSAL 3: "Cinematic Warmth"
## Dark + Warm Accents (Gold, Amber, Deep Reds)

### AESTHETIC DIRECTION
**Tone:** Premium, cinematic, warm—like a luxury film database or high-end movie collection UI. Deep shadows, warm metallic accents, and a sense of theatrical elegance. The interface feels like stepping into a curated art collection. Inspiration: vintage film posters, art deco theaters, luxury product design.

---

## COLOR PALETTE

### Primary Foundation
- **Background (Deep Shadow):** `#1a1410` (Near-black with warm brown undertone)
- **Surface (Rich Dark):** `#2a2218` (Deep brown-charcoal)
- **Surface Secondary:** `#3d342a` (Slightly lighter brown)
- **Text (Primary):** `#fef3c7` (Warm off-white, cream)
- **Text (Secondary):** `#ddd6c4` (Warm taupe)
- **Text (Tertiary):** `#a89f8f` (Muted warm gray)

### WARM METALLIC ACCENTS (Used Meaningfully)
- **Gold (Primary):** `#d4af37` (Classic gold, luxury)
- **Amber (Secondary):** `#f59e0b` (Warm, energetic amber)
- **Deep Rust:** `#a85230` (Rich, earthy red-brown)
- **Copper:** `#b87333` (Warm copper tone)
- **Burnt Sienna:** `#9a5f37` (Warm, deep burnt orange)

### Supporting Colors
- **Accent Light:** `#f3d79b` (Pale gold, for highlights)
- **Accent Dark:** `#8b6f47` (Muted gold, for depth)
- **Neutral Warm:** `#5a504a` (Warm gray for secondary elements)

### Gradient Combinations
```
Primary Gradient: Gold (#d4af37) → Amber (#f59e0b)
Secondary Gradient: Gold (#d4af37) → Copper (#b87333)
Tertiary Gradient: Amber (#f59e0b) → Rust (#a85230)
Subtle Fade: Gold (#d4af37) → Transparent
```

### Special Effects Colors
- **Glow/Highlight:** Gold (#d4af37) with soft blur (subtle luminance)
- **Focus Ring:** Amber (#f59e0b) with warm blur
- **Success:** Amber (#f59e0b)
- **Error:** Rust (#a85230)
- **Film Strip Border:** Pattern of small gold squares (decorative)

---

## TYPOGRAPHY

### Font Pairing
**Display/Headings:** `Bebas Neue` (Bold, editorial, confidence)
- Weight: 400 (already bold)
- Letter-spacing: 0.05em (theatrical presence)
- Transformed: Uppercase for main title
- Use Case: Main title, section headers

**Secondary Headings:** `EB Garamond` (Serif, elegant, classical)
- Weight: 600 for emphasis, 400 for body
- Font-style: Italic for accents
- Use Case: Featured names, highlights
- Luxury, artistic feel

**Body/UI:** `Lato` (Humanist sans-serif, warm, friendly)
- Weight: 400 for body, 600 for UI labels
- Letter-spacing: 0.01em
- Line-height: 1.6 for readability
- Use Case: Search, results, descriptions, everything else

### Typography Scale
```
H1 (Main Title):     56px, Bebas Neue 400, uppercase, letter-spacing 0.05em
H2 (Section):        32px, EB Garamond 600, letter-spacing 0.02em
H3 (Category):       24px, EB Garamond 600, letter-spacing 0.01em
H4 (Featured Name):  20px, EB Garamond 600, italic
Body (Results):      16px, Lato 400, line-height 1.6
Label/UI:            14px, Lato 600, line-height 1.5
Caption (Meta):      12px, Lato 400, line-height 1.5, color: warm-gray
```

---

## COMPONENT STYLE SYSTEM

### Search Inputs
- **Background:** `#2a2218` (Deep brown)
- **Border:** `2px solid #8b6f47` (Muted gold border)
- **Border Radius:** `3px` (minimal, refined)
- **Focus State:**
  - Border becomes `#d4af37` (Bright gold)
  - Box-shadow: `0 0 12px rgba(212,175,55,0.3)` (subtle gold glow)
- **Padding:** `12px 14px`
- **Font:** Lato 400, 16px, `#fef3c7`
- **Placeholder:** `#a89f8f`, italic
- **Cursor Color:** Gold (#d4af37)

### Buttons
**Primary CTA (Search, Compare):**
- Background: Gradient Gold (#d4af37) → Amber (#f59e0b)
- Text: `#1a1410`, Bebas Neue 400, 14px, uppercase, letter-spacing 0.05em
- Padding: `12px 28px`
- Border: None
- Border-radius: `3px`
- Box-shadow: `0 4px 12px rgba(212,175,55,0.25)` (warm shadow)
- Hover:
  - Background: Gradient intensifies
  - Box-shadow: `0 6px 20px rgba(212,175,55,0.4)` (lifted effect)
  - Slight scale: 1.04
- Transition: All 200ms ease

**Secondary (Clear, Reset):**
- Background: Transparent
- Border: `2px solid #8b6f47` (Muted gold)
- Text: `#d4af37`, Lato 600, 14px
- Hover: Border becomes `#f59e0b`, slight scale 1.02

**Subtle Action (Delete, Close):**
- Text Color: `#a85230` (Rust)
- Hover: `#c86b3f` (Brighter rust)
- No background or border (minimal)

### Cards (Result Items)
- **Background:** `#2a2218` with subtle texture overlay
- **Border:** `1px solid #3d342a` (subtle, warm brown)
- **Border Radius:** `4px`
- **Padding:** `20px`
- **Shadow:** `0 8px 24px rgba(0,0,0,0.4)` (warm, dramatic shadow)
- **Hover:**
  - Border color: `#8b6f47` (gold accent appears)
  - Box-shadow: `0 12px 32px rgba(212,175,55,0.15)` (golden lift)
  - Scale: 1.02
- **Transition:** All 250ms ease
- **Background Gradient:** Subtle `linear-gradient(135deg, #2a2218 0%, #3d342a 100%)`

### Category Badges
- **Display:** Uppercase, small
- **Font:** Lato 600, 12px, letter-spacing 0.05em
- **Categories (Each Color-Coded):**
  - **Cast:** Gold `#d4af37`
  - **Crew:** Amber `#f59e0b`
  - **Directors:** Copper `#b87333`
  - **Writers:** Rust `#a85230`
- **Background:** Darkened card background with 20% opacity of badge color
- **Padding:** `6px 10px`
- **Border Radius:** `2px`
- **Text Color:** Badge's color (gold, amber, etc.)
- **Text-shadow:** Subtle, matching badge color at low opacity

### Loading Spinner
- **Style:** Circular, classic elegance
- **Color:** Gradient spinning through Gold → Amber → Copper
- **Size:** 48px
- **Stroke Weight:** 3px
- **Animation:** 2.5s rotation, ease-in-out, infinite
- **Outer Ring:** Subtle, non-spinning, `#3d342a` border

### Decorative Elements (Film Aesthetic)
- **Film Strip Border (Section Dividers):**
  - Pattern of small rectangles (film perforations)
  - Color: `#8b6f47` (muted gold)
  - Size: 6px × 4px, spaced 2px apart
  - Creates cinema feel

- **Title Underline:**
  - Gradient line beneath main title
  - Gold (#d4af37) → Amber (#f59e0b) → Copper (#b87333)
  - 3px height, subtle glow

---

## LAYOUT PRINCIPLES

### Grid & Spacing
- **Base Unit:** 4px (precision)
- **Container Max-width:** 1280px
- **Padding (Desktop):** 56px sides (generous, gallery-like)
- **Padding (Mobile):** 20px sides
- **Gap (Cards Grid):** 28px (breathing room between results)

### Spacing Scale
```
xs: 4px    (micro details)
sm: 8px    (tight elements)
md: 16px   (standard padding)
lg: 24px   (section spacing)
xl: 32px   (major sections)
2xl: 56px  (page padding, hero spacing)
```

### Visual Hierarchy Through Warmth
- Background: Cool dark brown
- Text: Warm cream
- Accents: Warm gold/amber (draws eye naturally)
- Secondary elements: Muted warm tones fade back
- Creates cohesive, warm, inviting space

---

## DISTINCTIVE DETAILS

### 1. Theatrical Elegance
- Everything has subtle shadows and depth
- Cards feel like they float above the surface
- Gold accents create focal points without shouting

### 2. Cinematic Lighting
- Warm color palette mimics theater/cinema lighting
- Gold glows feel like stage lights
- Shadows are warm (not cold blue)

### 3. Texture & Depth
- Faint noise overlay on backgrounds (adds richness, not distraction)
- Subtle wood-grain pattern on dark surfaces (optional, very faint)
- Creates premium, tactile feel

### 4. Typography as Art
- Bebas Neue for titles creates bold presence
- EB Garamond adds classical elegance
- Italic accents feel artistic and curated

### 5. Film Strip Aesthetics
- Decorative film perforations on dividers
- Creates movie/archive association
- Reminds users this is about cinema

### 6. Gold as Primary Visual Language
- Gold appears in borders, buttons, badges, accents
- Consistent metallic thread throughout
- Creates luxury association

---

## MOTION & ANIMATION

### Page Load
```
1. Background fades in warm tones (0-300ms)
2. Title slides down + letter-spacing animates (100-450ms)
3. Gold underline draws left-to-right (200-500ms)
4. Search section fades + scales up (250-600ms)
5. Result cards slide up + fade sequentially (400-1000ms+)
```

### Interactions
- **Button Hover:** Slight scale 1.04, glow intensifies, shadow lifts
- **Card Hover:** Gold border appears, shadow deepens
- **Focus Rings:** Gold circle, 3px, soft blur (warm glow)
- **Success Feedback:** Brief amber pulse on results
- **Loading:** Smooth rotating spinner with breathing glow

### Continuous Subtle Motion
- Very faint shimmer on gold accents (barely perceptible, 0.1% opacity)
- Subtle pulse on card shadows on hover
- Film strip borders remain static (no unnecessary motion)

---

## ACCESSIBILITY & USABILITY

### Color Contrast
- Warm cream (#fef3c7) on dark brown (#1a1410) = high contrast
- Gold accents remain visible for colorblind users
- All text meets WCAG AA standards, most meet AAA

### Typography
- Warm color and generous line-height support readability
- Serif accents used sparingly (not for long text blocks)
- Sans-serif body (Lato) is highly legible

### Interactive Elements
- Clear 44px+ touch targets
- Obvious focus indicators (gold glow)
- Keyboard navigation fully supported
- Hover/focus states clearly distinguished

---

## WHAT MAKES THIS MEMORABLE

🎬 **The Distinction:**
- Warm brown + gold color scheme feels luxurious and theatrical
- Typography mixing Bebas + Garamond creates editorial, premium feel
- Film strip details subtly reinforce cinema/archive aesthetic
- Shadows and depth create cinematic dimensionality
- Feels curated, exclusive, like a high-end film collection
- Every element serves the "cinema museum" narrative
- Inviting warmth instead of cold digital sterility

This aesthetic works for users who want their interface to feel *premium, curated, and connected to film culture*. It's sophisticated without being ostentatious. Every choice reinforces the cinematic theme.

---

## USAGE EXAMPLES

### Search Section
```
┌────────────────────────────────────────────┐
│                                            │
│    CROSSOVER EVENT                         │  (Bebas Neue, gold underline)
│  ═══════════════════════════════════════   │
│                                            │
│  Find shared cast & crew                   │  (EB Garamond, warm tone)
│                                            │
│  PROJECT A              PROJECT B          │
│  ┌──────────────────┐  ┌──────────────────┐│
│  │ Search...        │  │ Search...        ││  (Gold border on focus)
│  └──────────────────┘  └──────────────────┘│
│                                            │
│  [SEARCH] [CLEAR]                          │  (Gold gradient buttons)
│                                            │
└────────────────────────────────────────────┘
```

### Results Section
```
┌────────────────────────────────────────────┐
│  ✦ SHARED CAST                             │  (Film strip accent)
├────────────────────────────────────────────┤
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │  ACTOR NAME              [cast]      │  │
│  │  Character A → Character B           │  │
│  │  > Year Range: 2004-2022             │  │
│  │                                      │  │
│  └──────────────────────────────────────┘  │  (Gold border on hover)
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │  ACTRESS NAME            [cast]      │  │
│  │  Role A → Role B                     │  │
│  └──────────────────────────────────────┘  │
│                                            │
└────────────────────────────────────────────┘
```

---

## REFERENCE INSPIRATION
- A24 Films branding & website
- The Criterion Collection design language
- Luxury streaming service interfaces
- Art deco theater aesthetics
- Museum exhibition catalogs
- Vintage film poster design
- High-end auction house websites (Christie's, Sotheby's)
