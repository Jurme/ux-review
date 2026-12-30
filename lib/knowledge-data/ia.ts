import type { KnowledgeCard } from "@/lib/knowledge-types"

export const IA_CARDS: KnowledgeCard[] = [
  {
    id: "kc-021",
    code: "KC-021",
    slug: "millers-law",
    title: "Miller’s Law",
    category: "ia",
    readMinutes: 5,
    summary: "Chunk complex information into small, memorable groups so readers never lose track.",
    definition:
      "Derived from psychologist George Miller’s famous 1956 paper, Miller’s Law observes that average human short-term working memory can hold roughly 7 (±2) *chunks* of information at a time—though in distracted real-world interfaces, 3–5 clear chunks work even better.",
    whyItMatters:
      "Dumping long unformatted strings, 18-field forms, or giant flat menus overwhelms memory immediately. Chunking transforms raw data into calm, scannable patterns people absorb effortlessly.",
    example:
      "Phone numbers (`415-555-0192`) and credit cards (`4242 4242 4242 4242`) are universally broken into 3–4 digit chunks because nobody remembers 16 solid digits accurately at a glance.",
    commonMistakes: [
      "Misinterpreting Miller’s Law as a rigid rule banning more than 7 links anywhere on a site.",
      "Presenting 16 ungrouped form fields in one uninterrupted vertical column.",
      "Displaying long unbroken ID strings or verification codes with zero spacing.",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "The Power of Chunking",
        explanation:
          "A 'chunk' is a meaningful unit formed by grouping smaller pieces together. Grouping 12 items into 3 labeled categories of 4 gives readers only 3 top-level concepts to hold in mind instead of 12 scattered items.",
        whyItMatters:
          "Chunking doesn’t throw away detail—it organizes detail so working memory stays relaxed even on rich, complex applications.",
        realWorldExample:
          "Shopify Checkout groups ~14 fields cleanly into Contact, Delivery, and Payment sections, while Slack organizes dozens of channels under collapsible headings like Projects and Teams.",
        goodExample:
          "A review form divided into 3 short labeled sections: '1. Basic details', '2. Design link', and '3. Reviewers'.",
        badExample:
          "Fourteen inputs stacked seamlessly from top to bottom with zero section labels or visual breaks.",
        practicalApplication:
          "Whenever a list, form, or menu grows past 6–7 items, ask: 'What natural groups do these belong to?' Label each group briefly and separate them with clean whitespace.",
      },
      {
        title: "Formatting Numbers, Codes & Scannable Cards",
        explanation:
          "Apply chunking at the micro level too: space out OTP codes, card numbers, phone numbers, and dates, and trim list cards down to the 3–5 facts someone actually uses to decide.",
        whyItMatters:
          "Formatted inputs drastically lower typo rates, while focused cards let teams scan 20 records in seconds instead of opening every single item.",
        realWorldExample:
          "Banking apps insert subtle spaces automatically as you type card numbers, and Apple’s verification SMS auto-fills neatly spaced 6-digit codes.",
        goodExample:
          "Formatting a phone input as `(415) 555-0192` and keeping each card preview to Category · Title · Summary · Status.",
        badExample:
          "Displaying `4155550192` or cramming 11 separate metadata fields inside every small card tile.",
        practicalApplication:
          "Add visual separators on long numeric fields automatically, and audit cards to show only the details needed *before* clicking in.",
      },
    ],
    checklist: [
      "Are long forms or menus organized into 3–5 labeled logical groups?",
      "Are multi-digit strings (phone, card, OTP codes) formatted into short chunks?",
      "Does each card preview focus on the key facts needed to decide?",
      "Avoids arbitrary caps—grouping serves clarity, not dogma.",
    ],
    takeaway: "Organize dense information into short, labeled chunks—clarity beats counting items rigidly.",
    comparison: {
      badTitle: "Unchunked wall",
      badCaption: "A long unbroken string of items overloads working memory.",
      goodTitle: "Digestible chunks",
      goodCaption: "Short grouped sections let the eye scan effortlessly.",
      kind: "miller",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the most accurate practical takeaway of Miller’s Law for UX design?",
        options: [
          "Never allow more than 7 words on an entire screen",
          "Group dense information into smaller, meaningful chunks to reduce memory effort",
          "Delete secondary pages to hit exactly 5 links",
          "Color every item a different hue",
        ],
        correctIndex: 1,
        explanation: "Miller’s Law isn’t an arbitrary cap—it’s about chunking related pieces into memorable groups.",
      },
      {
        type: "practical",
        question: "Why are 16-digit card numbers formatted as `4242 4242 4242 4242`?",
        options: [
          "Banks charge lower fees for spaces",
          "Chunking into groups of 4 dramatically eases scanning and typo detection",
          "CSS requires spaces in numeric inputs",
          "It hides the card number from autofill",
        ],
        correctIndex: 1,
        explanation: "Short 4-digit chunks fit comfortably in short-term memory so users verify entries accurately.",
      },
      {
        type: "scenario",
        question: "A long onboarding form has 15 flat inputs with no headings. What is the cleanest fix?",
        options: [
          "Shrink the font size so all 15 fit without scrolling",
          "Organize the fields into 3–4 short labeled sections (e.g., Profile, Team, Preferences)",
          "Remove every label",
          "Randomize the field order",
        ],
        correctIndex: 1,
        explanation: "Section chunking turns an intimidating wall of fields into quick, digestible milestones.",
      },
      {
        type: "concept",
        question: "Which is a common MISINTERPRETATION of Miller’s Law?",
        options: [
          "Using whitespace to separate groups",
          "Refusing to include an 8th useful link inside a clear categorized menu",
          "Formatting phone numbers with dashes",
          "Limiting preview cards to the most useful metadata",
        ],
        correctIndex: 1,
        explanation: "Categorized menus can easily hold more than 7 total links as long as items are cleanly grouped and scannable.",
      },
    ],
  },
  {
    id: "kc-022",
    code: "KC-022",
    slug: "progressive-disclosure",
    title: "Progressive Disclosure",
    category: "ia",
    readMinutes: 5,
    summary: "Show essential information first and reveal advanced options only when users need them.",
    definition:
      "Progressive disclosure defers secondary, rare, or complex details to a later step, expandable panel, drawer, or detail modal—keeping the initial view serene and approachable while preserving full power underneath.",
    whyItMatters:
      "80% of users rely on roughly 20% of a product’s controls during everyday tasks. Showing the other 80% of advanced flags upfront overwhelms beginners and slows everyone else down.",
    example:
      "Google Chrome hides advanced developer/network flags inside Settings → System; Slack keeps message rows crisp while revealing reactions, threads, and overflow tools on hover or click.",
    commonMistakes: [
      "Hiding high-frequency primary actions inside nested accordions or 'Advanced' drawers.",
      "Stacking 4+ levels of disclosures so users feel trapped inside endless popups.",
      "Using vague trigger labels like 'More' when 'Filter options' or 'Advanced scheduling' is clearer.",
    ],
    lessonGroupLabel: "Pattern",
    lessons: [
      {
        title: "Lead With the 20% Core Essentials",
        explanation:
          "Put the actions and facts needed by almost every user right on the surface. Place specialist parameters, edge-case overrides, and long explanations cleanly one click away.",
        whyItMatters:
          "Clean defaults welcome first-time users immediately without forcing experienced users to give up deep configuration.",
        realWorldExample:
          "Apple’s macOS Print dialog opens cleanly to Printer, Copies, and Pages—revealing layout, color sync, and paper-handling options neatly only when expanded.",
        goodExample:
          "Review creation starts with Title, Design link, and Reviewers, keeping optional custom deadline notes collapsed under 'Add extra details'.",
        badExample:
          "Showing webhooks, raw JSON flags, notification matrices, and audit retention fields simultaneously on step 1 of creating a quick review.",
        practicalApplication:
          "Categorize every control as 'Core (every visit)', 'Occasional', or 'Rare'. Show Core upfront, Occasional behind one clean toggle/tab, and Rare inside dedicated Settings.",
      },
      {
        title: "Layering Depth Predictably (Max 2 Levels)",
        explanation:
          "The cleanest progressive disclosure stays shallow—usually Overview → Detail view or Main form → Expandable section. Give disclosure triggers honest descriptive labels so users know what sits behind them.",
        whyItMatters:
          "Deeply nested accordions inside tabs inside modals disorient users completely and hide features permanently.",
        realWorldExample:
          "GitHub pull requests keep summary checks upfront, clicking a check expands logs inline, and clicking a file opens its full diff—never burying core tasks 5 layers deep.",
        goodExample:
          "Knowledge cards show Category, Title, and Summary in the grid, opening a single focused learning modal with step-by-step lessons and quiz.",
        badExample:
          "Clicking 'Advanced' reveals another 'Show more settings' link that opens a third modal on top of the first two.",
        practicalApplication:
          "Label expandable triggers specifically ('Show advanced filters', 'View full explanation') and keep disclosure depth to 1–2 layers max.",
      },
    ],
    checklist: [
      "Are everyday essentials visible immediately with zero extra clicks?",
      "Are rare or specialist options cleanly deferred behind clearly labeled controls?",
      "Does disclosure stay shallow (1–2 layers) without nested modal stacking?",
      "Is returning from deeper detail effortless and unmistakable?",
    ],
    takeaway: "Keep the surface calm with essentials upfront; let curious or advanced users pull deeper detail on demand.",
    comparison: {
      badTitle: "Everything at once",
      badCaption: "Advanced settings crowd out the core task on first load.",
      goodTitle: "Layered detail",
      goodCaption: "Essentials stay clean upfront with extras one click away.",
      kind: "disclosure",
    },
    quiz: [
      {
        type: "practical",
        question: "Which example uses progressive disclosure effectively?",
        options: [
          "Hiding the primary Save button inside a collapsed accordion",
          "Showing Title, Link, and Reviewers upfront while tucking rare options inside 'More options'",
          "Splitting a 2-field login form into 5 separate pages",
          "Opening 4 nested modals stacked on top of each other",
        ],
        correctIndex: 1,
        explanation: "Good progressive disclosure keeps daily essentials upfront and reveals rare controls only when asked.",
      },
      {
        type: "concept",
        question: "What is the risk of nesting disclosures 4 or 5 layers deep?",
        options: [
          "Pages become too fast to read",
          "Users lose orientation and important features become effectively invisible",
          "Buttons become too big to click",
          "Colors automatically lose contrast",
        ],
        correctIndex: 1,
        explanation: "Keeping layered depth shallow (1–2 levels) protects discoverability and spatial memory.",
      },
      {
        type: "practical",
        question: "Which label works best on a toggle that reveals timezone and recurrence controls?",
        options: ["...", "Click here", "Advanced scheduling options", "Misc"],
        correctIndex: 2,
        explanation: "Honest, specific labels let users instantly decide whether they need to expand the panel.",
      },
      {
        type: "scenario",
        question: "A power-user feature is used by 5% of visitors, yet occupies 45% of the main dashboard screen. What should you do?",
        options: [
          "Delete it entirely with no replacement",
          "Move it cleanly behind a secondary tab, drawer, or 'More options' panel so the 95% flow stays calm",
          "Make the font bold red so everyone notices it",
          "Show it twice on the same screen",
        ],
        correctIndex: 1,
        explanation: "Deferring low-frequency tools keeps the primary screen fast and calm for everyone while preserving full power.",
      },
    ],
  },
  {
    id: "kc-023",
    code: "KC-023",
    slug: "cognitive-load",
    title: "Cognitive Load",
    category: "ia",
    readMinutes: 6,
    summary: "Understand the 3 types of cognitive load and cut visual noise ruthlessly.",
    definition:
      "Cognitive load is the total mental effort required to read, interpret, and act inside an interface. Originating in educational psychology (John Sweller), it divides cleanly into three distinct types: **Intrinsic**, **Extraneous**, and **Germane**.",
    whyItMatters:
      "Human attention is strictly finite. Every unnecessary border, jargon word, pop-up banner, or ambiguous icon spends mental fuel that should have gone toward the user’s real goal.",
    example:
      "Removing rows of colorful decorative badges in favor of calm muted text (`Interaction · 5 min`) cuts extraneous noise instantly so readers focus strictly on the lesson title.",
    commonMistakes: [
      "Assuming all complexity is bad—some real tasks have natural intrinsic complexity that needs clear guidance, not fake oversimplification.",
      "Decorating dashboards with glowing shadows, competing accent hues, and redundant summary cards.",
      "Forcing users to remember data from an earlier tab while making a decision on a new screen.",
    ],
    lessonGroupLabel: "Type",
    lessons: [
      {
        title: "1. Intrinsic Load",
        explanation:
          "Intrinsic load is the inherent, unavoidable complexity of the task itself—like filing taxes, reviewing a multi-screen checkout flow, or configuring user permissions. You can’t erase it entirely, so you break it into calm sequential steps.",
        whyItMatters:
          "Trying to pretend a complex task is '1 click magic' hides crucial context and causes mistakes. Respecting intrinsic load means structuring steps clearly.",
        realWorldExample:
          "TurboTax breaks complex tax law into focused, friendly step-by-step questions—never hiding required rules, yet keeping each single moment manageable.",
        goodExample:
          "Teaching Nielsen’s 10 Heuristics one dedicated lesson at a time with Previous/Next progress instead of dumping all 10 walls of text onto one scrolling sheet.",
        badExample:
          "Dumping 2,000 words of policies, all 10 principles, examples, and a quiz onto a single unbroken modal screen.",
        practicalApplication:
          "Identify naturally rich tasks and pace them with clear headings, sequential steps, sensible defaults, and concrete examples.",
      },
      {
        title: "2. Extraneous Load",
        explanation:
          "Extraneous load is *unnecessary* mental friction caused purely by poor design—extra borders, confusing jargon, inconsistent button placement, distracting animations, and redundant status pills.",
        whyItMatters:
          "This is the easiest load for UX designers to eliminate—and eliminating it immediately makes the entire product feel faster, calmer, and smarter.",
        realWorldExample:
          "Linear stripped away bloated Jira fields, nested gradients, and noisy banners so engineers focus cleanly on the issue title and next step.",
        goodExample:
          "Quiet unboxed metadata (`Usability · 5 min`), generous whitespace, crisp typography, and zero distracting promo banners inside working screens.",
        badExample:
          "Cards overloaded with 5 colored capsules, double nested borders, blinking tooltips, and filler sentences repeating the heading verbatim.",
        practicalApplication:
          "Run a ruthless 'noise audit' on every view: ask of each border, badge, and sentence, 'If I delete this, is the task still crystal clear?' If yes, delete it.",
      },
      {
        title: "3. Germane Load",
        explanation:
          "Germane load is the *helpful, productive* mental effort spent actually understanding a concept or mastering a workflow—building lasting mental models.",
        whyItMatters:
          "Great learning and productivity tools don’t aim for zero thinking—they eliminate wasted extraneous friction so users can invest effort into real understanding and mastery.",
        realWorldExample:
          "Duolingo and interactive coding sandboxes pair focused lessons with short scenario quizzes that actively reinforce mental models.",
        goodExample:
          "A focused principle lesson followed immediately by a real-world example, Good vs. Bad comparison, and practical scenario quiz.",
        badExample:
          "Walls of abstract academic definitions with zero concrete product examples or active checks to reinforce learning.",
        practicalApplication:
          "Support germane effort with familiar patterns, side-by-side comparisons, clear analogies, and short active knowledge checks right after learning.",
      },
    ],
    checklist: [
      "Intrinsic: Are complex tasks paced into calm sequential steps?",
      "Extraneous: Have unnecessary borders, badges, jargon, and filler words been stripped?",
      "Germane: Do real-world examples and checks help build lasting understanding?",
      "Does each screen center cleanly on one primary user goal?",
    ],
    takeaway: "Strip extraneous noise ruthlessly, pace intrinsic complexity, and reward productive understanding.",
    comparison: {
      badTitle: "Noisy chrome",
      badCaption: "Nested boxes, extra badges, and heavy dividers compete for attention.",
      goodTitle: "Calm focus",
      goodCaption: "Generous whitespace and quiet typography keep the goal obvious.",
      kind: "cognitive-load",
    },
    quiz: [
      {
        type: "concept",
        question: "Which type of cognitive load should UX designers work hardest to ELIMINATE?",
        options: ["Intrinsic load", "Extraneous load", "Germane load", "None of them"],
        correctIndex: 1,
        explanation: "Extraneous load is wasted mental friction caused purely by cluttered UI, jargon, or inconsistent patterns.",
      },
      {
        type: "scenario",
        question: "Replacing 6 colorful pills and 3 nested borders with quiet muted text lowers which type of cognitive load?",
        options: ["Intrinsic load", "Extraneous load", "Germane load", "Server load"],
        correctIndex: 1,
        explanation: "Removing decorative visual clutter frees attention immediately for the actual content and decision.",
      },
      {
        type: "concept",
        question: "Breaking a complex 10-part lesson into 10 sequential screens with Previous/Next navigation primarily helps manage:",
        options: ["Intrinsic load", "Network latency", "Color contrast", "Browser caching"],
        correctIndex: 0,
        explanation: "Pacing naturally rich content keeps intrinsic complexity digestible without discarding depth.",
      },
      {
        type: "concept",
        question: "How do real-world examples and scenario-based quizzes support germane load?",
        options: [
          "They add random visual decoration",
          "They help learners build durable, practical mental models they can apply later",
          "They hide core concepts",
          "They reduce text contrast",
        ],
        correctIndex: 1,
        explanation: "Germane load is productive mental effort that cements genuine understanding.",
      },
    ],
  },
  {
    id: "kc-024",
    code: "KC-024",
    slug: "navigation-patterns",
    title: "Navigation Patterns",
    category: "ia",
    readMinutes: 6,
    summary: "Pick the right navigation pattern so users always know where they are and how to return.",
    definition:
      "Navigation answers three questions instantaneously on every screen: *Where am I?*, *Where can I go?*, and *How do I go back?* Choosing the right pattern depends on how many top-level areas and nested levels your product holds.",
    whyItMatters:
      "Confusing navigation traps users in dead ends, hides valuable sections, and makes even simple apps feel labyrinthine.",
    example:
      "This workspace pairs a persistent left sidebar (top-level areas), segmented tabs (peer views inside Knowledge), breadcrumbs/back links on detail pages, and responsive mobile menus.",
    commonMistakes: [
      "Using vague, overlapping labels (e.g., putting both 'Overview' and 'Summary' and 'Home' side by side).",
      "Forgetting a crisp, unmistakable active indicator showing the current page.",
      "Using a sidebar with 25 ungrouped links competing equally for attention.",
    ],
    lessonGroupLabel: "Pattern",
    lessons: [
      {
        title: "1. Persistent Sidebar",
        explanation:
          "A vertical left navigation rail displaying 5–10 clear top-level sections. Works best for focused desktop web apps and SaaS workspaces where people switch frequently between core tools.",
        whyItMatters:
          "Sidebars scale cleanly for longer English/translated labels, give instant spatial orientation, and preserve horizontal header space for page titles and actions.",
        realWorldExample:
          "Linear, Notion, Slack, and Figma organize core workspace destinations inside a clean collapsible left sidebar.",
        goodExample:
          "Short 1–2 word labels (Dashboard, Reviews, Calendar, Knowledge, Settings) with crisp active highlight and clean mobile drawer.",
        badExample:
          "Cramming 18 horizontal tabs across a narrow top bar where labels wrap onto two lines or clip off the right edge.",
        practicalApplication:
          "Keep sidebar lists under ~8–10 top-level items (group extras under a calm sub-heading), pair icons consistently, and highlight the active route unmistakably.",
      },
      {
        title: "2. Segmented Tab Bar",
        explanation:
          "A compact horizontal bar switching cleanly between closely related *peer* views inside the exact same page—such as Overview, Usability, Visual Design, and Interaction.",
        whyItMatters:
          "Tabs preserve shared page context so users flip quickly between sibling views without losing mental orientation or feeling like they jumped to a different product.",
        realWorldExample:
          "GitHub switches neatly between Code, Issues, Pull Requests, and Actions inside every repository header using clear underline tabs.",
        goodExample:
          "Crisp 1–2 word tab labels inside a quiet container with the active tab elevated sharply in white.",
        badExample:
          "Using tabs to step through a linear sequential wizard (where Step 1 must happen before Step 2) or squeezing 12 long labels onto one line.",
        practicalApplication:
          "Use tabs strictly for sibling views of the same subject—never for unrelated top-level destinations or strict sequential flows.",
      },
      {
        title: "3. Breadcrumbs",
        explanation:
          "A compact horizontal trail (`Reviews / Q4 Onboarding / Feedback`) showing exactly where a nested page sits inside the site hierarchy, letting users climb back up in one click.",
        whyItMatters:
          "Breadcrumbs orient deep-link visitors arriving from an email or Slack message who never passed through the parent listing page.",
        realWorldExample:
          "Google Drive, Dropbox, and documentation hubs rely on crisp breadcrumbs so users jump straight from deeply nested files back to any parent folder.",
        goodExample:
          "`All reviews / Checkout Flow` at the top of a detail screen, making the parent list instantly one click away.",
        badExample:
          "A deeply nested detail view showing zero parent path and forcing users to hit the browser Back button blindly.",
        practicalApplication:
          "Add breadcrumbs or a clear '← Back to [Parent]' link on every nested detail or edit route, keeping the final current item unlinked.",
      },
      {
        title: "4. Global Search & Command Palette",
        explanation:
          "A fast keyboard-driven launcher (`Cmd+K` / `Ctrl+K`) and header search bar allowing experienced users to leap straight to any record, person, or action without clicking through menus.",
        whyItMatters:
          "As workspaces grow from 10 items to 500+, direct search and command palettes stay fast when browsing folders slows down.",
        realWorldExample:
          "Linear, Notion, Raycast, and GitHub turn `Cmd+K` into a calm, universal accelerator that complements visual navigation.",
        goodExample:
          "Clear search shortcut sitting calmly alongside the sidebar—never replacing standard clickable navigation for newcomers.",
        badExample:
          "Hiding every core destination strictly inside a command bar with zero visible links for first-time users.",
        practicalApplication:
          "Pair search/command palettes as an *accelerator* beside visible browsing navigation, surfacing recent items immediately on open.",
      },
    ],
    checklist: [
      "Are navigation labels short, clear, and mutually exclusive?",
      "Is the active page or tab unmistakably highlighted?",
      "Can nested detail views return smoothly to their parent listing?",
      "Does navigation collapse gracefully into a usable mobile menu?",
    ],
    takeaway: "Always answer where the user is, where they can go next, and how to get back in one glance.",
    comparison: {
      badTitle: "Ambiguous nav",
      badCaption: "Long overlapping labels and no active indicator disorient users.",
      goodTitle: "Clear orientation",
      goodCaption: "Short labels and distinct active state keep movement effortless.",
      kind: "navigation",
    },
    quiz: [
      {
        type: "concept",
        question: "Which pattern is BEST for switching between peer categories (like Usability, Visual, Interaction) inside the same page?",
        options: ["Breadcrumbs", "Segmented tab bar", "Separate browser popups", "Footer links"],
        correctIndex: 1,
        explanation: "Tabs keep users grounded inside the same page context while switching smoothly between sibling views.",
      },
      {
        type: "scenario",
        question: "A reviewer clicks a Slack link straight into a deeply nested detail page and isn’t sure how to return to the parent list. What helps most?",
        options: [
          "Removing the header completely",
          "Showing clear breadcrumbs or a '← Back to All reviews' link at the top",
          "Putting a tiny link only in the bottom footer",
          "Forcing them to log out and back in",
        ],
        correctIndex: 1,
        explanation: "Breadcrumbs orient deep-link visitors instantly and give one-click ascent to parent screens.",
      },
      {
        type: "practical",
        question: "Why should a global `Cmd+K` command palette NOT replace a visible sidebar entirely?",
        options: [
          "Keyboard shortcuts only work on tablets",
          "Newcomers need visible browsing cues to discover what areas exist before using shortcuts",
          "`Cmd+K` cannot navigate between routes",
          "Sidebars are legally required",
        ],
        correctIndex: 1,
        explanation: "Command palettes shine as optional accelerators layered alongside clear visual navigation.",
      },
      {
        type: "practical",
        question: "What makes top-level navigation labels easiest to scan quickly?",
        options: [
          "Full explanatory sentences for each link",
          "Short, distinct 1–2 word labels paired with a crisp active state",
          "Identical icons with zero text labels",
          "Rotating synonyms every week",
        ],
        correctIndex: 1,
        explanation: "Concise, non-overlapping labels paired with strong active highlighting minimize scanning friction.",
      },
    ],
  },
  {
    id: "kc-025",
    code: "KC-025",
    slug: "content-hierarchy",
    title: "Content Hierarchy",
    category: "ia",
    readMinutes: 4,
    summary: "Order information by user priority using the inverted pyramid and scannable headings.",
    definition:
      "Content hierarchy determines the *order and structure* of words on a page—putting the most important conclusion and next action first, followed by supporting detail, and finally optional background context.",
    whyItMatters:
      "Online readers skim ruthlessly: studies show most people read under 30% of words on a page. Burying the key takeaway at the bottom guarantees critical information goes completely unseen.",
    example:
      "A clean review summary opens with the headline status and key recommendation up top, then lists detailed checklist findings, and puts chronological comments beneath.",
    commonMistakes: [
      "Opening screens with a long corporate preamble before stating the answer.",
      "Writing dense 8-line paragraphs instead of tight 1–3 sentence blocks.",
      "Using vague headings like 'Details' or 'More Info' that reveal zero meaning when skimmed.",
    ],
    lessonGroupLabel: "Technique",
    lessons: [
      {
        title: "The Inverted Pyramid",
        explanation:
          "Borrowed from journalism, the inverted pyramid starts with the essential bottom-line conclusion first, backs it up with key evidence and actions in the middle, and saves deep background context for last.",
        whyItMatters:
          "Even someone who reads strictly the first three seconds walks away with the exact right takeaway and decision.",
        realWorldExample:
          "BBC News articles, Stripe billing receipts, and GitHub PR summaries put the headline verdict and total/status right at the very top.",
        goodExample:
          "First line: '4 of 5 passed — ready for launch.' Followed by bulleted highlights, then full logs below.",
        badExample:
          "Three paragraphs explaining how the review process began before mentioning in the final sentence that the build actually failed.",
        practicalApplication:
          "Draft every summary card, notification, and modal top-down: (1) What happened / answer, (2) Why it matters / action, (3) Supporting detail.",
      },
      {
        title: "Descriptive Headings & Concise Blocks",
        explanation:
          "Write headings that tell the story *on their own* if someone skips all body text. Keep paragraphs short (1–3 sentences) and pull actionable steps into crisp bulleted lists.",
        whyItMatters:
          "Scannable structure helps busy readers land immediately on the exact detail answering their question—boosting both speed and comprehension.",
        realWorldExample:
          "GOV.UK and Stripe documentation structure every guide around explicit action headings ('Set up webhooks', 'Handle failed charges') and short crisp paragraphs.",
        goodExample:
          "Clear subheadings ('Why it matters', 'Real-world example', 'Practical application') splitting dense ideas into airy, instantly readable blocks.",
        badExample:
          "One 180-word unbroken wall of text beneath the vague heading 'Information'.",
        practicalApplication:
          "Run the 'heading-only read': hide all body copy temporarily. Can a reader still grasp the entire structure and find their answer? If not, sharpen the headings.",
      },
    ],
    checklist: [
      "Is the core takeaway or status visible immediately at the top?",
      "Do subheadings summarize each block clearly on their own?",
      "Are paragraphs crisp (1–3 short sentences) rather than walls of text?",
      "Are action steps formatted as scannable bullets or numbered steps?",
    ],
    takeaway: "Put the answer first and write headings that tell the story even when skimmed.",
    comparison: {
      badTitle: "Buried takeaway",
      badCaption: "Dense prose hides the key decision deep inside long paragraphs.",
      goodTitle: "Inverted pyramid",
      goodCaption: "Key answer first, crisp subheadings, and scannable details below.",
      kind: "content-hierarchy",
    },
    quiz: [
      {
        type: "concept",
        question: "In the inverted pyramid structure, where should the key conclusion or status appear?",
        options: [
          "At the very bottom after background context",
          "Up front at the top where skimmers spot it immediately",
          "Hidden inside a hover tooltip",
          "Inside a downloadable PDF only",
        ],
        correctIndex: 1,
        explanation: "Leading with the core conclusion respects real-world scanning habits.",
      },
      {
        type: "practical",
        question: "Which subheading is MOST helpful for someone scanning a long guide?",
        options: ["Info", "Misc", "How to recover from failed payments", "Section 3"],
        correctIndex: 2,
        explanation: "Descriptive headings let readers locate exact answers instantly without reading every paragraph.",
      },
      {
        type: "scenario",
        question: "A 10-sentence paragraph lists 4 critical accessibility checks inline. What improves comprehension immediately?",
        options: [
          "Justifying the text tightly on both margins",
          "Breaking the paragraph into a crisp 1-sentence lead followed by 4 concise bullet items",
          "Making the paragraph uppercase",
          "Adding a scrolling marquee",
        ],
        correctIndex: 1,
        explanation: "Short bulleted lists let the eye capture distinct items effortlessly instead of unpacking a dense sentence wall.",
      },
      {
        type: "concept",
        question: "How do you run a quick 'heading-only read' check?",
        options: [
          "Check only the headings to verify a skimmer can still understand the flow and locate key info",
          "Delete all headings before launching",
          "Count how many vowels appear in titles",
          "Align every heading to the right edge",
        ],
        correctIndex: 0,
        explanation: "Strong headings work like a clean outline that communicates meaning even at a glance.",
      },
    ],
  },
]
