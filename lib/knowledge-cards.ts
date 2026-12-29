export type KnowledgeCategoryId =
  | "usability"
  | "visual"
  | "interaction"
  | "accessibility"
  | "ia"
  | "research"

export type KnowledgeCategory = {
  id: KnowledgeCategoryId
  label: string
  shortLabel: string
  description: string
  accent: string
  tint: string
}

export type KnowledgeCard = {
  id: string
  code: string
  slug: string
  title: string
  category: KnowledgeCategoryId
  readMinutes: number
  summary: string
  definition: string
  example: string
  checklist: string[]
  takeaway: string
  comparison: {
    badTitle: string
    badCaption: string
    goodTitle: string
    goodCaption: string
    kind:
      | "target-size"
      | "choices"
      | "status"
      | "error-prevention"
      | "undo"
      | "consistency"
      | "heuristics"
      | "gestalt"
      | "hierarchy"
      | "contrast"
      | "alignment"
      | "balance"
      | "familiarity"
      | "affordance"
      | "feedback"
      | "wcag"
      | "keyboard"
      | "screen-reader"
      | "inclusive"
      | "miller"
      | "disclosure"
      | "cognitive-load"
      | "navigation"
      | "content-hierarchy"
      | "mental-model"
      | "journey"
      | "bias"
      | "ucd"
      | "design-thinking"
  }
  quiz: {
    question: string
    options: [string, string, string]
    correctIndex: 0 | 1 | 2
    explanation: string
  }
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  {
    id: "usability",
    label: "Usability Heuristics",
    shortLabel: "Usability",
    description: "Core rules for evaluating how clearly and reliably an interface works.",
    accent: "#2563EB",
    tint: "#EFF6FF",
  },
  {
    id: "visual",
    label: "Visual Design Principles",
    shortLabel: "Visual Design",
    description: "Hierarchy, spacing, grouping, and contrast that guide attention effortlessly.",
    accent: "#7C3AED",
    tint: "#F5F3FF",
  },
  {
    id: "interaction",
    label: "Interaction Design",
    shortLabel: "Interaction",
    description: "Laws that shape target sizing, choices, signifiers, and responsive feedback.",
    accent: "#FF385C",
    tint: "#FFF1F3",
  },
  {
    id: "accessibility",
    label: "Accessibility & Inclusion",
    shortLabel: "Accessibility",
    description: "Designing interfaces everyone can perceive, operate, and understand.",
    accent: "#059669",
    tint: "#ECFDF5",
  },
  {
    id: "ia",
    label: "Information Architecture",
    shortLabel: "Info Architecture",
    description: "Structuring content and flows so people find what they need with less effort.",
    accent: "#D97706",
    tint: "#FFFBEB",
  },
  {
    id: "research",
    label: "UX Research & Psychology",
    shortLabel: "Research",
    description: "How people think, decide, expect, and move through product journeys.",
    accent: "#0891B2",
    tint: "#ECFEFF",
  },
]

export const KNOWLEDGE_CATEGORY_MAP = Object.fromEntries(
  KNOWLEDGE_CATEGORIES.map((item) => [item.id, item]),
) as Record<KnowledgeCategoryId, KnowledgeCategory>

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  // Usability Heuristics
  {
    id: "kc-001",
    code: "KC-001",
    slug: "nielsens-10-heuristics",
    title: "Nielsen’s 10 Usability Heuristics",
    category: "usability",
    readMinutes: 4,
    summary: "Ten broad rules of thumb for spotting usability issues during a design review.",
    definition:
      "Jakob Nielsen’s 10 heuristics are practical principles—like clear status, real-world language, error prevention, and user freedom—used to evaluate interfaces quickly without waiting for a full usability study.",
    example:
      "During a checkout review, checking each screen against the 10 heuristics catches missing progress indicators, vague error messages, and irreversible actions before engineering begins.",
    checklist: [
      "Does the interface clearly show what is happening right now?",
      "Does copy use the customer’s everyday language rather than internal jargon?",
      "Can users recover easily if they click the wrong button?",
      "Are common actions consistent across every screen?",
    ],
    takeaway: "Walk through each flow with the 10 heuristics to catch high-impact friction early.",
    comparison: {
      badTitle: "Vague jargon & no recovery",
      badCaption: "Generic error codes leave people stuck with no clear next step.",
      goodTitle: "Clear guidance & recovery",
      goodCaption: "Plain language explains what happened and offers a direct fix.",
      kind: "heuristics",
    },
    quiz: {
      question: "What is the main value of Nielsen’s 10 heuristics in peer reviews?",
      options: [
        "They guarantee zero bugs after launch",
        "They give reviewers a fast shared lens for spotting usability gaps",
        "They replace all user interviews and testing",
      ],
      correctIndex: 1,
      explanation: "Heuristics are rules of thumb that help teams catch common usability problems systematically before testing with real users.",
    },
  },
  {
    id: "kc-002",
    code: "KC-002",
    slug: "visibility-of-system-status",
    title: "Visibility of System Status",
    category: "usability",
    readMinutes: 2,
    summary: "Always keep users informed about what is going on within a reasonable time.",
    definition:
      "Users should never wonder whether an action worked, failed, or is still running. Timely feedback—loading indicators, saved timestamps, step progress, and confirmations—builds trust.",
    example:
      "When uploading a large design asset, show a progress bar and clear completion message instead of leaving a button frozen with no change.",
    checklist: [
      "Do async actions show immediate pending or loading feedback?",
      "Are success and failure states clearly communicated after saving?",
      "Can users tell which step they are on in multi-step flows?",
      "Is empty vs. loading data clearly distinguished?",
    ],
    takeaway: "Never leave users guessing whether their click or save actually worked.",
    comparison: {
      badTitle: "Silent action",
      badCaption: "Nothing visibly changes while saving, inviting repeated clicks.",
      goodTitle: "Clear live state",
      goodCaption: "Inline progress and confirmation show the exact current status.",
      kind: "status",
    },
    quiz: {
      question: "Which state best demonstrates Visibility of System Status?",
      options: [
        "Disabling a button silently with no explanation",
        "Showing a saving indicator followed by a clear saved confirmation",
        "Redirecting users after a long blank screen",
      ],
      correctIndex: 1,
      explanation: "Timely, visible status updates reassure people that the system received their action and completed it.",
    },
  },
  {
    id: "kc-003",
    code: "KC-003",
    slug: "error-prevention",
    title: "Error Prevention",
    category: "usability",
    readMinutes: 2,
    summary: "Design flows that prevent mistakes before an error message is ever needed.",
    definition:
      "Even good error messages are inferior to a design that stops errors from happening in the first place. Use sensible defaults, clear constraints, inline hints, and confirmation steps for destructive actions.",
    example:
      "Instead of letting someone pick an end date earlier than the start date and failing on submit, disable invalid dates right inside the date picker.",
    checklist: [
      "Are invalid inputs prevented or constrained before submission?",
      "Do destructive actions require deliberate confirmation?",
      "Are helpful format hints shown upfront rather than only after failure?",
      "Can default values reduce manual typing mistakes?",
    ],
    takeaway: "Prevent predictable slips upfront instead of relying on post-submit error alerts.",
    comparison: {
      badTitle: "Unguarded delete",
      badCaption: "A single accidental click permanently removes important work.",
      goodTitle: "Protected confirmation",
      goodCaption: "A clear safeguard explains the impact before deleting.",
      kind: "error-prevention",
    },
    quiz: {
      question: "Which approach is strongest for preventing user errors?",
      options: [
        "Displaying a red alert banner after the user submits bad data",
        "Constraining inputs and asking for confirmation on risky actions",
        "Writing a longer FAQ explaining common mistakes",
      ],
      correctIndex: 1,
      explanation: "Stopping errors through constraints, smart defaults, and confirmation dialogs is far smoother than recovering from them afterward.",
    },
  },
  {
    id: "kc-004",
    code: "KC-004",
    slug: "user-control-and-freedom",
    title: "User Control and Freedom",
    category: "usability",
    readMinutes: 2,
    summary: "Give people an obvious emergency exit, undo, or cancel path everywhere.",
    definition:
      "Users frequently choose features by mistake or change their mind mid-flow. Clear Cancel buttons, Back links, Escape-to-close modals, and Undo actions keep them feeling safe to explore.",
    example:
      "When someone archives an item, show a brief confirmation with an Undo action so they can reverse a slip in one click.",
    checklist: [
      "Can every modal, drawer, and multi-step flow be exited cleanly?",
      "Is there a clear Undo or restore path for reversible actions?",
      "Does closing a form warn or preserve work if edits would be lost?",
      "Do Back and Cancel behave predictably?",
    ],
    takeaway: "Make exiting, going back, and undoing effortless in every flow.",
    comparison: {
      badTitle: "Dead-end modal",
      badCaption: "No close or cancel option forces users to complete or refresh.",
      goodTitle: "Clear escape & undo",
      goodCaption: "Visible Cancel, Close, and Undo keep users in control.",
      kind: "undo",
    },
    quiz: {
      question: "Why is an Undo option valuable even when a task is low risk?",
      options: [
        "It increases page length for visual balance",
        "It lets people act confidently without fear of irreversible mistakes",
        "It removes the need for clear button labels",
      ],
      correctIndex: 1,
      explanation: "Providing an easy escape or Undo builds confidence and reduces hesitation during everyday workflows.",
    },
  },
  {
    id: "kc-005",
    code: "KC-005",
    slug: "consistency-and-standards",
    title: "Consistency and Standards",
    category: "usability",
    readMinutes: 2,
    summary: "Keep labels, icons, and patterns uniform across screens and flows.",
    definition:
      "Internal consistency means the same action looks, sounds, and sits in the same place everywhere in your product. External consistency aligns with familiar platform conventions.",
    example:
      "If primary actions always sit at the bottom right of dialogs and use the same verb (for example, 'Save'), users never pause to re-learn each screen.",
    checklist: [
      "Do identical actions use the same label and icon across screens?",
      "Are button positions and primary/secondary styles predictable?",
      "Do links, buttons, and inputs match existing component patterns?",
      "Are platform conventions respected for common icons and shortcuts?",
    ],
    takeaway: "Reuse familiar patterns and wording so users never have to decode the same control twice.",
    comparison: {
      badTitle: "Mixed button patterns",
      badCaption: "Inconsistent verbs, styles, and positions slow every task.",
      goodTitle: "Predictable controls",
      goodCaption: "Shared hierarchy and consistent placement build instant fluency.",
      kind: "consistency",
    },
    quiz: {
      question: "What happens when the same action is labeled 'Remove', 'Trash', and 'Clear' on different pages?",
      options: [
        "It makes the interface feel more creative",
        "Users pause to wonder if the actions do different things",
        "It speeds up first-time onboarding",
      ],
      correctIndex: 1,
      explanation: "Inconsistent terminology creates doubt—people expect different words to mean different behaviors.",
    },
  },

  // Visual Design Principles
  {
    id: "kc-006",
    code: "KC-006",
    slug: "gestalt-principles",
    title: "Gestalt Principles",
    category: "visual",
    readMinutes: 3,
    summary: "Use proximity, similarity, and enclosure so people instantly see what belongs together.",
    definition:
      "Gestalt principles explain how our brain automatically groups visual elements. Placing related items close together (Proximity) and styling peers alike (Similarity) reduces the need for heavy borders.",
    example:
      "Keep a form label closer to its own input than to the previous field so users scan each label–input pair effortlessly.",
    checklist: [
      "Are related elements spaced noticeably closer than unrelated groups?",
      "Do similar controls share the same visual style?",
      "Is whitespace doing the grouping work before reaching for extra boxes?",
      "Can you tell which label belongs to each input at a glance?",
    ],
    takeaway: "Group related content through proximity and shared styling before adding borders.",
    comparison: {
      badTitle: "Equal, ambiguous spacing",
      badCaption: "Labels float equidistant from fields, breaking visual grouping.",
      goodTitle: "Clear proximity",
      goodCaption: "Tight pairing links every label directly to its field.",
      kind: "gestalt",
    },
    quiz: {
      question: "Which spacing tweak improves a form under Gestalt’s Law of Proximity?",
      options: [
        "Make every vertical gap exactly the same size",
        "Place each label closer to its input than to the field above it",
        "Put a thick border around every individual word",
      ],
      correctIndex: 1,
      explanation: "Our eyes assume closer elements belong together, so tighter label-to-input spacing eliminates scanning errors.",
    },
  },
  {
    id: "kc-007",
    code: "KC-007",
    slug: "visual-hierarchy",
    title: "Visual Hierarchy",
    category: "visual",
    readMinutes: 3,
    summary: "Arrange size, weight, and contrast so the eye reads in the right order.",
    definition:
      "Visual hierarchy establishes what matters most on a screen. When heading, supporting text, metadata, and primary actions have clear contrast in scale and weight, people can scan a page in seconds.",
    example:
      "On a review card, lead with a bold title, follow with quiet project metadata, and reserve bright accent color strictly for the main call to action.",
    checklist: [
      "Is the single most important element immediately obvious in 2 seconds?",
      "Are headings, body copy, and captions clearly differentiated?",
      "Are competing bold elements fighting for attention?",
      "Does the primary CTA stand out clearly from secondary actions?",
    ],
    takeaway: "If everything shouts for attention, nothing stands out—establish one clear focal point.",
    comparison: {
      badTitle: "Flat equal weight",
      badCaption: "Title, metadata, and actions blend into one uniform block.",
      goodTitle: "Guided scan path",
      goodCaption: "Scale, weight, and quiet muted text lead the eye naturally.",
      kind: "hierarchy",
    },
    quiz: {
      question: "What is the quickest sign of weak visual hierarchy?",
      options: [
        "One prominent heading above smaller body copy",
        "Multiple elements competing at the exact same size, weight, and color",
        "Generous whitespace between sections",
      ],
      correctIndex: 1,
      explanation: "When everything looks equally important, users have to read every word just to understand what to do first.",
    },
  },
  {
    id: "kc-008",
    code: "KC-008",
    slug: "contrast",
    title: "Contrast",
    category: "visual",
    readMinutes: 2,
    summary: "Use deliberate differences in value, size, and color to sharpen meaning.",
    definition:
      "Contrast separates foreground from background, active from inactive, and primary from secondary. Strong contrast improves both aesthetic clarity and legibility across lighting conditions.",
    example:
      "Pair dark charcoal headings against a crisp neutral surface while reserving muted gray strictly for supporting metadata that remains comfortably readable.",
    checklist: [
      "Is body text sharply distinct from its background surface?",
      "Do primary actions clearly stand apart from secondary buttons?",
      "Are active tabs or selected states unmistakably different from unselected ones?",
      "Does contrast hold up in both light and dark modes?",
    ],
    takeaway: "Make key differences unmistakable in lightness, scale, or weight—not subtle tints.",
    comparison: {
      badTitle: "Low contrast",
      badCaption: "Pale gray copy and faint buttons strain the eye.",
      goodTitle: "Crisp contrast",
      goodCaption: "High legibility separates headings, body copy, and actions cleanly.",
      kind: "contrast",
    },
    quiz: {
      question: "Where should strong contrast appear first on a screen?",
      options: [
        "On decorative background patterns",
        "Between primary text/actions and their background surfaces",
        "Only inside footer copyright notices",
      ],
      correctIndex: 1,
      explanation: "Strong contrast on core content and actions makes the interface effortless to read and navigate.",
    },
  },
  {
    id: "kc-009",
    code: "KC-009",
    slug: "alignment",
    title: "Alignment",
    category: "visual",
    readMinutes: 2,
    summary: "Anchor elements along shared axes to create calm, intentional order.",
    definition:
      "Strong alignment connects elements visually even when they are separated by whitespace. Shared left edges, baselines, and grid columns make layouts feel cohesive and easier to scan.",
    example:
      "Align page titles, filter bars, and card edges along the same left vertical axis so the user’s eye travels smoothly straight down the page.",
    checklist: [
      "Do titles, descriptions, and cards share a consistent left edge?",
      "Are icons vertically centered with adjacent text labels?",
      "Are numeric values aligned consistently in columns?",
      "Are there any slightly shifted elements breaking the grid?",
    ],
    takeaway: "Line elements up on shared grid edges so screens feel calm and effortless to scan.",
    comparison: {
      badTitle: "Drifting edges",
      badCaption: "Subtle offsets make simple content feel cluttered and restless.",
      goodTitle: "Clean shared axis",
      goodCaption: "Unified left alignment brings immediate structure and rhythm.",
      kind: "alignment",
    },
    quiz: {
      question: "Why does consistent left alignment improve reading speed?",
      options: [
        "It reduces the number of words on the page",
        "The eye returns to the same predictable starting edge for every line",
        "It hides secondary metadata automatically",
      ],
      correctIndex: 1,
      explanation: "A consistent anchor edge eliminates eye hunting between lines and sections.",
    },
  },
  {
    id: "kc-010",
    code: "KC-010",
    slug: "balance-and-proportion",
    title: "Balance and Proportion",
    category: "visual",
    readMinutes: 2,
    summary: "Distribute visual weight and padding evenly so layouts feel stable.",
    definition:
      "Visual balance ensures one side of a screen doesn’t feel awkwardly heavy or cramped while the other feels empty. Consistent outer-to-inner padding proportions keep cards harmonious.",
    example:
      "Give a container equal left and right padding, and make sure a heavy sidebar chart is balanced by meaningful content rather than an empty void.",
    checklist: [
      "Are outer container paddings at least as generous as inner gaps?",
      "Do left and right margins feel even across cards and columns?",
      "Is visual weight distributed purposefully across split columns?",
      "Do headings feel proportional to the cards beneath them?",
    ],
    takeaway: "Balance visual weight and keep outer padding at least as generous as internal gaps.",
    comparison: {
      badTitle: "Lopsided weight",
      badCaption: "Cramped padding and uneven columns create visual tension.",
      goodTitle: "Harmonious proportion",
      goodCaption: "Even padding and balanced widths keep the screen grounded.",
      kind: "balance",
    },
    quiz: {
      question: "What padding ratio generally keeps cards feeling crisp and balanced?",
      options: [
        "Inner gaps much larger than outer card padding",
        "Outer container padding equal to or larger than inner child spacing",
        "Zero outer padding so text touches the border",
      ],
      correctIndex: 1,
      explanation: "Keeping outer padding >= inner gaps reinforces grouping and gives content room to breathe.",
    },
  },

  // Interaction Design
  {
    id: "kc-011",
    code: "KC-011",
    slug: "fitts-law",
    title: "Fitts’s Law",
    category: "interaction",
    readMinutes: 3,
    summary: "Make important actions larger and closer so they are faster to reach.",
    definition:
      "Fitts’s Law states that the time to reach a target depends on its distance and size. Larger, well-spaced targets located close to the user’s focus are dramatically faster and less error-prone to click or tap.",
    example:
      "A primary CTA should be sufficiently large and easy to reach rather than tucked away as a tiny text link beside competing secondary controls.",
    checklist: [
      "Are clickable and touch targets large enough (40–44px height)?",
      "Are important actions positioned close to where the user is working?",
      "Is there enough spacing between destructive and safe actions?",
      "Are primary actions visually prominent and easy to hit?",
    ],
    takeaway: "Make important actions easy to find, generously sized, and comfortable to tap.",
    comparison: {
      badTitle: "Small, distant buttons",
      badCaption: "Tiny cramped links increase miss-clicks and slow completion.",
      goodTitle: "Clear, accessible targets",
      goodCaption: "Generous hit areas placed near the task feel effortless.",
      kind: "target-size",
    },
    quiz: {
      question: "Which button is generally easier for users to interact with?",
      options: [
        "A small button placed far away",
        "A larger button placed closer to the user",
        "A button with no visual distinction",
      ],
      correctIndex: 1,
      explanation: "By Fitts’s Law, bigger targets at shorter distances minimize both travel time and pointer errors.",
    },
  },
  {
    id: "kc-012",
    code: "KC-012",
    slug: "hicks-law",
    title: "Hick’s Law",
    category: "interaction",
    readMinutes: 3,
    summary: "Fewer, clearer choices help users make decisions faster and with less stress.",
    definition:
      "Hick’s Law explains that decision time increases with the number and complexity of choices. Grouping options, highlighting a recommended path, and deferring secondary settings speed up every flow.",
    example:
      "Instead of presenting 8 equal-weight action buttons on a header, surface 1 primary action and move secondary tasks into a tidy menu.",
    checklist: [
      "Are too many equal-weight choices competing at once?",
      "Can less frequent actions move behind a menu or disclosure?",
      "Is one recommended or primary path clearly highlighted?",
      "Are long option lists logically categorized?",
    ],
    takeaway: "Simplify choices at each decision point so people move forward confidently.",
    comparison: {
      badTitle: "Option overload",
      badCaption: "Too many competing buttons stall quick decision-making.",
      goodTitle: "Focused primary path",
      goodCaption: "One clear action with secondary controls neatly tucked away.",
      kind: "choices",
    },
    quiz: {
      question: "How can you apply Hick’s Law to a crowded toolbar?",
      options: [
        "Make every button smaller so more fit on one line",
        "Highlight the 1–2 core actions and group secondary options in a menu",
        "Remove all labels and keep only icons",
      ],
      correctIndex: 1,
      explanation: "Reducing visible equal-weight options lowers cognitive friction and speeds up selection.",
    },
  },
  {
    id: "kc-013",
    code: "KC-013",
    slug: "jakobs-law",
    title: "Jakob’s Law",
    category: "interaction",
    readMinutes: 2,
    summary: "Users spend most of their time on other products—lean into familiar conventions.",
    definition:
      "Jakob’s Law notes that users expect your app to work the same way as other well-known apps they already use every day. Familiar navigation, search, and form patterns cut the learning curve.",
    example:
      "Keep profile menus in the bottom-left or top-right, search bars clearly labeled with a magnifying glass, and settings behind a gear icon.",
    checklist: [
      "Does navigation sit where returning web users expect to find it?",
      "Do standard icons (search, close, bookmark, menu) match universal meanings?",
      "Are you reinventing a familiar pattern without a strong user benefit?",
      "Do keyboard shortcuts like Escape and Enter behave normally?",
    ],
    takeaway: "Save novelty for your core value—use familiar patterns for standard navigation.",
    comparison: {
      badTitle: "Unfamiliar layout",
      badCaption: "Unexpected icon meanings and hidden navigation force re-learning.",
      goodTitle: "Recognizable structure",
      goodCaption: "Standard search, menu, and close cues feel intuitive instantly.",
      kind: "familiarity",
    },
    quiz: {
      question: "When should you break a well-known UI convention?",
      options: [
        "Whenever you want the product to look different",
        "Only when testing proves the new pattern meaningfully improves the task",
        "On every onboarding screen to surprise users",
      ],
      correctIndex: 1,
      explanation: "Familiarity lowers learning cost; break conventions only when there is clear, proven user value.",
    },
  },
  {
    id: "kc-014",
    code: "KC-014",
    slug: "affordances",
    title: "Affordances & Signifiers",
    category: "interaction",
    readMinutes: 2,
    summary: "Make interactive controls look unmistakably clickable, draggable, or editable.",
    definition:
      "An affordance is what an element lets you do; a signifier is the visual cue that reveals it. Hover states, subtle borders, underline cues, and cursor hints tell users what responds to interaction.",
    example:
      "Style clickable links differently from static labels and give draggable cards a clear grab cursor or drag handle hint.",
    checklist: [
      "Can users tell what is clickable without hovering blindly?",
      "Do static labels avoid looking like buttons or pills?",
      "Are interactive inputs clearly separated from read-only text?",
      "Do disabled controls clearly look unavailable?",
    ],
    takeaway: "Every interactive control should visually signal how it can be used.",
    comparison: {
      badTitle: "Flat, ambiguous cues",
      badCaption: "Plain text hides clickable actions while static badges look tappable.",
      goodTitle: "Honest signifiers",
      goodCaption: "Buttons look pressable and metadata stays clean unboxed text.",
      kind: "affordance",
    },
    quiz: {
      question: "Which cue is a strong signifier for a draggable card?",
      options: [
        "Using the exact same text cursor and flat appearance as paragraphs",
        "Showing a grab cursor and clear lift/drop target feedback",
        "Hiding drag behavior in a separate help page",
      ],
      correctIndex: 1,
      explanation: "Visual and cursor cues signal that an element can be moved and show where it will land.",
    },
  },
  {
    id: "kc-015",
    code: "KC-015",
    slug: "feedback-interaction-states",
    title: "Feedback and Interaction States",
    category: "interaction",
    readMinutes: 2,
    summary: "Design hover, focus, active, loading, and disabled states for every control.",
    definition:
      "Good UI doesn’t stop at the default state. Designing complete interaction states confirms every user action within ~150ms, making the product feel crisp, responsive, and reliable.",
    example:
      "When a user hovers a card, subtly lift it; when focused by keyboard, show a crisp focus ring; when pressed, give brief tactile feedback.",
    checklist: [
      "Do buttons define hover, active, focus-visible, loading, and disabled states?",
      "Do transitions feel brisk and calm rather than sluggish?",
      "Does submitting a form prevent accidental double-submission?",
      "Is focus clearly visible for keyboard navigation?",
    ],
    takeaway: "Review every state—default, hover, focus, loading, empty, and error—not just the happy path.",
    comparison: {
      badTitle: "Static one-state UI",
      badCaption: "Controls feel unresponsive with no hover, focus, or pressed cue.",
      goodTitle: "Complete states",
      goodCaption: "Rest, hover, focus, and loading states respond unmistakably.",
      kind: "feedback",
    },
    quiz: {
      question: "Which state is most often missed during design reviews?",
      options: [
        "The default resting state",
        "Focus-visible, loading, and empty/error states",
        "The primary brand logo",
      ],
      correctIndex: 1,
      explanation: "Reviewing non-default states prevents jarring surprises in real-world usage and keyboard flows.",
    },
  },

  // Accessibility & Inclusion
  {
    id: "kc-016",
    code: "KC-016",
    slug: "wcag-principles",
    title: "WCAG Principles (POUR)",
    category: "accessibility",
    readMinutes: 3,
    summary: "Ensure every screen is Perceivable, Operable, Understandable, and Robust.",
    definition:
      "WCAG organizes web accessibility around four pillars: users must be able to perceive content, operate every control, understand how it works, and rely on it across assistive technologies.",
    example:
      "Pairing an icon with text (Perceivable), supporting Tab/Enter (Operable), writing plain error messages (Understandable), and using semantic HTML (Robust).",
    checklist: [
      "Can information be perceived without relying on color or audio alone?",
      "Can every flow be operated using only a keyboard?",
      "Are instructions, labels, and errors easy to understand?",
      "Are native semantic elements used (buttons, links, headings, labels)?",
    ],
    takeaway: "Quickly test Perceivable, Operable, Understandable, and Robust on every major flow.",
    comparison: {
      badTitle: "Color-only status",
      badCaption: "A lone colored dot conveys meaning that some users cannot perceive.",
      goodTitle: "Icon + clear text",
      goodCaption: "Dual-coded cues communicate status to everyone equally.",
      kind: "wcag",
    },
    quiz: {
      question: "What do the four letters in POUR stand for?",
      options: [
        "Fast, Open, Useful, Responsive",
        "Perceivable, Operable, Understandable, Robust",
        "Primary, Optional, Unified, Reliable",
      ],
      correctIndex: 1,
      explanation: "POUR is the foundation of WCAG: content must be perceivable, operable, understandable, and robust.",
    },
  },
  {
    id: "kc-017",
    code: "KC-017",
    slug: "colour-contrast",
    title: "Colour Contrast",
    category: "accessibility",
    readMinutes: 2,
    summary: "Meet WCAG AA ratios (4.5:1 body text, 3:1 large text and UI controls).",
    definition:
      "Adequate foreground-to-background contrast ensures text stays legible for people with low vision, color blindness, or glare on mobile screens.",
    example:
      "Avoid light gray placeholders used as body copy; choose darker secondary grays that still pass 4.5:1 on both white and dark surfaces.",
    checklist: [
      "Does normal text (<18px) achieve at least 4.5:1 contrast?",
      "Do large headings and key UI boundaries achieve at least 3:1 contrast?",
      "Is text placed over images protected by a clean scrim or solid backing?",
      "Do both light and dark modes maintain comfortable contrast?",
    ],
    takeaway: "Never sacrifice readability for aesthetics—verify 4.5:1 on body and metadata text.",
    comparison: {
      badTitle: "Fails contrast (2.1:1)",
      badCaption: "Washed-out text disappears for many readers and bright screens.",
      goodTitle: "Passes AA (7.2:1)",
      goodCaption: "Rich text against a clean surface remains crisp everywhere.",
      kind: "contrast",
    },
    quiz: {
      question: "What is the minimum WCAG AA contrast ratio for normal body text?",
      options: ["2.0:1", "4.5:1", "1.5:1"],
      correctIndex: 1,
      explanation: "WCAG AA requires at least 4.5:1 for normal text and 3:1 for large text and essential UI components.",
    },
  },
  {
    id: "kc-018",
    code: "KC-018",
    slug: "keyboard-navigation",
    title: "Keyboard Navigation",
    category: "accessibility",
    readMinutes: 2,
    summary: "Every interactive element must be reachable, visible, and usable with a keyboard.",
    definition:
      "Many users navigate exclusively via Tab, Shift+Tab, Enter, Space, arrow keys, and Escape. Logical focus order and unmistakable focus rings make keyboards just as fast as mice.",
    example:
      "When a dialog opens, move focus inside it, allow Escape to dismiss it, and keep focus rings clearly visible on every button and input.",
    checklist: [
      "Can you complete the core task using only Tab, Enter, and Escape?",
      "Does focus follow a logical visual reading order?",
      "Are focus outlines clearly visible and never removed without replacement?",
      "Do modals and menus close cleanly when pressing Escape?",
    ],
    takeaway: "Try navigating a review flow with Tab and Escape—every stuck state is a real barrier.",
    comparison: {
      badTitle: "Hidden focus",
      badCaption: "Removed outlines leave keyboard users guessing where they are.",
      goodTitle: "Clear focus ring",
      goodCaption: "High-contrast ring tracks every Tab step unmistakably.",
      kind: "keyboard",
    },
    quiz: {
      question: "Which key should reliably close an open modal or dialog?",
      options: ["Shift", "Escape", "Backspace"],
      correctIndex: 1,
      explanation: "Pressing Escape is the universal expected shortcut for dismissing modals, popovers, and menus.",
    },
  },
  {
    id: "kc-019",
    code: "KC-019",
    slug: "screen-reader-accessibility",
    title: "Screen Reader Accessibility",
    category: "accessibility",
    readMinutes: 3,
    summary: "Write clear labels, semantic headings, and meaningful alt text for non-visual browsing.",
    definition:
      "Screen readers rely on the DOM structure rather than pixels. Semantic `<button>`, `<a>`, `<label>`, ordered headings, and descriptive `aria-label` attributes on icon-only buttons convey intent accurately.",
    example:
      "An icon-only bookmark button needs `aria-label='Bookmark Fitts’s Law'` and `aria-pressed={saved}` so screen readers announce both what it does and its current state.",
    checklist: [
      "Do icon-only buttons include descriptive aria-labels?",
      "Are form inputs connected to real visible labels?",
      "Do headings progress logically (H1 → H2 → H3) without skipping levels?",
      "Do meaningful images have concise alt text (and decorative ones use aria-hidden)?",
    ],
    takeaway: "Label every control for meaning, not appearance, so it reads aloud clearly.",
    comparison: {
      badTitle: "Unlabeled icon button",
      badCaption: "Announced only as 'button', giving no clue what it triggers.",
      goodTitle: "Accessible label + state",
      goodCaption: "Announced clearly as 'Bookmark card, toggle button, pressed'.",
      kind: "screen-reader",
    },
    quiz: {
      question: "What does a screen reader need on an icon-only Close (×) button?",
      options: [
        "Nothing—it can read the SVG path visually",
        "An accessible name such as aria-label='Close'",
        "A larger font size inside an empty span",
      ],
      correctIndex: 1,
      explanation: "Without an accessible name, icon-only controls are announced generically with no indication of purpose.",
    },
  },
  {
    id: "kc-020",
    code: "KC-020",
    slug: "inclusive-design",
    title: "Inclusive Design",
    category: "accessibility",
    readMinutes: 3,
    summary: "Design flexible experiences that adapt to diverse abilities, contexts, and languages.",
    definition:
      "Inclusive design recognizes that human abilities vary permanently, temporarily, and situationally—from bright sunlight and one-handed mobile use to reduced motion preferences and varied reading fluency.",
    example:
      "Respect `prefers-reduced-motion` for animations, allow text expansion for longer translations, and avoid overly technical jargon.",
    checklist: [
      "Does the layout stay intact if translated labels are 30–40% longer?",
      "Do animations respect prefers-reduced-motion settings?",
      "Is the experience comfortable one-handed on smaller viewports?",
      "Is language clear, plain, and free of needless idioms?",
    ],
    takeaway: "Designing for edge contexts—motion sensitivity, glare, long text—makes UX better for everyone.",
    comparison: {
      badTitle: "Rigid fixed layout",
      badCaption: "Longer names or translated labels clip and break controls.",
      goodTitle: "Resilient spacing",
      goodCaption: "Flexible widths and clean truncation adapt gracefully.",
      kind: "inclusive",
    },
    quiz: {
      question: "Which example reflects a situational limitation?",
      options: [
        "A preference for blue over green",
        "Reading a phone screen one-handed in bright sunlight",
        "Owning a larger desktop monitor",
      ],
      correctIndex: 1,
      explanation: "Inclusive design accounts for temporary and situational barriers—like glare, noise, or one-handed use.",
    },
  },

  // Information Architecture
  {
    id: "kc-021",
    code: "KC-021",
    slug: "millers-law",
    title: "Miller’s Law",
    category: "ia",
    readMinutes: 2,
    summary: "Chunk complex information into small, memorable groups of 3–7 items.",
    definition:
      "Short-term working memory holds only a limited number of chunks at once. Organizing content into clear sections, concise bullets, and formatted numbers helps people absorb complex details without fatigue.",
    example:
      "Group a long review form into short chunks—Basic details, Links, and Reviewers—instead of presenting 14 flat fields in a single wall.",
    checklist: [
      "Are long lists or navigation menus broken into digestible groups?",
      "Are multi-part codes, phone numbers, or dates visually chunked?",
      "Does each card show only the key details needed to decide?",
      "Can people scan groups without memorizing earlier sections?",
    ],
    takeaway: "Chunk dense information into short, labeled groups so readers can scan at ease.",
    comparison: {
      badTitle: "Unchunked wall",
      badCaption: "A long unbroken string of items overloads working memory.",
      goodTitle: "Digestible chunks",
      goodCaption: "Short grouped sections let the eye scan effortlessly.",
      kind: "miller",
    },
    quiz: {
      question: "What is the best practical takeaway from Miller’s Law for UI design?",
      options: [
        "Never put more than 7 words on an entire page",
        "Organize information into smaller, meaningful chunks to reduce memory strain",
        "Use random colors to separate unrelated items",
      ],
      correctIndex: 1,
      explanation: "Chunking helps people process larger sets of information comfortably without losing track.",
    },
  },
  {
    id: "kc-022",
    code: "KC-022",
    slug: "progressive-disclosure",
    title: "Progressive Disclosure",
    category: "ia",
    readMinutes: 3,
    summary: "Show essential information first and reveal advanced options only when needed.",
    definition:
      "Progressive disclosure keeps screens calm for everyday tasks while still supporting power users. Defer rarely used fields, detailed explanations, and secondary actions into clean drawers, tabs, or expandable panels.",
    example:
      "Show the card title, category, and summary in the Knowledge Hub grid, then reveal the full example, checklist, and quiz when the user opens the card.",
    checklist: [
      "Are everyday essentials immediately visible without extra clicks?",
      "Are rare or advanced settings tucked cleanly behind 'More options' or a detail view?",
      "Does opening extra detail feel seamless and easy to return from?",
      "Is the default screen free from overwhelming technical parameters?",
    ],
    takeaway: "Lead with the essentials and let users pull deeper detail on demand.",
    comparison: {
      badTitle: "Everything at once",
      badCaption: "Advanced settings crowd out the core task on first load.",
      goodTitle: "Layered detail",
      goodCaption: "Essentials stay clean upfront with extras one click away.",
      kind: "disclosure",
    },
    quiz: {
      question: "When does progressive disclosure work best?",
      options: [
        "Hiding the primary Save button inside an accordion",
        "Keeping common tasks visible while revealing advanced details on demand",
        "Splitting a 2-field form into 5 separate pages",
      ],
      correctIndex: 1,
      explanation: "Essential controls stay upfront while infrequent or complex options are revealed only when needed.",
    },
  },
  {
    id: "kc-023",
    code: "KC-023",
    slug: "cognitive-load",
    title: "Cognitive Load",
    category: "ia",
    readMinutes: 3,
    summary: "Strip away visual noise and unnecessary decisions so users focus on the goal.",
    definition:
      "Cognitive load is the total mental effort required to use an interface. Every extra border, badge, competing color, or unclear word adds friction that steals attention from the user’s real task.",
    example:
      "Replace rows of colorful pill badges with quiet unboxed metadata (`Interaction · 3 min`) so readers focus directly on the principle title.",
    checklist: [
      "Can any decorative borders, badges, or redundant text be removed?",
      "Is each screen focused on one clear user goal?",
      "Does copy get straight to the point without filler phrases?",
      "Do defaults minimize repetitive mental effort?",
    ],
    takeaway: "Remove anything that doesn’t help the user understand, decide, or act.",
    comparison: {
      badTitle: "Noisy chrome",
      badCaption: "Nested boxes, extra badges, and heavy dividers compete for attention.",
      goodTitle: "Calm focus",
      goodCaption: "Generous whitespace and quiet typography keep the goal obvious.",
      kind: "cognitive-load",
    },
    quiz: {
      question: "Which change most effectively lowers extraneous cognitive load?",
      options: [
        "Adding animated borders to every card",
        "Removing redundant decoration and clarifying headings and actions",
        "Displaying every possible metric simultaneously",
      ],
      correctIndex: 1,
      explanation: "Reducing unnecessary visual clutter frees up attention for the user’s actual decision.",
    },
  },
  {
    id: "kc-024",
    code: "KC-024",
    slug: "navigation-patterns",
    title: "Navigation Patterns",
    category: "ia",
    readMinutes: 2,
    summary: "Make where you are, where you can go, and how to go back unmistakable.",
    definition:
      "Clear navigation orients users instantaneously. Keep top-level labels short and mutually exclusive, highlight the current route distinctly, and match navigation depth to the size of the product.",
    example:
      "A persistent sidebar with crisp active highlighting lets designers jump between Dashboard, All reviews, Calendar, and Knowledge cards without losing context.",
    checklist: [
      "Are navigation labels short, clear, and non-overlapping?",
      "Is the active page unmistakably highlighted?",
      "Can users tell how to return to the parent listing from a detail view?",
      "Does navigation adapt cleanly on smaller viewports?",
    ],
    takeaway: "Users should always know where they are, what’s available, and how to get back.",
    comparison: {
      badTitle: "Ambiguous nav",
      badCaption: "Long overlapping labels and no active indicator disorient users.",
      goodTitle: "Clear orientation",
      goodCaption: "Short labels and distinct active state keep movement effortless.",
      kind: "navigation",
    },
    quiz: {
      question: "What makes top-level navigation easiest to scan?",
      options: [
        "Long descriptive sentences for every menu item",
        "Short, distinct 1–2 word labels with a clear active page state",
        "Hiding half the main pages inside an unlabeled icon",
      ],
      correctIndex: 1,
      explanation: "Concise, mutually exclusive labels paired with a clear active cue keep navigation effortless.",
    },
  },
  {
    id: "kc-025",
    code: "KC-025",
    slug: "content-hierarchy",
    title: "Content Hierarchy",
    category: "ia",
    readMinutes: 2,
    summary: "Order information by user priority using scannable headings and concise text.",
    definition:
      "People scan interfaces in F-shaped or layered patterns rather than reading word-for-word. Front-loading key answers, using descriptive subheadings, and keeping paragraphs short ensures comprehension.",
    example:
      "Lead a review summary with the current status and key takeaway before listing chronological comment history below.",
    checklist: [
      "Is the most valuable takeaway visible above the fold?",
      "Do subheadings summarize each section accurately?",
      "Are paragraphs brief (1–3 short sentences) and easy to skim?",
      "Do bullet lists highlight concrete actions or criteria?",
    ],
    takeaway: "Put the answer first and write scannable headings that tell the story on their own.",
    comparison: {
      badTitle: "Buried takeaway",
      badCaption: "Dense prose hides the key decision deep inside long paragraphs.",
      goodTitle: "Inverted pyramid",
      goodCaption: "Key answer first, crisp subheadings, and scannable details below.",
      kind: "content-hierarchy",
    },
    quiz: {
      question: "Where should the most important conclusion appear on a screen?",
      options: [
        "At the very bottom after background notes",
        "Up front where readers spot it immediately while scanning",
        "Inside a tooltip only visible on hover",
      ],
      correctIndex: 1,
      explanation: "Front-loading key takeaways respects how people actually scan screens.",
    },
  },

  // UX Research & Psychology
  {
    id: "kc-026",
    code: "KC-026",
    slug: "mental-models",
    title: "Mental Models",
    category: "research",
    readMinutes: 3,
    summary: "Match how the product behaves to what users already believe will happen.",
    definition:
      "A mental model is the picture users hold in their head of how a system works, built from past experience. When your flows mirror that model, the interface feels natural; when they clash, confusion follows.",
    example:
      "If designers think of 'All reviews' as active work and 'Archive' as finished history, keeping archived reviews separate matches their expectation.",
    checklist: [
      "Do terms and categories match how users actually talk about their work?",
      "Does each action produce the outcome a first-time user expects?",
      "Are hidden backend concepts leaking unnecessarily into the UI?",
      "Have we validated terminology with people outside the team?",
    ],
    takeaway: "Design around the user’s mental picture, not internal database or org jargon.",
    comparison: {
      badTitle: "System-centric model",
      badCaption: "Internal database labels force users to translate what things mean.",
      goodTitle: "User-centric model",
      goodCaption: "Clear everyday concepts map directly to how teams work.",
      kind: "mental-model",
    },
    quiz: {
      question: "What causes a mental model mismatch?",
      options: [
        "Using plain language familiar to the team",
        "Exposing internal system structure that doesn’t match user expectations",
        "Offering a clear search bar",
      ],
      correctIndex: 1,
      explanation: "When the UI behaves differently from what users anticipate, errors and hesitation spike.",
    },
  },
  {
    id: "kc-027",
    code: "KC-027",
    slug: "user-journey-mapping",
    title: "User Journey Mapping",
    category: "research",
    readMinutes: 3,
    summary: "Review screens as part of an end-to-end journey, not isolated mockups.",
    definition:
      "A journey map captures what users try to do, feel, and encounter before, during, and after a screen. Reviewing context across steps reveals handoff gaps, missing empty states, and needless repetition.",
    example:
      "Don’t just inspect the review feedback form—also check how the reviewer received the link, understood the goal, and saw confirmation afterward.",
    checklist: [
      "Is it clear what happened right before the user arrived on this screen?",
      "What happens next once the user completes the primary action?",
      "Are transitions between pages or emails smooth and consistent?",
      "Are emotional friction points (waiting, uncertainty, errors) addressed?",
    ],
    takeaway: "Zoom out from single screens to inspect entry, action, confirmation, and next steps.",
    comparison: {
      badTitle: "Isolated screen view",
      badCaption: "Mockups look tidy individually but miss awkward handoffs.",
      goodTitle: "Connected end-to-end flow",
      goodCaption: "Entry, action, feedback, and follow-up feel seamless together.",
      kind: "journey",
    },
    quiz: {
      question: "Why review the full user journey instead of only a single screenshot?",
      options: [
        "Screenshots always hide font families",
        "Friction often happens between steps—on entry, loading, and after submission",
        "Journeys only matter for marketing landing pages",
      ],
      correctIndex: 1,
      explanation: "Checking the full flow catches missing context, broken handoffs, and dead ends.",
    },
  },
  {
    id: "kc-028",
    code: "KC-028",
    slug: "cognitive-biases",
    title: "Cognitive Biases",
    category: "research",
    readMinutes: 3,
    summary: "Notice mental shortcuts like anchoring, confirmation, and default bias in UX.",
    definition:
      "Cognitive biases influence both designers and users. Default bias makes people keep preselected options; anchoring causes the first value shown to shape judgment; confirmation bias leads teams to seek validation over critique.",
    example:
      "During peer reviews, avoid leading questions like 'Isn’t this clean?'—ask open questions tied to real tasks and user goals instead.",
    checklist: [
      "Are defaults chosen responsibly in the user’s best interest?",
      "Are review prompts neutral rather than nudging for agreement?",
      "Does comparison data present balanced context without skewing judgment?",
      "Are we checking real user behavior rather than assuming our own?",
    ],
    takeaway: "Stay curious and objective—question assumptions and set defaults thoughtfully.",
    comparison: {
      badTitle: "Leading prompt",
      badCaption: "Biased wording steers reviewers toward agreeing instead of critiquing.",
      goodTitle: "Open neutral prompt",
      goodCaption: "Balanced questions uncover honest insights and edge cases.",
      kind: "bias",
    },
    quiz: {
      question: "How can confirmation bias affect a design review?",
      options: [
        "By encouraging diverse feedback on every edge case",
        "By asking leading questions that nudge peers to approve our existing idea",
        "By testing with first-time users",
      ],
      correctIndex: 1,
      explanation: "Leading questions reward agreement rather than surfacing the gaps worth fixing.",
    },
  },
  {
    id: "kc-029",
    code: "KC-029",
    slug: "user-centred-design",
    title: "User-Centred Design",
    category: "research",
    readMinutes: 2,
    summary: "Ground every design decision in real user goals, contexts, and constraints.",
    definition:
      "User-centred design keeps the people using the product at the heart of every iteration. Solutions start by understanding the problem deeply, testing lightweight prototypes, and refining based on evidence.",
    example:
      "Before adding a new dashboard widget, verify what decision it helps reviewers make during their actual daily workflow.",
    checklist: [
      "What real user problem or job-to-be-done does this screen solve?",
      "Is the proposed feature tied to actual user evidence rather than preference?",
      "Have we kept the flow simple for the most frequent scenario?",
      "How will we know after release whether this genuinely helped?",
    ],
    takeaway: "Tie every feedback comment and design choice back to a concrete user goal.",
    comparison: {
      badTitle: "Feature-first thinking",
      badCaption: "Adding widgets and settings because they are easy to build.",
      goodTitle: "Goal-first design",
      goodCaption: "Every control directly serves the user’s core task.",
      kind: "ucd",
    },
    quiz: {
      question: "What is the best anchor for giving constructive UX review feedback?",
      options: [
        "Personal aesthetic preference alone",
        "How the design impacts a real user goal or task",
        "Copying whatever a competitor launched last week",
      ],
      correctIndex: 1,
      explanation: "Framing feedback around user goals keeps discussions objective, practical, and actionable.",
    },
  },
  {
    id: "kc-030",
    code: "KC-030",
    slug: "design-thinking",
    title: "Design Thinking",
    category: "research",
    readMinutes: 3,
    summary: "Iterate flexibly through Empathize, Define, Ideate, Prototype, and Test.",
    definition:
      "Design Thinking is an iterative loop rather than a rigid checklist. Understanding real needs, framing the right problem, exploring options, prototyping quickly, and testing early prevent teams from building the wrong solution.",
    example:
      "When a design review exposes an unclear workflow, step back to reframe the problem and sketch two quick alternatives before polishing pixels.",
    checklist: [
      "Did we clearly define the problem before debating visual polish?",
      "Were alternative directions explored before committing?",
      "Is the fidelity right for the stage—rough to test ideas, polished for ship?",
      "Are learnings from feedback feeding directly into the next iteration?",
    ],
    takeaway: "Solve the right problem at the right fidelity before polishing every pixel.",
    comparison: {
      badTitle: "Polishing too early",
      badCaption: "High-fidelity pixels hide a still-unsolved core problem.",
      goodTitle: "Iterative learning",
      goodCaption: "Clarify the problem, test options early, then refine details.",
      kind: "design-thinking",
    },
    quiz: {
      question: "Why avoid jumping straight to high-fidelity polish when exploring a new flow?",
      options: [
        "High fidelity always runs slower in browsers",
        "Early rough drafts make it easier to rethink structure based on feedback",
        "Teams should never polish final UI",
      ],
      correctIndex: 1,
      explanation: "Testing concepts early lets you pivot cheaply before investing heavily in visual polish.",
    },
  },
]

export function featuredKnowledgeCard(date = new Date()): KnowledgeCard {
  const start = new Date(date.getFullYear(), 0, 0)
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000)
  // Default spotlight cycle highlights Fitts's Law and rotates daily through the library.
  const index = (day + 10) % KNOWLEDGE_CARDS.length
  return KNOWLEDGE_CARDS[index] ?? KNOWLEDGE_CARDS[10]
}
