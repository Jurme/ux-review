import type { KnowledgeCard } from "@/lib/knowledge-types"

export const RESEARCH_CARDS: KnowledgeCard[] = [
  {
    id: "kc-026",
    code: "KC-026",
    slug: "mental-models",
    title: "Mental Models",
    category: "research",
    readMinutes: 5,
    summary: "Align how your product works with what users already expect based on past experience.",
    definition:
      "A **mental model** is the internal picture users hold of how a system works—shaped by real-world tools and other apps they use. When your product’s **conceptual model** matches the user’s mental model, everything feels natural.",
    whyItMatters:
      "Mental-model mismatches cause baffling surprises: users save work expecting it to stay private and discover it went live, or delete a shortcut expecting only a link to vanish and lose the whole file.",
    example:
      "Designers expect 'Archive' to hide completed reviews safely from active queues without destroying history—keeping active vs. archived clearly separated matches that mental picture.",
    commonMistakes: [
      "Assuming your engineering team’s database schema makes intuitive sense to regular users.",
      "Using ambiguous overlapping nouns (like 'Workspace', 'Space', 'Team', and 'Project') without clear distinction.",
      "Never testing terminology with people outside the product team.",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "User Mental Model vs. System Model",
        explanation:
          "Engineers organize apps around efficient backend models (tables, foreign keys, webhooks). Users think around real-world outcomes (projects, drafts, sharing, history). Great UX bridges the gap by speaking the user’s mental model cleanly.",
        whyItMatters:
          "Whenever internal jargon leaks into UI labels, users must reverse-engineer how your database works just to finish ordinary tasks.",
        realWorldExample:
          "Dropbox’s genius was mirroring a simple local desktop folder—users instantly understood syncing files across computers without reading a word about cloud buckets.",
        goodExample:
          "Clearly labeled concepts like 'Active reviews', 'Drafts', and 'Archive' reflecting how teams naturally think about project lifecycles.",
        badExample:
          "Exposing backend terminology like 'Object State: Soft_Deleted_Flag=False' or forcing users to pick between 'Node' and 'Cluster'.",
        practicalApplication:
          "Run quick 5-minute 'card sorting' or ask 3 new users: 'What do you expect will happen if you click this?' Revise labels wherever guesses miss the mark.",
      },
      {
        title: "Bridging New Concepts Safely",
        explanation:
          "Occasionally a product introduces a genuinely new capability that users don’t have a mental model for yet. Anchor it to a familiar analogy (folders, cards, threads, inbox) and show one concrete example right away.",
        whyItMatters:
          "Familiar analogies shorten onboarding dramatically so people grasp powerful new workflows in seconds instead of struggling through manuals.",
        realWorldExample:
          "Notion introduced flexible database blocks using familiar metaphors like 'Pages', 'To-do lists', and 'Tables' so users felt immediately at home.",
        goodExample:
          "Comparing a new review queue to a familiar checklist or inbox with clear before/after feedback.",
        badExample:
          "Inventing brand-new branded jargon for every single menu item ('Flips', 'Pulses', 'Nodes', 'Shards') with zero familiar context.",
        practicalApplication:
          "Avoid inventing clever vocabulary for everyday features. Use plain familiar nouns first, and explain genuinely new concepts with a 1-line real-world analogy.",
      },
    ],
    checklist: [
      "Do terms and categories match how real users talk about their work?",
      "Does every action produce the exact outcome a first-time user anticipates?",
      "Are internal backend or database concepts kept out of user-facing labels?",
      "Are any genuinely new concepts anchored to a familiar analogy?",
    ],
    takeaway: "Design around how users *picture* the task, not how the database stores it.",
    comparison: {
      badTitle: "System-centric model",
      badCaption: "Internal database labels force users to translate what things mean.",
      goodTitle: "User-centric model",
      goodCaption: "Clear everyday concepts map directly to how teams work.",
      kind: "mental-model",
    },
    quiz: [
      {
        type: "concept",
        question: "What causes a mental model mismatch in UX?",
        options: [
          "Using everyday language familiar to users",
          "Exposing internal system structure that behaves differently from what users expect",
          "Providing a clear search bar",
          "Grouping related items together",
        ],
        correctIndex: 1,
        explanation: "When a UI operates differently from users’ mental expectations, confusion and mistakes spike immediately.",
      },
      {
        type: "scenario",
        question: "Users click 'Remove from folder' thinking it only untags the file, but it permanently deletes the file across the whole app. What happened?",
        options: [
          "A Fitts’s Law violation",
          "A serious mental model mismatch with destructive consequences",
          "Poor font selection",
          "A color contrast failure",
        ],
        correctIndex: 1,
        explanation: "The action label and behavior clashed dangerously with what users expected 'Remove from folder' to do.",
      },
      {
        type: "practical",
        question: "What is a fast, lightweight way to validate whether your navigation labels match users’ mental models?",
        options: [
          "Guess privately until launch day",
          "Run a quick card sort or ask 3–5 users what they expect each label to contain before building",
          "Copy another industry’s database names",
          "Hide all labels inside icons",
        ],
        correctIndex: 1,
        explanation: "Even a 5-minute test with real users surfaces jargon and unexpected groupings immediately.",
      },
      {
        type: "concept",
        question: "Why was Dropbox’s 'shared folder' metaphor so instantly understandable?",
        options: [
          "It invented 12 new cloud-engineering words",
          "It anchored new cloud syncing directly onto a folder mental model everyone already knew",
          "It removed all visual icons",
          "It disabled keyboard shortcuts",
        ],
        correctIndex: 1,
        explanation: "Mapping novel technology onto familiar everyday metaphors cuts onboarding effort dramatically.",
      },
    ],
  },
  {
    id: "kc-027",
    code: "KC-027",
    slug: "user-journey-mapping",
    title: "User Journey Mapping",
    category: "research",
    readMinutes: 7,
    summary: "Walk through all 5 journey stages so you fix broken handoffs, not just isolated screens.",
    definition:
      "A **user journey map** captures the complete story of how a person accomplishes a goal across every touchpoint—their trigger, first impression, core actions, confirmation, and follow-up—alongside their thoughts and friction points.",
    whyItMatters:
      "Mockups often look pristine individually while failing miserably *between* screens: confusing invite emails, blank landing states, missing loading cues, or dead ends right after submitting.",
    example:
      "Reviewing a peer-feedback flow end-to-end inspects how the invite arrives, how fast the design loads, how effortless leaving a comment feels, what confirms success, and how the reviewer returns later.",
    commonMistakes: [
      "Critiquing only one isolated screenshot without checking how the user arrived or left.",
      "Mapping only internal ideal happy paths and ignoring errors, waiting, or mobile switches.",
      "Creating giant wall posters nobody ever updates or ties back to concrete fixes.",
    ],
    lessonGroupLabel: "Stage",
    lessons: [
      {
        title: "1. Trigger & Entry",
        explanation:
          "Every journey starts somewhere *outside* the main screen—an email invite, a Slack ping, a dashboard notification, or a search result. Check whether the entry clearly sets context and carries the user straight to the right spot.",
        whyItMatters:
          "Dropped context between email and app (e.g., landing on a generic homepage instead of the requested review) forces extra searching right when motivation starts.",
        realWorldExample:
          "Linear and GitHub notification emails deep-link straight to the exact comment or PR section—never forcing users to hunt after signing in.",
        goodExample:
          "Invite email names the exact design, deadline, and sender, with a button linking directly into that review screen.",
        badExample:
          "A vague email reading 'New notification available' linking strictly to a generic login screen that forgets your destination.",
        practicalApplication:
          "Always trace entry paths: test deep links while signed out, confirm post-login redirects return to the intended item, and match email titles to screen headers.",
      },
      {
        title: "2. Orientation",
        explanation:
          "In the first 3–5 seconds after arriving, users ask: 'What am I looking at? Why does it matter? What should I do first?' Clear headings, quiet metadata, and focused primary CTAs orient immediately.",
        whyItMatters:
          "If visitors feel lost on arrival, they bounce or ping a teammate asking 'Wait—what am I supposed to review here?'",
        realWorldExample:
          "Notion’s clean shared documents open with a crisp title, author/date context, and clear edit/comment permissions right in view.",
        goodExample:
          "Opening a review shows the title, owner, due date, progress count, and clear 'Add feedback' entry immediately.",
        badExample:
          "Landing on an unlabeled image gallery with zero title, deadline, or clue about whether the user is viewing, editing, or approving.",
        practicalApplication:
          "Show a new teammate the landing screen for 5 seconds and ask: 'What is this and what would you click first?' Fix anything unclear.",
      },
      {
        title: "3. Core Action",
        explanation:
          "The central moment where real work happens—filling a form, annotating a screen, completing checkout, or taking a quiz. Remove interruptions, preserve typed work, and keep controls calm and responsive.",
        whyItMatters:
          "Every extra friction point during core action compounds drop-off and erodes patience.",
        realWorldExample:
          "Stripe Checkout keeps the entire core payment flow tight on one clean, forgiving screen with instant card formatting and crisp inline validation.",
        goodExample:
          "Users complete feedback inline without losing scroll position, with instant draft auto-save and calm error handling.",
        badExample:
          "Navigating away to edit a note wipes the entire half-written comment form and drops users back at the top of the page.",
        practicalApplication:
          "Watch one real person complete the core action end-to-end without coaching. Write down every pause, backtrack, and repeated click.",
      },
      {
        title: "4. Confirmation",
        explanation:
          "The exact moment right after the user clicks Submit, Send, Save, or Pay. Give unmistakable closure: confirm what succeeded, when it happened, and what happens next (e.g., who was notified).",
        whyItMatters:
          "By the Peak–End Rule, ending weakly—with a silent redirect or disappearing spinner—leaves anxious users wondering if their work vanished.",
        realWorldExample:
          "Airbnb ends booking with a joyful clear summary showing confirmation code, check-in date, host contact, and saved itinerary link.",
        goodExample:
          "Clear confirmation state: 'Feedback sent to 3 teammates' with timestamp and direct link back to view or edit.",
        badExample:
          "Submitting a long form quietly reloads back to an empty blank form with zero toast, checkmark, or confirmation.",
        practicalApplication:
          "Design the exact 'after' screen for every primary action—state clearly what was saved, who sees it, and how to undo/adjust if needed.",
      },
      {
        title: "5. Follow-Up & Return",
        explanation:
          "Journeys don’t stop after click #1. Consider how users check status later, receive meaningful replies, archive finished work, or jump cleanly to the next task without hitting a dead end.",
        whyItMatters:
          "Thoughtful follow-up turns one-off visits into reliable habits—and keeps teams aligned smoothly as work moves forward.",
        realWorldExample:
          "GitHub summarizes resolved review threads, alerts participants on updates, and links cleanly to merge or browse the next open pull request.",
        goodExample:
          "After finishing a lesson quiz, results show the score, review breakdown, a Retry button, and a clean link back to Knowledge.",
        badExample:
          "Finishing a major task drops users on a dead blank page with no clue what to do next or where their saved item lives.",
        practicalApplication:
          "Always answer 'What happens tomorrow?'—add crisp activity logs, clear status updates, sensible next links, and clean archived history.",
      },
    ],
    checklist: [
      "Trigger: Do emails/links preserve context and deep-link straight to the target?",
      "Orientation: Is the screen’s purpose and first action clear in 5 seconds?",
      "Core action: Is the main task smooth, forgiving, and protected from data loss?",
      "Confirmation & Follow-up: Is success unmistakable with a clear next step?",
    ],
    takeaway: "Zoom out past individual mockups—friction almost always hides in the handoffs between steps.",
    comparison: {
      badTitle: "Isolated screen view",
      badCaption: "Mockups look tidy individually but miss awkward handoffs.",
      goodTitle: "Connected end-to-end flow",
      goodCaption: "Entry, action, feedback, and follow-up feel seamless together.",
      kind: "journey",
    },
    quiz: [
      {
        type: "concept",
        question: "Why should teams review the full user journey instead of only a single screenshot?",
        options: [
          "Screenshots hide font sizes",
          "Most painful UX friction hides *between* steps—on entry, loading, handoffs, and after submission",
          "Journeys only apply to marketing sites",
          "Single screens cannot be tested",
        ],
        correctIndex: 1,
        explanation: "End-to-end reviews catch broken deep links, blank states, missing confirmations, and dead ends.",
      },
      {
        type: "scenario",
        question: "Clicking a review invite email sends a logged-out user to Sign In—and after signing in, dumps them on the generic dashboard instead of the review. Which stage broke?",
        options: ["Trigger & Entry", "Core Action", "Confirmation", "Follow-Up"],
        correctIndex: 0,
        explanation: "Preserving deep-link destination through sign-in keeps entry seamless.",
      },
      {
        type: "scenario",
        question: "After submitting a 10-minute feedback form, the page refreshes silently back to an empty form with zero toast or receipt. Which stage failed?",
        options: ["Orientation", "Confirmation", "Trigger", "Typography"],
        correctIndex: 1,
        explanation: "Without explicit confirmation, users can’t be sure whether their work actually saved.",
      },
      {
        type: "practical",
        question: "What is the easiest way to spot broken flow handoffs before writing code?",
        options: [
          "Only inspect one static card thumbnail",
          "Click through all 5 stages end-to-end (including logged-out entry, errors, and post-submit screens)",
          "Count border pixels",
          "Ask only the visual designer who built the mockup",
        ],
        correctIndex: 1,
        explanation: "Walking through real transitions surfaces missing states immediately while changes are cheap.",
      },
    ],
  },
  {
    id: "kc-028",
    code: "KC-028",
    slug: "cognitive-biases",
    title: "Cognitive Biases",
    category: "research",
    readMinutes: 8,
    summary: "Recognize all 6 high-impact UX cognitive biases affecting both users and design teams.",
    definition:
      "Cognitive biases are automatic mental shortcuts human brains take to make decisions quickly. They shape how users interpret prices, defaults, and peer activity—AND how designers run reviews and interpret feedback.",
    whyItMatters:
      "Ignoring bias leads to accidental dark patterns, skewed peer reviews, and unfair defaults. Recognizing these 6 patterns helps you design ethical, clearer products and gather far more honest feedback.",
    example:
      "During a design critique, replacing a leading prompt ('Don’t you love this simpler header?') with a neutral task question ('How would you find archived reviews here?') avoids Confirmation Bias.",
    commonMistakes: [
      "Using biases manipulatively (dark patterns like fake urgency or sneaky pre-checked add-ons).",
      "Asking leading questions in user tests or peer reviews that fish for praise.",
      "Forgetting that pre-selected defaults carry huge ethical responsibility.",
    ],
    lessonGroupLabel: "Bias",
    lessons: [
      {
        title: "1. Anchoring Bias",
        explanation:
          "The very first number, option, or comparison shown heavily influences every judgment that follows—even when the initial anchor is arbitrary.",
        whyItMatters:
          "Anchoring shapes how users evaluate pricing, time estimates, severity ratings, and benchmarks across dashboards.",
        realWorldExample:
          "SaaS pricing pages often display the Enterprise tier or crossed-out annual price first so the middle Pro plan feels reasonable by comparison.",
        goodExample:
          "Showing transparent, balanced context (e.g. actual average time alongside current score) so teams judge fairly.",
        badExample:
          "Showing an inflated fake 'Was $299!' price crossed out permanently beside a $49 subscription strictly to manipulate perception.",
        practicalApplication:
          "When presenting metrics, review severities, or pricing, check what value users see *first*—make sure the anchor is honest and genuinely helpful.",
      },
      {
        title: "2. Confirmation Bias",
        explanation:
          "People naturally seek, notice, and remember evidence that confirms what they already believe—while quietly ignoring clues that contradict their favorite idea.",
        whyItMatters:
          "Designers fall in love with their own mockups. Asking leading questions in reviews or interviews rewards polite agreement instead of uncovering real flaws before launch.",
        realWorldExample:
          "Seasoned UX researchers at Airbnb and GOV.UK rigorously script open, neutral prompts ('Walk me through what you’d do next') instead of asking 'Is this easy to use?'.",
        goodExample:
          "'What felt confusing or slow when trying to invite a reviewer here?'",
        badExample:
          "'Isn’t this new layout way cleaner than the old one?'",
        practicalApplication:
          "Invite critiques actively by asking 'Where might a first-time user hesitate?' and write down surprising failures instead of explaining them away.",
      },
      {
        title: "3. Default Bias",
        explanation:
          "Most users accept whichever option is already pre-selected rather than changing it—because changing takes extra cognitive effort and feels like overriding a recommendation.",
        whyItMatters:
          "Defaults carry massive power: an ethical default saves millions of clicks, while a sneaky pre-checked upsell violates user trust.",
        realWorldExample:
          "Privacy-respecting apps default marketing emails OFF and two-factor/autosave protections ON so users stay safe automatically.",
        goodExample:
          "Pre-selecting the user’s local timezone and keeping optional promotional emails cleanly unchecked.",
        badExample:
          "Pre-checking 'Subscribe to partner offers and SMS promotions' during checkout hoping people miss the tiny box.",
        practicalApplication:
          "Audit every pre-selected radio button, checkbox, and filter. Ensure every default genuinely serves the *user’s* best interest.",
      },
      {
        title: "4. Loss Aversion",
        explanation:
          "Psychologically, the pain of losing something feels roughly *twice as strong* as the pleasure of gaining something of equal value.",
        whyItMatters:
          "Users dread losing typed work, streaks, saved history, or account access—which explains why forgiving autosave and honest copy matter so deeply.",
        realWorldExample:
          "Duolingo leverages streak continuity thoughtfully, while great editors (Google Docs, Notion) eliminate fear of loss entirely with seamless autosave.",
        goodExample:
          "Clearly explaining 'Your draft stays saved automatically—you can finish later' right inside a multi-step flow.",
        badExample:
          "Manipulative popups saying 'If you leave now you’ll lose your exclusive 50% discount FOREVER!' when it isn’t true.",
        practicalApplication:
          "Protect users from accidental loss with Undo, autosave, and clear archive-over-delete workflows—never weaponize fake scarcity.",
      },
      {
        title: "5. Social Proof",
        explanation:
          "When uncertain, people look at what peers and others have done to judge whether a choice is trustworthy, popular, or safe.",
        whyItMatters:
          "Authentic peer signals reduce uncertainty dramatically—helping shoppers, students, and teammates make confident decisions.",
        realWorldExample:
          "GitHub stars, Airbnb guest reviews, and Figma community usage counts help people judge quality instantly from real peer activity.",
        goodExample:
          "Showing honest team activity ('Reviewed by 3 designers') or genuine verified ratings.",
        badExample:
          "Fabricating fake popups reading 'Sarah from Texas just bought this 2 seconds ago!' to pressure clicks.",
        practicalApplication:
          "Use real, verifiable signals (team participation, verified ratings, peer counts) strictly where trust genuinely helps the decision.",
      },
      {
        title: "6. Peak–End Rule",
        explanation:
          "People don’t remember an experience as an average of every second—they judge it primarily by its **most intense moment (the peak)** and **how it ended**.",
        whyItMatters:
          "A silky 5-minute signup ruined by a cryptic error at checkout—or a joyful clear confirmation after a tough form—leaves a completely different lasting memory.",
        realWorldExample:
          "Mailchimp famously adds a calm celebratory moment right after you hit 'Send' on a stressful email campaign, turning peak anxiety into memorable relief.",
        goodExample:
          "Ending a quiz or review flow with a clean results breakdown, score summary, and encouraging next step.",
        badExample:
          "Working smoothly for 8 steps only to crash on a bare white '500 Error' at the final submit click.",
        practicalApplication:
          "Focus extra polish on emotional peaks (errors, checkout, high-stakes deletes) and endings (confirmations, results, logout).",
      },
    ],
    checklist: [
      "Are pre-selected defaults chosen strictly in the user’s best interest?",
      "Are review and research prompts neutral rather than leading for praise?",
      "Are anchors and social proof signals honest and verifiable?",
      "Are high-stress peaks and flow endings polished with calm closure?",
    ],
    takeaway: "Use psychology to protect clarity and trust—never to trick users or flatter your own assumptions.",
    comparison: {
      badTitle: "Leading prompt",
      badCaption: "Biased wording steers reviewers toward agreeing instead of critiquing.",
      goodTitle: "Open neutral prompt",
      goodCaption: "Balanced questions uncover honest insights and edge cases.",
      kind: "bias",
    },
    quiz: [
      {
        type: "scenario",
        question: "A designer asks peers: 'Isn’t this new header much cleaner than the old one?' Which bias does this trigger?",
        options: ["Social Proof", "Confirmation Bias", "Loss Aversion", "Peak–End Rule"],
        correctIndex: 1,
        explanation: "Leading questions nudge reviewers to agree rather than uncovering genuine usability gaps.",
      },
      {
        type: "concept",
        question: "Why do pre-checked optional marketing boxes raise ethical concerns?",
        options: [
          "Default Bias means most people stick with pre-selected choices without noticing",
          "Checkboxes break screen readers",
          "Loss aversion disables scrolling",
          "Anchoring hides the label text",
        ],
        correctIndex: 0,
        explanation: "Users trust defaults—exploiting Default Bias to opt people into unwanted marketing undermines trust.",
      },
      {
        type: "concept",
        question: "According to the Peak–End Rule, which moments dominate how users remember an entire product flow?",
        options: [
          "The average of every millisecond evenly",
          "The most intense moment (peak) and how the flow ends",
          "Strictly the login screen",
          "Only the hover transitions",
        ],
        correctIndex: 1,
        explanation: "Polishing stressful peaks (like errors) and endings (confirmations/results) shapes lasting satisfaction.",
      },
      {
        type: "scenario",
        question: "Showing 'Reviewed by 3 teammates' next to a design card to reassure a new reviewer uses which principle?",
        options: ["Social Proof", "Anchoring Bias", "Confirmation Bias", "Loss Aversion"],
        correctIndex: 0,
        explanation: "Authentic peer signals help people quickly trust context and take action confidently.",
      },
      {
        type: "practical",
        question: "What is the best UX defense against Loss Aversion anxiety on long forms?",
        options: [
          "Add a countdown timer expiring in 60 seconds",
          "Autosave drafts automatically and offer Undo so users never fear losing their work",
          "Remove the Cancel button",
          "Flash warning banners every 10 seconds",
        ],
        correctIndex: 1,
        explanation: "Reliable autosave and forgiving exits remove fear of accidental loss.",
      },
    ],
  },
  {
    id: "kc-029",
    code: "KC-029",
    slug: "user-centred-design",
    title: "User-Centred Design",
    category: "research",
    readMinutes: 6,
    summary: "Follow all 4 User-Centred Design phases to ground decisions in real user needs.",
    definition:
      "User-Centred Design (UCD) is a disciplined iterative framework (codified in ISO 9241-210) that puts real user goals, contexts, and constraints at the center of every product decision—rather than building solely from assumptions or tech convenience.",
    whyItMatters:
      "Teams routinely spend months shipping technically impressive features nobody actually needs. Checking all 4 UCD phases keeps every mockup, review comment, and release anchored to measurable human value.",
    example:
      "Before designing a new dashboard widget, ask which real daily decision it helps reviewers make—test a rough draft with 3 teammates—and ship only what genuinely reduces friction.",
    commonMistakes: [
      "Building features purely because competitors launched them or an engineer built a cool API.",
      "Skipping user evaluation completely after launching version 1.",
      "Giving design critique based strictly on personal aesthetic taste instead of user goals.",
    ],
    lessonGroupLabel: "Phase",
    lessons: [
      {
        title: "1. Understand Context of Use",
        explanation:
          "Start by observing *who* uses the product, *where* they use it (noisy commute, busy office, dual monitors), *what tools* they already rely on, and *what constraints* shape their day.",
        whyItMatters:
          "A design that looks crisp in a quiet studio often fails miserably when used under tight deadlines, small laptops, or frequent interruptions.",
        realWorldExample:
          "Field researchers designing hospital or warehouse apps shadow staff on real shifts to discover gloved hands, glare, and constant interruptions immediately.",
        goodExample:
          "Interviewing 4 reviewers to learn they typically skim design links in 3-minute gaps between meetings on laptop screens.",
        badExample:
          "Assuming every user dedicates 45 uninterrupted minutes to carefully reading every tooltip on a 32-inch monitor.",
        practicalApplication:
          "Write a concise 2-line context statement before designing: 'Who, when, device, main constraint.' Keep it pinned at the top of your design spec.",
      },
      {
        title: "2. Specify User Needs & Requirements",
        explanation:
          "Translate raw observations into concrete goals, jobs-to-be-done, and measurable success criteria—describing *what* users need to achieve before prescribing *which UI widget* to build.",
        whyItMatters:
          "Jumping straight to 'we need a dropdown chart' locks out simpler, smarter solutions before the actual problem is even defined.",
        realWorldExample:
          "Basecamp frames requirements around 'Shape Up' problem statements so designers retain room to invent clean practical solutions.",
        goodExample:
          "'Reviewers need to spot open high-severity issues in under 10 seconds without opening every single thread.'",
        badExample:
          "'Add a red pie chart and 3 export buttons at the top of the page.'",
        practicalApplication:
          "Whenever a stakeholder requests a specific UI widget, politely ask: 'What decision or task is that helping the user complete?'",
      },
      {
        title: "3. Design Solutions",
        explanation:
          "Craft focused interface options directly addressing the defined user needs—prioritizing the most frequent tasks, keeping defaults sensible, and applying usability/accessibility standards cleanly.",
        whyItMatters:
          "Focused solutions stay simple, maintainable, and laser-aligned with real work rather than bloating into kitchen-sink dashboards.",
        realWorldExample:
          "Linear keeps every feature stripped to what directly speeds up building software, turning away dozens of niche widget requests.",
        goodExample:
          "Comparing 2 lightweight layout directions tied directly to the 10-second scanning goal before committing pixels.",
        badExample:
          "Piling every stakeholder wish-list item onto one crowded screen so everyone gets their favorite toggle.",
        practicalApplication:
          "Link every new control or card back to a written user need. If it doesn’t serve a real need, cut or defer it.",
      },
      {
        title: "4. Evaluate Against User Needs",
        explanation:
          "Test solutions early and iteratively with real users—watching where they hesitate, misunderstand, or succeed—then feed evidence directly back into the next design loop.",
        whyItMatters:
          "Opinions end debates slowly; watching 5 real users attempt a task ends debates in 15 minutes with crystal clarity.",
        realWorldExample:
          "Even lightweight remote usability sessions consistently surface ~85% of major usability bottlenecks with just 5 participants.",
        goodExample:
          "Testing a clickable prototype with 5 real users before engineering invests weeks building the backend.",
        badExample:
          "Shipping straight to production and declaring success purely because zero people emailed support (many quietly just leave).",
        practicalApplication:
          "Define one concrete success metric or usability check before launch—and loop learnings back into Phase 1–3 rather than treating evaluation as the finish line.",
      },
    ],
    checklist: [
      "Is the real context of use (device, time pressure, environment) documented?",
      "Are requirements written as user goals rather than preset UI widgets?",
      "Does every visible control serve a validated user need?",
      "Is evaluation planned with real people—not solely internal opinions?",
    ],
    takeaway: "Anchor every design choice and review comment back to a real user goal—and verify it with evidence.",
    comparison: {
      badTitle: "Feature-first thinking",
      badCaption: "Adding widgets and settings because they are easy to build.",
      goodTitle: "Goal-first design",
      goodCaption: "Every control directly serves the user’s core task.",
      kind: "ucd",
    },
    quiz: [
      {
        type: "concept",
        question: "What is the strongest anchor for constructive UX review feedback?",
        options: [
          "Personal aesthetic preference alone",
          "How clearly the design supports a real user goal or task",
          "Copying whatever a competitor launched last week",
          "Which designer has the most senior title",
        ],
        correctIndex: 1,
        explanation: "Tying feedback to user goals keeps critiques objective, constructive, and actionable.",
      },
      {
        type: "scenario",
        question: "A stakeholder requests: 'Put a pie chart in the top-right corner.' What is the best UCD response?",
        options: [
          "Build it immediately without asking why",
          "Ask what user question or decision the chart is meant to help answer before choosing the right format",
          "Say charts are banned",
          "Put two pie charts instead",
        ],
        correctIndex: 1,
        explanation: "Uncovering the underlying user need ensures you design the clearest solution, not just a preset widget.",
      },
      {
        type: "concept",
        question: "Which phase translates observations into concrete goals and success criteria?",
        options: [
          "Understand context",
          "Specify user needs",
          "Visual polish",
          "Database deployment",
        ],
        correctIndex: 1,
        explanation: "Specifying clear user needs bridges research insight and focused interface solutions.",
      },
      {
        type: "practical",
        question: "Why evaluate lightweight prototypes with ~5 real users before engineering builds the final UI?",
        options: [
          "It guarantees zero bugs forever",
          "It quickly catches major usability gaps while changes are fast and inexpensive",
          "It replaces the need for accessibility",
          "It makes fonts sharper",
        ],
        correctIndex: 1,
        explanation: "Small early tests uncover most critical flow mistakes long before costly engineering commits.",
      },
    ],
  },
  {
    id: "kc-030",
    code: "KC-030",
    slug: "design-thinking",
    title: "Design Thinking",
    category: "research",
    readMinutes: 7,
    summary: "Master all 5 iterative stages—Empathize, Define, Ideate, Prototype, and Test.",
    definition:
      "Design Thinking is a human-centred, **non-linear** problem-solving loop popularized by IDEO and Stanford d.school. Rather than marching rigidly 1 → 5 once, teams loop back whenever new evidence sharpens the problem.",
    whyItMatters:
      "Falling in love with the very first polished mockup wastes weeks solving the *wrong* problem. Moving intentionally through all 5 stages helps teams diverge widely, test cheaply, and ship solutions that truly stick.",
    example:
      "When a design review uncovers confusion in a booking flow, pause visual polish, jump back to Define the real obstacle, sketch two quick low-fidelity alternatives, and test them with a teammate before shipping.",
    commonMistakes: [
      "Treating the 5 stages as a strict one-way waterfall where you’re never allowed to revisit Define.",
      "Jumping straight into pixel-perfect high-fidelity UI before exploring alternative flows.",
      "Treating Testing as a defensive sales pitch instead of a curious opportunity to learn what breaks.",
    ],
    lessonGroupLabel: "Stage",
    lessons: [
      {
        title: "1. Empathize",
        explanation:
          "Set aside your own assumptions to understand real people’s experiences, frustrations, workarounds, and motivations—through observation, short interviews, support tickets, and shadowing.",
        whyItMatters:
          "Designers are rarely typical users of their own product. Fresh empathy uncovers surprising pain points no internal brainstorming session ever predicts.",
        realWorldExample:
          "IDEO famously watched nurses struggle with bulky carts in real hallways before designing hospital software—uncovering lighting and workflow hurdles instantly.",
        goodExample:
          "Listening quietly during 3 user interviews and collecting concrete examples of where people got stuck.",
        badExample:
          "Skipping user conversations completely because 'we already know what our customers want'.",
        practicalApplication:
          "Even on fast sprints, review the last 10 support tickets or run two 15-minute observation calls before opening your design file.",
      },
      {
        title: "2. Define",
        explanation:
          "Synthesize what you learned into a crisp, focused problem statement (often phrased as a 'How Might We…' question) describing the core obstacle without sneaking in a predetermined solution.",
        whyItMatters:
          "Solving the right problem clearly makes ideation effortless; a vague or wrong problem leads straight to bloated, unfocused features.",
        realWorldExample:
          "Instead of 'Build a chatbot', defining 'How might we help new reviewers find open feedback tasks in under 10 seconds?' unlocks much smarter UI ideas.",
        goodExample:
          "Clear problem statement naming user, struggle, and desired outcome cleanly.",
        badExample:
          "Jump-starting a sprint with 'Solution: redesign the sidebar in purple gradients.'",
        practicalApplication:
          "Write 2–3 concise 'How Might We' prompts after research and align the whole team on the single highest-impact problem first.",
      },
      {
        title: "3. Ideate",
        explanation:
          "Explore a wide range of potential solutions rapidly—sketching rough alternatives, crazy-8s, or flows—before judging or polishing any single winner.",
        whyItMatters:
          "Your first idea is rarely your best. Generating 3–5 distinct directions frees teams from anchoring blindly to the obvious default.",
        realWorldExample:
          "Figma and Airbnb product teams routinely sketch multiple low-fidelity variations side by side during early crits to compare trade-offs fairly.",
        goodExample:
          "Putting 3 rough paper/wireframe options on the board and weighing clarity, speed, and build effort objectively.",
        badExample:
          "Debating tiny 2px border tweaks on the very first layout anyone happened to draw.",
        practicalApplication:
          "Force yourself to sketch at least 2 *structurally different* ways to solve a problem before refining one in high fidelity.",
      },
      {
        title: "4. Prototype",
        explanation:
          "Build the fastest, lowest-cost tangible version needed to test your biggest assumption—from paper sketches or clickable wireframes early on to realistic interactive builds later.",
        whyItMatters:
          "Early rough fidelity invites honest structural feedback ('this step feels unnecessary') rather than shallow comments ('move that icon 3px').",
        realWorldExample:
          "Dropbox validated massive demand with a simple 3-minute explainer video prototype before finishing complex cross-platform sync engineering.",
        goodExample:
          "Linking rough grayscale frames in 20 minutes to test flow clarity before spending two days polishing icons and shadows.",
        badExample:
          "Spending two weeks hand-crafting animations on an untested flow that turns out to confuse users in 10 seconds.",
        practicalApplication:
          "Match fidelity to the question: rough sketches test concept; clickable wireframes test navigation; polished prototypes test usability details.",
      },
      {
        title: "5. Test",
        explanation:
          "Put the prototype directly in front of real users with realistic tasks, observe silently without leading them, note where expectations break, and loop learnings straight back into earlier stages.",
        whyItMatters:
          "Testing turns opinions into evidence. Finding a flaw in a 20-minute wireframe saves weeks of rework and protects trust after launch.",
        realWorldExample:
          "Continuous lightweight usability tests let leading product teams ship smaller, clearer updates instead of risky giant annual redesigns.",
        goodExample:
          "Asking 'Try to find a usability heuristic and pass its quiz' while taking quiet notes on every pause—then looping fixes cleanly back into Prototype.",
        badExample:
          "Pointing at the button during a test saying 'Just click right there—see how intuitive that is?'",
        practicalApplication:
          "Keep tests short and task-driven. End by looping concrete findings back to Empathize, Define, Ideate, or Prototype—whichever stage the evidence calls for.",
      },
    ],
    checklist: [
      "Empathize: Did we listen to real user friction before opening design software?",
      "Define: Is the core problem framed clearly without forcing a preset widget?",
      "Ideate: Did we explore at least 2–3 structurally distinct options?",
      "Prototype & Test: Did fidelity match the question, with learnings looped back?",
    ],
    takeaway: "Solve the right problem at the right fidelity first—polish only after evidence says it works.",
    comparison: {
      badTitle: "Polishing too early",
      badCaption: "High-fidelity pixels hide a still-unsolved core problem.",
      goodTitle: "Iterative learning",
      goodCaption: "Clarify the problem, test options early, then refine details.",
      kind: "design-thinking",
    },
    quiz: [
      {
        type: "concept",
        question: "Why should teams avoid jumping straight to high-fidelity polish when exploring a brand-new flow?",
        options: [
          "High fidelity runs slower in all browsers",
          "Rough early drafts make it far easier to rethink structure based on honest feedback",
          "Teams should never polish final UI",
          "Wireframes improve color contrast automatically",
        ],
        correctIndex: 1,
        explanation: "Low-cost drafts let teams pivot cheaply and invite honest structural critique before committing heavy effort.",
      },
      {
        type: "scenario",
        question: "During testing of a prototype, users repeatedly fail because they don’t understand the underlying problem the feature solves. What should the team do?",
        options: [
          "Force launch anyway since all 5 stages were technically visited once",
          "Loop back to Empathize and Define—Design Thinking is iterative, not strictly one-way",
          "Make the buttons bigger and brighter",
          "Blame users for not reading instructions",
        ],
        correctIndex: 1,
        explanation: "Design Thinking shines because teams loop back whenever testing uncovers a deeper problem.",
      },
      {
        type: "practical",
        question: "Which 'How Might We' statement follows the Define stage best?",
        options: [
          "How might we add a bright pink dropdown to the header?",
          "How might we help new reviewers find open feedback requests in under 10 seconds?",
          "How might we build a floating 3D modal?",
          "How might we make the app look cooler?",
        ],
        correctIndex: 1,
        explanation: "Strong problem statements describe the user outcome clearly without locking in a premature widget.",
      },
      {
        type: "scenario",
        question: "During a usability test, a participant struggles to find a button. What should the facilitator do?",
        options: [
          "Point directly to the button and say 'It’s right there!'",
          "Stay quiet, observe where they look, and ask what they expected to see instead",
          "Stop the test immediately",
          "Defend why the button was placed there",
        ],
        correctIndex: 1,
        explanation: "Silent, curious observation uncovers honest mental-model gaps without biasing the participant.",
      },
    ],
  },
]
