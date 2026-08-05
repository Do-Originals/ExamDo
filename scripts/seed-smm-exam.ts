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
      title: "Social Media Management Course",
      description: "3-Day Mastery Course | 30 Questions | Beginner-Friendly",
      duration_mins: 60,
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
      question_text: "Which Instagram content format currently gives the HIGHEST organic reach?",
      option_a: "Static Image Post",
      option_b: "Carousel Post",
      option_c: "Reel",
      option_d: "Story",
      correct_option: "C",
    },
    {
      section: "A", marks_per_q: 1, order_index: 2,
      question_text: "What does 'Reach' mean on Instagram?",
      option_a: "Total number of likes on a post",
      option_b: "Number of unique accounts that saw your content",
      option_c: "Number of comments on a post",
      option_d: "Total followers on your account",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 3,
      question_text: "What is the difference between 'Reach' and 'Impressions'?",
      option_a: "They are the same thing",
      option_b: "Reach = unique accounts; Impressions = total times seen (including repeats)",
      option_c: "Impressions = unique accounts; Reach = total views",
      option_d: "Reach is only for ads",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 4,
      question_text: "What is a 'Hook' in a social media reel?",
      option_a: "A music copyright notice",
      option_b: "The first 2-3 seconds designed to grab attention",
      option_c: "A link in bio tool",
      option_d: "A hashtag category",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 5,
      question_text: "What is a 'Call to Action' (CTA) on Instagram?",
      option_a: "A type of Instagram filter",
      option_b: "A prompt telling viewers what to do next (like, comment, share, visit profile)",
      option_c: "A hashtag category",
      option_d: "A music track for Reels",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 6,
      question_text: "What is the 70-20-10 Content Ratio Formula?",
      option_a: "70% promotional, 20% personal, 10% value",
      option_b: "70% value/content, 20% personal storytelling, 10% promotional",
      option_c: "70% personal, 20% value, 10% promotional",
      option_d: "70% promotional, 20% value, 10% personal",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 7,
      question_text: "Why are 'Saves' important on Instagram?",
      option_a: "They don't matter at all",
      option_b: "They signal the algorithm that content is valuable, boosting organic reach",
      option_c: "They only increase follower count",
      option_d: "They are fake metrics",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 8,
      question_text: "What is a 'Content Calendar'?",
      option_a: "A paid tool to buy followers",
      option_b: "A planned schedule of what to post, when, and on which platform",
      option_c: "A Google tool for scheduling ads",
      option_d: "A type of Instagram Story format",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 9,
      question_text: "How can ChatGPT help with social media content creation?",
      option_a: "By automatically posting to Instagram",
      option_b: "By generating content ideas, captions, and Reel scripts",
      option_c: "By buying followers",
      option_d: "By editing images",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 10,
      question_text: "What is a 'Target Audience'?",
      option_a: "Everyone on social media",
      option_b: "The specific group of people you want to reach with your content",
      option_c: "Only your existing followers",
      option_d: "People who buy products",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 11,
      question_text: "What is 'Organic Reach'?",
      option_a: "Reach you get by paying for ads",
      option_b: "Reach you get naturally without spending money",
      option_c: "Views from your own account",
      option_d: "Followers you buy",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 12,
      question_text: "What is a 'Niche' in social media marketing?",
      option_a: "A type of Instagram filter",
      option_b: "A focused topic area or market segment you create content for",
      option_c: "A paid advertising tool",
      option_d: "A hashtag generator",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 13,
      question_text: "What is 'Reposting' on Instagram?",
      option_a: "Creating original content",
      option_b: "Sharing someone else's content to your page (with credit)",
      option_c: "Deleting old posts",
      option_d: "Only sharing stories",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 14,
      question_text: "What is the purpose of a 'Hashtag' on Instagram?",
      option_a: "To tag a friend",
      option_b: "To add visual effects to posts",
      option_c: "To make content discoverable to people searching that topic",
      option_d: "To increase story views only",
      correct_option: "C",
    },
    {
      section: "A", marks_per_q: 1, order_index: 15,
      question_text: "What is 'Engagement' on Instagram?",
      option_a: "Only likes",
      option_b: "All interactions: likes, comments, saves, shares, DMs",
      option_c: "Only comments",
      option_d: "Only follower count",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 16,
      question_text: "What should you do FIRST before creating content for a client?",
      option_a: "Design a logo",
      option_b: "Run ads immediately",
      option_c: "Understand their target audience",
      option_d: "Buy followers",
      correct_option: "C",
    },
    {
      section: "A", marks_per_q: 1, order_index: 17,
      question_text: "Which FREE tool is best for creating Instagram graphics and carousels?",
      option_a: "Photoshop",
      option_b: "Canva",
      option_c: "Illustrator",
      option_d: "CorelDRAW",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 18,
      question_text: "What does the Instagram Algorithm do?",
      option_a: "Randomly shows content",
      option_b: "Shows content based on user interests, behavior, relationships, and content quality",
      option_c: "Only shows paid content",
      option_d: "Ignores user behavior",
      correct_option: "B",
    },
    {
      section: "A", marks_per_q: 1, order_index: 19,
      question_text: "What is the 'Best Time to Post' on Instagram?",
      option_a: "Always at 12 AM",
      option_b: "When your specific audience is most active (check Instagram Insights)",
      option_c: "Only on Sundays",
      option_d: "Any time is equally good",
      correct_option: "B",
    }
  ];

  const sectionB: QuestionSeed[] = [
    {
      section: "B", marks_per_q: 2, order_index: 20,
      question_text: "Why do some Instagram posts get more reach than others?",
      option_a: "Luck only",
      option_b: "They have better engagement (saves, shares, comments), strong hooks, and valuable content",
      option_c: "They are always ads",
      option_d: "They have more hashtags",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 21,
      question_text: "How do you find your 'Content Niche'?",
      option_a: "Copy what everyone else is doing",
      option_b: "Identify your passion, expertise, and what your target audience wants",
      option_c: "Post random content",
      option_d: "Only follow trends",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 22,
      question_text: "What is 'Audience Research'?",
      option_a: "Buying followers",
      option_b: "Understanding who your audience is, what they like, and what problems they have",
      option_c: "Only looking at comments",
      option_d: "Ignoring your followers",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 23,
      question_text: "Why is 'Consistency' important in social media?",
      option_a: "It doesn't matter",
      option_b: "It builds audience trust and signals to the algorithm that you're an active creator",
      option_c: "Only posting daily matters",
      option_d: "Consistency is for ads only",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 24,
      question_text: "What is the 'Hook, Value, CTA' formula for Reels?",
      option_a: "Hook = music, Value = hashtags, CTA = likes",
      option_b: "Hook = first 3 seconds to grab attention, Value = main content, CTA = call to action",
      option_c: "Hook = caption, Value = followers, CTA = profile",
      option_d: "Hook = colors, Value = images, CTA = comments",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 25,
      question_text: "What is 'Personal Branding' for a social media manager?",
      option_a: "Only posting photos of yourself",
      option_b: "Building authority and trust so clients hire people they know, like, and trust",
      option_c: "Avoiding social media",
      option_d: "Only posting promotional content",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 26,
      question_text: "Which type of Instagram post drives the MOST saves?",
      option_a: "Single image of a product",
      option_b: "Motivational quote story",
      option_c: "Educational carousel (tips, step-by-step guides, checklists)",
      option_d: "Behind-the-scenes reel",
      correct_option: "C",
    },
    {
      section: "B", marks_per_q: 2, order_index: 27,
      question_text: "How does 'Location Tag' help in Instagram growth?",
      option_a: "It doesn't help",
      option_b: "It helps local audiences discover your content, especially for local businesses",
      option_c: "Only for international use",
      option_d: "It increases followers automatically",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 28,
      question_text: "Why should you repost User-Generated Content (UGC)?",
      option_a: "It's easier than creating original content",
      option_b: "It builds trust, shows real customers, and encourages more engagement",
      option_c: "It deletes your original posts",
      option_d: "It doesn't help",
      correct_option: "B",
    },
    {
      section: "B", marks_per_q: 2, order_index: 29,
      question_text: "What is the importance of 'Visual Consistency' in branding?",
      option_a: "It doesn't matter",
      option_b: "It makes your page look professional and recognizable, building trust with your audience",
      option_c: "Only colors matter",
      option_d: "Images are not important",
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
