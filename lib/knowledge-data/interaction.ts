import type { KnowledgeCard } from "@/lib/knowledge-types"

export const INTERACTION_CARDS: KnowledgeCard[] = [
  {
    id: "kc-011",
    code: "KC-011",
    slug: "fitts-law",
    title: "Fitts’s Law",
    category: "interaction",
    readMinutes: 5,
    summary: "Make important actions generously sized and close to focus so they are effortless to hit.",
    definition:
      "Formulated by psychologist Paul Fitts in 1954, Fitts’s Law states that the time needed to reach and click a target depends on two variables: the distance to the target and the target’s size. Bigger, closer targets are dramatically faster and less error-prone.",
    whyItMatters:
      "Every mis-clicked icon, tiny close button, or awkward cross-screen reach slows users down and feels frustrating—especially on touchscreens, trackpads, or while moving.",
    example:
      "Mobile banking and messaging apps place primary actions inside the comfortable bottom thumb zone as full-width 44–48px buttons, while macOS pins its menu bar along the infinite top edge of the screen.",
    commonMistakes: [
      "Making clickable icon buttons or links tiny (<24px hit area) to look minimal.",
      "Placing destructive Delete buttons flush beside primary Save buttons with no gap.",
      "Putting the main mobile submit CTA far in the top-right corner outside natural thumb reach.",
    ],
    lessonGroupLabel: "Principle",
    lessons: [
      {
        title: "Target Size & Minimum Hit Areas",
        explanation:
          "Visual size and clickable hit area don’t have to match strictly. Even a crisp 16px icon should sit inside a generous 36–44px clickable button container so pointers and thumbs hit it reliably on the first try.",
        whyItMatters:
          "On phones, adult fingertips span roughly 44–48 CSS pixels. Undersized targets cause repeated tap misses and make interfaces feel finicky.",
        realWorldExample:
          "Apple’s Human Interface Guidelines mandate 44×44pt minimum touch targets, and WCAG 2.2 enforces at least 24×24px (aiming for 40–44px on primary controls).",
        goodExample:
          "A 16px close icon centered inside a 36–40px circular button target (`size-9`), with crisp hover fill showing the full hit zone.",
        badExample:
          "Binding `onClick` directly to a bare 12px `×` SVG path or tiny inline word with zero padding.",
        practicalApplication:
          "Wrap small icons in `size-9` or `size-10` buttons, give primary buttons 40–44px height, and make entire card rows clickable where appropriate.",
      },
      {
        title: "Distance & Screen Edges",
        explanation:
          "Travel time shrinks dramatically when actions live right next to where users just finished working—and screen edges/corners act as 'infinite' targets on desktop because the cursor stops cleanly against the edge.",
        whyItMatters:
          "Keeping 'Save', 'Reply', or 'Next' right beside the active form saves hundreds of tiny cursor trips every single day.",
        realWorldExample:
          "Slack opens its emoji/reply hover bar right beside the message you’re reading, and Google Docs pins quick formatting tools directly above the cursor’s working paragraph.",
        goodExample:
          "Contextual actions appear directly beneath the form or inline on the row you’re editing, with generous padding on mobile thumb zones.",
        badExample:
          "Requiring users to edit a row at the bottom of a long table and scroll all the way back to the top-left corner to click 'Save changes'.",
        practicalApplication:
          "Place form Submit buttons right below the last input, use sticky footers inside tall dialogs, and keep primary mobile controls near the bottom edge.",
      },
      {
        title: "Spacing Destructive Actions Safely",
        explanation:
          "When opposite actions sit tightly side-by-side—like 'Save' and 'Delete'—a tiny overshoot triggers an expensive mistake. Add clear horizontal spacing and contrasting visual weight between safe and destructive buttons.",
        whyItMatters:
          "Fitts’s Law applies to misses too: generous separation reduces accidental destructive taps without needing nagging alerts everywhere.",
        realWorldExample:
          "iOS Settings pushes 'Delete Account' far below primary options, and GitHub isolates destructive controls inside a separated bottom 'Danger Zone'.",
        goodExample:
          "Cancel sits cleanly left, primary action right, and permanent Delete lives separated inside an overflow menu or secondary zone.",
        badExample:
          "Placing a bright red 'Delete' icon 2px next to the 'Edit' pencil inside every cramped table row.",
        practicalApplication:
          "Keep at least 8–12px between peer buttons, separate high-risk actions physically away from routine ones, and use muted secondary styling for destructive options until hovered or confirmed.",
      },
    ],
    checklist: [
      "Do primary buttons and touch targets measure at least 40–44px tall?",
      "Are small icons wrapped in larger 36–40px clickable hit areas?",
      "Do primary actions sit close to where the user finishes their task?",
      "Are destructive actions spaced safely away from frequent safe controls?",
    ],
    takeaway: "Make key actions generously sized, close to focus, and safely spaced from mistakes.",
    comparison: {
      badTitle: "Small, distant buttons",
      badCaption: "Tiny cramped links increase miss-clicks and slow completion.",
      goodTitle: "Clear, accessible targets",
      goodCaption: "Generous hit areas placed near the task feel effortless.",
      kind: "target-size",
    },
    quiz: [
      {
        type: "concept",
        question: "According to Fitts’s Law, which two factors determine how fast a user can reach a target?",
        options: [
          "Font family and shadow blur",
          "Distance to the target and target size",
          "Screen brightness and network speed",
          "Number of animations and border color",
        ],
        correctIndex: 1,
        explanation: "Larger targets located closer to the user’s current pointer or thumb position are fastest and safest to hit.",
      },
      {
        type: "practical",
        question: "A minimalist design uses a crisp 16px close icon (`X`). How should you size its interactive button?",
        options: [
          "Shrink the clickable area to 12×12px",
          "Keep the visual icon 16px but wrap it in a 36–44px clickable button area",
          "Hide the close button completely",
          "Make the entire top half of the screen close the dialog",
        ],
        correctIndex: 1,
        explanation: "Decoupling visual icon size from generous hit-area padding preserves minimalism while preventing mis-clicks.",
      },
      {
        type: "scenario",
        question: "Users accidentally hit 'Delete' when trying to click 'Edit' in a cramped row toolbar. Which fix best addresses this?",
        options: [
          "Separate Delete away from Edit (e.g. inside an overflow menu) with clear spacing",
          "Make both buttons smaller so they fit better",
          "Swap their positions randomly each visit",
          "Remove both icons and keep text only at 9px",
        ],
        correctIndex: 0,
        explanation: "Physical separation prevents overshoot mistakes dramatically better than relying on users to aim carefully every time.",
      },
      {
        type: "scenario",
        question: "Where is the most comfortable place for a primary CTA on a mobile web screen?",
        options: [
          "Tucked into the top-left corner",
          "Near the bottom edge within comfortable thumb reach",
          "Inside a nested horizontal scrollbar",
          "Only visible when rotating the phone sideways",
        ],
        correctIndex: 1,
        explanation: "Placing key actions inside the bottom thumb zone minimizes reach distance during one-handed mobile use.",
      },
    ],
  },
  {
    id: "kc-012",
    code: "KC-012",
    slug: "hicks-law",
    title: "Hick’s Law",
    category: "interaction",
    readMinutes: 5,
    summary: "Fewer, clearer choices speed up decisions and reduce analysis paralysis.",
    definition:
      "Hick’s Law (also called the Hick–Hyman Law) states that the time it takes to make a decision increases logarithmically with the number and complexity of choices presented.",
    whyItMatters:
      "Giving users 15 equal-weight buttons doesn’t feel empowering—it feels overwhelming. Focused choices help people commit quickly, finish flows faster, and feel confident they picked the right option.",
    example:
      "Airbnb’s homepage offers one calm search bar (Where, When, Who) instead of dumping 40 filter checkboxes onto the landing view; Spotify breaks millions of songs into tidy curated shelves.",
    commonMistakes: [
      "Exposing every possible setting, filter, and action button simultaneously at full prominence.",
      "Presenting 5 pricing tiers or action buttons with zero visual recommendation.",
      "Over-simplifying into a cryptic menu that hides essential daily actions.",
    ],
    lessonGroupLabel: "Strategy",
    lessons: [
      {
        title: "Reduce Simultaneous Equal-Weight Choices",
        explanation:
          "When every button on a toolbar has the same size, border, and brightness, the user must evaluate every single one before acting. Highlight 1 primary path and group secondary options quietly into a tidy menu.",
        whyItMatters:
          "Reducing visible peers from 10 to 3 cuts scan time sharply while keeping advanced power safely accessible one click away.",
        realWorldExample:
          "Gmail’s compose bar highlights one prominent blue 'Send' button while grouping formatting, attach, emoji, and snooze tools as quiet secondary icons.",
        goodExample:
          "One clear primary button ('Submit review') paired with an optional overflow menu (`...`) for rare actions like Duplicate or Archive.",
        badExample:
          "A row header displaying 9 identically styled bordered buttons: Edit, Move, Copy, Share, Pin, Export, Tag, Hide, Archive.",
        practicalApplication:
          "List every action on a screen and rank them by real usage frequency. Promote the top 1–2 upfront and tuck less common options into a dropdown or drawer.",
      },
      {
        title: "Categorize & Recommend Defaults",
        explanation:
          "When you genuinely must offer many choices (like settings, templates, or plans), break them into short labeled groups and highlight a sensible recommended option so beginners don’t stall.",
        whyItMatters:
          "Structured groups turn a single 20-choice decision into two quick 4-choice steps—dramatically easier for human working memory.",
        realWorldExample:
          "SaaS pricing pages typically show 3 clear tiers with a subtle 'Most popular' cue, and Figma groups hundreds of settings into clear collapsible sections.",
        goodExample:
          "Filtering a long list into clean category tabs (Usability, Visual, Interaction, Accessibility…) with 5 focused items per tab.",
        badExample:
          "Dumping 30 uncategorized learning principles into one massive ungrouped grid with no recommended starting point.",
        practicalApplication:
          "Whenever a menu passes 6–8 peers, split it into logical categories or highlight 1–3 recommended starter picks.",
      },
      {
        title: "Don’t Confuse Fewer With Hidden",
        explanation:
          "Hick’s Law is about reducing decision friction, NOT blindly deleting useful features. Breaking a task into calm, meaningful steps works only when each step stays genuinely quick and obvious.",
        whyItMatters:
          "Over-aggressive hiding forces users to click blindly through mystery menus just to find everyday actions they need constantly.",
        realWorldExample:
          "Stripe Checkout splits complex billing logically—email, card, address—without hiding the essential 'Pay' button or order summary.",
        goodExample:
          "Keeping high-frequency actions visible in plain sight while deferring truly rare configuration under 'More options'.",
        badExample:
          "Burying the primary 'Reply' or 'Save' action inside an unlabeled three-dots menu solely to look minimalist.",
        practicalApplication:
          "Validate simplifications with real tasks: if users spend longer hunting inside menus than they saved scanning a clean bar, bring the key action back out.",
      },
    ],
    checklist: [
      "Is there one obvious primary action at each decision point?",
      "Are rare actions tucked neatly into a secondary menu?",
      "Are long option lists logically grouped into short categories?",
      "Are essential daily actions still visible without mystery hunting?",
    ],
    takeaway: "Trim competing choices at each step—clarity comes from priority, not hiding essentials.",
    comparison: {
      badTitle: "Option overload",
      badCaption: "Too many competing buttons stall quick decision-making.",
      goodTitle: "Focused primary path",
      goodCaption: "One clear action with secondary controls neatly tucked away.",
      kind: "choices",
    },
    quiz: [
      {
        type: "practical",
        question: "How can you best apply Hick’s Law to a crowded card header containing 9 identically styled buttons?",
        options: [
          "Shrink every button to 9px text so all 9 fit on one line",
          "Highlight the 1–2 primary actions and tuck secondary options into a clean menu",
          "Delete all labels and keep only mystery icons",
          "Randomize button order each time",
        ],
        correctIndex: 1,
        explanation: "Reducing competing equal-weight choices speeds up recognition without losing advanced functionality.",
      },
      {
        type: "concept",
        question: "What does Hick’s Law state?",
        options: [
          "Users read faster in dark mode",
          "Decision time increases with the number and complexity of choices",
          "Larger buttons take longer to click",
          "All menus must contain exactly 3 items",
        ],
        correctIndex: 1,
        explanation: "More competing options require more evaluation time before the user can confidently act.",
      },
      {
        type: "scenario",
        question: "When redesigning a settings page with 24 options, which approach stays true to Hick’s Law without hiding functionality?",
        options: [
          "Delete 20 settings users might actually need",
          "Organize the 24 options into 4–5 clearly labeled groups and highlight sensible defaults",
          "Show all 24 in one flat alphabetical list with no headings",
          "Put all 24 inside a single unnamed tooltip",
        ],
        correctIndex: 1,
        explanation: "Logical grouping and thoughtful defaults reduce overwhelm while keeping every setting easy to find.",
      },
      {
        type: "scenario",
        question: "What is a common MISUSE of Hick’s Law?",
        options: [
          "Grouping secondary actions into a clear 'More' menu",
          "Hiding a frequently used primary action like 'Save' inside a mystery menu solely to look empty",
          "Recommending one default option in a complex picker",
          "Splitting a long workflow into clear focused stages",
        ],
        correctIndex: 1,
        explanation: "Reducing visual count shouldn’t increase total effort by hiding essential everyday actions.",
      },
    ],
  },
  {
    id: "kc-013",
    code: "KC-013",
    slug: "jakobs-law",
    title: "Jakob’s Law",
    category: "interaction",
    readMinutes: 4,
    summary: "Lean into familiar UI patterns—users spend most of their time on other products.",
    definition:
      "Coined by Jakob Nielsen, Jakob’s Law notes that users spend far more time on *other* websites and apps than on yours. Because of that, they expect your navigation, search, forms, and icons to behave in familiar ways.",
    whyItMatters:
      "Every time you reinvent a standard control just to feel unique, you force users to stop and re-learn basic mechanics instead of focusing on your product’s real value.",
    example:
      "E-commerce sites keep the cart icon in the top-right corner, web apps place account menus consistently in the sidebar or top corner, and pressing Escape reliably closes open dialogs.",
    commonMistakes: [
      "Reinventing universal icons (like using a star to mean 'delete' or a gear for 'home').",
      "Placing navigation, close buttons, or search bars in surprising decorative locations.",
      "Redesigning a familiar product completely overnight without transition guidance.",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "Leveraging Existing Mental Models",
        explanation:
          "Users bring years of learned habits into your app on second one: clicking a top-left logo goes home, a magnifying glass opens search, a trash can deletes, and Ctrl/Cmd+Z undoes the last edit.",
        whyItMatters:
          "Reusing universal patterns cuts onboarding effort down to zero so new users feel instantly competent on their very first visit.",
        realWorldExample:
          "Slack, Notion, Linear, and Discord all adopt a predictable left sidebar, central workspace canvas, and Cmd+K quick switcher because teams already know that spatial layout by heart.",
        goodExample:
          "A top-right `X` closes modals, Escape dismisses overlays, a gear opens Settings, and clicking your avatar opens Profile & theme.",
        badExample:
          "Placing the modal close button at the bottom-left labeled with an unlabeled sparkle icon, and binding Escape to submit the form.",
        practicalApplication:
          "Reserve innovation for your product’s unique value proposition. For standard plumbing—auth forms, navigation rails, search, tables, and shortcuts—follow established conventions.",
      },
      {
        title: "When Breaking Convention Makes Sense",
        explanation:
          "Jakob’s Law isn’t a ban on creativity. You *should* introduce a fresh interaction when user testing proves it unlocks a dramatically faster or clearer experience—and introduce it gently with clear signifiers.",
        whyItMatters:
          "Breakthrough patterns like pull-to-refresh or Figma’s multiplayer canvas succeeded because they solved genuine friction better than old habits ever could.",
        realWorldExample:
          "Snapchat’s swipe navigation felt novel initially but succeeded among daily users, while Google Keep stuck closely to familiar sticky-note cards for instant comprehension.",
        goodExample:
          "Introducing a new shortcut pattern paired with a quiet visual hint and supporting the traditional click path alongside it.",
        badExample:
          "Replacing standard vertical scrolling with sideways scroll on a text article strictly to look 'experimental'.",
        practicalApplication:
          "Before shipping an unconventional pattern, ask: 'What measurable user pain does this solve?' If the only answer is 'it looks different', stick with the familiar standard.",
      },
    ],
    checklist: [
      "Do standard icons (search, close, settings, edit, trash) match universal meanings?",
      "Does navigation sit where web app users expect to find it?",
      "Do keyboard basics (Escape, Enter, Tab, Arrow keys) behave normally?",
      "Is any novel pattern backed by clear user benefit rather than pure style?",
    ],
    takeaway: "Innovate on the core problem you solve; stay delightfully familiar on everyday navigation and controls.",
    comparison: {
      badTitle: "Unfamiliar layout",
      badCaption: "Unexpected icon meanings and hidden navigation force re-learning.",
      goodTitle: "Recognizable structure",
      goodCaption: "Standard search, menu, and close cues feel intuitive instantly.",
      kind: "familiarity",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the core insight behind Jakob’s Law?",
        options: [
          "Users enjoy re-learning fresh navigation on every new app",
          "Users spend most of their time on other products, so they expect yours to follow familiar conventions",
          "Only mobile apps need consistent icons",
          "Dark mode always lowers learning time",
        ],
        correctIndex: 1,
        explanation: "Shared conventions let users transfer habits immediately from apps they already know well.",
      },
      {
        type: "scenario",
        question: "A designer suggests replacing the shopping cart icon with a custom abstract triangle to stand out. Why is this risky?",
        options: [
          "Triangles cannot render in SVG",
          "It breaks a universal convention, forcing shoppers to guess where their items are",
          "It increases server memory usage",
          "Custom icons are banned by CSS",
        ],
        correctIndex: 1,
        explanation: "Unexpected icons force extra interpretation and hurt task completion for zero practical benefit.",
      },
      {
        type: "practical",
        question: "When IS it worth breaking a well-established UI convention?",
        options: [
          "Whenever the team is bored with standard layouts",
          "When research proves the new pattern significantly improves the user’s core task",
          "On every first-time onboarding form",
          "Only on Friday afternoons",
        ],
        correctIndex: 1,
        explanation: "Novel interactions earn their learning cost only when they provide clear, proven usability gains.",
      },
      {
        type: "practical",
        question: "Which keyboard behavior do users universally expect inside an open modal dialog?",
        options: [
          "Pressing Space deletes the item",
          "Pressing Escape closes the dialog",
          "Pressing Enter logs the user out",
          "Pressing Tab scrolls the footer only",
        ],
        correctIndex: 1,
        explanation: "Escape-to-dismiss is a universal habit across operating systems and modern web apps.",
      },
    ],
  },
  {
    id: "kc-014",
    code: "KC-014",
    slug: "affordances",
    title: "Affordances & Signifiers",
    category: "interaction",
    readMinutes: 5,
    summary: "Make interactive elements look unmistakably clickable, draggable, or editable.",
    definition:
      "Popularized by Don Norman in *The Design of Everyday Things*, an **affordance** is the possible action an object supports (a button can be pressed; a card can be dragged), while a **signifier** is the visible clue that communicates *how* to perform it.",
    whyItMatters:
      "Digital screens are flat glass—there is no physical handle or raised hinge. Clear visual signifiers prevent 'mystery meat' navigation where users hover blindly hunting for what is clickable.",
    example:
      "Text inputs show a clear bordered box and text cursor; clickable links use underlines or distinct color; draggable Kanban cards show a subtle grab handle and elevation lift.",
    commonMistakes: [
      "Making interactive buttons look identical to flat static body text.",
      "Styling static informational badges/pills identically to clickable buttons (false affordances).",
      "Relying on hover tooltips alone to reveal that something is interactive (invisible on touch devices).",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "Affordance vs. Signifier",
        explanation:
          "Affordance describes the capability itself (a scrollbar allows scrolling; a dialog row allows clicking). Signifiers are the visible hints—borders, shadows, icons, arrows, underlines, and cursors—that reveal that capability clearly.",
        whyItMatters:
          "A feature can have a perfect affordance underneath, yet nobody ever uses it if the visible signifier is missing or subtle to the point of invisibility.",
        realWorldExample:
          "iOS switches visually look like physical toggle sliders (signifying swipe or tap), and Notion’s faint six-dot handle appears cleanly beside editable blocks to signal drag-and-drop.",
        goodExample:
          "Clickable cards lift gently with pointer cursor and underlined title on hover; static metadata stays calm unboxed text.",
        badExample:
          "A flat unstyled paragraph hiding a clickable action on one random word with no color, underline, or cursor hint.",
        practicalApplication:
          "Review your screens with zero hovering—pretend you’re on a tablet. Can you still tell unmistakably what is tappable, editable, draggable, and read-only?",
      },
      {
        title: "Avoiding False Affordances",
        explanation:
          "A false affordance happens when something *looks* clickable but does nothing—like rounded colorful pills used for non-clickable status tags, or underlined headings that aren’t links.",
        whyItMatters:
          "False affordances waste clicks, erode trust, and train users to stop clicking real controls because they expect nothing to happen.",
        realWorldExample:
          "Modern SaaS tools (like Linear and Stripe) keep read-only status indicators subtle—a small dot + plain text—so only genuine buttons and links wear raised pill/border styling.",
        goodExample:
          "Buttons wear distinct elevation or borders; read-only tags use quiet unboxed text with a tiny status dot.",
        badExample:
          "Decorating static card metadata inside bright rounded button-like capsules right beside real buttons.",
        practicalApplication:
          "Never use underlines on non-links, never give static text pointer cursors, and reserve raised button styling strictly for real interactive controls.",
      },
    ],
    checklist: [
      "Can users tell what is clickable without hovering blindly first?",
      "Do static labels and metadata avoid looking like buttons or pills?",
      "Are draggable items marked with grab cursors, handles, or lift feedback?",
      "Do disabled controls clearly look unavailable (muted, non-interactive cursor)?",
    ],
    takeaway: "Every interactive control should honestly look like how it works—no hidden links, no fake buttons.",
    comparison: {
      badTitle: "Flat, ambiguous cues",
      badCaption: "Plain text hides clickable actions while static badges look tappable.",
      goodTitle: "Honest signifiers",
      goodCaption: "Buttons look pressable and metadata stays clean unboxed text.",
      kind: "affordance",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the difference between an affordance and a signifier?",
        options: [
          "They are two different words for font size",
          "An affordance is what an element lets you do; a signifier is the visual cue revealing it",
          "Signifiers are only used in mobile apps",
          "Affordances only exist in dark mode",
        ],
        correctIndex: 1,
        explanation: "A card’s ability to be dragged is an affordance; the 6-dot drag handle and grab cursor are signifiers.",
      },
      {
        type: "scenario",
        question: "Users keep tapping a rounded gray badge labeled 'Usability' expecting it to filter the page, but nothing happens. What is this called?",
        options: [
          "Hick’s Law",
          "A false affordance",
          "Miller’s Law",
          "Optimistic UI",
        ],
        correctIndex: 1,
        explanation: "When a static element visually mimics a clickable button, it creates a false affordance and wastes clicks.",
      },
      {
        type: "practical",
        question: "Which styling mistake breaks link signifiers on a readable text page?",
        options: [
          "Underlining clickable inline links",
          "Underlining static headings purely for decoration",
          "Using subtle hover transitions on real buttons",
          "Setting pointer cursor on clickable cards",
        ],
        correctIndex: 1,
        explanation: "Underlines strongly signify hyperlinks—reserving them for actual links prevents confusing dead clicks.",
      },
      {
        type: "practical",
        question: "Why should essential signifiers never rely purely on hover states?",
        options: [
          "Touchscreens (phones and tablets) have no hover cursor before tapping",
          "Hover styles cannot change colors",
          "Hover increases bundle size dramatically",
          "Browsers removed `:hover` support",
        ],
        correctIndex: 0,
        explanation: "On mobile and tablet screens, interactive cues must be visible at rest so users know what can be tapped.",
      },
    ],
  },
  {
    id: "kc-015",
    code: "KC-015",
    slug: "feedback-interaction-states",
    title: "Feedback and Interaction States",
    category: "interaction",
    readMinutes: 7,
    summary: "Design all 6 essential control states so every interaction feels responsive and reliable.",
    definition:
      "Designing only the happy-path default screen leaves half the user experience unaddressed. Every interactive control—buttons, inputs, links, rows, and tabs—moves through distinct states that communicate responsiveness and prevent mistakes.",
    whyItMatters:
      "Missing interaction states make polished mockups feel stiff, broken, or unusable with a keyboard. Complete states confirm every touch instantaneously and keep edge cases calm.",
    example:
      "Stripe and Linear components craft crisp default, hover, focus-visible, pressed, loading, and disabled states across every button, row, and form input in their design systems.",
    commonMistakes: [
      "Removing browser focus outlines (`outline: none`) without providing a clear custom focus ring.",
      "Allowing users to click Submit repeatedly while a save request is already loading.",
      "Showing disabled buttons with no hint explaining *why* they are disabled.",
    ],
    lessonGroupLabel: "State",
    lessons: [
      {
        title: "1. Default State",
        explanation:
          "The resting appearance before anyone interacts. It should communicate its role clearly (primary, secondary, destructive, or subtle link) while maintaining comfortable contrast and clean visual balance.",
        whyItMatters:
          "The default state sets the baseline hierarchy of the whole screen before a single pointer moves.",
        realWorldExample:
          "GitHub’s distinct solid green 'Create pull request' button stands out immediately beside soft outlined secondary actions.",
        goodExample:
          "High-contrast primary button, crisp outlined secondary control, and quiet text link all clearly differentiated at rest.",
        badExample:
          "Every button looking faint gray like it might already be disabled even when fully clickable.",
        practicalApplication:
          "Verify contrast ratios (4.5:1 text, 3:1 control boundaries) on default states in both light and dark themes.",
      },
      {
        title: "2. Hover State",
        explanation:
          "Triggered when a desktop pointer glides over an interactive control. Use calm, brisk shifts—a subtle tint, slight shadow lift, underline reveal, or darker shade—within 120–150ms.",
        whyItMatters:
          "Hover immediately confirms 'yes, this responds to a click' right before the user presses down.",
        realWorldExample:
          "Linear rows gently brighten their surface fill on hover and reveal quick context actions quietly on the right.",
        goodExample:
          "Subtle background shift (`hover:bg-[#F7F7F7]`) or gentle `-translate-y-0.5` lift on interactive cards.",
        badExample:
          "Over-animated pulsing bounce or massive scale jump on hover that makes content jitter under the cursor.",
        practicalApplication:
          "Keep hover transitions crisp (`duration-150`) and purely additive—never hide essential mobile functionality solely behind hover.",
      },
      {
        title: "3. Focus-Visible State",
        explanation:
          "The clear ring or outline shown when navigating via keyboard (`Tab` / `Shift+Tab`). Using `:focus-visible` shows crisp focus rings for keyboard users without cluttering normal mouse clicks.",
        whyItMatters:
          "Without a visible focus indicator, keyboard and screen-magnifier users navigate completely blind across the page.",
        realWorldExample:
          "Modern accessible apps render crisp 2px offset focus rings matching their brand ink on every button, tab, link, and input.",
        goodExample:
          "`focus-visible:ring-2 focus-visible:ring-[#222] focus-visible:outline-none` clearly tracking every Tab press.",
        badExample:
          "Global `*:focus { outline: none }` removing all visual feedback for keyboard users.",
        practicalApplication:
          "Tab through every new modal and form before shipping. Confirm every interactive control lights up clearly in logical visual order.",
      },
      {
        title: "4. Active / Pressed State",
        explanation:
          "The brief tactile response during the exact split-second a control is clicked or tapped—like a slight scale press (`scale-[0.98]`) or momentarily deeper fill color.",
        whyItMatters:
          "Physical tactile feedback reassures users instantaneously that their tap landed cleanly, especially on mobile glass screens.",
        realWorldExample:
          "iOS buttons dim momentarily and tactile web buttons nudge down subtly on pointer-down, echoing physical hardware switches.",
        goodExample:
          "Brief crisp press (`active:scale-[0.98]`) confirming click contact immediately.",
        badExample:
          "Zero visual response when pressing down on a button, making taps feel dead or delayed.",
        practicalApplication:
          "Apply one shared lightweight press token across buttons and interactive tabs so the entire product shares cohesive physical feel.",
      },
      {
        title: "5. Loading State",
        explanation:
          "When an action waits on a network request, swap in a calm inline spinner or label change (e.g., 'Saving…') and temporarily block duplicate submits while keeping the button’s width steady.",
        whyItMatters:
          "Loading states prevent frustrating double-charges, duplicate records, and nervous rapid clicking.",
        realWorldExample:
          "Stripe Checkout smoothly fades its label to a quiet spinner inside the exact same button width while processing a payment.",
        goodExample:
          "Button locks with inline spinner + 'Sending…' while keeping layout dimensions completely stable.",
        badExample:
          "Button stays clickable with zero visual change while saving, letting users accidentally send three identical emails.",
        practicalApplication:
          "Guard every submit button with `isSubmitting` state. Keep fixed `min-width` or inline spinner alignment so buttons don’t jump horizontally when switching text.",
      },
      {
        title: "6. Disabled State",
        explanation:
          "Communicates clearly that a control is temporarily unavailable—using muted contrast and `cursor-not-allowed`—ideally paired with a short hint explaining how to unlock it.",
        whyItMatters:
          "Silent disabled buttons create dead ends where users stare wondering which required field or permission is missing.",
        realWorldExample:
          "Good checkout forms explain right beside a greyed 'Continue' button: 'Select a date range to continue.'",
        goodExample:
          "Muted disabled button paired cleanly with inline validation or a concise line explaining what unlocks it.",
        badExample:
          "A greyed-out 'Save' button at the bottom of a long form with zero explanation anywhere on screen.",
        practicalApplication:
          "Prefer enabling Submit and showing clear inline validation on click for complex forms, or pair disabled buttons with an obvious nearby reason.",
      },
    ],
    checklist: [
      "Are default, hover, focus-visible, active, loading, and disabled states all accounted for?",
      "Is `:focus-visible` unmistakably clear for keyboard navigation?",
      "Do loading buttons prevent duplicate submissions without shifting width?",
      "Do disabled controls explain how to enable them when non-obvious?",
    ],
    takeaway: "Complete interaction states turn static mockups into products that feel alive, responsive, and reliable.",
    comparison: {
      badTitle: "Static one-state UI",
      badCaption: "Controls feel unresponsive with no hover, focus, or pressed cue.",
      goodTitle: "Complete states",
      goodCaption: "Rest, hover, focus, and loading states respond unmistakably.",
      kind: "feedback",
    },
    quiz: [
      {
        type: "concept",
        question: "Why is `:focus-visible` often preferred over always hiding outlines with `outline: none`?",
        options: [
          "It disables keyboard navigation altogether",
          "It displays crisp focus rings for keyboard users without cluttering normal mouse clicks",
          "It automatically submits forms on Tab",
          "It hides disabled buttons",
        ],
        correctIndex: 1,
        explanation: "`:focus-visible` preserves essential keyboard visibility while keeping pointer aesthetics clean.",
      },
      {
        type: "scenario",
        question: "A user clicks 'Send review' twice on slow Wi-Fi and creates two duplicate reviews. Which state fix prevents this?",
        options: [
          "Hover state",
          "Loading state that shows a spinner and disables repeat clicks until saving finishes",
          "Active state only",
          "Removing the button border",
        ],
        correctIndex: 1,
        explanation: "A proper loading state confirms work is in progress and guards against accidental duplicate submissions.",
      },
      {
        type: "practical",
        question: "A user stares at a greyed-out 'Continue' button at the bottom of a form wondering why it won’t work. What fixes this best?",
        options: [
          "Keep it grey with no message so users figure it out",
          "Show a short clear note stating what is missing—or keep it clickable and display inline validation",
          "Make the disabled button darker black",
          "Delete the button until the form is complete",
        ],
        correctIndex: 1,
        explanation: "Always make the requirement to proceed obvious rather than stranding users with a silent disabled control.",
      },
      {
        type: "concept",
        question: "Which state gives immediate split-second tactile confirmation right as a finger taps a button?",
        options: ["Disabled", "Active / Pressed", "Default", "Hover"],
        correctIndex: 1,
        explanation: "The active/pressed state provides crisp instant acknowledgment during click or touch contact.",
      },
    ],
  },
]
