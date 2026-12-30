import type { KnowledgeCard } from "@/lib/knowledge-types"

export const ACCESSIBILITY_CARDS: KnowledgeCard[] = [
  {
    id: "kc-016",
    code: "KC-016",
    slug: "wcag-principles",
    title: "WCAG 2.2 Principles (POUR)",
    category: "accessibility",
    readMinutes: 8,
    summary: "Master all 4 WCAG 2.2 accessibility pillars—Perceivable, Operable, Understandable, and Robust.",
    definition:
      "The Web Content Accessibility Guidelines (WCAG 2.2) organize every global accessibility criterion under four core principles abbreviated as **POUR**: Perceivable, Operable, Understandable, and Robust.",
    whyItMatters:
      "Designing strictly for ideal eyesight, steady hands, fast internet, and desktop mice excludes millions of real people. POUR turns accessibility into four clear, memorable lenses anyone can check during a design review.",
    example:
      "A great review workflow provides text paired with status colors (Perceivable), full Tab/Enter/Escape control (Operable), clear inline errors (Understandable), and native semantic HTML buttons/labels (Robust).",
    commonMistakes: [
      "Checking color contrast alone and calling the entire screen 'accessible'.",
      "Using red/green dots as the sole indicator of error vs. success.",
      "Building clickable `<div>` elements instead of native `<button>` or `<a>` tags.",
    ],
    lessonGroupLabel: "Pillar",
    lessons: [
      {
        title: "1. Perceivable",
        explanation:
          "Information and controls must be presented in ways every user can sense—never locked inside a single channel like color, sound, or decorative imagery alone. Provide alt text, captions, readable contrast, and icons/labels paired with color.",
        whyItMatters:
          "People with color vision deficiency, low vision, hearing loss, or glare on a bright phone screen cannot rely on subtle color dots or silent audio cues.",
        realWorldExample:
          "YouTube auto-captions videos for deaf and commuting viewers, and Trello/Linear offer colorblind-safe patterns and explicit text labels alongside every status color.",
        goodExample:
          "Status chip pairs a checkmark icon, crisp text ('Passed'), and accessible emerald contrast (4.5:1+).",
        badExample:
          "Showing only a lone 8px green or red dot inside a table row with zero text or icon shape difference.",
        practicalApplication:
          "Test key screens in grayscale mode and verify text contrast (4.5:1 normal text, 3:1 large text/controls). Add meaningful `alt` text to informative images and empty `alt=''` for purely decorative visuals.",
      },
      {
        title: "2. Operable",
        explanation:
          "Every control and navigation flow must work reliably across input methods—keyboard, mouse, touchscreen, voice control, and switch devices—with enough target size, clear focus rings, logical order, and zero keyboard traps.",
        whyItMatters:
          "Users with motor impairments, repetitive strain injury, or broken wrists often rely exclusively on keyboards or assistive pointers. A single unreachable button blocks the entire product.",
        realWorldExample:
          "Slack, GitHub, and Notion support full keyboard navigation with visible focus highlights, logical modal focus trapping, and reliable Escape dismissal.",
        goodExample:
          "Opening a modal moves focus inside, lets Tab cycle neatly through controls, presses Escape to close, and uses 24px+ (ideally 40–44px) targets.",
        badExample:
          "A custom dropdown menu that opens only on mouse hover, hides focus outlines, and cannot be operated with Tab, Arrow keys, or Enter.",
        practicalApplication:
          "Put the mouse aside once per feature and complete the entire task with only Tab, Shift+Tab, Enter, Space, Arrows, and Escape. Never force tight countdown timers without extension options.",
      },
      {
        title: "3. Understandable",
        explanation:
          "Both the words and behavior of the interface must be clear, plain, and predictable. Labels, instructions, form hints, and error recovery should never puzzle users or surprise them with unexpected page jumps.",
        whyItMatters:
          "Cognitive clarity helps everyone—especially people with dyslexia, neurodivergence, fatigue, stress, or second-language fluency.",
        realWorldExample:
          "GOV.UK sets the gold standard for understandable UX: plain short sentences, one question per logical step, upfront hints, and zero unexplained bureaucratic jargon.",
        goodExample:
          "Consistent navigation placement across every page, plain error guidance ('Password needs at least 8 characters'), and clear helper notes before submitting.",
        badExample:
          "Changing a dropdown selection unexpectedly navigates away to a new page with zero warning, or showing cryptic jargon errors.",
        practicalApplication:
          "Write copy at a clear plain-language reading level, keep navigation consistent across screens, warn before major context shifts, and give explicit inline error recovery.",
      },
      {
        title: "4. Robust",
        explanation:
          "Interfaces must be built cleanly with semantic HTML standards so browsers, screen readers, braille displays, and future assistive technologies interpret every control, heading, and status update accurately.",
        whyItMatters:
          "Div-soup UI might *look* perfect visually while announcing completely broken or empty names to screen readers and automated assistive tools.",
        realWorldExample:
          "Accessible design systems (like Radix UI and React Aria) use native `<button>`, `<a>`, `<dialog>`, `<label>`, and tested ARIA attributes so keyboard and screen-reader behavior works out of the box.",
        goodExample:
          "Using native `<button>` for actions, `<a href>` for links, ordered headings (`h1 → h2 → h3`), explicit `<label htmlFor>`, and `aria-label` on icon-only controls.",
        badExample:
          "`<div onClick={...}>` styled like a button with no role, keyboard handler, tabIndex, or accessible name—completely invisible to keyboard and screen-reader users.",
        practicalApplication:
          "Always prefer native HTML elements over custom `<div>` widgets. Test forms and dialogs with built-in OS tools like VoiceOver (Mac) or NVDA (Windows) to confirm announcements make sense.",
      },
    ],
    checklist: [
      "Perceivable: Is info legible without relying on color alone, at AA contrast?",
      "Operable: Does every control work via keyboard with visible focus and no traps?",
      "Understandable: Are language, labels, navigation, and error recovery clear?",
      "Robust: Are native semantic HTML tags (`button`, `a`, `label`, headings) used properly?",
    ],
    takeaway: "Use POUR—Perceivable, Operable, Understandable, Robust—to catch real barriers across every sense and device.",
    comparison: {
      badTitle: "Color-only status",
      badCaption: "A lone colored dot leaves meaning invisible to some users.",
      goodTitle: "POUR at a glance",
      goodCaption: "Perceivable, Operable, Understandable, and Robust cover every barrier.",
      kind: "wcag",
    },
    quiz: [
      {
        type: "concept",
        question: "What do the four letters in WCAG’s POUR acronym stand for?",
        options: [
          "Fast, Open, Useful, Responsive",
          "Perceivable, Operable, Understandable, Robust",
          "Primary, Optional, Unified, Reliable",
          "Predictable, Ordered, Usable, Readable",
        ],
        correctIndex: 1,
        explanation: "POUR stands for Perceivable, Operable, Understandable, and Robust—the four foundations of WCAG 2.2.",
      },
      {
        type: "scenario",
        question: "A dashboard uses only a tiny red or green dot to distinguish failed vs. passed builds with no icon shape or text. Which POUR pillar fails?",
        options: ["Perceivable", "Operable", "Robust", "Understandable"],
        correctIndex: 0,
        explanation: "Meaning locked inside color alone isn’t perceivable by users with color vision deficiency or monochrome displays.",
      },
      {
        type: "scenario",
        question: "A custom dropdown menu works with a mouse but cannot be opened or selected with the keyboard. Which pillar fails?",
        options: ["Perceivable", "Operable", "Understandable", "Robust"],
        correctIndex: 1,
        explanation: "Operable requires every interactive control to function smoothly via keyboard and assistive inputs.",
      },
      {
        type: "practical",
        question: "Replacing `<div onClick={save}>Save</div>` with `<button type='button' onClick={save}>Save</button>` primarily improves which pillar?",
        options: ["Robust", "Perceivable", "Color contrast", "Minimalism"],
        correctIndex: 0,
        explanation: "Native semantic HTML ensures assistive technologies reliably expose role, name, and keyboard support.",
      },
      {
        type: "scenario",
        question: "Selecting a country in a dropdown unexpectedly reloads the entire page without warning. Which POUR pillar is violated?",
        options: ["Understandable", "Perceivable", "Robust", "Operable"],
        correctIndex: 0,
        explanation: "Understandable interfaces behave predictably without shocking users with unannounced context changes.",
      },
    ],
  },
  {
    id: "kc-017",
    code: "KC-017",
    slug: "colour-contrast",
    title: "Colour Contrast",
    category: "accessibility",
    readMinutes: 4,
    summary: "Ensure crisp legibility with WCAG AA contrast ratios across light and dark modes.",
    definition:
      "Color contrast measures the luminance difference between foreground elements (text, icons, input borders) and their background surface. WCAG 2.2 sets exact minimum ratios so text stays clear for everyone.",
    whyItMatters:
      "Low-contrast ultra-light gray text may look airy on a designer’s calibrated studio monitor, yet becomes practically unreadable for users with low vision, aging eyes, glare outdoors, or older displays.",
    example:
      "GitHub, Stripe, and Linear tune muted secondary ink carefully so subtle metadata still exceeds 4.5:1 on both white light-mode panels and dark-mode charcoal cards.",
    commonMistakes: [
      "Using faint `#AAAAAA` gray on white backgrounds (~2.3:1) for important metadata or placeholders.",
      "Placing white text directly over busy photos without a dark gradient scrim.",
      "Forgetting to re-check contrast ratios separately after switching to dark mode.",
    ],
    lessonGroupLabel: "Rule",
    lessons: [
      {
        title: "WCAG AA Minimum Ratios",
        explanation:
          "Normal body text (<18px regular or <14px bold) needs **4.5:1** contrast minimum. Large text (≥18px regular or ≥14px bold) and essential UI boundaries (input borders, icons, focus rings) need **3:1** minimum.",
        whyItMatters:
          "Those thresholds are grounded in vision science—ensuring text remains legible even with reduced visual acuity or bright sunlight.",
        realWorldExample:
          "Primary `#222222` on white hits ~15.9:1, and secondary `#717171` on white hits ~4.9:1—comfortably passing AA while keeping clear visual hierarchy.",
        goodExample:
          "Secondary metadata set to `#717171` on `#FFFFFF` (4.9:1 AA pass) and `#A0A0A0` on `#171717` dark surfaces (6.5:1 AA pass).",
        badExample:
          "Muted body copy set to `#B8B8B8` on white (2.0:1 fail) disappearing instantly on low-brightness screens.",
        practicalApplication:
          "Check every text/background token pair inside a contrast checker before locking your theme tokens. Save faint grays strictly for decorative dividers or disabled states.",
      },
      {
        title: "Text Over Images & Dark Mode",
        explanation:
          "Photographs and gradients vary wildly in brightness. Always place a soft solid backing or dark scrim gradient behind overlay text—and verify dark-mode tokens separately instead of blindly inverting hex codes.",
        whyItMatters:
          "Even white text looks invisible when resting across a bright cloud or light shirt in a user-uploaded image.",
        realWorldExample:
          "Airbnb and Netflix apply subtle dark bottom-to-top linear scrims behind white overlay captions so every word stays legible over any photo.",
        goodExample:
          "Overlay headline sits on a subtle dark gradient scrim (`from-black/70 to-transparent`), guaranteeing crisp contrast over light and dark photos.",
        badExample:
          "Pure white card title floating directly over an un-tinted bright sunlit photograph.",
        practicalApplication:
          "Test text overlays against an all-white dummy image AND check both light and dark themes side-by-side—especially colored status chips (red/amber/green).",
      },
    ],
    checklist: [
      "Does normal text (<18px) achieve at least 4.5:1 contrast?",
      "Do large headings, icons, and input borders achieve at least 3:1?",
      "Is text placed over photos protected by a scrim or solid panel?",
      "Do colored badges and links pass contrast in BOTH light and dark mode?",
    ],
    takeaway: "Never trade legibility for faint aesthetics—verify 4.5:1 on body and metadata text in both themes.",
    comparison: {
      badTitle: "Fails contrast (2.1:1)",
      badCaption: "Washed-out text disappears for many readers and bright screens.",
      goodTitle: "Passes AA (7.2:1)",
      goodCaption: "Rich text against a clean surface remains crisp everywhere.",
      kind: "contrast",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the minimum WCAG AA contrast ratio required for normal body text?",
        options: ["2.0:1", "3.0:1", "4.5:1", "10.0:1"],
        correctIndex: 2,
        explanation: "WCAG AA requires 4.5:1 minimum for normal body text and 3:1 for large text and essential UI components.",
      },
      {
        type: "practical",
        question: "A white headline sits directly over a bright sunlit hero photo and is hard to read. What is the cleanest fix?",
        options: [
          "Lower the font opacity to 60%",
          "Add a soft dark scrim or solid backing behind the text so contrast stays consistently high",
          "Shrink the headline to 11px",
          "Replace the headline with an italic font",
        ],
        correctIndex: 1,
        explanation: "A subtle scrim guarantees readable contrast regardless of the photo’s bright areas.",
      },
      {
        type: "concept",
        question: "Which minimum ratio applies to essential UI borders (like text inputs) and meaningful icons?",
        options: ["1.2:1", "3.0:1", "4.5:1 only for borders", "12.0:1"],
        correctIndex: 1,
        explanation: "WCAG 2.2 requires at least 3:1 contrast for non-text UI components and states.",
      },
      {
        type: "scenario",
        question: "A team picks `#9CA3AF` gray text on white because it looks 'minimal'—its ratio is 2.5:1. What is the right recommendation?",
        options: [
          "Leave it as-is since minimalism matters more than readability",
          "Darken the secondary gray token (e.g., to `#6B7280` or `#717171`) so it still looks calm while passing 4.5:1",
          "Add bold underline to every single word",
          "Switch the entire app to pure yellow",
        ],
        correctIndex: 1,
        explanation: "Slightly darker neutral grays preserve refined hierarchy while keeping text legible for everyone.",
      },
    ],
  },
  {
    id: "kc-018",
    code: "KC-018",
    slug: "keyboard-navigation",
    title: "Keyboard Navigation",
    category: "accessibility",
    readMinutes: 5,
    summary: "Make every interactive flow fast, visible, and effortless using only a keyboard.",
    definition:
      "Keyboard navigation guarantees that users can reach, operate, and exit every interactive component using standard keys: `Tab`, `Shift+Tab`, `Enter`, `Space`, `Arrow` keys, and `Escape`—without ever touching a mouse.",
    whyItMatters:
      "Not only is keyboard access essential for blind users and people with motor disabilities—daily power users love flying through apps without moving their hands off the home row.",
    example:
      "Radix UI and Linear dialogs move focus neatly inside upon opening, trap Tab inside the dialog so background links aren’t accidentally focused, dismiss cleanly on Escape, and restore focus back to the trigger button.",
    commonMistakes: [
      "Removing CSS focus outlines without designing a high-contrast replacement.",
      "Letting Tab jump into invisible elements behind an open modal overlay.",
      "Forgetting to return focus to the button that opened a dialog after closing it.",
    ],
    lessonGroupLabel: "Rule",
    lessons: [
      {
        title: "Logical Tab Order & Focus Visibility",
        explanation:
          "Focus should move smoothly in the exact visual reading order—top to bottom, left to right—using native DOM order rather than fragile `tabIndex` hacks. Every focused control needs a crisp, unmistakable ring.",
        whyItMatters:
          "Jumping unpredictably across a screen or hiding the focus outline forces users to guess where the next Enter press will land.",
        realWorldExample:
          "GitHub’s clean DOM order and bold focus rings make navigating issues, tabs, and PR actions effortless via keyboard alone.",
        goodExample:
          "DOM order matches visual layout, and pressing Tab lights up every control with a crisp 2px focus ring.",
        badExample:
          "Manually setting `tabIndex={5}`, `tabIndex={2}` while hiding focus rings with `outline: none`.",
        practicalApplication:
          "Avoid positive `tabIndex` values (`> 0`). Use only `0` (in natural order) or `-1` (programmatically focusable), and keep `:focus-visible` high-contrast.",
      },
      {
        title: "Modal Focus Management & Escape",
        explanation:
          "When a modal or drawer opens: (1) move focus inside it, (2) keep Tab cycling inside until dismissed (no background drift), (3) close immediately on `Escape`, and (4) restore focus to the button that opened it.",
        whyItMatters:
          "A keyboard user trapped behind an unclosable overlay or lost at the top of the page after closing a dialog faces a completely broken experience.",
        realWorldExample:
          "Figma, Slack, and Apple dialogs reliably capture Escape to close and return your cursor right where you left off.",
        goodExample:
          "Pressing Escape dismisses the modal immediately and restores keyboard focus to the card button you originally clicked.",
        badExample:
          "Pressing Tab inside an open modal scrolls and activates hidden sidebar links sitting underneath the dark backdrop.",
        practicalApplication:
          "Test every dialog, popover, and dropdown: Open → Tab through every option → Arrow keys if grouped → Escape → confirm focus lands back on the trigger.",
      },
    ],
    checklist: [
      "Can you complete the core workflow using only Tab, Enter, Space, Arrows, and Escape?",
      "Does focus follow natural top-to-bottom, left-to-right visual order?",
      "Are `:focus-visible` rings clearly visible on every interactive control?",
      "Do modals close with Escape and trap/restore focus cleanly?",
    ],
    takeaway: "Put down your mouse for two minutes—every spot where Tab gets stuck is a real barrier worth fixing.",
    comparison: {
      badTitle: "Hidden focus",
      badCaption: "Removed outlines leave keyboard users guessing where they are.",
      goodTitle: "Clear focus ring",
      goodCaption: "High-contrast ring tracks every Tab step unmistakably.",
      kind: "keyboard",
    },
    quiz: [
      {
        type: "concept",
        question: "Which key should reliably close an open modal dialog, popover, or dropdown menu?",
        options: ["Shift", "Escape", "Backspace", "Caps Lock"],
        correctIndex: 1,
        explanation: "Escape is the universal keyboard convention for dismissing temporary overlays.",
      },
      {
        type: "practical",
        question: "What happens if a developer adds `tabIndex={3}` and `tabIndex={1}` across a page?",
        options: [
          "It improves screen reader speed automatically",
          "It breaks natural visual focus order and creates confusing tab jumps",
          "It adds focus rings automatically",
          "It disables keyboard shortcuts",
        ],
        correctIndex: 1,
        explanation: "Positive tabIndex values scramble natural DOM order and are an accessibility anti-pattern.",
      },
      {
        type: "scenario",
        question: "After closing a modal with Escape, where should keyboard focus return?",
        options: [
          "Nowhere (dropped off the page)",
          "Back to the trigger button/element that opened the modal",
          "Directly to the browser address bar",
          "To the very last link in the footer",
        ],
        correctIndex: 1,
        explanation: "Restoring focus lets users pick up right where they left off in a list or page without re-tabbing from the top.",
      },
      {
        type: "concept",
        question: "Which key combination moves focus BACKWARD through interactive elements?",
        options: ["Ctrl + Tab", "Shift + Tab", "Alt + Enter", "Space + Backspace"],
        correctIndex: 1,
        explanation: "Shift+Tab navigates backward cleanly through the exact same logical focus order.",
      },
    ],
  },
  {
    id: "kc-019",
    code: "KC-019",
    slug: "screen-reader-accessibility",
    title: "Screen Reader Accessibility",
    category: "accessibility",
    readMinutes: 5,
    summary: "Write clear labels, ordered headings, and meaningful alt text for non-visual browsing.",
    definition:
      "Screen readers (like VoiceOver, NVDA, and TalkBack) translate the underlying DOM semantics—not visual styling—into spoken speech or refreshable braille.",
    whyItMatters:
      "If a button lacks text, a heading skips hierarchy, or an image lacks `alt`, screen-reader users hear unhelpful noise like 'button', 'unlabeled graphic', or miss critical page structure entirely.",
    example:
      "Giving an icon-only button `aria-label='Close dialog'` lets VoiceOver clearly announce 'Close dialog, button', while marking decorative dividers `aria-hidden='true'` keeps output quiet and clean.",
    commonMistakes: [
      "Leaving icon-only buttons (`X`, trash, bell, edit) with zero `aria-label`.",
      "Writing `alt='image of...'` or putting meaningless filenames like `IMG_4829.png` in alt text.",
      "Using `<h4>` strictly because it looks smaller visually, breaking the `H1 → H2 → H3` outline.",
    ],
    lessonGroupLabel: "Practice",
    lessons: [
      {
        title: "Accessible Names & Icon-Only Controls",
        explanation:
          "Every interactive control needs a concise, meaningful accessible name. Text buttons get it automatically from their label; icon-only buttons *must* supply `aria-label` naming the action—and decorative SVG icons inside should carry `aria-hidden`.",
        whyItMatters:
          "Blind users navigating by a list of buttons hear names out of visual context. 'Close dialog' makes instant sense; 'button' gives zero clue.",
        realWorldExample:
          "GitHub, Stripe, and Radix UI components automatically label icon-only dismiss buttons ('Close', 'Copy link', 'More options') and hide purely decorative icons.",
        goodExample:
          "`<button aria-label='Close dialog'><X aria-hidden='true' /></button>` announces clearly as 'Close dialog, button'.",
        badExample:
          "`<button><svg>...</svg></button>` announces uselessly as 'button' with zero explanation.",
        practicalApplication:
          "Search your codebase for `<button>` wrapping only an icon component. Add a concise verb-first `aria-label` (don’t repeat the word 'button' inside it).",
      },
      {
        title: "Headings, Landmarks & Meaningful Alt Text",
        explanation:
          "Screen-reader users skim pages by jumping directly between headings (`H1 → H2 → H3`) and landmarks (`nav`, `main`, `aside`, `header`). Give informative images crisp alt text describing their *purpose*, and use `alt=''` for purely decorative art.",
        whyItMatters:
          "Ordered headings act like an instant table of contents, while concise alt text conveys the exact visual meaning without cluttering speech output.",
        realWorldExample:
          "Wikipedia and GOV.UK maintain strict single-`H1` outlines so assistive tools let readers leap straight to the exact section they want.",
        goodExample:
          "`alt='Checkout form showing inline email error below the input'` for a diagram; `alt=''` or `aria-hidden` for decorative flourishes.",
        badExample:
          "`alt='screenshot_final_v2.png'` or repeating a 30-word caption verbatim inside `alt`.",
        practicalApplication:
          "Pick heading tags strictly for document hierarchy—style their size independently via CSS classes. Write alt text answering: 'What would a blind reader miss if this image weren’t here?'",
      },
    ],
    checklist: [
      "Do all icon-only buttons carry clear, concise `aria-label` attributes?",
      "Are form inputs linked directly to visible `<label>` elements?",
      "Do headings step sequentially (`H1 → H2 → H3`) without skipping levels?",
      "Do informative images have concise alt text, while decorative visuals are hidden?",
    ],
    takeaway: "Label every control and visual for its *meaning*, not its appearance, so it reads aloud effortlessly.",
    comparison: {
      badTitle: "Unlabeled icon button",
      badCaption: "Announced only as 'button', giving no clue what it triggers.",
      goodTitle: "Accessible label",
      goodCaption: "Announced clearly as 'Close dialog, button'.",
      kind: "screen-reader",
    },
    quiz: [
      {
        type: "practical",
        question: "What does an icon-only Close (`×`) button require for screen-reader users?",
        options: [
          "Nothing—screen readers analyze SVG shapes visually",
          "An accessible name such as `aria-label='Close'` (and `aria-hidden` on the icon SVG)",
          "A bigger font size on an empty span",
          "A background border color",
        ],
        correctIndex: 1,
        explanation: "Icon-only buttons lack visible text, so `aria-label` supplies the spoken purpose.",
      },
      {
        type: "concept",
        question: "How should purely decorative icons or flourishes be exposed to screen readers?",
        options: [
          "With a long descriptive sentence",
          "Hidden using `aria-hidden='true'` (or `alt=''` for decorative `<img>`)",
          "With `role='alert'`",
          "With their filename as text",
        ],
        correctIndex: 1,
        explanation: "Hiding pure decoration keeps spoken navigation crisp and free of distracting visual noise.",
      },
      {
        type: "practical",
        question: "Why should you avoid jumping directly from `<h1>` to `<h4>` just to get smaller text?",
        options: [
          "HTML forbids CSS styling on `<h2>`",
          "Screen-reader users navigate via the heading outline, so skipped levels break document structure",
          "`<h4>` cannot render on Safari",
          "Smaller headings load slower",
        ],
        correctIndex: 1,
        explanation: "Semantic heading order builds a reliable outline; adjust font sizes visually with CSS classes instead.",
      },
      {
        type: "practical",
        question: "Which `alt` text is BEST for a chart showing monthly review completions rising from 12 to 48?",
        options: [
          "`alt='chart.png'`",
          "`alt='Image of colorful bar chart'`",
          "`alt='Bar chart showing completed reviews rose steadily from 12 in Jan to 48 in Apr'`",
          "`alt=''`",
        ],
        correctIndex: 2,
        explanation: "Great alt text captures the core insight conveyed by the visual, not just its filename or generic label.",
      },
    ],
  },
  {
    id: "kc-020",
    code: "KC-020",
    slug: "inclusive-design",
    title: "Inclusive Design",
    category: "accessibility",
    readMinutes: 6,
    summary: "Design flexible experiences that adapt to permanent, temporary, and situational needs.",
    definition:
      "Inclusive design recognizes that human ability isn’t fixed—it shifts across permanent disabilities, temporary injuries, and everyday situational constraints, as well as language, culture, and sensory preferences.",
    whyItMatters:
      "Solving for so-called 'edge cases'—bright glare, captions in noisy trains, one-handed commuting, reduced motion, or longer German translations—consistently improves usability for *everyone*.",
    example:
      "Respecting `prefers-reduced-motion` helps people with vestibular disorders while calming distraction; high contrast and captions help anyone watching a clip in a sunny, noisy cafe.",
    commonMistakes: [
      "Assuming every user speaks native English, sits in a quiet office, and reads fast.",
      "Using fixed-width buttons that clip or overflow when translated labels grow 35% longer.",
      "Forcing heavy parallax or looping animations without checking `prefers-reduced-motion`.",
    ],
    lessonGroupLabel: "Context",
    lessons: [
      {
        title: "1. Permanent Contexts",
        explanation:
          "Permanent conditions include blindness, low vision, deafness, limb differences, dyslexia, or cognitive diversity. Interfaces designed to work smoothly with screen readers, keyboards, and captions support lasting independence.",
        whyItMatters:
          "Around 1 in 6 people globally live with a significant disability—excluding permanent contexts means excluding a huge share of real users.",
        realWorldExample:
          "Microsoft’s Inclusive Design Toolkit popularized mapping solutions across permanent, temporary, and situational needs (like designing for one-arm use).",
        goodExample:
          "Full screen-reader semantics, captions on video guides, scalable text (`rem` units), and generous touch targets.",
        badExample:
          "Locking font sizing with `user-scalable=no` or offering phone-call-only customer support with zero text alternative.",
        practicalApplication:
          "Test core screens at 200% browser zoom and ensure text remains readable without horizontal clipping or overlapping controls.",
      },
      {
        title: "2. Temporary Contexts",
        explanation:
          "Anyone can experience temporary limitations: a broken wrist, dilated eyes after an optometrist visit, an ear infection, or severe sleep deprivation.",
        whyItMatters:
          "Even users who never identify as disabled depend heavily on forgiving touch targets, zoom support, captions, and Undo during recovery.",
        realWorldExample:
          "Dictation and voice-to-text built for motor accessibility become indispensable to anyone recovering from a hand injury.",
        goodExample:
          "Forgiving Undo paths, generous button targets, and comfortable text sizes that stay effortless even when tired or recovering.",
        badExample:
          "Requiring ultra-precise double-click gestures or timed 10-second verification windows with no retry.",
        practicalApplication:
          "Avoid unnecessary time limits, support multiple input paths (touch, pointer, keyboard), and favor calm, readable layouts.",
      },
      {
        title: "3. Situational Contexts",
        explanation:
          "Situational barriers happen every single day: holding groceries while using a phone one-handed, reading in harsh sunlight, watching audio in a crowded train, or juggling spotty travel Wi-Fi.",
        whyItMatters:
          "Designing for situational limits shows clearly why inclusive design delivers massive business value for 100% of users.",
        realWorldExample:
          "Subtitles on social videos—originally essential for deaf viewers—are now turned on by the majority of mobile viewers watching silently in public.",
        goodExample:
          "High contrast for outdoor glare, captions on videos, clear bottom-zone mobile buttons, and resilient offline/slow-network feedback.",
        badExample:
          "Whisper-quiet pale gray UI text and audio-only alerts that vanish the moment someone steps outdoors.",
        practicalApplication:
          "Walk through your mobile flow mentally while standing on a bright, noisy bus holding a coffee in one hand. Fix every friction spot you hit.",
      },
      {
        title: "4. Language, Culture & Reduced Motion",
        explanation:
          "Translated strings often expand 30–40% beyond English length, names vary wildly across cultures (single names, diacritics, long surnames), and vestibular-sensitive users opt into `prefers-reduced-motion` to disable dizzying animations.",
        whyItMatters:
          "Rigid fixed-width buttons break cleanly in other languages, and forced spinning/sliding motion can trigger nausea or migraines for sensitive users.",
        realWorldExample:
          "Apple OS and modern web animations check `window.matchMedia('(prefers-reduced-motion: reduce)')` to swap parallax/walks for crisp static states.",
        goodExample:
          "Flexible button widths with clean wrapping/truncation, inclusive name fields ('Full name'), and motion that pauses calmly when reduced motion is enabled.",
        badExample:
          "Forcing separate 'First' and 'Last' required fields rejecting mononyms, or hard-coding `w-[80px]` on buttons labeled 'Edit'.",
        practicalApplication:
          "Let buttons size naturally to content + padding, avoid splitting cultural name fields without clear reason, and guard non-essential animations with `motion-reduce`.",
      },
    ],
    checklist: [
      "Does layout stay intact at 200% zoom and with 30–40% longer translated text?",
      "Do animations pause or soften cleanly under `prefers-reduced-motion`?",
      "Are key tasks comfortable one-handed on mobile and legible in bright glare?",
      "Are forms respectful of diverse names, phrasing, and reading levels?",
    ],
    takeaway: "Design for permanent, temporary, and situational contexts—solving for edge cases lifts UX for everyone.",
    comparison: {
      badTitle: "Rigid fixed layout",
      badCaption: "Longer names or translated labels clip and break controls.",
      goodTitle: "Resilient spacing",
      goodCaption: "Flexible widths and clean truncation adapt gracefully.",
      kind: "inclusive",
    },
    quiz: [
      {
        type: "concept",
        question: "Which example represents a SITUATIONAL limitation?",
        options: [
          "Preferring blue over green",
          "Reading a phone screen one-handed in bright outdoor sunlight",
          "Owning an ultrawide desktop monitor",
          "Bookmarking a favorite page",
        ],
        correctIndex: 1,
        explanation: "Glare, noise, slow connections, and holding something in one hand are everyday situational barriers.",
      },
      {
        type: "practical",
        question: "Why should buttons avoid tight hard-coded pixel widths like `w-[68px]`?",
        options: [
          "Fixed widths disable click events",
          "Translated labels and larger user font settings can overflow or clip awkwardly",
          "CSS ignores width on button tags",
          "Users prefer wider empty boxes",
        ],
        correctIndex: 1,
        explanation: "Content-driven sizing with padding keeps layouts resilient across languages and zoom levels.",
      },
      {
        type: "practical",
        question: "How should decorative looping animations behave when a user turns on `prefers-reduced-motion`?",
        options: [
          "Play twice as fast",
          "Pause, simplify to static, or fade calmly without sliding/bouncing",
          "Show a warning popup forcing them to turn motion back on",
          "Hide the entire component from the screen",
        ],
        correctIndex: 1,
        explanation: "Respecting reduced-motion preferences prevents discomfort, dizziness, and distraction for sensitive users.",
      },
      {
        type: "scenario",
        question: "A signup form requires both 'First Name' and 'Last Name' with a 2-letter minimum. Who might this accidentally exclude?",
        options: [
          "People with mononyms (single legal names) or short family names",
          "Users on Wi-Fi",
          "Users on desktop Safari",
          "Power users with shortcuts",
        ],
        correctIndex: 0,
        explanation: "Using a single flexible 'Full name' field respects global naming conventions cleanly.",
      },
    ],
  },
]
