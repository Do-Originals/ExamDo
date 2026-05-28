import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!url || !key) {
  console.error("Missing Supabase env vars. Make sure .env.local exists at the project root.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ADMIN_ID = "b8a2cad9-ee47-4fbe-a91a-2d776eb71070";

interface QuestionSeed {
  section: "A" | "B" | "C";
  marks_per_q: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation: string;
  scenario_text?: string;
  order_index: number;
}

async function main() {
  console.log("Creating exam...");

  const { data: exam, error: examError } = await supabase
    .from("exams")
    .insert({
      title: "Digital Marketing Crash Course - Final Examination",
      description: "Final exam covering Digital Marketing basics, tools, platforms, strategy, SEO/GEO/AEO/AIO, analysis, and real-world scenarios.",
      duration_mins: 90,
      total_marks: 70,
      passing_marks: 30,
      is_active: true,
      shuffle_questions: true,
      max_violations: 3,
      created_by: ADMIN_ID,
    })
    .select("*")
    .single();

  if (examError) {
    console.error("Failed to create exam:", examError);
    process.exit(1);
  }

  console.log(`Exam created: ${exam.id} - "${exam.title}"`);

  const sectionA: QuestionSeed[] = [
    {
      section: "A", marks_per_q: 1,
      question_text: "What does the 'Awareness' stage in the buyer journey mean?",
      option_a: "Customer is ready to buy",
      option_b: "Customer first discovers a problem or brand",
      option_c: "Customer compares products",
      option_d: "Customer gives a review",
      correct_option: "B",
      explanation: "Buyer journey: Awareness → Interest → Decision → Purchase",
      order_index: 0,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "Which metric on Instagram tells you how many unique accounts saw your post?",
      option_a: "Likes",
      option_b: "Comments",
      option_c: "Reach",
      option_d: "Impressions",
      correct_option: "C",
      explanation: "Reach = unique accounts. Impressions = total views (can repeat).",
      order_index: 1,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "On Instagram, which content format currently gives the HIGHEST organic reach?",
      option_a: "Static Image Post",
      option_b: "Carousel",
      option_c: "Reel",
      option_d: "Story",
      correct_option: "C",
      explanation: "Reels are pushed to non-followers by the algorithm — highest discovery.",
      order_index: 2,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What is the content ratio formula taught in this course?",
      option_a: "50% value, 30% personal, 20% promotional",
      option_b: "70% value, 20% personal, 10% promotional",
      option_c: "60% promotional, 40% value",
      option_d: "80% personal, 20% promotional",
      correct_option: "B",
      explanation: "Most of your content should provide value — not sell.",
      order_index: 3,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "In Fiverr, what does the 'Buyer Request' section allow you to do?",
      option_a: "Request refunds",
      option_b: "Report other freelancers",
      option_c: "Respond to clients who are looking for services",
      option_d: "Create sponsored gig ads",
      correct_option: "C",
      explanation: "Buyer Requests = active leads from clients seeking help. Great for beginners.",
      order_index: 4,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "Which FREE tool is best for creating Instagram graphics and carousels?",
      option_a: "Photoshop",
      option_b: "Canva",
      option_c: "Illustrator",
      option_d: "CorelDRAW",
      correct_option: "B",
      explanation: "",
      order_index: 5,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What does GMB stand for in local SEO?",
      option_a: "Google Marketing Basics",
      option_b: "Google My Business",
      option_c: "Global Media Boost",
      option_d: "General Media Branding",
      correct_option: "B",
      explanation: "Now officially called Google Business Profile — but GMB is still widely used.",
      order_index: 6,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "Which email marketing platform is free and best for beginners?",
      option_a: "HubSpot",
      option_b: "ActiveCampaign",
      option_c: "Mailchimp",
      option_d: "ConvertKit",
      correct_option: "C",
      explanation: "",
      order_index: 7,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What is a Lead Magnet?",
      option_a: "A paid advertisement on Google",
      option_b: "A free resource offered in exchange for someone's email",
      option_c: "A referral bonus for clients",
      option_d: "A tool to track Instagram followers",
      correct_option: "B",
      explanation: "Lead magnets grow your email list — e.g., free PDF, checklist, webinar.",
      order_index: 8,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "In Meta Ads Manager, what is the correct Campaign structure?",
      option_a: "Ad → Ad Set → Campaign",
      option_b: "Campaign → Ad Set → Ad",
      option_c: "Ad Set → Campaign → Creative",
      option_d: "Audience → Budget → Ad",
      correct_option: "B",
      explanation: "Always: Campaign (objective) → Ad Set (audience/budget) → Ad (creative).",
      order_index: 9,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "Which tool is used for free video editing on mobile — taught in this course?",
      option_a: "Adobe Premiere",
      option_b: "DaVinci Resolve",
      option_c: "CapCut",
      option_d: "iMovie",
      correct_option: "C",
      explanation: "",
      order_index: 10,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What is the purpose of a 'Hashtag' on Instagram?",
      option_a: "To tag a friend",
      option_b: "To add visual effects to posts",
      option_c: "To make content discoverable to people searching that topic",
      option_d: "To increase story views only",
      correct_option: "C",
      explanation: "",
      order_index: 11,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What does SEO stand for?",
      option_a: "Social Engagement Optimization",
      option_b: "Search Engine Optimization",
      option_c: "Site Engagement Output",
      option_d: "Sponsored Entry Option",
      correct_option: "B",
      explanation: "",
      order_index: 12,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "WhatsApp Broadcast List allows you to send a message to how many contacts at once?",
      option_a: "Up to 50",
      option_b: "Unlimited",
      option_c: "Up to 256",
      option_d: "Up to 100",
      correct_option: "C",
      explanation: "WhatsApp Broadcast List limit = 256 contacts per list.",
      order_index: 13,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What is the main benefit of Google Analytics 4 (GA4) for a digital marketer?",
      option_a: "Designing websites",
      option_b: "Running paid ads",
      option_c: "Understanding where website visitors come from and how they behave",
      option_d: "Creating email campaigns",
      correct_option: "C",
      explanation: "",
      order_index: 14,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "Which platform is described as India's MOST POWERFUL marketing channel in this course?",
      option_a: "Instagram",
      option_b: "Email",
      option_c: "WhatsApp",
      option_d: "LinkedIn",
      correct_option: "C",
      explanation: "India has 500M+ WhatsApp users. Open rate is 90%+ vs email's 20%.",
      order_index: 15,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What does 'organic reach' mean?",
      option_a: "Reach you get by paying for ads",
      option_b: "Reach you get naturally without paying",
      option_c: "Views from your own account",
      option_d: "Followers you buy",
      correct_option: "B",
      explanation: "",
      order_index: 16,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "Which FREE tool helps you find what questions people are searching on Google?",
      option_a: "Canva",
      option_b: "CapCut",
      option_c: "AnswerThePublic",
      option_d: "Linktree",
      correct_option: "C",
      explanation: "AnswerThePublic shows real questions people type into Google.",
      order_index: 17,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "What should you do FIRST before creating content for a client?",
      option_a: "Design a logo",
      option_b: "Run ads immediately",
      option_c: "Understand their target audience",
      option_d: "Buy followers",
      correct_option: "C",
      explanation: "",
      order_index: 18,
    },
    {
      section: "A", marks_per_q: 1,
      question_text: "In the context of Instagram, what does 'Hook' mean?",
      option_a: "A music copyright notice",
      option_b: "The first 2–3 seconds of a reel that grabs attention",
      option_c: "A link in bio tool",
      option_d: "A hashtag category",
      correct_option: "B",
      explanation: "Hook in under 3 seconds = the difference between 100 views and 100K views.",
      order_index: 19,
    },
  ];

  const sectionB: QuestionSeed[] = [
    {
      section: "B", marks_per_q: 2,
      question_text: "What is AEO (Answer Engine Optimization) and where is it most relevant?",
      option_a: "Optimizing for better email open rates",
      option_b: "Optimizing content so AI tools like ChatGPT, Perplexity, and Google SGE quote your website as an answer",
      option_c: "Creating paid answer ads on Google",
      option_d: "Answering comments on social media quickly",
      correct_option: "B",
      explanation: "AEO = optimizing for AI-powered answer engines, not just traditional search.",
      order_index: 20,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "GEO (Generative Engine Optimization) focuses on:",
      option_a: "Ranking in Google Maps only",
      option_b: "Getting your content cited by AI-generated answers in tools like ChatGPT, Gemini, and Perplexity",
      option_c: "Running geographic targeted ads",
      option_d: "Optimizing Instagram for local discovery",
      correct_option: "B",
      explanation: "GEO = making your brand visible in AI-generated responses, not just Google results.",
      order_index: 21,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "What is AIO in the context of modern SEO?",
      option_a: "Artificial Intelligence Output — auto-generated blogs",
      option_b: "AI Overviews — Google's AI-generated answer summaries at the top of search results",
      option_c: "Automated Instagram Optimization",
      option_d: "Advanced Internal Optimization for websites",
      correct_option: "B",
      explanation: "Google AI Overviews appear above all organic results. Being cited there = massive traffic.",
      order_index: 22,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "Which of the following BEST describes the difference between SEO, GEO, and AEO?",
      option_a: "SEO = Google ranking, GEO = location targeting, AEO = email automation",
      option_b: "SEO = rank in search results, GEO = appear in AI-generated content responses, AEO = appear as a direct answer in AI/voice search",
      option_c: "All three are the same thing with different names",
      option_d: "SEO is old, GEO and AEO are paid strategies only",
      correct_option: "B",
      explanation: "These 3 together = your brand dominates traditional search + AI search.",
      order_index: 23,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "To rank on Google AI Overviews (AIO), your content should be:",
      option_a: "Very long (5000+ words) with lots of keywords stuffed in",
      option_b: "Short, vague, and keyword-heavy",
      option_c: "Structured, authoritative, clearly answering specific questions, with proper headings and schema",
      option_d: "Published only on social media, not a website",
      correct_option: "C",
      explanation: "AI Overviews prefer content that directly answers questions in a structured, trustworthy way.",
      order_index: 24,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "A client's Instagram Reel got 50,000 views but only 10 profile visits. What is the most likely problem?",
      option_a: "The video quality was bad",
      option_b: "The reel had no strong Call-to-Action and the profile bio was not compelling",
      option_c: "The hashtags were wrong",
      option_d: "The reel was too short",
      correct_option: "B",
      explanation: "Views ≠ conversions. Hook brings views. CTA + bio convert them to followers/clients.",
      order_index: 25,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "On Fiverr, why should a beginner start with LOWER prices initially?",
      option_a: "Fiverr rules say new sellers must charge less",
      option_b: "To attract first orders and reviews, which build social proof needed for higher pricing",
      option_c: "Lower prices automatically rank you on the first page",
      option_d: "To avoid paying Fiverr commission",
      correct_option: "B",
      explanation: "No reviews = no orders. First 5 reviews = your most important business asset on Fiverr.",
      order_index: 26,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "A local restaurant in Dombivli wants to rank when someone searches 'best biryani near me.' Which strategy gives FASTEST results?",
      option_a: "Running YouTube ads",
      option_b: "Writing 10 blog posts",
      option_c: "Fully optimizing their Google My Business profile with reviews, photos, and posts",
      option_d: "Creating Instagram reels daily",
      correct_option: "C",
      explanation: "Local SEO via GMB = fastest way to rank for 'near me' searches.",
      order_index: 27,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "What is the MOST important metric to track when running a Facebook Ad for a client?",
      option_a: "Number of likes on the ad",
      option_b: "Cost Per Result (cost per lead, purchase, or click — depending on objective)",
      option_c: "How many comments the ad got",
      option_d: "How many times the ad was shared",
      correct_option: "B",
      explanation: "Always optimize for the result that matches the campaign objective — not vanity metrics.",
      order_index: 28,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "Your client has 10,000 Instagram followers but is getting only 50 likes per post. What does this suggest?",
      option_a: "Their content is excellent and followers are satisfied",
      option_b: "Low engagement rate — likely bought followers or inconsistent posting has killed reach",
      option_c: "Instagram has restricted their account",
      option_d: "They post too frequently",
      correct_option: "B",
      explanation: "50 likes / 10,000 followers = 0.5% engagement. Healthy rate = 2–5%+.",
      order_index: 29,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "In email marketing, which factor has the BIGGEST impact on open rate?",
      option_a: "The color of the email template",
      option_b: "The number of images in the email",
      option_c: "The subject line",
      option_d: "The time zone of subscribers",
      correct_option: "C",
      explanation: "Subject line determines whether the email is opened. Everything else is secondary.",
      order_index: 30,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "What is a 'Content Calendar' and why is it important?",
      option_a: "A paid tool to buy followers",
      option_b: "A planned schedule of what content to post, when, and on which platform — ensures consistency",
      option_c: "A Google tool for scheduling ads",
      option_d: "A type of Instagram Story format",
      correct_option: "B",
      explanation: "Consistency is the #1 factor in social media growth. Content calendar = consistency system.",
      order_index: 31,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "Which type of Instagram post drives the MOST saves — a key metric for the algorithm?",
      option_a: "Single image of a product",
      option_b: "Motivational quote story",
      option_c: "Educational carousel (tips, step-by-step guides, checklists)",
      option_d: "Behind-the-scenes reel",
      correct_option: "C",
      explanation: "Saves = 'I want to come back to this.' Educational carousels are saved more than any other format.",
      order_index: 32,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "Which keyword research approach is 100% FREE and requires no tool?",
      option_a: "Ahrefs keyword explorer",
      option_b: "Google Keyword Planner (requires ad account)",
      option_c: "Typing in Google search bar and reading autocomplete suggestions",
      option_d: "SEMrush free tier",
      correct_option: "C",
      explanation: "Google Autocomplete shows real searches by real people — completely free and powerful.",
      order_index: 33,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "What is 'Affiliate Marketing'?",
      option_a: "Paying influencers to promote your brand",
      option_b: "Earning a commission by promoting someone else's product/service using your unique link",
      option_c: "A type of email marketing campaign",
      option_d: "Running paid ads for a product you own",
      correct_option: "B",
      explanation: "You don't need your own product. Share link → someone buys → you earn commission.",
      order_index: 34,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "A student finishes the course and wants their FIRST freelancing client in 7 days. What is the BEST action?",
      option_a: "Wait for clients to find them on Fiverr",
      option_b: "Run paid ads for themselves",
      option_c: "Send personalized DMs to 10 local businesses offering a free social media audit",
      option_d: "Create a YouTube channel first",
      correct_option: "C",
      explanation: "Free audit offer = lowest resistance entry point. Real conversations = real clients.",
      order_index: 35,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "What is the difference between Instagram 'Reach' and 'Impressions'?",
      option_a: "They are the same thing",
      option_b: "Reach = unique accounts who saw your content; Impressions = total times it was seen (including repeats)",
      option_c: "Impressions = unique accounts; Reach = total views",
      option_d: "Reach is only for ads; Impressions is for organic posts",
      correct_option: "B",
      explanation: "If 100 people see your post 2 times each: Reach = 100, Impressions = 200.",
      order_index: 36,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "Why is 'Personal Branding' important for a freelance digital marketer?",
      option_a: "It helps them rank on Fiverr faster",
      option_b: "It builds authority and trust — clients hire people they know, like, and trust",
      option_c: "It guarantees ₹1 lakh/month income",
      option_d: "It replaces the need for a portfolio",
      correct_option: "B",
      explanation: "",
      order_index: 37,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "What is a 'Broadcast List' on WhatsApp Business, and how is it different from a Group?",
      option_a: "Same as a group — everyone can see each other's replies",
      option_b: "Broadcast sends a personal message to each contact individually; they cannot see other recipients",
      option_c: "Broadcast is for sending files only; groups are for messages",
      option_d: "Broadcast requires a paid WhatsApp Business API account",
      correct_option: "B",
      explanation: "Broadcast = feels personal, no group chaos. Perfect for marketing.",
      order_index: 38,
    },
    {
      section: "B", marks_per_q: 2,
      question_text: "For GEO (Generative Engine Optimization), which type of content is MOST likely to be cited by AI tools like ChatGPT or Perplexity?",
      option_a: "Short Instagram captions",
      option_b: "Vague, general blog posts with no data",
      option_c: "Well-structured, fact-based, authoritative content with clear headings, statistics, and expert insights",
      option_d: "Product description pages with pricing only",
      correct_option: "C",
      explanation: "AI tools cite sources that are clear, authoritative, and structured — not fluff content.",
      order_index: 39,
    },
  ];

  const sectionC: QuestionSeed[] = [
    {
      section: "C", marks_per_q: 2,
      question_text: "Priya runs a small tiffin service in Kalyan. She has no website, no Google presence, and a basic Instagram page with 200 followers. She wants more orders in the next 30 days. Which combination of strategies will give her the FASTEST results?",
      option_a: "Start a YouTube channel and post daily videos",
      option_b: "Optimize Google My Business, post reels daily, and set up a WhatsApp Broadcast list for repeat customers",
      option_c: "Run ₹50,000 Google Search Ads immediately",
      option_d: "Focus only on building a website",
      correct_option: "B",
      explanation: "GMB = local discovery. Reels = organic reach. WhatsApp = retention. Fast + free.",
      scenario_text: "Priya runs a small tiffin service in Kalyan. She has no website, no Google presence, and a basic Instagram page with 200 followers. She wants more orders in the next 30 days.",
      order_index: 40,
    },
    {
      section: "C", marks_per_q: 2,
      question_text: "A digital marketing student creates a Fiverr gig for 'Instagram Management.' After 3 weeks, he has 0 orders and 0 profile views. What is the MOST LIKELY reason and best fix?",
      option_a: "Fiverr doesn't work for Indian freelancers",
      option_b: "His gig title has no searchable keywords, his thumbnail is plain, and he hasn't responded to any Buyer Requests",
      option_c: "He needs to upgrade to Fiverr Pro",
      option_d: "He should delete the account and try Upwork instead",
      correct_option: "B",
      explanation: "Gig SEO (title/keywords) + Buyer Requests + compelling thumbnail = first orders.",
      scenario_text: "A digital marketing student creates a Fiverr gig for 'Instagram Management.' After 3 weeks, he has 0 orders and 0 profile views.",
      order_index: 41,
    },
    {
      section: "C", marks_per_q: 2,
      question_text: "A Dombivli coaching institute wants to appear when students Google 'best coaching class in Dombivli.' They have a website but it doesn't rank. Which action should be prioritized FIRST for quick results?",
      option_a: "Redesign the entire website in a new language",
      option_b: "Fully optimize their Google My Business with correct name, address, services, 20+ photos, and get 10+ Google reviews",
      option_c: "Start posting memes on Instagram",
      option_d: "Run YouTube ads targeting students",
      correct_option: "B",
      explanation: "Google My Business = fastest way to rank for local 'near me' searches without technical SEO.",
      scenario_text: "A Dombivli coaching institute wants to appear when students Google 'best coaching class in Dombivli.' They have a website but it doesn't rank.",
      order_index: 42,
    },
    {
      section: "C", marks_per_q: 2,
      question_text: "Rahul is a freelance marketer. His client says: 'My Instagram posts get 5000 impressions but almost no sales. Why?' The client sells handmade jewellery. What is the MOST accurate diagnosis and recommendation?",
      option_a: "5000 impressions means the account will be banned soon",
      option_b: "The content likely lacks a strong CTA, no WhatsApp link in bio, and no social proof (reviews/testimonials) — fix the conversion funnel",
      option_c: "The problem is the client hasn't used enough hashtags",
      option_d: "Instagram is not the right platform for jewellery businesses",
      correct_option: "B",
      explanation: "Traffic without conversion = leaky funnel. Bio link + CTA + social proof = conversions.",
      scenario_text: "Rahul is a freelance marketer. His client says: 'My Instagram posts get 5000 impressions but almost no sales. Why?' The client sells handmade jewellery.",
      order_index: 43,
    },
    {
      section: "C", marks_per_q: 2,
      question_text: "A local dentist wants to rank when someone asks ChatGPT or Google: 'Which dental clinic in Thane is best for root canal?' His website is basic and has no blog. Which strategy directly helps him show up in AEO + GEO + AIO results?",
      option_a: "Post more on Instagram Stories",
      option_b: "Run Facebook Ads with ₹500/day budget",
      option_c: "Create structured FAQ pages and blog content answering specific dental questions with clear headings, local keywords, and schema markup — then get cited by building authority",
      option_d: "Buy 500 Google reviews",
      correct_option: "C",
      explanation: "AEO/GEO/AIO = structured, authoritative, question-answering content + schema + citations.",
      scenario_text: "A local dentist wants to rank when someone asks ChatGPT or Google: 'Which dental clinic in Thane is best for root canal?' His website is basic and has no blog.",
      order_index: 44,
    },
  ];

  const allQuestions = [...sectionA, ...sectionB, ...sectionC];

  console.log(`Inserting ${allQuestions.length} questions...`);

  for (let i = 0; i < allQuestions.length; i++) {
    const q = allQuestions[i];
    const { error } = await supabase.from("questions").insert({
      exam_id: exam.id,
      section: q.section,
      section_label: q.section === "A" ? "Easy MCQ" : q.section === "B" ? "Medium MCQ" : "Scenario MCQ",
      marks_per_q: q.marks_per_q,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      explanation: q.explanation || null,
      scenario_text: q.scenario_text || null,
      order_index: q.order_index,
    });

    if (error) {
      console.error(`Failed to insert question ${i + 1}:`, error);
    } else {
      console.log(`  ✓ Q${i + 1} inserted`);
    }
  }

  console.log("\nDone! Exam and all questions seeded successfully.");
}

main().catch(console.error);
