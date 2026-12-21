export type Lang = "en" | "ur";

/** The portfolio sections the chat can tailor its suggestions to. */
export type ContextKey =
  "about" | "skills" | "projects" | "experience" | "certificates" | "contact";

export type StarterIcon = "projects" | "skills" | "experience" | "game";

export const COPY = {
  en: {
    title: "Orbit · Redshift",
    subtitle: "Answers only from Farrukh's portfolio",
    statusThinking: "Reading the portfolio…",
    welcomeTitle: "Ask about Farrukh",
    welcome:
      "Ask about a project or type “Open Mask Jam”. I can explain the implementation or take you there.",
    placeholder: "Ask about Farrukh's portfolio…",
    listening: "Listening…",
    send: "Send message",
    stop: "Stop generating",
    startersTitle: "Try asking",
    contextTitle: (section: string) => `Suggested for ${section}`,
    thinking: [
      "Searching the portfolio…",
      "Reading the relevant parts…",
      "Writing the answer…",
    ],
    errors: {
      generic: "Sorry, I couldn't connect. Please try again.",
      tooLong: "Please keep it under 500 characters.",
    },
    copy: "Copy answer",
    copied: "Copied",
    listen: "Read aloud",
    stopAudio: "Stop audio",
    regenerate: "Regenerate answer",
    retry: "Try again",
    newChat: "New chat",
    export: "Save transcript",
    expand: "Wider view",
    collapse: "Narrower view",
    close: "Close chat",
    open: "Ask Orbit · Portfolio companion",
    cleared: "Conversation cleared",
    undo: "Undo",
    jump: "Latest",
    language: "Language",
    mic: "Speak your question",
    micStop: "Stop listening",
    readAloud: "Read every answer aloud",
    readAloudOff: "Stop reading answers aloud",
    sources: "From the portfolio",
    hint: "Enter to send · Shift+Enter for a new line",
    extractive: "Quoted from the portfolio · AI model offline",
    teaser: "Ask me anything about Farrukh's work.",
    teaserClose: "Dismiss",
    you: "You",
    assistant: "Farrukh AI",
    transcriptTitle: "Chat with Farrukh AI",
    sections: {
      about: "About",
      skills: "Skills",
      projects: "Projects",
      experience: "Experience",
      certificates: "Certificates",
      contact: "Contact",
    } satisfies Record<ContextKey, string>,
  },
  ur: {
    title: "اوربٹ · ریڈ شفٹ",
    subtitle: "جوابات صرف فرخ کے پورٹ فولیو سے",
    statusThinking: "پورٹ فولیو دیکھ رہا ہوں…",
    welcomeTitle: "فرخ کے کام کے بارے میں پوچھیں",
    welcome:
      "پروجیکٹس، مہارتیں، انٹرن شپس، سرٹیفکیٹس یا رابطہ۔ اگر کوئی بات پورٹ فولیو میں نہ ہو تو میں اندازہ لگانے کے بجائے صاف بتا دوں گا۔",
    placeholder: "فرخ کے پورٹ فولیو کے بارے میں پوچھیں…",
    listening: "سن رہا ہوں…",
    send: "پیغام بھیجیں",
    stop: "جواب روکیں",
    startersTitle: "یہ پوچھ کر دیکھیں",
    contextTitle: (section: string) => `${section} کے لیے تجاویز`,
    thinking: [
      "پورٹ فولیو میں تلاش جاری ہے…",
      "متعلقہ حصے پڑھ رہا ہوں…",
      "جواب لکھ رہا ہوں…",
    ],
    errors: {
      generic: "معذرت، رابطہ نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔",
      tooLong: "براہِ کرم 500 حروف سے کم رکھیں۔",
    },
    copy: "جواب کاپی کریں",
    copied: "کاپی ہو گیا",
    listen: "سنیں",
    stopAudio: "آواز روکیں",
    regenerate: "جواب دوبارہ بنائیں",
    retry: "دوبارہ کوشش کریں",
    newChat: "نئی گفتگو",
    export: "گفتگو محفوظ کریں",
    expand: "چوڑا منظر",
    collapse: "تنگ منظر",
    close: "چیٹ بند کریں",
    open: "ریڈ شفٹ چیٹ کھولیں",
    cleared: "گفتگو صاف ہو گئی",
    undo: "واپس",
    jump: "تازہ ترین",
    language: "زبان",
    mic: "بول کر پوچھیں",
    micStop: "سننا بند کریں",
    readAloud: "ہر جواب بلند آواز میں سنیں",
    readAloudOff: "جوابات سنانا بند کریں",
    sources: "پورٹ فولیو سے",
    hint: "بھیجنے کے لیے Enter · نئی لائن کے لیے Shift+Enter",
    extractive: "پورٹ فولیو سے براہِ راست · AI ماڈل بند ہے",
    teaser: "فرخ کے کام کے بارے میں کچھ بھی پوچھیں۔",
    teaserClose: "بند کریں",
    you: "آپ",
    assistant: "ریڈ شفٹ",
    transcriptTitle: "ریڈ شفٹ کے ساتھ گفتگو",
    sections: {
      about: "تعارف",
      skills: "مہارتیں",
      projects: "پروجیکٹس",
      experience: "تجربہ",
      certificates: "سرٹیفکیٹس",
      contact: "رابطہ",
    } satisfies Record<ContextKey, string>,
  },
} as const;

export const STARTERS: Record<Lang, { icon: StarterIcon; text: string }[]> = {
  en: [
    { icon: "projects", text: "What are Farrukh's top projects?" },
    { icon: "skills", text: "What technologies and tech stack does he use?" },
    { icon: "game", text: "Tell me about his game dev & Unity experience" },
    {
      icon: "experience",
      text: "What internships and work experience does he have?",
    },
  ],
  ur: [
    { icon: "projects", text: "فرخ کے اہم پروجیکٹس کون سے ہیں؟" },
    { icon: "skills", text: "وہ کون سی ٹیکنالوجیز استعمال کرتے ہیں؟" },
    { icon: "game", text: "گیم ڈویلپمنٹ اور یونیٹی کا تجربہ بتائیں" },
    { icon: "experience", text: "ان کی انٹرن شپس اور عملی تجربہ کیا ہے؟" },
  ],
};

/** Suggestions that follow the section the visitor is looking at. */
export const CONTEXT_PROMPTS: Record<Lang, Record<ContextKey, string[]>> = {
  en: {
    about: [
      "Give me a quick summary of Farrukh",
      "What is his educational background?",
      "What is he working on right now?",
    ],
    skills: [
      "What is he strongest at?",
      "Which skills has he used in real projects?",
      "Does he know game development tools?",
    ],
    projects: [
      "Which project should I look at first?",
      "What was the hardest problem he solved?",
      "Which projects have a live demo?",
    ],
    experience: [
      "Summarize his work experience",
      "What did he build during his internships?",
      "What were his key achievements?",
    ],
    certificates: [
      "Which certificates does he hold?",
      "Which certificate matters most for full-stack work?",
    ],
    contact: [
      "How can I contact Farrukh?",
      "Is he open to internships or jobs?",
      "Where can I find his GitHub and LinkedIn?",
    ],
  },
  ur: {
    about: [
      "فرخ کا مختصر تعارف دیں",
      "ان کی تعلیمی قابلیت کیا ہے؟",
      "وہ آج کل کس پر کام کر رہے ہیں؟",
    ],
    skills: [
      "ان کی سب سے مضبوط مہارت کیا ہے؟",
      "کون سی مہارتیں حقیقی پروجیکٹس میں استعمال ہوئیں؟",
      "کیا انہیں گیم ڈویلپمنٹ ٹولز آتے ہیں؟",
    ],
    projects: [
      "سب سے پہلے کون سا پروجیکٹ دیکھوں؟",
      "انہوں نے سب سے مشکل مسئلہ کون سا حل کیا؟",
      "کن پروجیکٹس کا لائیو ڈیمو ہے؟",
    ],
    experience: [
      "ان کے کام کے تجربے کا خلاصہ بتائیں",
      "انٹرن شپس میں انہوں نے کیا بنایا؟",
      "ان کی اہم کامیابیاں کیا تھیں؟",
    ],
    certificates: [
      "ان کے پاس کون سے سرٹیفکیٹس ہیں؟",
      "فل اسٹیک کے لیے کون سا سرٹیفکیٹ زیادہ اہم ہے؟",
    ],
    contact: [
      "فرخ سے رابطہ کیسے کریں؟",
      "کیا وہ انٹرن شپ یا نوکری کے لیے دستیاب ہیں؟",
      "ان کا گٹ ہب اور لنکڈ اِن کہاں ہے؟",
    ],
  },
};
