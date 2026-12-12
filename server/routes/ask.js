import { query } from "../db.js";

function buildPortfolioReply(question) {
  const q = question.toLowerCase();

  if (q.includes("tool") || q.includes("takes") || q.includes("stack") || q.includes("cheval")) {
    return [
      "I work primarily in code: React, TypeScript, Vite, Emotion CSS-in-JS, custom 2D Canvas dithering, and Three.js when a piece calls for WebGL.",
      "Underneath my projects I use Cheval — my own design system — and Takes, a live prototyping studio where variations run directly in production React code so iterations take ~23 minutes instead of half a day.",
    ].join("\n\n");
  }

  if (q.includes("cal") || q.includes("discover") || q.includes("now") || q.includes("working")) {
    return [
      "I'm a Senior Product Design Engineer at Cal.com, designing and shipping product experiences directly in code.",
      "Recently I rebuilt Cal.com Discover's search around one natural sentence, cutting local service booking from 9 taps down to 4.",
    ].join("\n\n");
  }

  if (q.includes("schneider") || q.includes("neos") || q.includes("impact") || q.includes("growth")) {
    return [
      "I focus on making complex products effortless for buyers and investors to grasp quickly.",
      "That approach helped Neos raise £1.4M and helped Schneider Electric drive $172M in pipeline within three weeks of debuting the redesigned EcoStruxure EMS dashboard at ADIPEC.",
    ].join("\n\n");
  }

  if (q.includes("different") || q.includes("process") || q.includes("how i design") || q.includes("design engineer")) {
    return [
      "Every project starts by cutting away noise until one clear path remains. I start with the words before pushing pixels, then build both the interface and the underlying system myself.",
      "Precision with deliberate imperfection — set the rules cleanly, then break one on purpose so you can tell a person made it.",
    ].join("\n\n");
  }

  if (q.includes("based") || q.includes("where") || q.includes("background") || q.includes("poland")) {
    return [
      "I'm based in Europe — I grew up in Poland, lived and worked in The Hague in the Netherlands, and collaborate with teams across Europe and San Francisco.",
      "Outside work, I host design nights, run marathons (like Amsterdam 2025), and build community with teams around SpaceX, Mobbin, and ElevenLabs.",
    ].join("\n\n");
  }

  if (q.includes("contact") || q.includes("call") || q.includes("email") || q.includes("hire")) {
    return [
      "You can book a chat directly through the Cal.com button in the top navigation bar, or reach me by email at andreaskruszakin@gmail.com.",
    ].join("\n\n");
  }

  return [
    "I'm Andreas Kruszakin, a growth-focused design engineer based in Europe. I design interfaces and build the production systems underneath them from sketch to launch.",
    "You can ask me about Takes, Cal.com Discover, Schneider Electric, Cheval, my writing in Taste Notes, or how to get in touch.",
  ].join("\n\n");
}

export function createAskStreamResponse(body, signal, extraHeaders = {}) {
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!question || question.length > 400) {
    return new Response(
      JSON.stringify({ error: "Question must be between 1 and 400 characters." }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          ...extraHeaders,
        },
      }
    );
  }

  const reply = buildPortfolioReply(question);

  // Fire-and-forget log persistence so stream response starts immediately
  query(
    "INSERT INTO ask_logs (question, answer, created_at) VALUES ($1, $2, NOW())",
    [question, reply]
  ).catch(() => {});

  const encoder = new TextEncoder();
  const words = reply.split(" ");

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for (let i = 0; i < words.length; i += 3) {
          if (signal?.aborted) {
            controller.close();
            return;
          }
          const chunk = (i === 0 ? "" : " ") + words.slice(i, i + 3).join(" ");
          controller.enqueue(encoder.encode(chunk));
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        controller.close();
      } catch {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
