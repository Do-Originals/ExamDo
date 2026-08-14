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
  section: "A" | "B";
  marks_per_q: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation?: string;
  order_index: number;
}

async function main() {
  console.log("Creating exam...");

  const { data: exam, error: examError } = await supabase
    .from("exams")
    .insert({
      title: "Social Media Management Batch 2",
      description: "30 Questions | Beginner-Friendly | Section A: 20 Marks | Section B: 20 Marks",
      duration_mins: 20,
      total_marks: 40,
      passing_marks: 20,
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
      section: "A", marks_per_q: 1, order_index: 0,
      question_text: "What is Social Media Management?",
      option_a: "Only posting photos on Instagram",
      option_b: "The process of creating, scheduling, analyzing, and engaging with content across social media platforms",
      option_c: "Buying followers to grow accounts",
      option_d: "Only reposting others' content",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 1,
      question_text: "What is Instagram Reels?",
      option_a: "A type of Instagram Story",
      option_b: "Short, engaging video content format on Instagram",
      option_c: "A paid advertising tool",
      option_d: "A photo editing feature",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 2,
      question_text: "Which Instagram content format currently gives the HIGHEST organic reach?",
      option_a: "Static Image Post",
      option_b: "Carousel Post",
      option_c: "Reel",
      option_d: "Story",
      correct_option: "C",
    },
    {
      section: "A", marks_per_q: 1, order_index: 3,
      question_text: "What does 'Reach' mean on Instagram?",
      option_a: "Total number of likes on a post",
      option_b: "Number of unique accounts that saw your content",
      option_c: "Number of comments on a post",
      option_d: "Total followers on your account",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 4,
      question_text: "What is a 'Brand' in social media?",
      option_a: "Only a logo",
      option_b: "The identity, personality, and image of a business",
      option_c: "Only a name",
      option_d: "Only a website",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 5,
      question_text: "What is 'Branding'?",
      option_a: "Creating a logo only",
      option_b: "The process of building a unique identity and image for a business",
      option_c: "Only choosing colors",
      option_d: "Only making a website",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 6,
      question_text: "What is the difference between Traditional Marketing and Digital Marketing?",
      option_a: "Both are the same",
      option_b: "Traditional Marketing = offline (TV, print, billboards); Digital Marketing = online (social media, email, websites)",
      option_c: "Digital Marketing is old",
      option_d: "Traditional Marketing is online",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 7,
      question_text: "What is a 'Landing Page'?",
      option_a: "A homepage of a website",
      option_b: "A standalone page designed for a specific marketing campaign or offer",
      option_c: "A page with all products",
      option_d: "A page with contact information",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 8,
      question_text: "What is the purpose of a 'Landing Page'?",
      option_a: "To show all products",
      option_b: "To convert visitors into leads or customers through a specific call-to-action",
      option_c: "To display company history",
      option_d: "To show employee details",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 9,
      question_text: "What are 'Brand Colors'?",
      option_a: "Random colors chosen for fun",
      option_b: "Specific colors that represent a brand and create recognition",
      option_c: "Only black and white",
      option_d: "Colors that change every day",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 10,
      question_text: "Why is 'Branding Consistency' important?",
      option_a: "It doesn't matter",
      option_b: "It builds trust and makes the brand recognizable to the audience",
      option_c: "Only for big companies",
      option_d: "It's not important for small businesses",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 11,
      question_text: "What is 'Content' in social media?",
      option_a: "Only videos",
      option_b: "Any information, post, video, image, or story created and shared on social media",
      option_c: "Only photos",
      option_d: "Only text",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 12,
      question_text: "What are the different types of content on Instagram?",
      option_a: "Only photos",
      option_b: "Photos, Videos, Reels, Stories, Carousels",
      option_c: "Only reels",
      option_d: "Only stories",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 13,
      question_text: "What is 'Engagement' on Instagram?",
      option_a: "Only likes",
      option_b: "All interactions: likes, comments, saves, shares, DMs",
      option_c: "Only comments",
      option_d: "Only follower count",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 14,
      question_text: "What is a 'Sales Funnel' for beginners?",
      option_a: "A physical funnel",
      option_b: "A step-by-step customer journey: Awareness → Interest → Decision → Action",
      option_c: "Only for big companies",
      option_d: "Only for e-commerce",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 15,
      question_text: "What is the 'Awareness' stage in the Sales Funnel?",
      option_a: "Customer buys the product",
      option_b: "Customer first discovers your brand or product",
      option_c: "Customer compares products",
      option_d: "Customer gives a review",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 16,
      question_text: "Why is 'Consistent Posting' important on Instagram?",
      option_a: "It doesn't matter",
      option_b: "It builds audience trust and keeps your brand top of mind",
      option_c: "Only for beginners",
      option_d: "It's not important",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 17,
      question_text: "What is 'Digital Marketing'?",
      option_a: "Only running ads",
      option_b: "Promoting products or services using online channels like social media, email, and websites",
      option_c: "Only Instagram marketing",
      option_d: "Only email marketing",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 18,
      question_text: "What is 'Traditional Marketing'?",
      option_a: "Online marketing",
      option_b: "Offline marketing methods like TV, radio, newspapers, and billboards",
      option_c: "Social media marketing",
      option_d: "Email marketing",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 19,
      question_text: "What is a 'Call to Action' (CTA)?",
      option_a: "A type of Instagram filter",
      option_b: "A prompt telling viewers what to do next (like, comment, share, visit link)",
      option_c: "A hashtag category",
      option_d: "A music track for Reels",
      correct_option: "B",
    }
  ];

  const sectionB: QuestionSeed[] = [
    {
      section: "B", marks_per_q: 2, order_index: 20,
      question_text: "What is a 'Sales Funnel' in simple terms?",
      option_a: "A physical funnel used in stores",
      option_b: "The path a customer takes from knowing your brand to buying your product",
      option_c: "Only used for ads",
      option_d: "Only for big businesses",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 21,
      question_text: "What is the 'Interest' stage in a Sales Funnel?",
      option_a: "Customer is not interested",
      option_b: "Customer shows interest by engaging with your content",
      option_c: "Customer buys immediately",
      option_d: "Customer ignores your brand",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 22,
      question_text: "What is the 'Decision' stage in a Sales Funnel?",
      option_a: "Customer doesn't decide",
      option_b: "Customer decides to buy or not after considering options",
      option_c: "Customer ignores",
      option_d: "Customer unsubscribes",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 23,
      question_text: "What is the 'Action' stage in a Sales Funnel?",
      option_a: "Customer does nothing",
      option_b: "Customer takes the desired action - purchases, signs up, or converts",
      option_c: "Customer ignores",
      option_d: "Customer leaves",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 24,
      question_text: "How does a Landing Page help in the Sales Funnel?",
      option_a: "It doesn't help",
      option_b: "It captures leads and drives customers to take the next step in the funnel",
      option_c: "Only for big companies",
      option_d: "It only shows products",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 25,
      question_text: "What is 'Branding Consistency'?",
      option_a: "Using different colors every day",
      option_b: "Keeping the same visual identity, tone, and message across all platforms",
      option_c: "Changing logos often",
      option_d: "Using random fonts",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 26,
      question_text: "Why is 'Visual Consistency' important in branding?",
      option_a: "It doesn't matter",
      option_b: "It makes your brand look professional and recognizable",
      option_c: "Only for large companies",
      option_d: "It's not important for digital marketing",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 27,
      question_text: "What is the best way to choose brand colors?",
      option_a: "Pick random colors",
      option_b: "Choose colors that match your brand's personality and target audience",
      option_c: "Only use black and white",
      option_d: "Use all colors",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 28,
      question_text: "What is the difference between Digital Marketing and Traditional Marketing?",
      option_a: "Both are the same",
      option_b: "Digital Marketing = online; Traditional Marketing = offline",
      option_c: "Traditional Marketing is better",
      option_d: "Digital Marketing is old",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 29,
      question_text: "Why should you post consistently on Instagram?",
      option_a: "It doesn't matter",
      option_b: "It keeps your audience engaged and helps build a loyal community",
      option_c: "Only for beginners",
      option_d: "It's not necessary",
      correct_option: "B",
    }
  ];

  const allQuestions = [...sectionA, ...sectionB];

  console.log(`Inserting ${allQuestions.length} questions...`);

  for (let i = 0; i < allQuestions.length; i++) {
    const q = allQuestions[i];
    const { error } = await supabase.from("questions").insert({
      exam_id: exam.id,
      section: q.section,
      section_label: q.section === "A" ? "Basic Concepts" : "Intermediate Concepts",
      marks_per_q: q.marks_per_q,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      explanation: q.explanation || null,
      scenario_text: null,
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
