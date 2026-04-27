/* ─────────────────────────────────────────────────────────
 * Placeholder article content — two sections each, used until the
 * CMS is wired up. Typography content is taken verbatim from the
 * Figma reference so that card renders pixel-perfect against the
 * design. Other cards use short stubs derived from their subtitle.
 * ───────────────────────────────────────────────────────── */

export type ArticleSection = {
  title: string;
  body: string[];
};

export type ArticleContent = {
  cardId: string;
  sections: ArticleSection[];
  next: { id: string; label: string };
};

const TYPOGRAPHY_EXPRESSION = [
  "Typography is a form of visual storytelling. Just as colors evoke emotion and layouts guide attention, type communicates mood and personality. A single sentence can feel completely different depending on the typeface used. This is because every font carries its own identity.",
  "Serif typefaces, with their small decorative strokes, often feel classic, formal, and trustworthy. They are commonly used in editorial and traditional contexts because they evoke a sense of authority and history. Sans-serif typefaces, on the other hand, feel modern, minimal, and clean. They are widely used in digital products because of their clarity and simplicity. Script fonts introduce a human touch—they feel personal, expressive, and sometimes even emotional.",
  "But expression in typography goes far beyond choosing a font. It lives in the details. Letter spacing (tracking), line height (leading), and alignment all influence how text is perceived. Tight spacing can create tension and urgency, while wider spacing can feel calm and breathable. Large, bold headlines command attention, while smaller, lighter text invites quiet reading.",
  "Typography allows designers to control tone without changing a single word. A message can feel bold, soft, aggressive, playful, or elegant purely through typographic treatment. This is what makes typography so powerful—it adds a second layer of meaning to language.",
  "In many ways, typography is like voice in a conversation. The words are the same, but how they are \u201Cspoken\u201D changes everything. As a designer, mastering typography means learning how to give words the right voice.",
];

const TYPOGRAPHY_EXPERIENCE = [
  "While typography is expressive, it is also deeply functional. It plays a critical role in how users interact with content. No matter how visually appealing a design is, if the typography fails, the entire experience suffers.",
  "Readability is the first priority. Users should be able to consume content effortlessly, without strain. This involves choosing appropriate font sizes, maintaining comfortable line lengths, and ensuring sufficient contrast between text and background. When typography is poorly handled\u2014too small, too cramped, or too low in contrast\u2014it creates friction. Users slow down, lose focus, and may even abandon the content entirely.",
  "Hierarchy is another essential aspect. Not all text is equal, and typography helps communicate this. Headlines should stand out clearly from body text. Subheadings should guide the reader through sections. Supporting text should remain subtle but readable. A strong typographic hierarchy allows users to scan quickly, understand structure, and find what they need without confusion.",
  "Spacing is equally important. Good typography gives content room to breathe. Proper line height improves readability, while consistent margins and padding create visual harmony. When everything is too close together, it feels overwhelming. When spacing is intentional, it creates clarity and ease.",
  "In digital design, typography must also be responsive. It needs to adapt across different screen sizes\u2014from mobile devices to large desktops\u2014while maintaining consistency and usability. This requires thoughtful scaling, flexible layouts, and careful testing. What looks good on one screen should feel just as natural on another.",
  "Accessibility is another critical dimension. Typography should be inclusive, ensuring that people with different visual abilities can read and understand content. This means avoiding overly decorative fonts for important text, maintaining sufficient contrast, and considering readability for a wide audience.",
  "Ultimately, great typography disappears into the experience. Users don\u2019t notice it\u2014they simply feel that everything works. The reading feels smooth, the structure feels clear, and the interaction feels intuitive. That is the true mark of effective typography.",
];

export const ARTICLES: Record<string, ArticleContent> = {
  typography: {
    cardId: "typography",
    sections: [
      { title: "Typography as Expression", body: TYPOGRAPHY_EXPRESSION },
      { title: "Typography as Experience", body: TYPOGRAPHY_EXPERIENCE },
    ],
    next: { id: "basics", label: "The Basics" },
  },
  ai: {
    cardId: "ai",
    sections: [
      {
        title: "A shift in how we design",
        body: [
          "AI is not replacing designers\u2014it is amplifying them. The tools we use have always shaped how we think, and a new generation of intelligent tools is quietly rewriting what it means to sit at the blank page.",
          "Yesterday, design meant manipulating pixels directly. Today, it increasingly means describing intent and guiding a collaborator that can produce a hundred variations in the time it takes to sketch one. The craft shifts from execution to curation.",
          "That shift is less about speed and more about attention. When mechanical work becomes cheap, taste becomes the bottleneck. Designers who can recognise what is good\u2014and why\u2014become more valuable, not less.",
          "The tools don\u2019t decide what\u2019s worth making. They only make it cheaper to make the wrong thing faster. A designer who hasn\u2019t sharpened their judgement is someone producing more output, not better outcomes.",
        ],
      },
      {
        title: "What stays the same",
        body: [
          "People. Problems. The stubborn gap between what a user wants and what a system can express. No model removes that friction\u2014it only changes where the friction lives.",
          "The craft of holding a clear picture of the user in your head, of knowing which details matter and which don\u2019t, is the part of design that compounds. Tools move. Principles don\u2019t.",
          "Good designers are translators. They listen to the messy, half-formed intent of a stakeholder, and they produce something legible and humane on the other side. That work is not going anywhere.",
        ],
      },
      {
        title: "Working with the machine",
        body: [
          "Treat the model like a junior collaborator who has read everything and remembered none of it. Give it context, give it constraints, and be ready to reject nine ideas to get one good one.",
          "The fastest way to get worse at design is to accept the first output and move on. The fastest way to get better is to critique what the model gives you as if a peer had handed it to you\u2014and then try to explain, in words, why it\u2019s not quite right.",
          "Verbalising taste is the real skill that AI makes visible. If you can\u2019t say what\u2019s wrong, you can\u2019t steer the tool. Writing clear prompts is practising clear thinking.",
        ],
      },
      {
        title: "A personal note",
        body: [
          "I\u2019ve been designing long enough to have watched three \u201Cthe-tool-that-changes-everything\u201D cycles. Each one did change things\u2014just never in the ways the loudest voices predicted.",
          "My bet: in five years, the designers who stood out will be the ones who kept their taste sharp and their opinions specific. Everyone else will be producing more of the same, faster.",
        ],
      },
    ],
    next: { id: "designing", label: "Designing Articless" },
  },
  designing: {
    cardId: "designing",
    sections: [
      {
        title: "A thought process on articless",
        body: [
          "Articless started as a reaction. I wanted a reading surface that felt like holding a book, not scrolling through a feed. Something quiet. Something that respected attention instead of hijacking it.",
          "The first sketches were all about the cover. If a blog post could feel like picking up a book, half of the work was already done\u2014the reader would arrive expecting to stay.",
          "Most reading products optimise for \u201Cengagement\u201D\u2014a word that, in practice, usually means distraction. I wanted the opposite. A surface that gets out of the way, and a stay-a-while posture built into the shell.",
        ],
      },
      {
        title: "The decisions underneath",
        body: [
          "Three card variants\u2014round, edged, trimmed\u2014each a different answer to the same question: what does it mean for a digital thing to feel physical? The view operator lets the reader choose their metaphor.",
          "Everything else\u2014the muted palette, the single accent, the handwritten wordmark\u2014is in service of one idea: the interface should recede. Words come first; the shell holds them without demanding attention.",
          "The muted palette was one of the earliest decisions and one of the hardest to hold. Every review cycle there\u2019s a voice saying \u201Cwhat if we made the accent pop a little more?\u201D The answer kept being: no. The accent is rare on purpose.",
        ],
      },
      {
        title: "Small details that mattered",
        body: [
          "The spine blur on each card. It\u2019s a two-pixel soft edge that adds no semantic value\u2014but without it, the cards look stamped onto the page instead of resting on it. Three hours well spent.",
          "The deal animation. I tried four versions before landing on one that feels like cards being placed on a table rather than flying in from outside. The secret was lowering the blur and shortening the travel distance until the motion felt deliberate rather than showy.",
          "The chevron on the back button. Sounds trivial. Took two passes to get right\u2014the rotated asset looked close but not quite, and the whole sidebar felt off until I swapped in a proper inline chevron. These are the details readers never notice and always feel.",
        ],
      },
      {
        title: "What I\u2019d do differently",
        body: [
          "Start with the content, not the shell. I spent the first month on cover aesthetics and only got serious about reading typography later. The typography decisions ended up being the ones that actually make the product feel like itself.",
          "Write fewer options. Three variants was maybe one too many. The \u201Cround\u201D and \u201Cedged\u201D views do most of the work; the trim variant is a showpiece. That\u2019s OK, but I\u2019d design knowing it.",
        ],
      },
    ],
    next: { id: "thinking", label: "Design Thinking" },
  },
  thinking: {
    cardId: "thinking",
    sections: [
      {
        title: "Design better interfaces",
        body: [
          "Good interfaces are invisible. They do the work you asked of them, disappear when you\u2019re done, and never take credit for the outcome. That\u2019s the bar.",
          "Most screens fall short of that bar because they\u2019re designed to demonstrate features, not to solve problems. Once you invert the priority\u2014user\u2019s intent first, feature surfaces last\u2014the interface starts to simplify itself.",
          "The easiest test: can a new user accomplish the core task without asking for help? If yes, the interface is probably honest. If no, there\u2019s a gap between what the team ships and what they understand the user to be doing.",
        ],
      },
      {
        title: "Clarity is a practice",
        body: [
          "Clarity isn\u2019t a style. It\u2019s a set of repeated decisions: fewer options, shorter labels, one primary action per screen. It compounds over months, not hours.",
          "The designers who consistently produce clarity are usually the ones who rewrite copy at 2 a.m., not the ones who pick the right typeface.",
          "Clarity also requires saying no. To features, to variants, to \u201Cwouldn\u2019t it be cool if\u2026\u201D. Every no you don\u2019t say becomes a small tax on every user, forever.",
        ],
      },
      {
        title: "Working on the right thing",
        body: [
          "Designers often inherit the problem as framed. The most valuable intervention is usually before any pixel is drawn: reframing the question so the team is solving the right thing.",
          "A useful habit: before you open Figma, write one sentence describing the user\u2019s state before this feature and one describing their state after. If you can\u2019t, you don\u2019t understand the problem well enough to design a solution.",
        ],
      },
      {
        title: "Craft vs. outcome",
        body: [
          "Craft without outcome is decorative. Outcome without craft is fragile. The designers I admire insist on both and refuse the false choice.",
          "Treat craft as a tax on shipping and you\u2019ll make junk faster. Treat it as the whole point and you\u2019ll ship nothing. Hold both\u2014uncomfortably\u2014at once.",
        ],
      },
    ],
    next: { id: "simple", label: "Simple Interfaces" },
  },
  basics: {
    cardId: "basics",
    sections: [
      {
        title: "Improving quality & taste",
        body: [
          "Taste is cultivated, not assigned. It grows in the gap between what you notice and what you can make\u2014and narrowing that gap is the long project of any designer.",
          "Start by looking at more things. Not inspiration galleries\u2014real artefacts: books, shopfronts, posters, interfaces that have been loved for a decade. Ask why they\u2019ve lasted.",
          "Then try to make what you notice. The distance between \u201Cthat\u2019s beautiful\u201D and \u201CI can make that\u201D is where your taste actually lives. Close that distance deliberately.",
        ],
      },
      {
        title: "The basics compound",
        body: [
          "Typography. Spacing. Colour. Contrast. Hierarchy. These are not entry-level topics you graduate from\u2014they are the entire craft, practised at different depths.",
          "Every senior designer I admire is still improving at the basics. That should tell you something.",
          "A reliable sign of someone getting better: they start caring about the space between things as much as the things themselves. Whitespace, leading, rhythm\u2014the negative shapes that hold everything together.",
        ],
      },
      {
        title: "Learn by copying\u2014carefully",
        body: [
          "Copy interfaces you admire, then break them. Rebuild a checkout flow, a settings page, a nav bar. Not to ship\u2014to understand what decisions were made and why.",
          "The trap: copying without breaking. That\u2019s how you end up with a portfolio of imitations and no taste of your own. You want to copy long enough to see the structure, then make different choices.",
        ],
      },
      {
        title: "Habits that compound",
        body: [
          "Keep a small file of interfaces you return to. Revisit it every few months. What used to impress you? What do you notice now that you didn\u2019t before? That delta is growth.",
          "Write about what you design. Not for audience\u2014for yourself. The act of putting a decision into words forces you to understand it. Every designer I trust writes, even if nobody reads it.",
        ],
      },
    ],
    next: { id: "typography", label: "Typography" },
  },
  simple: {
    cardId: "simple",
    sections: [
      {
        title: "Hide complex thinking",
        body: [
          "Simple interfaces aren\u2019t empty. They\u2019re full of decisions\u2014it\u2019s just that most of those decisions happen off-screen, before the user arrives.",
          "Every feature you remove, every choice you make on behalf of the reader, is a gift. It\u2019s also a risk: you have to understand the problem well enough to take the choice away without breaking it.",
          "\u201CSimple\u201D is not the same as \u201Cfew.\u201D A feature-rich product can be simple if its parts are arranged intelligently; a bare page can be confusing if every part demands equal attention.",
        ],
      },
      {
        title: "The cost of apparent simplicity",
        body: [
          "Under every calm interface is a pile of defaults, fallbacks, and quiet failures handled gracefully. Simplicity on the surface is complexity that\u2019s been paid for, not avoided.",
          "If the screen looks easy, someone did hard work. That\u2019s the deal.",
          "A useful exercise: for a screen you think is \u201Csimple,\u201D list every edge case it handles invisibly. Empty state. Loading. Errors. Stale data. Slow networks. The length of that list is the price of its simplicity.",
        ],
      },
      {
        title: "Defaults as design",
        body: [
          "The default is the design decision the user will accept by not deciding. Treat defaults like code you ship\u2014version them, review them, revisit them.",
          "The most powerful thing a good designer does is choose a sane default that 90% of users never need to touch. The second most powerful thing is making the escape hatch findable for the other 10%.",
        ],
      },
      {
        title: "Simplicity across time",
        body: [
          "A single screen can be simple in isolation and complicated in aggregate. Zoom out. Is the product simple across a week of use? A year? A team?",
          "Consistency is a quiet kind of simplicity. When the tenth screen follows the same conventions as the first, users stop thinking about the interface and start thinking about their work. That\u2019s the goal.",
        ],
      },
    ],
    next: { id: "ai", label: "AI & Design" },
  },
};
