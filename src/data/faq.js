export const SMALL_TALK_FAQS = [
  {
    id: "into-design",
    question: "How did you get into design?",
    paragraphs: [
      "I've loved sci-fi and tech since I was a kid, and my favourite game was Minecraft. That's where I learned to think in systems: a few simple blocks, and rules you can build anything from.",
      "At 17 I wanted to build my own, so I tried to learn Swift from a tutorial. The app it built was pastel shapes with drop shadows, and I couldn't stand it, so I redesigned it before I'd finished learning the code. Looking for how an interface should look, I found a design community online that didn't know my name.",
    ],
  },
  {
    id: "main-thing",
    question: "What's your main thing?",
    paragraphs: [
      "Design engineering — I design the interface and write the production code underneath it myself, from first sketch to shipped system.",
      "My focus is making founders' products effortless to understand so customers buy and teams move faster.",
    ],
  },
  {
    id: "based",
    question: "Where are you based?",
    paragraphs: [
      "I'm based in Europe. I grew up in Poland, lived and worked in The Hague in the Netherlands, and collaborate daily across European and US time zones.",
    ],
  },
  {
    id: "future",
    question: "Where do you see yourself in the future?",
    paragraphs: [
      "Building tools like Takes that shorten the loop between sketching and shipping production code — and helping small, ambitious product teams punch far above their weight.",
    ],
  },
  {
    id: "contact",
    question: "How can I get in touch?",
    paragraphs: [
      "You can book a quick chat directly via Cal.com from the top bar, send an email to andreaskruszakin@gmail.com, or message me on X or LinkedIn.",
    ],
  },
];

export const ABOUT_ASK_PILLS = [
  "What makes you different as a design engineer?",
  "What's your background?",
  "What are you working on now?",
];

/**
 * Frontend-only placeholder knowledge responder for AskPanel.
 * TODO: Replace with streaming `POST /api/ask` backend endpoint.
 */
export function getCloudAnswer(question) {
  const q = question.toLowerCase();

  if (q.includes("stack") || q.includes("tech") || q.includes("built") || q.includes("code")) {
    return [
      "This portfolio recreation runs on React, Vite, modular CSS with Cheval-inspired design tokens, procedural 2D Canvas dithered graphics, and custom scroll-driven choreography.",
      "The live site at andreas.vision also uses React 19, Vite, Emotion CSS-in-JS, Three.js for the community ring, and Vercel serverless endpoints.",
    ];
  }
  if (q.includes("cal") || q.includes("work") || q.includes("now") || q.includes("takes")) {
    return [
      "I'm a Senior Product Design Engineer at Cal.com, where I design and ship product flows (like Cal.com Discover) directly in code.",
      "Outside client and team work, I'm building Takes — my own prototyping studio in code — plus small interaction and shader experiments.",
    ];
  }
  if (q.includes("different") || q.includes("design engineer") || q.includes("process")) {
    return [
      "I start with the words and find the single clearest path through a complex product before polishing pixels.",
      "Because I both design the system and write the production code underneath, prototypes behave like real software and ship without handoff drift.",
    ];
  }
  if (q.includes("background") || q.includes("where") || q.includes("neos") || q.includes("schneider")) {
    return [
      "I have been designing and shipping interfaces since 2022, growing up in Poland and working out of The Hague, Netherlands.",
      "Along the way I helped Neos raise £1.4M and redesigned Schneider Electric's energy dashboard for ADIPEC, contributing to $172M in pipeline.",
    ];
  }
  if (q.includes("contact") || q.includes("hire") || q.includes("email") || q.includes("call")) {
    return [
      "The fastest way is booking a call through the Cal.com button in the header or emailing andreaskruszakin@gmail.com.",
    ];
  }

  return [
    "I'm Andreas, a growth-focused design engineer in Europe building interfaces and tools from sketch to production.",
    "Ask about my background, Cal.com, Takes, Schneider Electric, or my design process — or book a call directly in the header.",
  ];
}
