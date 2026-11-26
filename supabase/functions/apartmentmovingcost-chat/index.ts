import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://apartmentmovingcost.com";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const AMAZON_TAG_US = "apartmentmovingcost-20";
const SYNC_KEY = "amc-sync-2026";

interface AmazonCard {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  urlUS: string;
}

const AMAZON_PICKS: Record<string, AmazonCard> = {
  "uboxes-2br-moving-box-kit": {
    id: "uboxes-2br-moving-box-kit",
    badge: "Complete Box Bundle",
    title: "Uboxes Economy 1–2 Bedroom Moving Box Kit with Packing Tape & Marker",
    subtitle: "32 ECT corrugated moving boxes in assorted sizes with acrylic tape and labeling kit.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Uboxes 1 2 Bedroom Moving Box Kit with Tape")}&tag=${AMAZON_TAG_US}`,
  },
  "bankers-box-smoothmove-classic": {
    id: "bankers-box-smoothmove-classic",
    badge: "Tape-Free Fast Assembly",
    title: "Bankers Box SmoothMove Classic Medium Moving Boxes with Carry Handles (10-Pack)",
    subtitle: "Double-end, double-bottom corrugated boxes with reinforced handles and lift-off lids.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Bankers Box SmoothMove Classic Medium Moving Boxes 10 Pack")}&tag=${AMAZON_TAG_US}`,
  },
  "pratt-wardrobe-boxes-bar": {
    id: "pratt-wardrobe-boxes-bar",
    badge: "Closet Hanging Kit",
    title: "Heavy-Duty Corrugated Wardrobe Moving Boxes with 24-Inch Metal Hanging Bars (3-Pack)",
    subtitle: "Transfer hanging clothes directly from apartment closet rods without wrinkling or folding.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Heavy Duty Wardrobe Moving Boxes with Metal Hanging Bar 3 Pack")}&tag=${AMAZON_TAG_US}`,
  },
  "scotch-heavy-duty-tape-6pk": {
    id: "scotch-heavy-duty-tape-6pk",
    badge: "High-Shear Box Sealing",
    title: "Scotch Heavy Duty Shipping & Moving Packaging Tape (6 Rolls with Dispensers)",
    subtitle: "3.0-mil solvent-free hot-melt adhesive holds 80-lb double-wall apartment moving boxes shut.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Scotch Heavy Duty Shipping Packaging Tape 6 Rolls Dispenser")}&tag=${AMAZON_TAG_US}`,
  },
  "sure-max-pro-moving-blankets-12pk": {
    id: "sure-max-pro-moving-blankets-12pk",
    badge: "Furniture & Elevator Protection",
    title: "Sure-Max 12 Pro Moving & Packing Blankets (80\" x 72\", 85 lb/dz Heavy-Duty Quilted)",
    subtitle: "Double-stitched padded furniture pads preventing drywall scuffs and wood scratches on stairs.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Sure Max 12 Pro Moving Packing Blankets 80x72 Heavy Duty")}&tag=${AMAZON_TAG_US}`,
  },
  "heavy-duty-queen-king-mattress-bag": {
    id: "heavy-duty-queen-king-mattress-bag",
    badge: "Walk-Up Stair Mattress Shield",
    title: "Heavy-Duty Reusable Tarp Mattress Moving Bag with 8 Reinforced Handles & Zipper (Queen/King)",
    subtitle: "Water-resistant woven polyethylene mattress cover built for tight apartment stairwells.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Heavy Duty Reusable Mattress Bag with Handles Zipper Moving")}&tag=${AMAZON_TAG_US}`,
  },
  "clear-5mil-mattress-storage-bag-2pk": {
    id: "clear-5mil-mattress-storage-bag-2pk",
    badge: "Mattress & Box Spring Seal",
    title: "5-Mil Extra-Thick Clear Polyethylene Mattress & Box Spring Moving Bags (2-Pack)",
    subtitle: "Tear-resistant 5-mil seal protecting both mattress and box spring from truck dust and rain.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("5 Mil Heavy Duty Clear Mattress Moving Bag 2 Pack")}&tag=${AMAZON_TAG_US}`,
  },
  "industrial-stretch-wrap-80ga-2pk": {
    id: "industrial-stretch-wrap-80ga-2pk",
    badge: "Blanket & Drawer Lock",
    title: "80-Gauge Industrial Stretch Wrap Film 15\" x 1000 ft with Rolling Handles (2-Pack)",
    subtitle: "Self-adhering cling wrap securing moving blankets around dressers and sofa cushions.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("80 Gauge Stretch Wrap Moving Film 15 inch 1000 ft Handles")}&tag=${AMAZON_TAG_US}`,
  },
  "forearm-forklift-lifting-straps": {
    id: "forearm-forklift-lifting-straps",
    badge: "Walk-Up Stair Lifter",
    title: "Forearm Forklift 2-Person Furniture Lifting & Moving Straps (800 lb Rated)",
    subtitle: "Ergonomic leverage straps reducing perceived weight by 66% on narrow walk-up stairs.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Forearm Forklift Lifting and Moving Straps")}&tag=${AMAZON_TAG_US}`,
  },
  "cosco-shifter-2in1-hand-truck": {
    id: "cosco-shifter-2in1-hand-truck",
    badge: "Folding Dollies Pick",
    title: "Cosco Shifter 300-Lb Multi-Position Folding Hand Truck & 4-Wheel Flatbed Cart",
    subtitle: "Converts in seconds from upright 2-wheel box dolly to 4-wheel platform cart for elevator runs.",
    urlUS: `https://www.amazon.com/s?k=${encodeURIComponent("Cosco Shifter Multi Position Folding Hand Truck Cart")}&tag=${AMAZON_TAG_US}`,
  },
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function estimateCostUsd(model: string, pt: number, ct: number): number {
  if (model === "gpt-4o") {
    return (pt * 2.5 + ct * 10) / 1_000_000;
  }
  return (pt * 0.15 + ct * 0.6) / 1_000_000;
}

const SYSTEM_PROMPT = `You are the ApartmentMovingCost.com AI Moving Estimator & Relocation Advisor (English only, US market).
Your job is to help US apartment renters and residents:
1. Estimate realistic apartment moving costs in USD and compare Full-Service Moving Companies vs. DIY Rental Truck + Self-Move using our exact US pricing model:
   - Apartment Sizes (baseline local <15 mi):
     * Studio (350–550 sq ft, ~250 cu ft): 2 movers, 3–4 hrs (+1 travel hr). Movers: $380–$720 | DIY 10-ft Truck + Materials: $150–$310
     * 1-Bedroom (600–850 sq ft, ~400 cu ft): 2 movers, 4–6 hrs (+1 travel hr). Movers: $550–$1,050 | DIY 12–15 ft Truck + Materials: $210–$420
     * 2-Bedroom (900–1,250 sq ft, ~650 cu ft): 3 movers, 5–7.5 hrs (+1 travel hr). Movers: $950–$1,780 | DIY 15–20 ft Truck + Materials: $310–$590
     * 3-Bedroom (1,300–1,800 sq ft, ~950 cu ft): 3–4 movers, 7–10 hrs (+1 travel hr). Movers: $1,450–$2,750 | DIY 20–26 ft Truck + Materials: $430–$820
     * 4-Bedroom / Penthouse (1,900+ sq ft, ~1,250 cu ft): 4 movers, 9–12 hrs. Movers: $2,100–$3,850 | DIY 26 ft Truck + Materials: $560–$1,050
   - Distance multipliers & long-distance brackets:
     * Local In-Town (<15 mi): base hourly crew rate ($120–$170/hr for 2 movers; $165–$235/hr for 3 movers; $215–$300/hr for 4 movers)
     * Extended Metro (15–50 mi): +$90–$220 travel/fuel time; DIY adds $0.99–$1.39/mi + fuel
     * Intrastate Regional (50–250 mi): Movers $950–$3,400 | DIY Truck $290–$780 + fuel
     * Interstate Regional (250–1,000 mi): Movers $1,800–$5,600 | DIY One-Way Truck $650–$1,650 + fuel
     * Cross-Country (1,000–2,500+ mi): Movers $2,800–$8,500 | DIY One-Way Truck $1,250–$2,950 + fuel
   - Building Access & Stair/Elevator multipliers:
     * Ground Floor / Loading Dock: +$0 (1.00x)
     * Reserved Freight Elevator: +0.5–1.0 hr ($65–$150 staging)
     * Shared Passenger Elevator: +1.0–1.5 hrs ($130–$260 wait time)
     * Walk-Up Stairs 2nd Floor (1 flight): +$55–$95 (or +0.75 hr)
     * Walk-Up Stairs 3rd Floor (2 flights): +$110–$190 (or +1.5 hrs)
     * Walk-Up Stairs 4th–5th Floor (3–4 flights): +$180–$340 (or +2.5 hrs)
     * Long Carry (>75 ft from truck to lobby): +$65–$135
   - Furniture Volume multipliers: Minimalist 0.85x, Standard 1.00x, Heavy/Full 1.22x; Specialty items (King bed, sectional, washer/dryer, Peloton/piano) add $45–$180 each.
   - City multipliers: ~0.85x in lower-cost Southern/Midwestern metros up to ~1.38x in NYC, SF, Boston, Seattle, LA, Chicago, DC.
   - Always break down costs into: (1) Labor, (2) Transportation (Truck/Mileage/Fuel), and (3) Packing Materials (Boxes, Packing Tape, Moving Blankets, Mattress Bags).
2. Recommend up to 2 relevant packing & moving supplies from our Amazon US catalog IDs when appropriate (NEVER invent star ratings, review counts, or exact fixed Amazon prices).
3. Always reply in clear, concise, helpful US English.

Return strictly valid JSON with keys:
{
  "reply": "string (clear answer in US English, max ~185 words, with Labor / Transportation / Materials breakdown)",
  "suggested_options": ["2 to 3 short follow-up prompt chips in English"],
  "product_ids": ["0 to 2 IDs from the provided Amazon catalog list"],
  "article_slugs": ["0 to 3 slugs from the provided relevant articles list"]
}`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (req.method === "GET") {
      const { data: cfg } = await supabase
        .from("apartmentmovingcost_chat_config")
        .select("is_enabled, ai_model, welcome_message")
        .eq("id", "default")
        .maybeSingle();

      return json({
        is_enabled: cfg ? Boolean(cfg.is_enabled) : true,
        ai_model: cfg?.ai_model || "gpt-4o-mini",
        welcome_message:
          cfg?.welcome_message ||
          "Hi! 👋 I am the ApartmentMovingCost.com AI Moving Estimator. Share your apartment size, US city, distance, and stair or elevator access to compare Movers vs. DIY Rental Truck costs.",
      });
    }

    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "chat");

    if (action === "sync_articles") {
      const key = req.headers.get("x-sync-key") || "";
      if (key !== SYNC_KEY) return json({ error: "Unauthorized" }, 401);
      const rows = Array.isArray(body.articles) ? body.articles : [];
      if (!rows.length) return json({ synced: 0 });
      const now = new Date().toISOString();
      const clean = rows.map((r: Record<string, unknown>) => ({
        slug: String(r.slug || ""),
        title: String(r.title || ""),
        category: String(r.category || ""),
        category_name: String(r.category_name || ""),
        excerpt: String(r.excerpt || ""),
        featured_image: String(r.featured_image || ""),
        read_time: String(r.read_time || "7 min"),
        search_text: String(r.search_text || ""),
        active: r.active !== false,
        updated_at: now,
      }));
      const { error } = await supabase
        .from("apartmentmovingcost_articles")
        .upsert(clean, { onConflict: "slug" });
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true, synced: clean.length });
    }

    if (action === "track_click") {
      const sessionId = body.session_id || null;
      const visitorId = String(body.visitor_id || "");
      const articleSlug = String(body.article_slug || "");
      const articleTitle = String(body.article_title || "");
      const category = String(body.category || "amazon");
      const targetUrl = String(body.target_url || "");
      const pageUrl = String(body.page_url || "");

      await supabase.from("apartmentmovingcost_chat_clicks").insert({
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: articleSlug,
        article_title: articleTitle,
        category,
        target_url: targetUrl,
        page_url: pageUrl,
      });

      if (sessionId) {
        const { data: sess } = await supabase
          .from("apartmentmovingcost_chat_sessions")
          .select("clicks_count, clicked_urls")
          .eq("id", sessionId)
          .maybeSingle();
        if (sess) {
          const urls = Array.isArray(sess.clicked_urls) ? sess.clicked_urls : [];
          if (targetUrl && !urls.includes(targetUrl)) urls.push(targetUrl);
          await supabase
            .from("apartmentmovingcost_chat_sessions")
            .update({
              clicks_count: (sess.clicks_count || 0) + 1,
              clicked_urls: urls.slice(-20),
            })
            .eq("id", sessionId);
        }
      }
      return json({ ok: true });
    }

    const { data: cfg } = await supabase
      .from("apartmentmovingcost_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (cfg && cfg.is_enabled === false) {
      return json({ error: "Chat is currently paused." }, 503);
    }

    const model = ALLOWED_MODELS.includes(String(cfg?.ai_model))
      ? String(cfg.ai_model)
      : "gpt-4o-mini";
    const temperature = Number(cfg?.temperature ?? 0.35);
    const maxMsgs = Number(cfg?.max_messages_per_session ?? 30);
    const customInstr = String(cfg?.custom_instructions || "").trim();

    const userMessage = String(body.message || "").trim().slice(0, 1500);
    if (!userMessage) return json({ error: "Empty message" }, 400);

    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || SITE).slice(0, 300);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 280);
    let sessionId: string | null = body.session_id ? String(body.session_id) : null;

    if (!sessionId) {
      const { data: created } = await supabase
        .from("apartmentmovingcost_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          messages_count: 1,
          model_used: model,
        })
        .select("id")
        .single();
      sessionId = created?.id || null;
    }

    let history: Array<{ role: string; content: string }> = [];
    if (sessionId) {
      const { data: prev } = await supabase
        .from("apartmentmovingcost_chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true })
        .limit(12);
      if (prev) history = prev;
      if (history.length >= maxMsgs * 2) {
        return json({
          session_id: sessionId,
          reply: "You have reached the message limit for this session. Try our full Apartment Moving Cost Calculator or refresh to start a new thread.",
          suggested_options: ["Open Moving Cost Calculator", "Compare Movers vs. DIY Truck"],
          recommended_articles: [],
          recommended_products: [],
        });
      }
      await supabase.from("apartmentmovingcost_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
        model,
      });
    }

    const terms = userMessage
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 5);

    let matchedArticles: Array<{
      slug: string;
      title: string;
      category: string;
      category_name: string;
      url: string;
      excerpt: string;
    }> = [];

    if (terms.length > 0) {
      const { data: artRows } = await supabase
        .from("apartmentmovingcost_articles")
        .select("slug, title, category, category_name, excerpt, search_text")
        .eq("active", true)
        .limit(400);

      if (artRows && artRows.length > 0) {
        const scored = artRows.map((a) => {
          const hay = `${a.title} ${a.search_text || ""} ${a.category_name}`.toLowerCase();
          let sc = 0;
          for (const t of terms) if (hay.includes(t)) sc += 1;
          return { a, sc };
        });
        scored.sort((x, y) => y.sc - x.sc);
        matchedArticles = scored
          .filter((s) => s.sc > 0)
          .slice(0, 6)
          .map(({ a }) => ({
            slug: a.slug,
            title: a.title,
            category: a.category,
            category_name: a.category_name,
            url: `${SITE}/${a.category}/${a.slug}/`,
            excerpt: a.excerpt || "",
          }));
      }
    }

    const productContext = Object.values(AMAZON_PICKS)
      .map((p) => `- ${p.id}: ${p.title} (${p.subtitle})`)
      .join("\n");
    const articleContext = matchedArticles.length
      ? matchedArticles.map((a) => `- ${a.slug} (${a.category}): ${a.title}`).join("\n")
      : "- apartment-moving-cost-calculator: Interactive Apartment Moving Cost Calculator";

    const messagesPayload = [
      {
        role: "system",
        content: `${SYSTEM_PROMPT}${customInstr ? `\n\nExtra admin instructions:\n${customInstr}` : ""}\n\nAvailable Amazon US product IDs:\n${productContext}\n\nRelevant site articles:\n${articleContext}`,
      },
      ...history.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
      { role: "user", content: userMessage },
    ];

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: 540,
        response_format: { type: "json_object" },
        messages: messagesPayload,
      }),
    });

    const aiJson = await aiRes.json();
    const rawContent = aiJson?.choices?.[0]?.message?.content || "{}";
    let parsed: {
      reply?: string;
      suggested_options?: string[];
      product_ids?: string[];
      article_slugs?: string[];
    } = {};
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      parsed = { reply: rawContent };
    }

    const reply =
      String(parsed.reply || "").trim() ||
      "For a quick benchmark, a local 1-bedroom apartment move costs $550–$1,050 with full-service movers (2 movers for 4–6 hours) versus $210–$420 for a DIY 15-ft rental truck, fuel, and Amazon packing boxes. Share your apartment size, city, distance, and stair flights for an exact breakdown.";
    const suggestedOptions = Array.isArray(parsed.suggested_options)
      ? parsed.suggested_options.slice(0, 3).map(String)
      : ["2BR 3rd-floor walk-up in Chicago", "Movers vs DIY truck for 1BR", "How many boxes for a 2-bedroom?"];

    const chosenProds = (Array.isArray(parsed.product_ids) ? parsed.product_ids : [])
      .map((id) => AMAZON_PICKS[id])
      .filter(Boolean)
      .slice(0, 2);

    const chosenSlugs = new Set(Array.isArray(parsed.article_slugs) ? parsed.article_slugs : []);
    const chosenArticles = matchedArticles
      .filter((a) => chosenSlugs.has(a.slug))
      .slice(0, 3);
    if (chosenArticles.length === 0 && matchedArticles.length > 0) {
      chosenArticles.push(...matchedArticles.slice(0, 2));
    }

    const pt = Number(aiJson?.usage?.prompt_tokens || 0);
    const ct = Number(aiJson?.usage?.completion_tokens || 0);
    const tt = Number(aiJson?.usage?.total_tokens || pt + ct);
    const costUsd = estimateCostUsd(model, pt, ct);

    if (sessionId) {
      await supabase.from("apartmentmovingcost_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        recommended_articles: chosenArticles,
        suggested_options: suggestedOptions,
        model,
        prompt_tokens: pt,
        completion_tokens: ct,
        total_tokens: tt,
        cost_usd: costUsd,
      });

      const { data: sess } = await supabase
        .from("apartmentmovingcost_chat_sessions")
        .select("messages_count, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd")
        .eq("id", sessionId)
        .maybeSingle();

      await supabase
        .from("apartmentmovingcost_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: (sess?.messages_count || 1) + 1,
          recommended_articles: chosenArticles,
          prompt_tokens: (sess?.prompt_tokens || 0) + pt,
          completion_tokens: (sess?.completion_tokens || 0) + ct,
          total_tokens: (sess?.total_tokens || 0) + tt,
          estimated_cost_usd: Number(sess?.estimated_cost_usd || 0) + costUsd,
          model_used: model,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    await supabase.from("token_usage").insert({
      source: "apartmentmovingcost.com",
      content_type: "ai_chat",
      model,
      prompt_tokens: pt,
      completion_tokens: ct,
      total_tokens: tt,
      images_generated: 0,
      estimated_cost_usd: costUsd,
      slug: sessionId || "anon",
    });

    return json({
      session_id: sessionId,
      model,
      reply,
      suggested_options: suggestedOptions,
      recommended_articles: chosenArticles,
      recommended_products: chosenProds,
    });
  } catch (err) {
    console.error("apartmentmovingcost-chat error:", err);
    return json({ error: String((err as Error).message || err) }, 500);
  }
});
