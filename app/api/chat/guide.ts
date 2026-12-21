import { recruiterData } from "@/components/RecruiterSnapshot/data";
import { Projects } from "@/components/Projects/Projects-s";
import { experience } from "@/components/Experience/ExperiencedData";

export const profileQuestion =
  /\b(?:c\s*\.?g\s*\.?p\s*\.?a|sgpa|gpa|grades?|academic(?:s)?|semester|ned|aerox|zenvyro|devhub|sps|internships?|karachi)\b|grade point|weather|forecast|temperature|meteor|photo mode|spectrum|fft|سی جی|جی پی|سمسٹر|تعلیم|انٹرن|سپیکٹرم|کراچی/i;

export function guide(
  message: string,
  ur: boolean,
  history: { role: string; content: string }[] = [],
) {
  const q = message.toLowerCase();
  function answer(zone: string, title: string, en: string, urdu: string) {
    const text = ur ? urdu : en;
    return {
      answer: text,
      grounded: true,
      mode: "guide",
      sources: [
        { zone, title, doc: zone, snippet: text.slice(0, 135), score: 1 },
      ],
    };
  }
  if (/meteor|photo mode|weather|forecast|temperature/.test(q)) {
    if (
      /meteor|photo mode|game|playable|redshift|portfolio|setting|toggle|change the weather/.test(
        q,
      )
    )
      return answer(
        "plaza",
        "Flight tools",
        "In Play, open Settings → Weather and choose Cycle, Clear, Rain or Meteors. Reduced motion pauses the effects. Open Missions → Photo mode to frame and save a PNG.",
        "موسم کے لیے Settings اور تصویر کے لیے Missions میں Photo mode کھولیں۔",
      );
    return {
      answer: ur
        ? "موسم کی تازہ معلومات دستیاب نہیں ہیں۔"
        : "I don’t have live forecasts. I can explain Redshift’s weather controls.",
      mode: "guide",
      grounded: false,
      sources: [],
    };
  }
  if (
    /g\s*\.?p\s*\.?a|grades?|academic|semester|grade point|سی جی|جی پی|سمسٹر/.test(
      q,
    )
  )
    return answer(
      "about",
      "Academic record",
      "Farrukh’s published CGPA is **" +
        recruiterData.cgpa.value +
        " / 4.00** at NED University. He earned **4.00 / 4.00** in his latest semester. The cumulative figure predates that result.",
      "این ای ڈی یونیورسٹی میں فرخ کا درج شدہ سی جی پی اے **" +
        recruiterData.cgpa.value +
        " / 4.00** ہے۔ تازہ سمسٹر کا جی پی اے **4.00** ہے، جو اس مجموعی نتیجے میں شامل نہیں ہے۔",
    );
  if (/fft|spectrum analyzer|audio spectrum|سپیکٹرم/.test(q))
    return answer(
      "projects",
      "Audio Spectrum Analyzer",
      "Open REDSHIFT Lab → Audio to explore a local audio file in the browser. In the original desktop project, the team split a C++ FFT across parent and child processes on Windows and Linux. They used shared memory and pipes to combine the results, then displayed the audio spectrum in SDL3.",
      "ٹیم نے سی پلس پلس میں ایف ایف ٹی کو دو پراسیسز میں تقسیم کیا اور SDL3 میں آواز کا سپیکٹرم دکھایا۔",
    );
  if (/zenvyro/.test(q))
    return answer(
      "quest",
      "Zenvyro Labs",
      "At Zenvyro Labs, Farrukh worked on **Lumière** (catalog, cart, inventory and checkout) and **The Waypoint** (tasks, permissions and real-time collaboration). His work included responsive interfaces, REST APIs, authentication and database integration.",
      "فرخ نے زینویرو میں Lumière اور The Waypoint پر ویب انٹرفیس، اے پی آئی اور ڈیٹا بیس کے ساتھ کام کیا۔",
    );
  if (/aerox|devhub|\bsps\b|internship|انٹرن/.test(q))
    return answer(
      "quest",
      "Four internships",
      "- **AeroX ERP** — game development and digital twins\n- **Zenvyro Labs** — full-stack work on Lumière and The Waypoint\n- **SPS** — Jenkins, Docker, Kubernetes and monitoring\n- **DevHub Corp** — frontend development",
      "فرخ نے ایرو ایکس میں گیم ڈیولپمنٹ، زینویرو میں فل اسٹیک، ایس پی ایس میں ڈیواپس اور ڈیوہب میں فرنٹ اینڈ پر کام کیا۔",
    );
  if (/\bned\b|karachi|کراچی|based|location|where does he live/.test(q))
    return answer(
      "about",
      "Karachi · NED",
      "Farrukh is based in Karachi, Pakistan. He studies BS Computer Science at NED University, specializing in Gaming and Animation.",
      "فرخ کراچی میں رہتے ہیں اور این ای ڈی یونیورسٹی میں کمپیوٹر سائنس کے طالب علم ہیں۔",
    );
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const matchProject = (text: string) =>
    Projects.find((p) =>
      normalize(text).includes(
        normalize(p.title.split(" - ")[0]).replace(/^the /, ""),
      ),
    );
  const previous = [...history]
    .reverse()
    .filter((m) => m.role === "user")
    .map((m) => matchProject(m.content))
    .find(Boolean);
  const named =
    matchProject(q) ||
    (/its |this project|that project|what stack|what tools|its\?|source code|which technologies|tell me more/.test(
      q,
    )
      ? previous
      : undefined);
  if (named)
    return answer(
      "projects",
      named.title,
      "**" +
        named.title +
        "**\n\n" +
        named.description +
        "\n\n" +
        named.technologies.join(" · ") +
        (named.github ? "\n\n[GitHub](" + named.github + ")" : ""),
      named.title +
        " میں یہ ٹیکنالوجیز استعمال ہوئی ہیں۔\n\n" +
        named.technologies.join(" · "),
    );
  if (/contact|email|hire|reach|available|linkedin|رابط|ای میل/.test(q))
    return answer(
      "comms",
      "Contact",
      "For availability or a project enquiry, email afarrukh553@gmail.com. Include the role, timeline and whether the work is remote.",
      "رابطے اور دستیابی کے لیے afarrukh553@gmail.com پر ای میل کریں۔",
    );
  if (/certificate|certification|سرٹیف/.test(q))
    return answer(
      "trophy",
      "Certificates",
      "Open Certificates to review the SPS, Zenvyro Labs and DevHub internship certificates.",
      "سرٹیفکیٹس کے حصے میں ایس پی ایس، زینویرو لیبز اور ڈیو ہب کی اسناد دیکھیں۔",
    );
  if (/game|unity|گیم|یونیٹی|\bvr\b/.test(q))
    return answer(
      "projects",
      "Games",
      "**VR Pit Stop** uses Unity, C# and XR hand interactions to simulate a timed pit stop. **Coin Drift** is a Three.js browser game with a Node.js leaderboard.",
      "فرخ نے یونٹی اور سی شارپ سے وی آر پٹ اسٹاپ بنایا۔ کوائن ڈرفٹ ایک تھری ڈی براؤزر گیم ہے۔",
    );
  if (/devops|docker|jenkins|ڈیواپس/.test(q))
    return answer(
      "quest",
      "DevOps",
      experience.find((item) => item.id === "devops-internship")!.description,
      "فرخ نے ڈیواپس انٹرن شپ میں ڈوکر، جینکنز اور لینکس کے ساتھ کام کیا۔",
    );
  if (/experience|intern|job|تجرب|انٹرن/.test(q))
    return answer(
      "quest",
      "Experience",
      "Farrukh worked on React and Node.js applications at **Zenvyro Labs**. His earlier internships covered frontend interfaces and deployment automation with Docker and Jenkins.",
      "فرخ نے زینویرو لیبز میں ری ایکٹ اور نوڈ جے ایس پر کام کیا۔ انہیں فرنٹ اینڈ اور ڈیواپس کی انٹرن شپس کا تجربہ بھی ہے۔",
    );
  if (/skills?|technolog|stack|tools|مہارت|ٹیکنالوج/.test(q))
    return answer(
      "skills",
      "Skills",
      "- **Web** — React, Next.js, Node.js, PostgreSQL\n- **Games** — Unity, C#, Three.js\n- **DevOps** — Docker, Jenkins, Linux",
      "ویب کے لیے ری ایکٹ اور نوڈ جے ایس، گیمز کے لیے یونٹی اور سی شارپ، اور ڈیواپس کے لیے ڈوکر اور جینکنز استعمال کرتے ہیں۔",
    );
  if (/project|github|react|web|work|پروجیکٹ/.test(q))
    return answer(
      "projects",
      "Projects",
      "Try [Waypoint](https://waypoint-project-management.vercel.app/) for real-time team collaboration, **Lumière** for e-commerce, or [Coin Drift](https://github.com/farrukhh31/coin-drift) for 3D gameplay. Ask about any title for its stack.",
      "اہم پروجیکٹس میں Waypoint، Lumière اور Coin Drift شامل ہیں۔ یہ ٹیم مینجمنٹ، آن لائن خریداری اور تھری ڈی گیمنگ سے متعلق ہیں۔",
    );
  if (
    /who is|about|education|university|degree|study|resume|\bcv\b|تعلیم|کون|سی وی/.test(
      q,
    )
  )
    return answer(
      "about",
      "About",
      "Farrukh Ahmad studies Computer Science at NED University in Karachi, specializing in Gaming & Animation. You can download his CV above.",
      "فرخ احمد کراچی کی این ای ڈی یونیورسٹی میں کمپیوٹر سائنس کے طالب علم ہیں۔ ان کی تخصص گیمنگ اور اینیمیشن ہے۔",
    );
  return {
    answer: ur
      ? "میں پروجیکٹس، مہارتوں، انٹرن شپس اور رابطے کے بارے میں بتا سکتا ہوں۔"
      : "I can help with projects, skills, internships and contact details. Try “What did Farrukh build with Unity?”",
    mode: "guide",
    grounded: false,
    sources: [],
  };
}
