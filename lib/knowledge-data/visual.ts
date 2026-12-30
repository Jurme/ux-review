import type { KnowledgeCard } from "@/lib/knowledge-types"

export const VISUAL_CARDS: KnowledgeCard[] = [
  {
    id: "kc-006",
    code: "KC-006",
    slug: "gestalt-principles",
    title: "Gestalt Principles",
    category: "visual",
    readMinutes: 8,
    summary: "Understand all 6 core visual grouping laws that make interfaces effortless to scan.",
    definition:
      "Originating in early 20th-century psychology, Gestalt principles explain how the human brain automatically organizes scattered shapes, lines, and words into meaningful groups before we consciously read a single sentence.",
    whyItMatters:
      "When layouts respect Gestalt grouping, users instantly understand which label belongs to which field, which buttons act together, and what sits in the foreground—without relying on heavy boxes or thick divider lines.",
    example:
      "On a clean settings page, generous spacing separates billing from notifications (Proximity), every toggle shares one visual language (Similarity), and subtle card fills frame related controls cleanly (Common Region).",
    commonMistakes: [
      "Making vertical spacing identical between labels, inputs, and unrelated sections.",
      "Drawing thick borders around every single element instead of grouping via whitespace.",
      "Using the exact same pill/button style for clickable actions and passive metadata.",
    ],
    lessonGroupLabel: "Principle",
    lessons: [
      {
        title: "1. Proximity",
        explanation:
          "Elements placed closer together are automatically perceived as belonging to the same group, while elements separated by wider gaps read as distinct ideas. Spacing alone creates stronger hierarchy than borders.",
        whyItMatters:
          "Poor proximity forces users to trace across the screen to match a caption with its image or a label with its input—slowing reading and causing data-entry mistakes.",
        realWorldExample:
          "Amazon product grids keep each item’s photo, title, rating, and price tightly stacked together, separated by wide open gutters from neighboring products.",
        goodExample:
          "8px between a label and its input, paired with 24px before the next field so every pair reads unmistakably as one unit.",
        badExample:
          "16px spacing above and below every label and input, leaving labels visually floating halfway between two unrelated fields.",
        practicalApplication:
          "Follow the inner < outer rule: spacing *inside* a group must be noticeably tighter (at least 1.5–2× tighter) than spacing *between* groups.",
      },
      {
        title: "2. Similarity",
        explanation:
          "Objects that share visual traits—color, shape, font weight, corner radius, or size—are assumed to share the same function or importance level.",
        whyItMatters:
          "Consistent visual styling acts as an instant legend. Users learn once what a primary button, link, or status indicator looks like, then recognize it across every future screen without thinking.",
        realWorldExample:
          "Across Google Workspace, every primary action shares one distinctive style while secondary links stay quiet text—so eyes spot interactive peers immediately.",
        goodExample:
          "Every clickable card uses the same radius, shadow, and hover lift, while static informational notes stay flat and unboxed.",
        badExample:
          "Styling a read-only category tag with the exact same rounded fill and color as an interactive Submit button.",
        practicalApplication:
          "Audit components side by side: if two items do different jobs, make them look clearly distinct; if they are peers doing the same job, make them visually consistent.",
      },
      {
        title: "3. Common Region",
        explanation:
          "Elements enclosed inside a shared boundary—such as a subtle card fill, soft background panel, or thin hairline border—are strongly perceived as a single related unit, even when spaced apart.",
        whyItMatters:
          "Common region excels on dense dashboards and comparison views where whitespace alone isn’t enough to separate complex groups cleanly.",
        realWorldExample:
          "Trello and Linear boards frame each task inside a subtle card surface so title, assignee avatar, and due date stay unmistakably linked inside busy columns.",
        goodExample:
          "Using one soft surface card to group a summary metric, trend chart, and label together cleanly.",
        badExample:
          "Nesting cards inside cards inside bordered boxes (Russian-doll UI), creating noisy visual clutter that drowns out content.",
        practicalApplication:
          "Try Proximity first. Reach for a shared background fill or light border only when related elements need an extra layer of clarity—and avoid nesting more than 2 levels deep.",
      },
      {
        title: "4. Continuity",
        explanation:
          "The human eye prefers following smooth, continuous paths, aligned edges, and straight lines rather than jumping abruptly across jagged layouts.",
        whyItMatters:
          "Continuity naturally guides readers along steppers, navigation bars, timelines, and reading axes—turning multi-step processes into intuitive visual journeys.",
        realWorldExample:
          "Package-tracking timelines on Amazon and FedEx link milestones along one continuous vertical line so users instantly see past, current, and upcoming steps.",
        goodExample:
          "A multi-step wizard connects numbered circles along a smooth horizontal progress line guiding focus from left to right.",
        badExample:
          "Placing checkout steps at random vertical heights across columns with broken alignment and inconsistent icon edges.",
        practicalApplication:
          "Align cards, list rows, timelines, and carousel items along crisp continuous tracks so eyes glide effortlessly from item to item.",
      },
      {
        title: "5. Closure",
        explanation:
          "Our minds automatically fill in missing gaps to perceive complete, familiar shapes from partial outlines or cropped content.",
        whyItMatters:
          "Closure lets designers simplify icons to clean strokes and signal scrollable horizontal content elegantly—without adding clunky text arrows everywhere.",
        realWorldExample:
          "Netflix and Spotify deliberately crop the rightmost card slightly at the edge of the viewport so your brain immediately recognizes there are more items to scroll.",
        goodExample:
          "A horizontal row shows 3 full cards plus a peek of the 4th card, inviting effortless scrolling.",
        badExample:
          "Ending a horizontal carousel neatly on a full card edge with zero peek, making users assume the list stopped there.",
        practicalApplication:
          "Use clean minimal icon outlines (like Lucide) and subtle edge-peeks on horizontal carousels so users naturally infer completeness and scrollability.",
      },
      {
        title: "6. Figure–Ground",
        explanation:
          "The brain separates visual scenes into a foreground focus (the figure) and a quieter surrounding area (the ground). Strong contrast makes active content pop cleanly off the page.",
        whyItMatters:
          "Weak figure–ground separation makes modals, tooltips, and cards blur into the background—causing users to miss urgent prompts or struggle to know where to click.",
        realWorldExample:
          "When macOS or Figma opens a dialog, the dimmed backdrop pushes the page behind it gently back so the crisp modal surface demands effortless focus.",
        goodExample:
          "Opening a modal adds a soft dark overlay (`bg-black/40`) and subtle elevation shadow so the active dialog feels cleanly layered above the page.",
        badExample:
          "Rendering a white popup directly on top of a bright white page with no backdrop dimming or shadow—leaving users unsure where the modal ends.",
        practicalApplication:
          "Verify contrast between canvas, card, and modal layers in both light and dark modes. Keep active dialogs, popovers, and primary CTAs unmistakably lifted from the backdrop.",
      },
    ],
    checklist: [
      "Is inner spacing noticeably tighter than outer spacing between groups (Proximity)?",
      "Do elements with the same job share consistent styling (Similarity)?",
      "Are borders/cards used sparingly without deeply nested boxes (Common Region)?",
      "Do overlays and modals separate clearly from dimmed backgrounds (Figure–Ground)?",
    ],
    takeaway: "Use spacing, alignment, and contrast to group ideas intuitively before reaching for extra borders.",
    comparison: {
      badTitle: "Equal, ambiguous spacing",
      badCaption: "Labels float equidistant from fields, breaking visual grouping.",
      goodTitle: "Clear proximity",
      goodCaption: "Tight pairing links every label directly to its field.",
      kind: "gestalt",
    },
    quiz: [
      {
        type: "practical",
        question: "Which spacing adjustment fixes a cramped form under Gestalt’s Law of Proximity?",
        options: [
          "Make every vertical gap exactly the same 16px height",
          "Place each label noticeably closer to its own input than to the field above it",
          "Wrap every individual letter in a rounded box",
          "Align labels on the far right and inputs on the far left",
        ],
        correctIndex: 1,
        explanation: "Closer proximity visually binds each label to its corresponding input without adding noisy divider lines.",
      },
      {
        type: "scenario",
        question: "A carousel ends flush with the edge of the screen, so users never realize they can swipe to see 6 more cards. Which Gestalt principle can solve this?",
        options: ["Closure", "Proximity", "Figure–Ground", "Similarity"],
        correctIndex: 0,
        explanation: "Peeking a partially cropped card lets the mind complete the shape (Closure) and immediately signals more scrollable content.",
      },
      {
        type: "concept",
        question: "Which principle explains why a dimmed dark overlay behind a modal helps users focus?",
        options: ["Continuity", "Figure–Ground", "Closure", "Common Region"],
        correctIndex: 1,
        explanation: "Dimming the background separates the active foreground dialog (figure) from the inactive page (ground).",
      },
      {
        type: "scenario",
        question: "Static category labels use the exact same bright pink rounded style as the 'Submit' button, causing users to click them repeatedly. Which principle is violated?",
        options: ["Continuity", "Similarity", "Closure", "Proximity"],
        correctIndex: 1,
        explanation: "Users assume elements sharing identical styling share identical behavior (Similarity). Keep static labels visually distinct from actions.",
      },
      {
        type: "practical",
        question: "When should you use Common Region (a card border or fill) inside a dashboard?",
        options: [
          "Around every individual word and icon",
          "When grouping dense multi-part content that whitespace alone can’t separate cleanly",
          "At least 4 nested border levels deep for clarity",
          "Only on marketing landing pages",
        ],
        correctIndex: 1,
        explanation: "Common Region works best selectively to group complex modules without creating cluttered nested boxes.",
      },
    ],
  },
  {
    id: "kc-007",
    code: "KC-007",
    slug: "visual-hierarchy",
    title: "Visual Hierarchy",
    category: "visual",
    readMinutes: 5,
    summary: "Guide the eye in exact priority order using scale, weight, contrast, and color.",
    definition:
      "Visual hierarchy arranges elements so users immediately recognize what matters most, second, and least. Strong hierarchy turns dense data into a clear visual story anyone can grasp in seconds.",
    whyItMatters:
      "If every element shouts at the same size, weight, and brightness, nothing stands out. People are forced to read word-by-word just to understand a screen’s purpose.",
    example:
      "Airbnb listing cards pair a large bold price/title with quiet muted distance metadata and reserve high-contrast dark ink strictly for primary actions.",
    commonMistakes: [
      "Using bold weights or bright accent colors on too many competing elements at once.",
      "Making body copy, metadata, and captions almost the same shade and size.",
      "Using font-size differences alone without spacing or contrast support.",
    ],
    lessonGroupLabel: "Lever",
    lessons: [
      {
        title: "Typographic Scale & Weight",
        explanation:
          "Clear jumps between page title (28–32px semibold), section heading (18px semibold), body copy (14–15px regular), and metadata (12–13px muted) create an instant reading outline.",
        whyItMatters:
          "Distinct scale and weight steps let readers jump straight to the exact section they want without scanning through paragraphs.",
        realWorldExample:
          "Editorial apps like Medium and Substack rely almost entirely on refined typographic contrast to guide effortless long-form reading.",
        goodExample:
          "A bold 28px page heading, concise 14px muted subtitle, and crisp 18px section headers with predictable vertical rhythm.",
        badExample:
          "Heading at 16px, subheading at 15px, body at 14px, all in pure black medium weight—merging into one flat gray wall.",
        practicalApplication:
          "Squint slightly at your screen (the 'blur test'). If you cannot immediately distinguish Level 1, Level 2, and Level 3 text, increase size, weight, or color separation.",
      },
      {
        title: "Color & Restraint",
        explanation:
          "Reserve saturated brand colors and dark ink purposefully for primary actions, active states, and urgent signals. Keep secondary actions, metadata, and chrome quiet neutrals.",
        whyItMatters:
          "Color loses all signaling power the moment it appears everywhere. Restraint makes the single bright button on a screen unmistakable.",
        realWorldExample:
          "Airbnb and Uber stay ~90% calm neutral white, charcoal, and light gray so their single signature brand CTA pops effortlessly.",
        goodExample:
          "Neutral white card with crisp charcoal heading, soft gray metadata, and one clear accent button for the primary task.",
        badExample:
          "Bright red, purple, blue, orange, and green badges competing together across every row of a simple list.",
        practicalApplication:
          "Audit every accent color pixel on a screen. For each card or toolbar, aim for one clear focal point rather than four competing highlights.",
      },
      {
        title: "Scanning Paths (F & Z Patterns)",
        explanation:
          "People scan interfaces instead of reading linearly. Text-heavy dashboards and lists follow an F-pattern (strong top bar and left edge), while focused landing pages follow a Z-pattern leading toward a primary CTA.",
        whyItMatters:
          "Placing key answers, statuses, and actions directly along natural scanning paths cuts task discovery time dramatically.",
        realWorldExample:
          "Linear issue rows put status icon, ID, and crisp title right along the left scan line, tucking secondary dates and avatars quietly on the far right.",
        goodExample:
          "Lead every list item with the concise title on the left, key status clearly aligned, and quiet action links on the right.",
        badExample:
          "Burying the key task title inside column 5 after four long technical columns and unlabeled icons.",
        practicalApplication:
          "Cover the right half of your list view—can a reader still understand what every row represents from the left edge alone? Front-load high-value cues first.",
      },
    ],
    checklist: [
      "Is the single primary takeaway obvious within 2 seconds?",
      "Do heading, body, and metadata levels pass the squint test?",
      "Is saturated brand color reserved strictly for key actions or states?",
      "Are high-value titles front-loaded along the left scanning edge?",
    ],
    takeaway: "If everything shouts for attention, nothing stands out—establish one clear focal point per view.",
    comparison: {
      badTitle: "Flat equal weight",
      badCaption: "Title, metadata, and actions blend into one uniform block.",
      goodTitle: "Guided scan path",
      goodCaption: "Scale, weight, and quiet muted text lead the eye naturally.",
      kind: "hierarchy",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the quickest sign of weak visual hierarchy?",
        options: [
          "One large heading above smaller body copy",
          "Multiple elements competing at the exact same size, weight, and color",
          "Generous open spacing between sections",
          "Muted gray secondary timestamps",
        ],
        correctIndex: 1,
        explanation: "When everything looks equally prominent, users must read every word to figure out where to look first.",
      },
      {
        type: "practical",
        question: "How do you run the 'squint test' on a design?",
        options: [
          "Zoom in to 400% to check pixel borders",
          "Slightly blur or squint at the layout to see if the focal point and major text levels still stand out",
          "Delete all text and check icon colors",
          "Read the HTML source code upside down",
        ],
        correctIndex: 1,
        explanation: "Blurring removes distracting detail and instantly reveals whether scale, weight, and contrast guide the eye correctly.",
      },
      {
        type: "scenario",
        question: "A dashboard card has 5 colorful badges, 3 bold headings, and 2 bright pink buttons. What single change improves hierarchy most?",
        options: [
          "Make all 5 badges even brighter",
          "Calm secondary badges and buttons into quiet neutrals so one clear primary action stands out",
          "Increase every font size by 2px equally",
          "Center-align every sentence",
        ],
        correctIndex: 1,
        explanation: "Visual restraint restores contrast so the user’s eye locks naturally onto what matters most.",
      },
      {
        type: "concept",
        question: "Where should the primary title of a list row usually appear for left-to-right readers?",
        options: [
          "Hidden inside a hover tooltip",
          "Front-loaded along the left scan edge",
          "Centered vertically inside the last column",
          "Placed in a footer caption",
        ],
        correctIndex: 1,
        explanation: "Readers naturally scan along the left edge (F-pattern), making front-loaded titles fastest to parse.",
      },
    ],
  },
  {
    id: "kc-008",
    code: "KC-008",
    slug: "whitespace",
    title: "Whitespace & Breathing Room",
    category: "visual",
    readMinutes: 4,
    summary: "Use generous open space as an active tool to sharpen focus and calm density.",
    definition:
      "Whitespace (or negative space) is the open, unmarked area around text, icons, cards, and layout margins. Far from being 'wasted space', it is one of the strongest tools for clarity, elegance, and comprehension.",
    whyItMatters:
      "Crowded screens trigger cognitive fatigue and slow comprehension. Studies consistently show that generous spacing around copy and headings increases reading comprehension and perceived product quality.",
    example:
      "Apple’s product pages and Notion’s clean documents use calm margins and open vertical rhythm so complex features feel approachable instead of overwhelming.",
    commonMistakes: [
      "Trying to cram every possible metric and control above the fold with zero padding.",
      "Adding horizontal divider lines everywhere instead of simply adding vertical breathing room.",
      "Using cramped line-height on multi-line paragraphs, causing lines to crash together.",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "Micro vs. Macro Whitespace",
        explanation:
          "Micro whitespace lives inside components—line height, letter spacing, button padding, and icon-to-label gaps. Macro whitespace sits between major sections, page margins, and open grid gutters.",
        whyItMatters:
          "Micro whitespace controls readability of words and controls; macro whitespace creates calm structure across the entire page.",
        realWorldExample:
          "Stripe Docs pairs comfortable micro spacing inside prose lines (`leading-6`) with generous macro spacing between major API sections.",
        goodExample:
          "1.5–1.6× line height on body text, comfortable button padding (`px-4 py-2`), and open vertical gaps (`mt-8`) between sections.",
        badExample:
          "Tight 1.1× line height with cards touching edge-to-edge separated only by 1px gray lines.",
        practicalApplication:
          "Use a consistent 4px/8px spacing scale (4, 8, 12, 16, 24, 32, 48). When a layout feels busy, try adding one step more spacing between distinct sections before shrinking fonts.",
      },
      {
        title: "Spacing Over Borders",
        explanation:
          "Beginners often separate every group with a box or divider line. Often, simply removing half the borders and increasing whitespace by 8–12px delivers clearer separation with far less visual noise.",
        whyItMatters:
          "Every border line adds ink the brain must filter out. Whitespace separates ideas silently without cluttering the viewport.",
        realWorldExample:
          "Apple Settings and Google Keep group clean rows inside calm spacing rather than drawing full rectangular cages around every preference.",
        goodExample:
          "Section heading followed by cleanly spaced cards with subtle outer borders and open internal spacing.",
        badExample:
          "Stacking horizontal rules between every line item, inside every modal block, and around every metadata badge.",
        practicalApplication:
          "During visual review, temporarily toggle off non-essential divider lines. If spacing still keeps ideas cleanly separated, delete the divider permanently.",
      },
    ],
    checklist: [
      "Is there clear open spacing between major page sections?",
      "Does body text use comfortable line height (1.5–1.6×)?",
      "Can redundant dividers be replaced cleanly with extra padding?",
      "Do primary actions stand out thanks to breathing room around them?",
    ],
    takeaway: "Whitespace isn’t empty—it gives ideas room to breathe and makes interfaces feel calm and trustworthy.",
    comparison: {
      badTitle: "Cramped layout",
      badCaption: "Tight gaps and stacked dividers make simple content feel overwhelming.",
      goodTitle: "Generous whitespace",
      goodCaption: "Open spacing separates sections clearly without extra borders.",
      kind: "whitespace",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the main UX benefit of generous whitespace?",
        options: [
          "It hides important actions below the fold",
          "It improves readability, focus, and separation without extra visual clutter",
          "It eliminates the need for clear headings",
          "It increases file download size",
        ],
        correctIndex: 1,
        explanation: "Open space reduces visual noise and helps readers digest headings, copy, and actions faster.",
      },
      {
        type: "concept",
        question: "Which is an example of micro whitespace?",
        options: [
          "Wide empty margins flanking a page layout",
          "Comfortable line height between lines of a paragraph",
          "The vertical break between two major page sections",
          "Blank space below a footer",
        ],
        correctIndex: 1,
        explanation: "Micro whitespace refers to tight internal gaps like line height, letter spacing, and control padding.",
      },
      {
        type: "practical",
        question: "A card list feels cramped and noisy with thick gray dividers between every row. What should you try first?",
        options: [
          "Make every divider line darker",
          "Remove unnecessary borders and increase vertical padding between items",
          "Shrink the font size to 10px",
          "Wrap every row in two nested boxes",
        ],
        correctIndex: 1,
        explanation: "Replacing excess borders with clean spacing separates groups calmly while cutting visual noise.",
      },
      {
        type: "scenario",
        question: "Why do stakeholders sometimes mistakenly ask to 'fill up the empty space' on a calm screen?",
        options: [
          "They assume open space is wasted rather than recognizing its role in comprehension and focus",
          "Screens legally cannot have margins over 12px",
          "Whitespace breaks keyboard shortcuts",
          "Users always prefer dense spreadsheets over clean cards",
        ],
        correctIndex: 0,
        explanation: "Educating stakeholders that open space actively boosts scan speed and clarity protects clean, usable layouts.",
      },
    ],
  },
  {
    id: "kc-009",
    code: "KC-009",
    slug: "alignment",
    title: "Alignment",
    category: "visual",
    readMinutes: 4,
    summary: "Anchor elements along shared axes so screens feel structured, calm, and cohesive.",
    definition:
      "Alignment connects elements invisibly across a screen by locking edges, text baselines, and columns to consistent vertical and horizontal grid lines. Nothing feels randomly dropped in place.",
    whyItMatters:
      "Even subtle 4–6px misalignments create restless visual tension and hurt perceived craftsmanship. Crisp shared axes cut eye-hunting dramatically so reading feels seamless.",
    example:
      "In Linear and GitHub, page headers, segmented filter tabs, and content rows lock cleanly to one exact left vertical rail from top to bottom.",
    commonMistakes: [
      "Mixing left-aligned, centered, and right-aligned text blocks arbitrarily on the same screen.",
      "Centering long multi-line paragraphs where every line starts at a different X coordinate.",
      "Letting icons float slightly high or low relative to adjacent single-line text.",
    ],
    lessonGroupLabel: "Rule",
    lessons: [
      {
        title: "Shared Left Edge & Readability",
        explanation:
          "Left-aligned text anchors every new line at the exact same horizontal starting point. Reserve center alignment strictly for short standalone moments—like an empty-state headline, short modal callout, or single stat.",
        whyItMatters:
          "Centered multi-line paragraphs make the eye hunt for a different starting edge on every line, noticeably slowing reading speed.",
        realWorldExample:
          "Almost every high-readability web app—Notion, Stripe, Figma, and Docs—locks titles, filters, paragraphs, and tables to one consistent left edge.",
        goodExample:
          "Page heading, subtitle, tab bar, and card grid all start on the exact same vertical left line.",
        badExample:
          "A centered title over a left-aligned filter bar, with a right-aligned subtitle drifting independently below.",
        practicalApplication:
          "Turn on a vertical guide in your design tool or browser DevTools. Align page headers, sections, and controls to one deliberate column grid.",
      },
      {
        title: "Baseline & Numeric Alignment",
        explanation:
          "Align mixed font sizes along their text baseline when sitting on one row, vertically center icons precisely beside labels, and right-align tabular numbers (`tabular-nums`) in data columns.",
        whyItMatters:
          "Tabular right-aligned numbers let users compare magnitudes (`12` vs `1,420`) instantly down a column without mental effort.",
        realWorldExample:
          "Financial tables in Stripe and bank statements align decimal points vertically using monospaced/tabular numerals.",
        goodExample:
          "Currency values line up cleanly down their right edge using `tabular-nums`, and small icons sit optically centered next to labels.",
        badExample:
          "Jagged variable-width digits (`111` vs `888`) misaligned down a column, shifting slightly every time counts update.",
        practicalApplication:
          "Use CSS `items-center` for icon+text pairs, `items-baseline` for mixed-size headings+links, and Tailwind `tabular-nums` for counters, timers, and metrics.",
      },
    ],
    checklist: [
      "Do page titles, tabs, and cards share a consistent left vertical edge?",
      "Are long paragraphs left-aligned rather than centered?",
      "Are icons centered neatly with adjacent text labels?",
      "Do numeric columns use tabular-nums so digits align cleanly?",
    ],
    takeaway: "Every element should align visually with something else—shared axes create effortless order.",
    comparison: {
      badTitle: "Drifting edges",
      badCaption: "Subtle offsets make simple content feel cluttered and restless.",
      goodTitle: "Clean shared axis",
      goodCaption: "Unified left alignment brings immediate structure and rhythm.",
      kind: "alignment",
    },
    quiz: [
      {
        type: "concept",
        question: "Why does consistent left alignment improve reading speed?",
        options: [
          "It cuts the total number of words in half",
          "The eye jumps back to the exact same predictable starting edge for every line",
          "It automatically translates headings",
          "It hides secondary metadata",
        ],
        correctIndex: 1,
        explanation: "A single predictable anchor edge removes micro-searching at the start of every line.",
      },
      {
        type: "practical",
        question: "Which CSS utility keeps live numbers and table totals aligned steadily without jittering widths?",
        options: ["tabular-nums", "italic", "uppercase", "truncate"],
        correctIndex: 0,
        explanation: "Tabular numerals assign equal horizontal width to every digit so columns stay crisp and steady.",
      },
      {
        type: "scenario",
        question: "When is center alignment usually the best choice?",
        options: [
          "Inside a 5-paragraph article",
          "In a short standalone empty state or brief hero confirmation",
          "Inside multi-column pricing comparison descriptions",
          "Inside long form labels",
        ],
        correctIndex: 1,
        explanation: "Center alignment works nicely for brief symmetrical focal points but harms readability for longer prose.",
      },
      {
        type: "practical",
        question: "When placing a 28px heading beside a 13px 'View all' link, which alignment looks most natural?",
        options: [
          "Random vertical offsets",
          "Baseline alignment (items-baseline) so the bottom of the letters sit on the same invisible line",
          "Top-edge clipping",
          "Rotating the link slightly",
        ],
        correctIndex: 1,
        explanation: "Aligning text by baseline connects mixed font sizes harmoniously along a single typographic rail.",
      },
    ],
  },
  {
    id: "kc-010",
    code: "KC-010",
    slug: "balance-and-proportion",
    title: "Balance and Proportion",
    category: "visual",
    readMinutes: 4,
    summary: "Distribute visual weight and container padding evenly so layouts feel grounded.",
    definition:
      "Visual balance ensures one side of a screen doesn’t feel awkwardly heavy while the other feels empty. Proportion governs harmonious size relationships between outer containers, inner gaps, headings, and imagery.",
    whyItMatters:
      "Unbalanced layouts create subconscious unease and look amateurish even when typography and colors are individually attractive. Well-proportioned spacing feels immediately calm and trustworthy.",
    example:
      "A 2-column detail screen balances a spacious screenshot canvas on the left with a structured 320–380px feedback column on the right, using even outer margins throughout.",
    commonMistakes: [
      "Making inner card spacing wider than the outer padding around the card edges.",
      "Placing a massive heavy chart beside a sparse single sentence with empty void beneath.",
      "Mixing wildly mismatched corner radii between parent cards and nested buttons.",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "Outer vs. Inner Padding Proportions",
        explanation:
          "A card’s outer padding should always be equal to or larger than the gaps separating child items inside it. Similarly, nested corner radii should harmonize mathematically (`inner radius ≈ outer radius − padding`).",
        whyItMatters:
          "When inner gaps exceed outer padding, children visually drift toward the card border and appear to belong outside the container instead of comfortably inside it.",
        realWorldExample:
          "Apple’s iOS and macOS UI components use mathematically concentric corner radii and generous container margins so nested buttons feel seamlessly tailored.",
        goodExample:
          "Card with `p-5` (20px outer padding) and `gap-3` (12px internal spacing), pairing a `rounded-2xl` (16px) card with `rounded-lg` (8px) nested panels.",
        badExample:
          "Card with `p-2` (8px outer edge) and `gap-6` (24px between children), making text hug the border while splitting apart inside.",
        practicalApplication:
          "Check every card quickly: `padding >= internal gap`, and adjust nested border radii so inner corners curve parallel to outer corners.",
      },
      {
        title: "Distributing Visual Weight",
        explanation:
          "Visual weight combines size, darkness, saturation, and density. You can balance layouts symmetrically (matching twin cards) or asymmetrically (one wide visual canvas paired with a compact, darker control rail).",
        whyItMatters:
          "Good balance keeps the entire viewport feeling intentional across desktop and mobile without awkward blank voids on one side.",
        realWorldExample:
          "Figma balances a wide, airy light canvas against crisp narrow inspector sidebars—giving the artwork room to breathe while keeping tools grounded.",
        goodExample:
          "Even twin cards on a dashboard row stretched to matching height (`h-full`) so their bottoms align cleanly.",
        badExample:
          "Two side-by-side summary cards where the left card is 480px tall and the right card ends abruptly at 140px, leaving a gaping hole.",
        practicalApplication:
          "Use CSS Grid `items-stretch` for peer cards in the same row, and match column proportions to content volume instead of forcing rigid 50/50 splits everywhere.",
      },
    ],
    checklist: [
      "Is outer container padding equal to or larger than internal child gaps?",
      "Do nested corner radii sit harmoniously inside outer card corners?",
      "Do side-by-side grid cards stretch to matching balanced heights?",
      "Is heavy visual weight balanced cleanly across columns?",
    ],
    takeaway: "Keep outer padding generous and match visual weight intentionally so screens feel calm and grounded.",
    comparison: {
      badTitle: "Lopsided weight",
      badCaption: "Cramped padding and uneven columns create visual tension.",
      goodTitle: "Harmonious proportion",
      goodCaption: "Even padding and balanced widths keep the screen grounded.",
      kind: "balance",
    },
    quiz: [
      {
        type: "concept",
        question: "What padding relationship generally makes a card feel crisp and balanced?",
        options: [
          "Inner child gaps much larger than outer card padding",
          "Outer card padding equal to or larger than inner child spacing",
          "Zero outer padding so text touches the border",
          "Random padding on each of the four sides",
        ],
        correctIndex: 1,
        explanation: "Generous outer padding keeps elements visually grouped inside their container rather than drifting into the border.",
      },
      {
        type: "practical",
        question: "A card has `rounded-2xl` (16px radius) and `p-2` (8px padding). Roughly what inner radius makes a nested thumbnail look concentric?",
        options: ["16px (identical)", "8px (outer radius minus padding)", "48px", "0px only"],
        correctIndex: 1,
        explanation: "Matching `innerRadius ≈ outerRadius - padding` keeps curved borders visually parallel and refined.",
      },
      {
        type: "scenario",
        question: "On a dashboard row, the left card has 6 activity items and the right card has 1 summary bar, leaving awkward empty space below the right card. What improves balance?",
        options: [
          "Make the left font tiny so it hides half the items",
          "Stretch card surfaces evenly (`items-stretch`) or rebalance content between columns",
          "Add a blinking placeholder GIF",
          "Remove borders only from the left card",
        ],
        correctIndex: 1,
        explanation: "Balanced row heights and thoughtful content distribution eliminate lopsided holes across grid rows.",
      },
      {
        type: "concept",
        question: "Which factor adds the MOST visual weight to a UI element?",
        options: [
          "Light muted gray color",
          "Dark high-contrast fill, large size, or saturated color",
          "Empty surrounding margin",
          "Regular body font weight",
        ],
        correctIndex: 1,
        explanation: "Darkness, size, and color saturation all pull visual attention more strongly than quiet neutral tones.",
      },
    ],
  },
]
