import type { KnowledgeCard } from "@/lib/knowledge-types"

export const USABILITY_CARDS: KnowledgeCard[] = [
  {
    id: "kc-001",
    code: "KC-001",
    slug: "nielsens-10-heuristics",
    title: "Nielsen’s 10 Usability Heuristics",
    category: "usability",
    readMinutes: 12,
    summary: "All 10 classic usability rules of thumb, taught one by one with real-world product examples.",
    definition:
      "Published by Jakob Nielsen in 1994, these 10 heuristics are broad rules of thumb—not rigid checklists—for evaluating how clearly, safely, and efficiently a digital product works. Designers use them to catch usability issues early, before spending weeks on full usability testing.",
    whyItMatters:
      "Most everyday UX friction traces back to at least one broken heuristic: unclear status, unfamiliar jargon, missing exits, inconsistent controls, or cryptic errors. Stepping through all 10 systematically turns subjective taste debates into concrete, fixable observations.",
    example:
      "Before shipping a checkout or file-upload flow, a team walks through heuristics #1 to #10 in order—catching missing upload progress, irreversible delete buttons, inconsistent labels, and unhelpful error codes in under 20 minutes.",
    commonMistakes: [
      "Treating heuristics as a pass/fail checkbox instead of inspecting how real users experience the task.",
      "Reviewing only the happy path and skipping loading, empty, cancel, and error states.",
      "Flagging personal visual preferences as heuristic violations without tying them to user friction.",
    ],
    lessonGroupLabel: "Heuristic",
    lessons: [
      {
        title: "1. Visibility of System Status",
        explanation:
          "The design should always keep users informed about what is happening right now through timely, appropriate feedback. Whether a file is uploading, a payment is processing, or a filter is active, the interface should never leave someone wondering whether their click actually worked.",
        whyItMatters:
          "Silence creates anxiety and drives repeated clicks, duplicate form submissions, and abandoned tasks. Clear status feedback builds trust because users always know the system heard them and what happens next.",
        realWorldExample:
          "Google Docs shows a quiet 'Saving…' label that flips to 'Saved to Drive' within moments, while Uber displays a live map with driver ETA and step-by-step trip status from pickup to drop-off.",
        goodExample:
          "Clicking 'Upload' immediately disables double-clicks, shows a live percentage bar with file name, and confirms '3 screens uploaded' when finished.",
        badExample:
          "Clicking 'Pay now' leaves the button unchanged with no spinner or message for four seconds, tempting the user to click twice or refresh the tab.",
        practicalApplication:
          "Audit every async action in your flow: add immediate acknowledgement under 150ms, progress indicators for waits over 1 second, clear active states for selected tabs/filters, and brief confirmation after completion.",
      },
      {
        title: "2. Match Between System and the Real World",
        explanation:
          "Speak the user’s everyday language instead of internal database names, engineering acronyms, or company org charts. Follow real-world concepts and natural sequences so information feels familiar and intuitive right away.",
        whyItMatters:
          "When users have to translate system jargon into plain meaning, reading slows down and mistakes climb. Matching real-world vocabulary makes onboarding feel effortless because concepts already make sense.",
        realWorldExample:
          "Apple’s Finder uses 'Desktop', 'Documents', and a literal 'Trash' icon, and Stripe Dashboard translates payment state codes into plain labels like 'Succeeded', 'Refunded', and 'Disputed'.",
        goodExample:
          "A booking flow says 'Check-in / Check-out' and shows dates in calendar order with local currency formatting.",
        badExample:
          "An invoice screen exposes backend strings like 'TXN_SETTLEMENT_PEND_02' or asks users to choose between 'Workspace Node' and 'Tenant Object'.",
        practicalApplication:
          "Read labels, errors, and emails aloud with someone outside your engineering team. Replace internal terms with words users already use in support tickets, interviews, and daily conversation.",
      },
      {
        title: "3. User Control and Freedom",
        explanation:
          "People click the wrong button, change their mind, and take wrong turns constantly. Always provide a clearly marked 'emergency exit'—such as Undo, Cancel, Back, or Close—so users can leave an unwanted state without jumping through hoops.",
        whyItMatters:
          "Fear of making an irreversible mistake makes people hesitate and slows exploration. Forgiving exits encourage confident use because users know they can safely back out of almost any decision.",
        realWorldExample:
          "Gmail’s 'Undo Send' grace period and 'Message archived — Undo' toast let people recover instantaneously from misclicks without opening a buried folder or dialog.",
        goodExample:
          "Archiving a review displays a calm toast with a one-click 'Undo' link, and every modal offers Cancel, a visible close button, and Escape-key dismissal.",
        badExample:
          "Clicking a multi-step wizard forces users to finish all 5 steps or refresh the browser—losing all typed data—just to exit.",
        practicalApplication:
          "Prefer reversible actions with Undo over intrusive confirmation popups. Check that every modal, drawer, edit mode, and bulk action has an obvious, low-effort way to cancel or reverse.",
      },
      {
        title: "4. Consistency and Standards",
        explanation:
          "Users should not have to wonder whether different words, icons, or positions mean the same thing. Maintain internal consistency across your own product and external consistency with familiar platform conventions.",
        whyItMatters:
          "Every inconsistency forces the brain to pause and re-learn a rule it already mastered. Predictable patterns drastically shorten task completion time and make the entire product feel cohesive and trustworthy.",
        realWorldExample:
          "Across GitHub, primary green action buttons always commit or confirm progress, tab bars sit directly under the repository header, and destructive settings live inside a clearly separated 'Danger Zone'.",
        goodExample:
          "Every create dialog puts 'Cancel' on the left and the primary action button on the right, using 'Delete' (not 'Remove' in one screen and 'Trash' in another) everywhere.",
        badExample:
          "One modal places 'Save' on the left in blue, another puts 'Confirm' on the right in pink, and the trash icon deletes permanently on one page while archiving on another.",
        practicalApplication:
          "Maintain a lightweight glossary for UI verbs and standard button placement. Reuse shared design-system components instead of crafting one-off modals, badges, or icon meanings.",
      },
      {
        title: "5. Error Prevention",
        explanation:
          "Even the best error message is second best to preventing the mistake from happening in the first place. Eliminate error-prone conditions through smart defaults, clear constraints, helpful input formats, and confirmation for high-stakes actions.",
        whyItMatters:
          "Errors break concentration, cause frustration, and can lead to lost work or real financial damage. Designing guardrails protects users quietly so they stay in flow.",
        realWorldExample:
          "Slack warns you before messaging '@channel' in a huge workspace, and GitHub asks you to type a repository’s exact name before permanently deleting it.",
        goodExample:
          "A date picker disables return dates earlier than the departure date, and a destructive 'Delete project' dialog clearly names what will be lost.",
        badExample:
          "Letting users type any invalid text into a date field, hit submit, wait for a page reload, and then read 'Invalid date range' after their entries reset.",
        practicalApplication:
          "Look at your top support errors and form failures. Use constrained pickers, inline formatting hints, sensible defaults, and proportional friction (Undo for low risk, typed confirm for irreversible deletion).",
      },
      {
        title: "6. Recognition Rather Than Recall",
        explanation:
          "Minimize the user’s memory load by keeping relevant objects, actions, options, and context visible or easily retrievable. People are far better at recognizing something they see than recalling details purely from memory.",
        whyItMatters:
          "Working memory is tiny and easily disrupted by notifications or multitasking. Making choices and recent context visible eliminates frustrating back-and-forth tab switching.",
        realWorldExample:
          "Figma displays visual previews of recently opened files alongside live font rendering inside its typeface menu, and Linear keeps issue labels and assignees directly visible when filtering.",
        goodExample:
          "A checkout summary stays pinned beside the payment form showing selected items, shipping date, and total price while you enter card details.",
        badExample:
          "Asking users to enter a coupon code, project ID, or exact command keyword from memory with no dropdown list, preview, or recent history.",
        practicalApplication:
          "Audit multi-step flows for hidden context: keep key selections visible, provide searchable dropdowns instead of blank text boxes, show recent searches, and display inline format examples.",
      },
      {
        title: "7. Flexibility and Efficiency of Use",
        explanation:
          "Accelerators—like keyboard shortcuts, bulk actions, templates, and saved filters—stay invisible to beginners while speeding up experienced users. Good systems serve both newcomers and daily power users smoothly.",
        whyItMatters:
          "New users need calm clarity on day one, while repeat users feel slowed down if they must click through five menus for every routine task. Layered efficiency keeps both audiences productive.",
        realWorldExample:
          "Notion and Linear let beginners click tidy toolbar buttons while power users navigate, edit, and assign tasks almost entirely through Cmd+K command menus and single-key shortcuts.",
        goodExample:
          "A table lets anyone click rows to open items, while offering Shift-select bulk actions and keyboard shortcuts documented inside a subtle '?' menu.",
        badExample:
          "Exposing 40 cryptic keyboard-only buttons across the top header on day one, or forcing daily reviewers to click through 4 separate screens to approve each item.",
        practicalApplication:
          "Keep the default UI clean and approachable, then layer accelerators for the top 3–5 repeat tasks: Cmd+K quick navigation, duplicate/template actions, remember-last-filter, and batch editing.",
      },
      {
        title: "8. Aesthetic and Minimalist Design",
        explanation:
          "Interfaces should never contain irrelevant or rarely needed information. Every extra unit of visual content—every decorative box, badge, divider, or filler sentence—competes directly with the elements that actually matter.",
        whyItMatters:
          "Minimalism isn’t about stripping away useful features; it’s about protecting user attention. Less visual noise helps people locate key decisions faster and lowers eye fatigue.",
        realWorldExample:
          "Google Search’s clean home screen puts total focus on the single task of querying, and Airbnb listing cards show only the essentials—photo, location, dates, rating, and total price.",
        goodExample:
          "A clean card pairs a crisp heading, one-line summary, quiet muted metadata, and open breathing room so readers scan it in under two seconds.",
        badExample:
          "Stacking five colorful pills, two border lines, an extra promo banner, and a full paragraph inside every card of a dashboard grid.",
        practicalApplication:
          "Run a 'subtraction pass' on every screen: hide or remove any element that doesn’t help the user understand, decide, or act on that view’s primary goal.",
      },
      {
        title: "9. Help Users Recognize, Diagnose, and Recover from Errors",
        explanation:
          "Error messages must be expressed in plain language (no cryptic codes), precisely explain what went wrong, and constructively suggest a direct solution—placed right where the mistake occurred.",
        whyItMatters:
          "Blaming the user or showing vague codes turns a minor hiccup into a dead end. Clear, empathetic recovery messages keep people confident and reduce support tickets immediately.",
        realWorldExample:
          "Dropbox clearly explains 'Not enough space to sync this file' paired directly with 'Manage storage' and 'Choose fewer folders' actions, rather than printing 'Sync Error 412'.",
        goodExample:
          "'Link couldn’t be opened. Check that it starts with https:// and try again.' paired with an inline 'Edit link' button.",
        badExample:
          "A red toast reading 'Something went wrong (ERR_INVALID_PAYLOAD_400)' that disappears after three seconds with no way to fix the issue.",
        practicalApplication:
          "Write every error using a simple 3-part formula: (1) What happened in plain words, (2) Why it happened (if known), and (3) The exact next click or edit to resolve it.",
      },
      {
        title: "10. Help and Documentation",
        explanation:
          "Although the best interface works without instructions, complex workflows occasionally need guidance. Help should be easy to search, focused squarely on the user’s immediate task, concise, and delivered in context.",
        whyItMatters:
          "Sending users off to a massive 60-page PDF kills momentum. Timely, bite-sized help—like an inline example, empty-state guide, or short tooltip—solves confusion the second it appears.",
        realWorldExample:
          "Stripe embeds short contextual guides and live code snippets directly inside the exact API or webhook configuration screen where developers actually need them.",
        goodExample:
          "A concise '?' tooltip beside 'Severity threshold' explains the 3 levels in two plain sentences with a link to a short walkthrough.",
        badExample:
          "Removing all inline guidance and dropping a single tiny 'Help' link in the footer pointing to an outdated FAQ wall.",
        practicalApplication:
          "Identify where new users still hesitate in testing. Add inline examples, short task checklists, or searchable contextual help right beside the decision—keep every note brief and scannable.",
      },
    ],
    checklist: [
      "Does the flow show timely status feedback and speak everyday language (#1–#2)?",
      "Are Undo/Cancel exits, consistent patterns, and guardrails in place (#3–#5)?",
      "Is key context visible, are accelerators available, and is clutter removed (#6–#8)?",
      "Do errors explain how to recover, with concise contextual help when needed (#9–#10)?",
    ],
    takeaway: "Walk through all 10 heuristics individually to turn vague UX opinions into specific, actionable improvements.",
    comparison: {
      badTitle: "Vague jargon & no recovery",
      badCaption: "Generic error codes leave people stuck with no clear next step.",
      goodTitle: "Clear guidance & recovery",
      goodCaption: "Plain language explains what happened and offers a direct fix.",
      kind: "heuristics",
    },
    quiz: [
      {
        type: "concept",
        question: "Which Nielsen heuristic asks interfaces to keep choices and recent context visible rather than forcing users to memorize them?",
        options: [
          "Flexibility and efficiency of use",
          "Recognition rather than recall",
          "Match between system and the real world",
          "Error prevention",
        ],
        correctIndex: 1,
        explanation: "Recognition rather than recall minimizes working memory load by keeping relevant options, previews, and context directly visible.",
      },
      {
        type: "scenario",
        question: "A user clicks 'Archive' on a review by mistake and immediately panics. Which fix best satisfies User Control and Freedom (#3)?",
        options: [
          "Show an error code explaining archived items cannot be changed",
          "Display a confirmation toast with a one-click 'Undo' action",
          "Require users to open Settings to find archived records",
          "Make the Archive icon smaller so fewer people click it",
        ],
        correctIndex: 1,
        explanation: "Providing an instant, obvious Undo path gives users safe freedom to recover without interrupting normal workflows with heavy dialogs.",
      },
      {
        type: "practical",
        question: "A developer ships the message 'ERR_URL_422: Invalid schema'. Which rewrite best follows Heuristic #9?",
        options: [
          "'Error 422 occurred. Please contact your system administrator.'",
          "'Invalid input. Try again later.'",
          "'Link couldn’t be opened. Check that it starts with https:// and try again.'",
          "'Request rejected by URL validator.'",
        ],
        correctIndex: 2,
        explanation: "Strong error messages avoid jargon, explain what went wrong in plain language, and tell the user exactly how to fix it.",
      },
      {
        type: "scenario",
        question: "On one screen the primary button reads 'Remove' in red on the left; on another screen it reads 'Delete' in pink on the right. Which heuristic is violated?",
        options: [
          "Aesthetic and minimalist design",
          "Consistency and standards",
          "Visibility of system status",
          "Help and documentation",
        ],
        correctIndex: 1,
        explanation: "Consistency and standards (#4) requires using the same labels, colors, and placements for identical actions across the product.",
      },
      {
        type: "practical",
        question: "How can a product support both beginners and daily power users without cluttering the interface (#7)?",
        options: [
          "Expose all 40 advanced controls in the main toolbar on first load",
          "Remove shortcuts so every user takes the exact same clicks",
          "Keep core clicks clean and simple while layering keyboard shortcuts and bulk actions",
          "Hide standard buttons inside a command palette only",
        ],
        correctIndex: 2,
        explanation: "Flexibility and efficiency of use keeps the default interface calm for newcomers while offering optional accelerators for experienced users.",
      },
      {
        type: "scenario",
        question: "A date picker greys out return dates earlier than the chosen check-in date. Which heuristic does this apply?",
        options: [
          "Error prevention",
          "Help and documentation",
          "Visibility of system status",
          "Match between system and the real world",
        ],
        correctIndex: 0,
        explanation: "Constraining inputs so impossible combinations cannot be selected stops errors before the user ever submits the form.",
      },
    ],
  },
  {
    id: "kc-002",
    code: "KC-002",
    slug: "perceived-performance",
    title: "Perceived Performance",
    category: "usability",
    readMinutes: 5,
    summary: "Make wait times feel shorter with instant feedback, skeletons, and optimistic updates.",
    definition:
      "Perceived performance is how fast an interface feels to a human, regardless of raw server milliseconds. Two apps with the exact same 1.2-second backend load can feel dramatically different depending on how they fill that moment.",
    whyItMatters:
      "Research on the Doherty Threshold shows that productivity and flow soar when interactions respond within ~400ms. Sluggish or silent interfaces feel broken, causing users to lose trust, click twice, or abandon tasks prematurely.",
    example:
      "Slack and Linear immediately render messages or toggle states optimistically in the UI before the server finishes confirming—making everyday collaboration feel instantaneous even on slower Wi-Fi.",
    commonMistakes: [
      "Showing a full-page blank white screen or giant blocking spinner for tiny updates.",
      "Displaying skeletons whose shapes don’t match the final layout, causing jarring layout shift.",
      "Using optimistic updates for irreversible actions (like payments) without safe rollback.",
    ],
    lessonGroupLabel: "Concept",
    lessons: [
      {
        title: "Response Time Thresholds",
        explanation:
          "Human perception follows predictable time bands: under 100ms feels instantaneous; 100–400ms feels smooth and responsive (the Doherty Threshold); 1–3 seconds breaks thought flow unless clearly signaled; over 10 seconds requires real progress feedback or background processing.",
        whyItMatters:
          "Knowing which band a wait falls into tells you exactly what visual response is needed—saving you from adding noisy spinners to fast clicks or leaving users stranded during slow uploads.",
        realWorldExample:
          "YouTube loads the page shell and video title within a fraction of a second while streaming lower-priority comments right after so viewing begins immediately.",
        goodExample:
          "Switching a filter shows instant pressed feedback in <100ms and displays a subtle shimmer only if fetching exceeds ~250ms.",
        badExample:
          "A spinning overlay flashes on screen for 50 milliseconds on every single tab click, making a fast app feel jittery and slow.",
        practicalApplication:
          "Measure typical action durations and pair each with the right cue: micro-press for <250ms, subtle inline spinner/skeleton for 300ms–3s, and determinate progress bars with time estimates for longer jobs.",
      },
      {
        title: "Skeleton Screens & Layout Stability",
        explanation:
          "Skeleton placeholders mirror the approximate geometry of upcoming cards, rows, or avatars with a calm neutral pulse. Unlike a lone spinner in the middle of an empty page, skeletons prepare the eye for where content will appear.",
        whyItMatters:
          "Skeletons reduce uncertainty and eliminate jarring page jumps (layout shift) when real text and images arrive, making the entire wait feel shorter and more intentional.",
        realWorldExample:
          "LinkedIn, YouTube, and Notion show soft gray content silhouettes that match the exact card grid before real thumbnails and headlines pop in.",
        goodExample:
          "A dashboard reserves exact card heights with muted neutral bars that smoothly cross-fade into real metrics once loaded.",
        badExample:
          "Rendering a single centered spinner and then snapping three rows of cards into view suddenly, pushing the button the user tried to click down the page.",
        practicalApplication:
          "Build skeleton components that reuse the exact dimensions and spacing of your real cards. Reserve image aspect ratios (`aspect-video`, fixed avatar sizes) to keep layout shift at zero.",
      },
      {
        title: "Optimistic UI Updates",
        explanation:
          "For reliable, low-risk actions—like starring an item, marking a task done, or posting a reaction—update the screen immediately as though the server succeeded, then sync quietly in the background.",
        whyItMatters:
          "Optimistic updates erase perceived network latency completely. The product feels crisp and directly responsive to every touch, even on slow mobile connections.",
        realWorldExample:
          "In Linear and Todoist, checking off a task strikes it through instantly and decrements the counter before the network request finishes.",
        goodExample:
          "Clicking a Bookmark icon toggles instantly; if the rare network error occurs, the icon reverts cleanly with a short retry toast.",
        badExample:
          "Forcing users to wait 700ms with a blocked spinner every time they click a 'Like' heart or toggle a harmless display preference.",
        practicalApplication:
          "Apply optimistic updates to reversible, high-success actions—likes, pins, status toggles, quick edits—and always design a calm rollback + retry message for failures. Keep payments and deletes server-confirmed.",
      },
    ],
    checklist: [
      "Does every click trigger a visible reaction in under 150ms?",
      "Do 300ms–3s loads use structured skeletons instead of a blank white screen?",
      "Is layout shift avoided when real images and text replace placeholders?",
      "Are safe, reversible toggles updated optimistically with rollback on failure?",
    ],
    takeaway: "Design how waiting feels—instant acknowledgment and calm skeletons beat raw speed alone.",
    comparison: {
      badTitle: "Frozen blank wait",
      badCaption: "No visible response makes even a 1-second load feel broken.",
      goodTitle: "Live progress cue",
      goodCaption: "Clear progress and immediate feedback keep the user confident.",
      kind: "status",
    },
    quiz: [
      {
        type: "concept",
        question: "Roughly what response window preserves user flow according to the Doherty Threshold?",
        options: ["Under 400ms", "Around 3 seconds", "Around 10 seconds", "Under 30 seconds"],
        correctIndex: 0,
        explanation: "Interactions that respond within ~400ms keep people engaged without breaking their train of thought.",
      },
      {
        type: "scenario",
        question: "Users complain that clicking 'Mark resolved' feels sluggish because a spinner blocks the row for 800ms. What is the best improvement?",
        options: [
          "Make the spinner larger and brighter",
          "Update the row optimistically right away and silently roll back with a toast if saving fails",
          "Hide the resolved button until the page is refreshed",
          "Show a full-screen modal during every save",
        ],
        correctIndex: 1,
        explanation: "Low-risk, reversible actions are ideal for optimistic UI, turning an 800ms wait into instant feedback.",
      },
      {
        type: "practical",
        question: "Why should you reserve exact aspect ratios and dimensions in skeleton loaders?",
        options: [
          "It makes the database query run faster",
          "It prevents jarring layout shifts when real content loads in",
          "It removes the need for error handling",
          "It hides images from screen readers",
        ],
        correctIndex: 1,
        explanation: "Matching skeleton dimensions to real content prevents accidental misclicks caused by content jumping during load.",
      },
      {
        type: "scenario",
        question: "For which action should you AVOID an optimistic success state before the server confirms?",
        options: [
          "Toggling a star/favorite icon",
          "Charging a customer’s credit card $1,200",
          "Expanding an accordion panel",
          "Switching a local sort order",
        ],
        correctIndex: 1,
        explanation: "High-stakes financial or irreversible actions must wait for real server confirmation so users are never misled about success.",
      },
    ],
  },
  {
    id: "kc-003",
    code: "KC-003",
    slug: "form-usability",
    title: "Form Usability & Inline Validation",
    category: "usability",
    readMinutes: 6,
    summary: "Reduce form friction with single-column flow, smart defaults, and calm inline validation.",
    definition:
      "Forms are where users complete high-intent actions—signing up, submitting reviews, paying, or configuring settings. Clear layout, visible labels, and well-timed inline feedback turn tedious chores into smooth completion.",
    whyItMatters:
      "Poor form design is one of the biggest causes of drop-off and frustration in digital products. Every unclear label, wiped input, or mistimed red border pushes people closer to giving up.",
    example:
      "Stripe Checkout uses a clean vertical flow, persistent labels, smart card-type detection, automatic spacing for card numbers, and calm inline errors right under the affected field.",
    commonMistakes: [
      "Hiding field labels inside placeholder text that disappears the instant you type.",
      "Flashing bright red validation errors on the very first keystroke while a user is still typing an email.",
      "Clearing every typed input after a single field fails submission.",
    ],
    lessonGroupLabel: "Principle",
    lessons: [
      {
        title: "Single-Column Layout & Visible Labels",
        explanation:
          "Place labels directly above inputs in a single vertical reading flow. Only group ultra-short related pairs side-by-side (such as First/Last name or Expiry/CVC). Never rely on placeholders as labels.",
        whyItMatters:
          "A single vertical axis lets eyes move effortlessly top-to-bottom without zigzagging across columns. Visible labels also stay readable when users double-check their answers or use browser autofill.",
        realWorldExample:
          "Stripe Checkout and Shopify’s one-page checkout anchor every label clearly above its input and reserve placeholders solely for formatting hints like 'MM / YY'.",
        goodExample:
          "Persistent label 'Work email' sits above the input, with quiet optional text '(name@company.com)' inside or directly beneath.",
        badExample:
          "Two staggered columns of borderless inputs that only display 'Email' as grey placeholder text, vanishing as soon as typing begins.",
        practicalApplication:
          "Keep every form single-column by default, associate every `<label>` programmatically via `htmlFor`/`id`, and mark optional fields cleanly rather than littering required asterisks on every line.",
      },
      {
        title: "Validation Timing (On Blur & Submit)",
        explanation:
          "Validate fields calmly when the user finishes interacting with them (on blur) or on submit—not while they are halfway through typing. Once an error is shown, clear it immediately the moment the input becomes valid.",
        whyItMatters:
          "Nagging someone after typing 'g' in an email field feels robotic and impatient. Validating on blur respects focus while fixing errors inline saves users from hunting at the end.",
        realWorldExample:
          "Modern banking and SaaS signup forms wait until you leave the email box before checking format, then turn green or drop the warning instantly as soon as you finish correcting it.",
        goodExample:
          "Show 'Enter a valid email like name@team.com' right below the field after blur, and remove the warning immediately once valid.",
        badExample:
          "Flashing 'Invalid email!' in bright red on keystroke 1, or waiting until submit to pop an alert box reading '3 errors found' at the top of the page.",
        practicalApplication:
          "Adopt the 'reward early, punish late' rule: dismiss fixed errors immediately on input, introduce new errors politely on blur or submit, and always preserve every valid field the user entered.",
      },
      {
        title: "Smart Defaults & Input Forgiveness",
        explanation:
          "Accept messy human input gracefully—extra spaces, dashes in phone numbers, pasted URLs missing trailing slashes—and pre-fill helpful defaults wherever you have reliable context (such as timezone or current currency).",
        whyItMatters:
          "Forcing users to format data exactly how a database prefers shifts technical labor onto humans. Forgiving inputs cut errors sharply and save time on every submission.",
        realWorldExample:
          "Google Flights pre-selects your nearest departure airport, and Stripe accepts card numbers whether typed continuously or pasted with spaces.",
        goodExample:
          "Auto-trimming accidental leading/trailing spaces on an email address and accepting phone numbers with parentheses, spaces, or dashes.",
        badExample:
          "Rejecting a valid phone number because the user typed '(415) 555-0192' instead of '4155550192', without explaining the expected format.",
        practicalApplication:
          "Use proper HTML input types (`email`, `tel`, `url`, `numeric`) so mobile keyboards match the task. Trim whitespace and normalize formatting in code before throwing an error.",
      },
    ],
    checklist: [
      "Are labels always visible above inputs rather than hidden inside placeholders?",
      "Does the form follow a clean single-column reading order?",
      "Does validation follow 'reward early, punish late' (show on blur/submit, clear immediately)?",
      "Are valid entries preserved and messy spaces/formatting normalized automatically?",
    ],
    takeaway: "Keep labels visible, validate beside the field at the right moment, and never wipe user work.",
    comparison: {
      badTitle: "Placeholder-only, harsh alert",
      badCaption: "No visible label and a generic banner at the top leave users hunting.",
      goodTitle: "Clear label & inline hint",
      goodCaption: "Persistent label paired with specific inline guidance right beside the input.",
      kind: "form-validation",
    },
    quiz: [
      {
        type: "practical",
        question: "What does the 'reward early, punish late' validation rule mean?",
        options: [
          "Show errors on the first keystroke, clear them only on page refresh",
          "Wait until blur or submit to show an error, but clear it immediately once the user fixes it",
          "Never validate forms before hitting the server",
          "Disable the Submit button permanently after one typo",
        ],
        correctIndex: 1,
        explanation: "Polite timing avoids distracting users mid-word while immediately confirming when they resolve an issue.",
      },
      {
        type: "concept",
        question: "Why should placeholders never replace visible form labels?",
        options: [
          "Placeholders cannot use Google Fonts",
          "Placeholders disappear as soon as typing starts, hurting recall and accessibility",
          "Screen readers always ignore inputs that have labels",
          "Visible labels slow down CSS rendering",
        ],
        correctIndex: 1,
        explanation: "Once a field has text or autofill values, disappearing placeholders leave users unable to double-check what each field asked for.",
      },
      {
        type: "scenario",
        question: "A user pastes a phone number with dashes and gets 'Invalid format' with zero explanation. What is the best UX fix?",
        options: [
          "Add a red warning popup forcing them to retype digits only",
          "Accept and strip common spaces, dashes, and parentheses automatically in code",
          "Split the phone number into 10 separate single-digit boxes",
          "Make the phone number field readonly",
        ],
        correctIndex: 1,
        explanation: "Input forgiveness removes unnecessary friction by letting software handle formatting cleanup instead of blaming the user.",
      },
      {
        type: "scenario",
        question: "A signup form rejects a submission because the password is too short, then clears the user’s name, email, and company fields. What principle is broken?",
        options: [
          "Preserving user effort",
          "Fitts’s Law",
          "Jakob’s Law",
          "Aesthetic balance",
        ],
        correctIndex: 0,
        explanation: "Wiping valid input after a single field fails punishes users harshly and causes high form abandonment.",
      },
    ],
  },
  {
    id: "kc-004",
    code: "KC-004",
    slug: "empty-states",
    title: "Empty & First-Run States",
    category: "usability",
    readMinutes: 5,
    summary: "Turn blank screens into clear, welcoming moments with one obvious next step.",
    definition:
      "Empty states appear whenever a screen has no data to display yet—first-run workspaces, cleared inboxes, zero-match search filters, or restricted permissions. Thoughtful empty states keep the product feeling complete and helpful.",
    whyItMatters:
      "Every new user meets your empty states before they ever see a full dashboard. Shipping a dead white rectangle makes an app look unfinished, confusing, or broken right when first impressions form.",
    example:
      "Notion opens a fresh page with subtle starter prompts ('Write, press space for AI, or / for commands'), and Slack uses empty channels to invite teammates or explain the channel’s purpose.",
    commonMistakes: [
      "Using the exact same message ('No items') for both a brand-new account and a strict search filter.",
      "Leaving no clear call to action (or showing five competing actions at once).",
      "Exposing technical language like '0 records returned' or 'Query yielded null'.",
    ],
    lessonGroupLabel: "State type",
    lessons: [
      {
        title: "First-Run (Zero Data Yet)",
        explanation:
          "First-run empty states greet users who haven’t created their first record yet. Explain in one warm sentence what belongs here, optionally show a light visual or example, and offer one clear primary button to create the first item.",
        whyItMatters:
          "First-run screens bridge curiosity and value. Reducing guesswork gets new users to their first meaningful success—the 'aha moment'—far faster.",
        realWorldExample:
          "Linear displays a clean empty backlog with a single 'Create issue' button and a short line describing how issues organize sprints.",
        goodExample:
          "'No reviews yet. Send a design link to invite feedback from your team.' paired with one primary 'Send a design' button.",
        badExample:
          "A bare table header row floating over an empty gray box with no message or button anywhere nearby.",
        practicalApplication:
          "Design first-run screens alongside your populated screens. Include (1) a clear short heading, (2) one sentence on what lives here, and (3) one focused starter action.",
      },
      {
        title: "No Filter or Search Matches",
        explanation:
          "When data exists but a query or filter hides everything, clearly distinguish that from an empty workspace. Echo the active search/filter term and offer a one-click 'Clear filters' reset button.",
        whyItMatters:
          "Telling a busy team 'No reviews yet' when they actually have 40 reviews hidden by an accidental filter causes instant panic.",
        realWorldExample:
          "Airbnb and GitHub show 'No matches for this filter' with an immediate 'Clear all filters' link and gentle suggestion to broaden criteria.",
        goodExample:
          "'No reviews match “Checkout”. Try another keyword or clear your filters.' with a 'Reset filters' button.",
        badExample:
          "Showing the exact same 'Create your first review' prompt used for new accounts when a search typo returns zero items.",
        practicalApplication:
          "Always branch empty UI logic into two distinct cases: `totalItems === 0` (first-run creation flow) vs. `filteredItems === 0` (adjust query / clear filters flow).",
      },
      {
        title: "Completed & Cleared States (Inbox Zero)",
        explanation:
          "Not all empty states mean something is missing—some celebrate completion! When a user finishes all pending reviews or clears their notifications, acknowledge the win calmly without pressuring them to create extra noise.",
        whyItMatters:
          "Positive closure rewards consistent effort and makes daily task tools feel satisfying and calm rather than endlessly demanding.",
        realWorldExample:
          "Gmail’s Inbox Zero check and Superhuman’s calm daily clear state give a quiet, rewarding confirmation that nothing else requires attention.",
        goodExample:
          "'You’re all caught up. No pending reviews need your attention right now.'",
        badExample:
          "Displaying a warning triangle or urgent 'No data found' error banner when the user successfully finished their entire queue.",
        practicalApplication:
          "Review queues, notifications, and due-today widgets should use celebratory, calm language—never error styling—when the list reaches zero.",
      },
    ],
    checklist: [
      "Does every list, table, search, and calendar view include a designed empty state?",
      "Are 'nothing created yet', 'no filter matches', and 'all caught up' handled distinctly?",
      "Is there one focused next action (create or clear filters)?",
      "Is the tone warm, plain, and free of database phrasing?",
    ],
    takeaway: "Every blank screen is a conversation—tell users why it’s empty and give them one clear step forward.",
    comparison: {
      badTitle: "Silent dead end",
      badCaption: "An empty gray box leaves users wondering whether data failed to load.",
      goodTitle: "Helpful next step",
      goodCaption: "Brief context paired with a single clear button invites action.",
      kind: "empty-state",
    },
    quiz: [
      {
        type: "scenario",
        question: "A workspace has 32 reviews, but typing 'q5' in the search box shows 'Create your first review!'. What went wrong?",
        options: [
          "The database deleted the 32 reviews",
          "The UI reused a first-run empty state instead of a 'no search matches' state with a Clear button",
          "Search results should never show text",
          "A modal should block typing 'q5'",
        ],
        correctIndex: 1,
        explanation: "Distinguishing zero-data from zero-matches prevents confusion and offers the right next action (resetting the query).",
      },
      {
        type: "concept",
        question: "What are the three core ingredients of a helpful first-run empty state?",
        options: [
          "Technical error code, giant banner, and 4 secondary buttons",
          "Short clear heading, brief explanation of what belongs here, and one obvious starter action",
          "A blank table header with subtle gray borders",
          "A forced video tutorial before showing the page",
        ],
        correctIndex: 1,
        explanation: "A concise explanation paired with a single clear action welcomes users without overwhelming them.",
      },
      {
        type: "practical",
        question: "How should a Notifications panel respond after a user clears every unread item?",
        options: [
          "Show a red error alert saying '0 notifications returned'",
          "Leave the drawer completely blank white",
          "Show a calm, reassuring 'You’re all caught up' message",
          "Disable the notifications icon permanently",
        ],
        correctIndex: 2,
        explanation: "Cleared states celebrate completion rather than signaling failure.",
      },
      {
        type: "concept",
        question: "Which phrase should be avoided in user-facing empty states?",
        options: [
          "No results match your filter",
          "Query returned NULL / 0 rows",
          "No reviews yet",
          "You’re all caught up",
        ],
        correctIndex: 1,
        explanation: "Database phrasing breaks immersion and makes ordinary screens feel broken or intimidating.",
      },
    ],
  },
  {
    id: "kc-005",
    code: "KC-005",
    slug: "actionable-microcopy",
    title: "Actionable Microcopy",
    category: "usability",
    readMinutes: 5,
    summary: "Write crisp, verb-first labels so users know exactly what every click will do.",
    definition:
      "Microcopy refers to the small UI words that guide every decision: button labels, dialog titles, helper notes, tooltips, and confirmation toasts. Specific, plain wording removes hesitation faster than any visual polish.",
    whyItMatters:
      "Users skim interfaces instead of reading paragraphs. When buttons say 'Submit', 'OK', or 'Yes', people have to stop and re-read surrounding text just to avoid clicking the wrong option.",
    example:
      "On macOS and Figma dialogs, pairing 'Keep editing' and 'Discard changes' lets people act with confidence in half a second—no mental translation needed.",
    commonMistakes: [
      "Using ambiguous labels like 'Yes / No', 'OK / Cancel', or 'Submit' on high-stakes actions.",
      "Writing long helper paragraphs where a 6-word hint would do.",
      "Using sarcastic, overly cute, or blaming wording inside error messages.",
    ],
    lessonGroupLabel: "Element",
    lessons: [
      {
        title: "Verb-First Action Buttons",
        explanation:
          "Start buttons with a concrete verb paired with the object being acted on: 'Send review', 'Export CSV', 'Create team'. Skip generic placeholders like 'Submit', 'Done', or 'Proceed' whenever a more honest phrase exists.",
        whyItMatters:
          "Concrete labels set clear expectations before the click happens, eliminating hesitation and preventing accidental actions across busy screens.",
        realWorldExample:
          "Stripe writes 'Pay $48.00' instead of 'Submit', and GitHub writes 'Merge pull request' instead of 'Confirm'.",
        goodExample:
          "Primary button reads 'Publish review' and clearly states the exact outcome before clicking.",
        badExample:
          "A pink button simply labeled 'OK' or 'Submit' underneath a multi-section form.",
        practicalApplication:
          "Check every button label in isolation—if you hid the rest of the dialog, would someone still know what clicking it does? If not, add a specific verb + noun.",
      },
      {
        title: "Destructive & Confirmation Dialogs",
        explanation:
          "Confirmation prompts are read quickly, often only by scanning the buttons. Replace 'Cancel / OK' with paired outcome verbs—such as 'Keep draft' and 'Delete draft'—and match the title directly to the button.",
        whyItMatters:
          "When 'Cancel' and 'Yes' sit beside each other on a delete prompt, tired users accidentally confirm deletion far more often. Naming both outcomes prevents real data loss.",
        realWorldExample:
          "Apple’s dialog asks 'Do you want to delete this note?' with explicit choices 'Cancel' and 'Delete', while Dropbox names the exact folder being removed.",
        goodExample:
          "Title: 'Delete Q4 Onboarding?' · Actions: 'Keep draft' / 'Delete draft' with one sentence stating what cannot be undone.",
        badExample:
          "Title: 'Are you sure?' · Body: 'This will cancel your deletion process if you press No.' · Actions: 'Yes' / 'No'.",
        practicalApplication:
          "Never phrase confirmation prompts with double negatives. Keep titles direct, state the exact consequence in one line, and mirror the action verb on the destructive button.",
      },
      {
        title: "Helper Hints & Reassurance Copy",
        explanation:
          "Add brief reassurance right next to moments of hesitation—such as privacy notes under an email input, or 'No card required' under a trial CTA. Keep every hint tight, calm, and scannable.",
        whyItMatters:
          "Users frequently pause right before committing sensitive info, sharing externally, or deleting work. One honest sentence prevents abandonment and removes fear.",
        realWorldExample:
          "Basecamp and Linear place concise one-line notes like 'You can change this anytime in Settings' right beside workspace setup fields.",
        goodExample:
          "Under a password reset button: 'We’ll send a one-time link that expires in 30 minutes.'",
        badExample:
          "A four-sentence legal-style disclaimer jammed under a simple 'Save preference' checkbox.",
        practicalApplication:
          "Notice where reviewers or test users ask 'Wait—will this email everyone?' or 'Can I undo this later?'. Put the 6–10 word answer right next to that control.",
      },
    ],
    checklist: [
      "Do primary buttons use specific verb-first labels naming the outcome?",
      "Do confirmation dialogs avoid ambiguous 'Yes / No / OK' pairs?",
      "Are double negatives eliminated from toggles and warnings?",
      "Is reassurance copy short and placed directly beside the decision?",
    ],
    takeaway: "Good UI copy disappears—name the exact outcome so users never have to guess what a click does.",
    comparison: {
      badTitle: "Vague generic labels",
      badCaption: "'OK' and 'Cancel' force users to re-read the paragraph to be sure.",
      goodTitle: "Specific verb-first labels",
      goodCaption: "'Delete draft' and 'Keep draft' communicate the exact outcome instantly.",
      kind: "microcopy",
    },
    quiz: [
      {
        type: "practical",
        question: "Which button pair is clearest inside a dialog asking whether to delete an unsaved draft?",
        options: ["Yes / No", "OK / Cancel", "Delete draft / Keep draft", "Confirm / Back"],
        correctIndex: 2,
        explanation: "Explicit outcome labels prevent accidental clicks even when users scan quickly without reading the body text.",
      },
      {
        type: "practical",
        question: "Which label best replaces a generic 'Submit' button on a checkout screen?",
        options: ["Proceed", "Continue now", "Pay $48.00", "OK"],
        correctIndex: 2,
        explanation: "Naming the exact action and amount removes anxiety right before a high-intent commitment.",
      },
      {
        type: "scenario",
        question: "A checkbox reads 'Don’t stop sending me weekly digests'. Why is this poor microcopy?",
        options: [
          "Checkboxes cannot contain apostrophes",
          "Double negatives force users to pause and parse whether checking turns emails on or off",
          "Weekly digests should always be hidden",
          "Labels should be written in uppercase only",
        ],
        correctIndex: 1,
        explanation: "Positive, direct phrasing ('Send me weekly digests') makes the toggle state immediately unambiguous.",
      },
      {
        type: "concept",
        question: "Where should a short reassurance note like 'Only invited reviewers can see this link' live?",
        options: [
          "Inside the terms-of-service page",
          "Directly beside the share button or visibility control where hesitation occurs",
          "In a console log for developers",
          "At the bottom of an unrelated settings tab",
        ],
        correctIndex: 1,
        explanation: "Placing reassurance copy right at the point of decision answers doubts immediately before users abandon the flow.",
      },
    ],
  },
]
