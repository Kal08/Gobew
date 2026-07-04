import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("⚠️ Warning: GEMINI_API_KEY environment variable is not defined!");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper translation dictionary for styles
const styleTranslations: Record<string, string> = {
  suspenseful: "አስደናቂ እና ሚስጥራዊ (Suspenseful & Mysterious)",
  dramatic: "አሳዛኝ እና ስሜታዊ (Dramatic & Emotional)",
  funny: "አስቂኝ እና አዝናኝ (Funny & Humorous)",
  thrilling: "አስደናቂ እና ተለዋዋጭ (Thrilling & Dynamic)",
  informative: "ትምህርታዊ እና እውነታ-ተኮር (Informative & Educational)",
};

// Help dictionary for duration
const durationTranslations: Record<string, string> = {
  short: "አጭር (ከ3 እስከ 5 ደቂቃ)",
  medium: "መካከለኛ (ከ8 እስከ 10 ደቂቃ)",
  long: "ረጅም (ከ12 እስከ 15 ደቂቃ)",
};

// API Endpoint to generate scripts in Amharic
app.post("/api/generate-script", async (req, res) => {
  try {
    const { type, title, duration, style, additionalNotes } = req.body;

    if (!title) {
      return res.status(400).json({ error: "እባክዎን ርዕስ ወይም ዋና ርዕሰ-ጉዳይ ያስገቡ!" });
    }

    const styleName = styleTranslations[style] || style || "ተስማሚ ስልት";
    const durationName = durationTranslations[duration] || duration || "ተስማሚ ርዝመት";

    // System instruction specifically customized for producing pristine Amharic script writing
    const systemInstruction = `You are an elite Amharic YouTube Content Creator and Script Writer.
Your absolute goal is to write a highly engaging, professional, and captivating script and metadata strictly in Amharic language (ፊደላት / ግዕዝ).
Structure your narration logically, with clear visual and audio cues.

The output MUST be in the requested JSON structure. Do not include any English or mock placeholders where Amharic is expected.
All text, ideas, descriptions, and scripts must be in natural, native-sounding Amharic.`;

    let userPrompt = "";

    if (type === "recap") {
      userPrompt = `ለፊልም ወይም ለቲቪ ተከታታይ ድራማ የፊልም ማጠቃለያ (Movie Recap) ስክሪፕት በአማርኛ አዘጋጅ።
የፊልሙ/ድራማው ስም፡ "${title}"
የስክሪፕቱ ርዝመት፡ ${durationName}
የአተራረክ ስልት/ድባብ፡ ${styleName}
ተጨማሪ መረጃ/ማስታወሻዎች፡ ${additionalNotes || "ምንም የለም"}

እባክዎን የሚከተሉትን ያካትቱ፡
1. ቢያንስ 3 ማራኪ የቪዲዮ ርዕሶች (Video Title Ideas) በአማርኛ (የተመልካችን ቀልብ የሚስቡ)።
2. ሙሉ የፊልም ማጠቃለያ ስክሪፕት በአማርኛ። ስክሪፕቱ መግቢያ (Intro)፣ ዋና ዝርዝር ትንተና (Body/Recap) እና መውጫ (Outro) ሊኖረው ይገባል። እንዲሁም የአተራረክ ድምፅ (Voiceover) እና የቪዥዋል መግለጫዎችን [ቪዥዋል፡ ...][ድምፅ፡ ...] በሚል ቅርጸት በግልጽ አስቀምጥ።
3. ቢያንስ 2 ለቪዲዮው ማውጫ ምስል (Thumbnail) የሚሆኑ ምርጥ ዲዛይን ሃሳቦች መግለጫ በአማርኛ።
4. የዩቲዩብ ቪዲዮ መግለጫ (Video Description) በአማርኛ - SEO ተስማሚ የሆነ፣ አጠር ያለ ማጠቃለያ እና ተዛማጅ ሃሽታጎች (#) ያካተተ።`;
    } else if (type === "scary") {
      userPrompt = `ለአስፈሪ የዩቲዩብ ቪዲዮ (Scary/Horror Story) የሚሆን አስደንጋጭ ስክሪፕት በአማርኛ አዘጋጅ።
የአስፈሪው ታሪክ ርዕስ ወይም ሃሳብ፡ "${title}"
የስክሪፕቱ ርዝመት፡ ${durationName}
የአተራረክ ስልት/ድባብ፡ ${styleName} (በተለይ አስፈሪ፣ ቀስ በቀስ ስሜት የሚጭር እና ሚስጥራዊ መሆን አለበት)
ተጨማሪ መረጃ/ማስታወሻዎች፡ ${additionalNotes || "ምንም የለም"}

እባክዎን የሚከተሉትን ያካትቱ፡
1. ቢያንስ 3 ተመልካችን የሚያስደነግጡ እና የሚስቡ የቪዲዮ ርዕሶች (Video Title Ideas) በአማርኛ።
2. ሙሉ አስፈሪ ስክሪፕት በአማርኛ። ታሪኩ ተመልካችን በጉጉት የሚያስር መሆን አለበት። የአተራረክ ድምፅ (Voiceover) እና አስፈሪ የቪዥዋል/የድምፅ ውጤቶች መግለጫዎችን [ቪዥዋል፡ ...][ድምፅ/ሙዚቃ፡ ...] በሚል ቅርጸት በግልጽ አስቀምጥ።
3. ቢያንስ 2 አስፈሪ ለቪዲዮው ማውጫ ምስል (Thumbnail) የሚሆኑ የዲዛይን ሃሳቦች መግለጫ በአማርኛ።
4. የዩቲዩብ ቪዲዮ መግለጫ (Video Description) በአማርኛ - SEO ተስማሚ የሆነ፣ አስፈሪ ማሳሰቢያ እና ተዛማጅ ሃሽታጎች ያካተተ።`;
    } else if (type === "product") {
      userPrompt = `ለአንድ ምርት ማስተዋወቂያ (Product Promotion/Review) የሚሆን ማራኪ የዩቲዩብ ቪዲዮ ስክሪፕት በአማርኛ አዘጋጅ።
የምርቱ ስም/አይነት፡ "${title}"
የስክሪፕቱ ርዝመት፡ ${durationName}
የአተራረክ ስልት/ድባብ፡ ${styleName} (የምርቱን ጥቅሞች፣ ልዩ ባህሪያት እና ለምን መግዛት እንዳለባቸው የሚያሳይ)
ተጨማሪ መረጃ/ማስታወሻዎች፡ ${additionalNotes || "ምንም የለም"}

እባክዎን የሚከተሉትን ያካትቱ፡
1. ቢያንስ 3 ምርቱን የሚያስተዋውቁ ማራኪ የቪዲዮ ርዕሶች (Video Title Ideas) በአማርኛ።
2. ሙሉ የማስተዋወቂያ ስክሪፕት በአማርኛ። የምርቱን መግቢያ፣ ችግር ፈቺነቱን፣ ጥቅሞቹን እና ለተመልካች የቀረበ ጥሪ (Call to Action - CTA) ማካተት አለበት። [ቪዥዋል፡ ...][ድምፅ፡ ...] በሚል ቅርጸት በግልጽ አስቀምጥ።
3. ቢያንስ 2 ምርቱን ጎልቶ የሚያሳይ ለማውጫ ምስል (Thumbnail) የሚሆኑ የዲዛይን ሃሳቦች መግለጫ በአማርኛ።
4. የዩቲዩብ ቪዲዮ መግለጫ (Video Description) በአማርኛ - የምርቱ መግለጫ፣ ቁልፍ ቃላት እና ተዛማጅ ሃሽታጎች ያካተተ።`;
    } else {
      // history
      userPrompt = `ለታሪክ የዩቲዩብ ቪዲዮ (History/Educational Story) የሚሆን አስደናቂ ታሪካዊ ስክሪፕት በአማርኛ አዘጋጅ።
የታሪኩ ርዕሰ-ጉዳይ/ታሪካዊ ሰው፡ "${title}"
የስክሪፕቱ ርዝመት፡ ${durationName}
የአተራረክ ስልት/ድባብ፡ ${styleName} (ታሪካዊ ትክክለኛነትን እና አስገራሚ እውነታዎችን የያዘ)
ተጨማሪ መረጃ/ማስታወሻዎች፡ ${additionalNotes || "ምንም የለም"}

እባክዎን የሚከተሉትን ያካትቱ፡
1. ቢያንስ 3 አስገራሚ ታሪካዊ የቪዲዮ ርዕሶች (Video Title Ideas) በአማርኛ።
2. ሙሉ ታሪካዊ ስክሪፕት በአማርኛ። ስለ ታሪኩ፣ ስለነበረበት ዘመን ወይም ግለሰብ አስገራሚ ዝርዝሮችን ያካተተ። [ቪዥዋል፡ ...][ድምፅ፡ ...] በሚል ቅርጸት በግልጽ አስቀምጥ።
3. ቢያንስ 2 ታሪካዊ ስሜት የሚሰጡ ለማውጫ ምስል (Thumbnail) የሚሆኑ የዲዛይን ሃሳቦች መግለጫ በአማርኛ።
4. የዩቲዩብ ቪዲዮ መግለጫ (Video Description) በአማርኛ - ታሪካዊ መግለጫ፣ ትምህርታዊ ይዘት እና ተዛማጅ ሃሽታጎች ያካተተ።`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleIdeas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "የቪዲዮው ርዕስ ሃሳቦች በአማርኛ (At least 3 options)",
            },
            scriptContent: {
              type: Type.STRING,
              description: "ሙሉ የቪዲዮው ስክሪፕት በአማርኛ። Includes narrative cues, intro, body, and outro sections.",
            },
            thumbnailIdeas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ለቪዲዮው ማውጫ ምስል (thumbnail) የሚሆኑ ምርጥ ዲዛይን ሃሳቦች መግለጫ በአማርኛ",
            },
            videoDescription: {
              type: Type.STRING,
              description: "ለዩቲዩብ ቪዲዮ መግለጫ ሳጥን (Description box) የሚሆን SEO ተስማሚ ጽሑፍ ከአግባብነት ካላቸው ሃሽታጎች (#) ጋር በአማርኛ",
            },
          },
          required: ["titleIdeas", "scriptContent", "thumbnailIdeas", "videoDescription"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("ምንም ምላሽ ከ AI አልተገኘም");
    }

    const parsedData = JSON.parse(text);
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating script:", error);
    return res.status(500).json({
      error: "ስክሪፕቱን በመፍጠር ላይ ስህተት አጋጥሟል! እባክዎን እንደገና ይሞክሩ።",
      details: error.message,
    });
  }
});

// Configure Vite or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
