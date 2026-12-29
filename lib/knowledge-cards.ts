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
  itemsHeading?: string
  items?: { title: string; detail: string }[]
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
      | "form-validation"
      | "empty-state"
      | "microcopy"
      | "error-prevention"
      | "undo"
      | "consistency"
      | "heuristics"
      | "gestalt"
      | "hierarchy"
      | "contrast"
      | "whitespace"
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
    readMinutes: 5,
    summary: "All 10 classic rules of thumb for evaluating usability—together in one reference card.",
    definition:
      "Jakob Nielsen’s 10 heuristics are the foundational checklist for reviewing user interfaces quickly without waiting for a full usability study. Open this card whenever you want to scan all 10 principles in one place.",
    example:
      "During a checkout or review flow critique, walk through heuristics #1–#10 to catch missing status indicators, jargon, irreversible deletes, inconsistent buttons, and cryptic errors before build.",
    itemsHeading: "All 10 heuristics",
    items: [
      {
        title: "Visibility of system status",
        detail: "Keep users informed with timely progress, loading, and confirmation feedback.",
      },
      {
        title: "Match between system and real world",
        detail: "Speak the user’s everyday language and follow real-world mental order, not internal jargon.",
      },
      {
        title: "User control and freedom",
        detail: "Provide an obvious emergency exit—Cancel, Back, Escape, or Undo—for mistaken actions.",
      },
      {
        title: "Consistency and standards",
        detail: "Use the same labels, icons, styles, and positions for identical actions everywhere.",
      },
      {
        title: "Error prevention",
        detail: "Design constraints, smart defaults, and confirmations that stop mistakes before they happen.",
      },
      {
        title: "Recognition rather than recall",
        detail: "Keep options, labels, and recent context visible so users don’t memorize details between steps.",
      },
      {
        title: "Flexibility and efficiency of use",
        detail: "Offer shortcuts and quick actions that speed up experts without cluttering things for newcomers.",
      },
      {
        title: "Aesthetic and minimalist design",
        detail: "Keep only relevant content and controls—every extra element competes for attention.",
      },
      {
        title: "Help recognize, diagnose & recover from errors",
        detail: "Explain what went wrong in plain language and offer a direct action to fix it.",
      },
      {
        title: "Help and documentation",
        detail: "Make concise, task-focused guidance easy to find right where users might get stuck.",
      },
    ],
    checklist: [
      "Does the flow clearly show live status and use everyday language (#1–#2)?",
      "Are Cancel/Undo exits, consistent patterns, and safeguards in place (#3–#5)?",
      "Are options visible, shortcuts helpful, and clutter stripped away (#6–#8)?",
      "Do errors explain how to recover, with contextual help if needed (#9–#10)?",
    ],
    takeaway: "Use all 10 heuristics as a single quick lens to spot usability friction during peer reviews.",
    comparison: {
      badTitle: "Vague jargon & no recovery",
      badCaption: "Generic error codes leave people stuck with no clear next step.",
      goodTitle: "Clear guidance & recovery",
      goodCaption: "Plain language explains what happened and offers a direct fix.",
      kind: "heuristics",
    },
    quiz: {
      question: "Which Nielsen heuristic asks interfaces to keep options visible instead of making users memorize them?",
      options: [
        "Flexibility and efficiency of use",
        "Recognition rather than recall",
        "Match between system and the real world",
      ],
      correctIndex: 1,
      explanation: "Recognition rather than recall reduces memory effort by keeping relevant choices, labels, and cues visible on screen.",
    },
  },
  {
    id: "kc-002",
    code: "KC-002",
    slug: "perceived-performance",
    title: "Perceived Performance",
    category: "usability",
    readMinutes: 2,
    summary: "Make wait times feel shorter with instant feedback, skeletons, and optimistic updates.",
    definition:
      "Users judge speed by how quickly the UI acknowledges their action, not just server response time. Around 400ms (the Doherty Threshold), keeping the interface responsive via loading cues or skeleton layouts preserves flow.",
    example:
      "When switching tabs or loading a board, render lightweight skeleton placeholders or update a toggle optimistically instead of freezing on a blank white screen.",
    checklist: [
      "Does the interface respond visibly within ~150–400ms of a click?",
      "Do slower data fetches show structured skeletons or calm progress bars?",
      "Are layout shifts avoided when real content finishes loading?",
      "Do safe actions like saving a toggle feel instant instead of blocking the screen?",
    ],
    takeaway: "Fast, calm feedback beats staring at a blank screen—design how waiting feels.",
    comparison: {
      badTitle: "Frozen blank wait",
      badCaption: "No visible response makes even a 1-second load feel broken.",
      goodTitle: "Live progress cue",
      goodCaption: "Clear progress and immediate feedback keep the user confident.",
      kind: "status",
    },
    quiz: {
      question: "What keeps a 1–2 second load feeling significantly faster?",
      options: [
        "Leaving the screen blank until every byte arrives",
        "Showing immediate feedback or structured skeleton placeholders",
        "Disabling the browser scrollbar until complete",
      ],
      correctIndex: 1,
      explanation: "Immediate visual response and skeletons reassure users that content is actively arriving.",
    },
  },
  {
    id: "kc-003",
    code: "KC-003",
    slug: "form-usability",
    title: "Form Usability & Inline Validation",
    category: "usability",
    readMinutes: 2,
    summary: "Reduce form friction with single-column layout, smart defaults, and clear inline checks.",
    definition:
      "Forms are where users complete high-intent tasks. Grouping fields in a single readable column, keeping labels visible above inputs, validating at the right moment (on blur), and preserving typed work dramatically lifts completion rates.",
    example:
      "Validate an email field gently after the user moves to the next input rather than flashing red errors on every keystroke or wiping the whole form after submit.",
    checklist: [
      "Are labels always visible rather than hidden inside disappearing placeholders?",
      "Do inputs flow in a clean, scannable single-column reading order?",
      "Does validation run calmly on blur or submit without nagging mid-typing?",
      "Are previously entered values preserved if one field fails validation?",
    ],
    takeaway: "Keep labels visible, validate calmly next to the field, and never wipe user input.",
    comparison: {
      badTitle: "Placeholder-only, harsh alert",
      badCaption: "No visible label and a generic banner at the top leave users hunting.",
      goodTitle: "Clear label & inline hint",
      goodCaption: "Persistent label paired with specific inline guidance right beside the input.",
      kind: "form-validation",
    },
    quiz: {
      question: "When is the least frustrating moment to show an inline format error?",
      options: [
        "After the user finishes typing in the field (on blur) or on submit",
        "Immediately after typing the very first letter",
        "Only inside a separate popup after clearing all inputs",
      ],
      correctIndex: 0,
      explanation: "Validating on blur or submit avoids interrupting users mid-keystroke while still catching mistakes right beside the field.",
    },
  },
  {
    id: "kc-004",
    code: "KC-004",
    slug: "empty-states",
    title: "Empty & First-Run States",
    category: "usability",
    readMinutes: 2,
    summary: "Turn blank screens into clear, welcoming moments with an obvious next step.",
    definition:
      "Empty lists, fresh workspaces, and zero-match filters are easy to forget during design—yet they shape first impressions. A strong empty state explains why nothing is here and offers one calm action to get started.",
    example:
      "When a project has no reviews yet, show a short line ('No reviews yet') and a single 'Send a design' button instead of an awkward white rectangle.",
    checklist: [
      "Does every list, table, and calendar view include a thoughtful empty state?",
      "Does the message distinguish between 'nothing created yet' and 'no filter matches'?",
      "Is there one clear primary action to populate the view or reset filters?",
      "Is the tone warm, concise, and free of technical phrasing like '0 rows returned'?",
    ],
    takeaway: "Never ship a dead blank screen—explain the empty state and offer one clear next step.",
    comparison: {
      badTitle: "Silent dead end",
      badCaption: "An empty gray box leaves users wondering whether data failed to load.",
      goodTitle: "Helpful next step",
      goodCaption: "Brief context paired with a single clear button invites action.",
      kind: "empty-state",
    },
    quiz: {
      question: "What should a good empty state always include?",
      options: [
        "A raw database message such as 'NULL_RESULT'",
        "A short explanation of why it’s empty and a clear action to move forward",
        "Multiple competing popups asking for feedback",
      ],
      correctIndex: 1,
      explanation: "Explaining the empty state with one clear next action keeps users oriented and moving forward.",
    },
  },
  {
    id: "kc-005",
    code: "KC-005",
    slug: "actionable-microcopy",
    title: "Actionable Microcopy",
    category: "usability",
    readMinutes: 2,
    summary: "Write crisp, verb-first labels so users know exactly what each click will do.",
    definition:
      "Small UI words—button labels, confirmation titles, tooltips, and helper notes—carry huge weight. Replacing vague verbs like 'OK', 'Submit', or 'Yes' with concrete outcomes prevents hesitation and costly mistakes.",
    example:
      "In a delete dialog, pair 'Keep draft' and 'Delete draft' instead of 'Cancel' and 'OK', so users can act confidently without re-reading the prompt.",
    checklist: [
      "Do buttons start with clear action verbs naming the outcome?",
      "Do confirmation dialogs avoid ambiguous 'Yes / No / OK' choices?",
      "Is helper copy concise, scannable, and right where the decision happens?",
      "Do tooltips clarify unfamiliar concepts without repeating the button label?",
    ],
    takeaway: "Say what the button actually does—'Send design' beats 'Submit' every time.",
    comparison: {
      badTitle: "Vague generic labels",
      badCaption: "'OK' and 'Cancel' force users to re-read the paragraph to be sure.",
      goodTitle: "Specific verb-first labels",
      goodCaption: "'Delete draft' and 'Keep draft' communicate the exact outcome instantly.",
      kind: "microcopy",
    },
    quiz: {
      question: "Which button pair is clearest inside a confirmation dialog to delete a draft?",
      options: [
        "Yes / No",
        "OK / Cancel",
        "Delete draft / Keep draft",
      ],
      correctIndex: 2,
      explanation: "Naming the exact outcome on each button eliminates guesswork even for users who skim quickly.",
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
    itemsHeading: "All 6 Gestalt principles",
    items: [
      {
        title: "Proximity",
        detail: "Elements placed close together are perceived as belonging to the same group.",
      },
      {
        title: "Similarity",
        detail: "Items sharing color, shape, size, or typography appear related or equal in role.",
      },
      {
        title: "Common region",
        detail: "A shared card surface, subtle fill, or border encloses related items cleanly.",
      },
      {
        title: "Continuity",
        detail: "The eye follows aligned paths, timelines, and straight edges smoothly.",
      },
      {
        title: "Closure",
        detail: "People mentally complete familiar partial shapes, icons, and cropped carousels.",
      },
      {
        title: "Figure–ground",
        detail: "Clear contrast separates active foreground content (modals, cards) from the backdrop.",
      },
    ],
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
    slug: "whitespace",
    title: "Whitespace & Breathing Room",
    category: "visual",
    readMinutes: 2,
    summary: "Use generous empty space to separate ideas, calm density, and sharpen focus.",
    definition:
      "Whitespace isn’t wasted space—it is an active visual element that gives content room to breathe, lowers clutter, and draws the eye naturally to what matters most without heavy dividers.",
    example:
      "Adding extra vertical padding between sections and around card content lets readers absorb headings and actions effortlessly instead of scanning a cramped wall of boxes.",
    checklist: [
      "Is there enough breathing room between distinct sections on the page?",
      "Does text feel comfortably padded inside cards and dialogs?",
      "Can heavy borders or dividers be replaced with clean spacing?",
      "Does the primary focus stand out because of open space around it?",
    ],
    takeaway: "Give sections and actions generous open space so layouts feel calm and effortless.",
    comparison: {
      badTitle: "Cramped layout",
      badCaption: "Tight gaps and stacked dividers make simple content feel overwhelming.",
      goodTitle: "Generous whitespace",
      goodCaption: "Open spacing separates sections clearly without extra borders.",
      kind: "whitespace",
    },
    quiz: {
      question: "What is the primary benefit of generous whitespace in a UI?",
      options: [
        "It hides important actions below the fold",
        "It improves scanability and separates ideas without extra visual clutter",
        "It removes the need for headings or labels",
      ],
      correctIndex: 1,
      explanation: "Strategic empty space guides attention, reduces clutter, and makes content noticeably easier to scan.",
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
    itemsHeading: "All 6 essential control states",
    items: [
      { title: "Default", detail: "Resting appearance that clearly signals interactivity." },
      { title: "Hover", detail: "Subtle surface, lift, or underline shift under pointer." },
      { title: "Focus-visible", detail: "Unmistakable outline or ring for keyboard navigation." },
      { title: "Active / Pressed", detail: "Brief tactile press feedback confirming the click." },
      { title: "Loading", detail: "Inline spinner or disabled state preventing double submits." },
      { title: "Disabled", detail: "Visually muted and non-interactive when currently unavailable." },
    ],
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
    title: "WCAG 2.2 Principles (POUR)",
    category: "accessibility",
    readMinutes: 4,
    summary: "All four WCAG accessibility pillars—Perceivable, Operable, Understandable, and Robust—in one card.",
    definition:
      "The Web Content Accessibility Guidelines (WCAG 2.2) group every success criterion under four foundational principles known as POUR. Use this reference card to check all four pillars together during any design review.",
    example:
      "Pair icons with text (Perceivable), support full Tab/Enter/Escape navigation (Operable), write plain error messages (Understandable), and use native semantic HTML (Robust).",
    itemsHeading: "All 4 WCAG 2.2 principles",
    items: [
      {
        title: "Perceivable",
        detail: "Info must be visible or readable through more than one sense—alt text, captions, AA contrast (4.5:1), and icons paired with color.",
      },
      {
        title: "Operable",
        detail: "Every control must work via keyboard, pointer, and touch—logical Tab order, visible focus rings, no traps, and 24px+ target size.",
      },
      {
        title: "Understandable",
        detail: "Content and flows must be clear and predictable—plain language, consistent labels, upfront input hints, and helpful error recovery.",
      },
      {
        title: "Robust",
        detail: "Markup must work reliably across browsers and assistive tech—native <button>, <a>, <label>, ordered headings, and proper ARIA names.",
      },
    ],
    checklist: [
      "Is every key piece of status perceivable without relying on color alone?",
      "Can the entire flow be operated comfortably with only a keyboard?",
      "Are labels, instructions, and errors plain and predictable?",
      "Are native semantic elements used for controls, forms, and headings?",
    ],
    takeaway: "Walk through Perceivable, Operable, Understandable, and Robust together on every major flow.",
    comparison: {
      badTitle: "Color-only status",
      badCaption: "A lone colored dot leaves meaning invisible to some users.",
      goodTitle: "POUR at a glance",
      goodCaption: "Perceivable, Operable, Understandable, and Robust cover every barrier.",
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
      explanation: "POUR is the foundation of WCAG: interfaces must be perceivable, operable, understandable, and robust.",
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
      "An icon-only close button needs `aria-label='Close dialog'` so screen readers announce what it does instead of just saying 'button'.",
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
      goodTitle: "Accessible label",
      goodCaption: "Announced clearly as 'Close dialog, button'.",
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
    itemsHeading: "3 ability contexts + language",
    items: [
      { title: "Permanent", detail: "Long-term disabilities such as low vision, deafness, or limited mobility." },
      { title: "Temporary", detail: "Short-term situations like a broken wrist, eye strain, or ear infection." },
      { title: "Situational", detail: "Everyday contexts such as bright sunlight, noisy rooms, or one-handed use." },
      { title: "Language & motion", detail: "Support 30–40% longer translated copy, plain phrasing, and reduced motion." },
    ],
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
      "Show the card title, category, and summary in the Knowledge grid, then reveal the full example, checklist, and quiz when the user opens the card.",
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
    itemsHeading: "3 types of cognitive load",
    items: [
      { title: "Intrinsic load", detail: "The natural complexity of the task itself—manage it with clear steps." },
      { title: "Extraneous load", detail: "Unneeded clutter, extra borders, and confusing words—remove it ruthlessly." },
      { title: "Germane load", detail: "Helpful mental effort spent learning—support it with familiar patterns." },
    ],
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
      "A persistent sidebar with crisp active highlighting lets designers jump between Dashboard, All reviews, Calendar, and Knowledge without losing context.",
    itemsHeading: "4 common navigation patterns",
    items: [
      { title: "Persistent sidebar", detail: "Best for focused web apps with 5–10 clear top-level sections." },
      { title: "Segmented tab bar", detail: "Switches between peer views inside the same page without losing context." },
      { title: "Breadcrumbs", detail: "Shows hierarchy in nested folders or deep detail pages with one-click ascent." },
      { title: "Global command / search", detail: "Lets power users jump straight to any record or screen instantly." },
    ],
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
    itemsHeading: "Core journey stages",
    items: [
      { title: "Trigger & entry", detail: "What prompted the user to arrive (invite email, link, dashboard cue)?" },
      { title: "Orientation", detail: "Do they immediately grasp what this screen is and what to do next?" },
      { title: "Core action", detail: "Is completing the main task smooth, fast, and forgiving?" },
      { title: "Confirmation", detail: "Is success or next status clearly communicated right afterward?" },
      { title: "Follow-up", detail: "Where do they go next—or how do they return later?" },
    ],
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
    itemsHeading: "6 key UX cognitive biases",
    items: [
      { title: "Anchoring bias", detail: "The first number or option shown heavily shapes every judgment that follows." },
      { title: "Confirmation bias", detail: "Teams look for evidence supporting their idea while overlooking flaws." },
      { title: "Default bias", detail: "Most users keep preselected settings—choose defaults responsibly." },
      { title: "Loss aversion", detail: "People feel losing work or access twice as strongly as gaining something new." },
      { title: "Social proof", detail: "Users look to peer activity and signals when deciding what to trust." },
      { title: "Peak–End rule", detail: "Experiences are judged mostly by their most intense moment and the ending." },
    ],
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
    itemsHeading: "4 phases of User-Centred Design",
    items: [
      { title: "Understand context", detail: "Learn who is using the product, where, and what constraints they face." },
      { title: "Specify user needs", detail: "Turn observations into clear goals, tasks, and success criteria." },
      { title: "Design solutions", detail: "Draft practical options focused on the most common user workflows." },
      { title: "Evaluate with users", detail: "Test assumptions with real people and iterate based on evidence." },
    ],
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
    itemsHeading: "All 5 Design Thinking stages",
    items: [
      { title: "Empathize", detail: "Observe and listen to real users to understand their goals and friction." },
      { title: "Define", detail: "Frame the core problem clearly before jumping to interface solutions." },
      { title: "Ideate", detail: "Explore multiple directions quickly rather than fixing on the first sketch." },
      { title: "Prototype", detail: "Build low-cost testable drafts at the right fidelity for learning." },
      { title: "Test", detail: "Validate with users, learn what fails, and loop back into earlier stages." },
    ],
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
