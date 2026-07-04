import React, { useState, useEffect } from "react";
import {
  Film,
  Ghost,
  ShoppingBag,
  BookOpen,
  Sparkles,
  History,
  Download,
  Copy,
  Check,
  RotateCcw,
  FileText,
  Share2,
  Clock,
  Trash2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Image as ImageIcon
} from "lucide-react";

// Script Category types
type ScriptType = "recap" | "scary" | "product" | "history";

interface GeneratedScript {
  id: string;
  type: ScriptType;
  title: string;
  duration: string;
  style: string;
  additionalNotes?: string;
  titleIdeas: string[];
  scriptContent: string;
  thumbnailIdeas: string[];
  videoDescription: string;
  createdAt: string;
}

export default function App() {
  // Input states
  const [scriptType, setScriptType] = useState<ScriptType>("recap");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("medium");
  const [style, setStyle] = useState("suspenseful");
  const [additionalNotes, setAdditionalNotes] = useState("");

  // UI/UX states
  const [loading, setLoading] = useState(false);
  const [currentScript, setCurrentScript] = useState<GeneratedScript | null>(null);
  const [history, setHistory] = useState<GeneratedScript[]>([]);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<"script" | "metadata" | "thumbnail">("script");

  // Load history from localStorage
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem("youtube_script_history");
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  // Save history to localStorage helper
  const saveHistory = (newHistory: GeneratedScript[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("youtube_script_history", JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save history:", e);
    }
  };

  // Pre-populate input with common movie or topic examples to help the user
  const setExample = (exampleType: ScriptType) => {
    setScriptType(exampleType);
    if (exampleType === "recap") {
      setTitle("አቫታር፡ የመንገዱ ውሃ (Avatar: The Way of Water)");
      setDuration("medium");
      setStyle("thrilling");
      setAdditionalNotes("ዋና ዋና ገጸ-ባህሪያትን እና በውሃው ስር ያለውን ድንቅ ትግል ጎልቶ እንዲታይ አድርግ።");
    } else if (exampleType === "scary") {
      setTitle("የጫካው ምስጢራዊ ቤት");
      setDuration("short");
      setStyle("suspenseful");
      setAdditionalNotes("ከስልጣኔ የራቁ ጓደኞች ባልታወቀ ሃይል ሲሰወሩ የሚተርክ አጭር አስደንጋጭ ታሪክ።");
    } else if (exampleType === "product") {
      setTitle("አይፎን 15 ፕሮ ማክስ (iPhone 15 Pro Max)");
      setDuration("short");
      setStyle("informative");
      setAdditionalNotes("የካሜራውን ጥራት፣ የአይቲኒየም ዲዛይኑን እና የጌሚንግ አፈጻጸሙን አድንቀህ ግዙ በሚል ጥሪ አጠቃልል።");
    } else if (exampleType === "history") {
      setTitle("የዓፄ ቴዎድሮስ የጀግንነት ታሪክ እና የመቅደላ ጦርነት");
      setDuration("long");
      setStyle("dramatic");
      setAdditionalNotes("የመቅደላን የመጨረሻ ውጊያ እና ንጉሱ የወሰዱትን ታሪካዊ ጀግንነት ስሜታዊ በሆነ መንገድ ግለጽ።");
    }
  };

  // Call the server-side API to generate the script
  const generateScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("እባክዎን ርዕስ ወይም ዋና ርዕሰ-ጉዳይ ያስገቡ!");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setCurrentScript(null);

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: scriptType,
          title: title.trim(),
          duration,
          style,
          additionalNotes: additionalNotes.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "ስክሪፕቱን መፍጠር አልተቻለም።");
      }

      const data = await response.json();

      const newScript: GeneratedScript = {
        id: Date.now().toString(),
        type: scriptType,
        title: title.trim(),
        duration,
        style,
        additionalNotes: additionalNotes.trim(),
        titleIdeas: data.titleIdeas,
        scriptContent: data.scriptContent,
        thumbnailIdeas: data.thumbnailIdeas,
        videoDescription: data.videoDescription,
        createdAt: new Date().toLocaleDateString("am-ET", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setCurrentScript(newScript);
      saveHistory([newScript, ...history]);
      setActiveTab("script");
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "የተሳሳተ ምላሽ ከሰርቨር ተገኝቷል። እባክዎን ሰከንዶች ቆይተው እንደገና ይሞክሩ።");
    } finally {
      setLoading(false);
    }
  };

  // Copy text to clipboard function
  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => {
      setCopiedSection(null);
    }, 2000);
  };

  // Download complete text file
  const downloadScriptTxt = (script: GeneratedScript) => {
    const divider = "==================================================\n";
    let fileContent = "";
    fileContent += `የዩቲዩብ ቪዲዮ ስክሪፕት እና ሜታዳታ ሪፖርት\n`;
    fileContent += `የተፈጠረበት ቀን፡ ${script.createdAt}\n`;
    fileContent += `የቪዲዮው አይነት፡ ${
      script.type === "recap"
        ? "የፊልም ማጠቃለያ"
        : script.type === "scary"
        ? "አስፈሪ ታሪክ"
        : script.type === "product"
        ? "የምርት ማስተዋወቂያ"
        : "የታሪክ ቪዲዮ"
    }\n`;
    fileContent += `ዋና ርዕስ/ርዕሰ ጉዳይ፡ ${script.title}\n`;
    fileContent += `ርዝመት፡ ${script.duration}\n`;
    fileContent += `የአተራረክ ስልት፡ ${script.style}\n`;
    fileContent += divider;
    fileContent += `\n1. የቪዲዮ ርዕስ ሃሳቦች (TITLE IDEAS)\n`;
    script.titleIdeas.forEach((idea, i) => {
      fileContent += `   👉 ${idea}\n`;
    });
    fileContent += `\n`;
    fileContent += divider;
    fileContent += `\n2. ሙሉ የቪዲዮ ስክሪፕት (FULL SCRIPT)\n\n`;
    fileContent += script.scriptContent;
    fileContent += `\n\n`;
    fileContent += divider;
    fileContent += `\n3. የማውጫ ምስል (THUMBNAIL) ሃሳቦች\n`;
    script.thumbnailIdeas.forEach((idea, i) => {
      fileContent += `   🖼️ ሃሳብ ${i + 1}፡ ${idea}\n`;
    });
    fileContent += `\n`;
    fileContent += divider;
    fileContent += `\n4. የቪዲዮ መግለጫ እና ሃሽታጎች (DESCRIPTION & TAGS)\n\n`;
    fileContent += script.videoDescription;
    fileContent += `\n`;

    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `የዩቲዩብ_ስክሪፕት_${script.title.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Export as printable window
  const exportPrintable = () => {
    if (!currentScript) return;
    window.print();
  };

  // Delete history item
  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((item) => item.id !== id);
    saveHistory(updated);
    if (currentScript?.id === id) {
      setCurrentScript(null);
    }
  };

  // Clear all history items
  const clearAllHistory = () => {
    if (window.confirm("ሁሉንም የታሪክ መዝገቦች መሰረዝ ይፈልጋሉ?")) {
      saveHistory([]);
      setCurrentScript(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      
      {/* Header Panel */}
      <header className="border-b border-gray-800 bg-[#0d0d14]/90 backdrop-blur-md sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-amber-600 to-amber-400 rounded-xl shadow-lg shadow-amber-500/20">
              <Film className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 via-amber-200 to-white bg-clip-text text-transparent">
                የዩቲዩብ ቪዲዮ ስክሪፕት ጄነሬተር
              </h1>
              <p className="text-[10px] sm:text-xs text-gray-400 hidden sm:block">
                ለፊልም፣ ለአስፈሪ ታሪኮች፣ ለምርት እና ለታሪክ ቪዲዮዎች የአማርኛ ስክሪፕት መፍጠሪያ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all border ${
                showHistory
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                  : "bg-[#141421] border-gray-800 hover:border-gray-700 text-gray-300"
              }`}
              title="የቀድሞ ስክሪፕቶች መዝገብ"
            >
              <History className="w-4 h-4" />
              <span className="hidden md:inline">የቀድሞ ስክሪፕቶች ({history.length})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        
        {/* Sidebar Panel for History (When toggle active on desktop, or top mobile display) */}
        {showHistory && (
          <aside className="w-full lg:w-80 bg-[#0d0d14] border border-gray-800 rounded-2xl p-4 shrink-0 flex flex-col max-h-[80vh] lg:max-h-[calc(100vh-140px)] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-amber-500" />
                <h2 className="font-bold text-sm text-gray-200">የተቀመጡ የቀድሞ ታሪኮች</h2>
              </div>
              {history.length > 0 && (
                <button
                  onClick={clearAllHistory}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  ሁሉንም አጥፋ
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-gray-500">
                <History className="w-10 h-10 mb-2 opacity-30" />
                <p className="text-xs">እስካሁን ምንም የተፈጠረ ስክሪፕት የለም።</p>
              </div>
            ) : (
              <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                {history.map((script) => (
                  <div
                    key={script.id}
                    onClick={() => {
                      setCurrentScript(script);
                      setScriptType(script.type);
                      setTitle(script.title);
                      setDuration(script.duration);
                      setStyle(script.style);
                      setAdditionalNotes(script.additionalNotes || "");
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all group relative ${
                      currentScript?.id === script.id
                        ? "bg-amber-500/5 border-amber-500/40"
                        : "bg-[#12121c] border-gray-800 hover:border-gray-700 hover:bg-[#151524]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-medium ${
                          script.type === "recap"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : script.type === "scary"
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : script.type === "product"
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                        }`}
                      >
                        {script.type === "recap"
                          ? "ፊልም ማጠቃለያ"
                          : script.type === "scary"
                          ? "አስፈሪ"
                          : script.type === "product"
                          ? "ማስተዋወቂያ"
                          : "ታሪክ"}
                      </span>
                      <button
                        onClick={(e) => deleteHistoryItem(script.id, e)}
                        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all p-1"
                        title="አጥፋ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-semibold text-xs text-gray-200 mt-2 truncate line-clamp-1">
                      {script.title}
                    </h3>
                    <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {script.createdAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}

        {/* Form panel for Inputs & Options */}
        <section className="flex-1 flex flex-col gap-6">
          <div className="bg-[#0d0d14] border border-gray-800 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            {/* 4 Mode Categories Tabs Selector */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-gray-400 mb-3 text-left">
                የስክሪፕት አይነት መርጫ (Script Category)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  {
                    id: "recap" as ScriptType,
                    label: "የፊልም ማጠቃለያ",
                    desc: "Movie Recap",
                    icon: Film,
                    color: "text-blue-400"
                  },
                  {
                    id: "scary" as ScriptType,
                    label: "አስፈሪ ታሪኮች",
                    desc: "Scary Stories",
                    icon: Ghost,
                    color: "text-red-400"
                  },
                  {
                    id: "product" as ScriptType,
                    label: "ምርት ማስተዋወቂያ",
                    desc: "Product Promo",
                    icon: ShoppingBag,
                    color: "text-green-400"
                  },
                  {
                    id: "history" as ScriptType,
                    label: "የታሪክ ቪዲዮዎች",
                    desc: "History/Education",
                    icon: BookOpen,
                    color: "text-purple-400"
                  }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setScriptType(item.id);
                      setErrorMessage(null);
                    }}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                      scriptType === item.id
                        ? "bg-amber-500/10 border-amber-500/50 shadow-inner"
                        : "bg-[#10101a] border-gray-800 hover:border-gray-700"
                    }`}
                  >
                    <item.icon className={`w-5 h-5 mb-1 ${scriptType === item.id ? "text-amber-400" : item.color}`} />
                    <span className="text-xs font-bold text-gray-200">{item.label}</span>
                    <span className="text-[9px] text-gray-500">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Demo Assist */}
            <div className="flex flex-wrap items-center gap-1.5 mb-5 bg-[#141421] p-2.5 rounded-xl border border-gray-800/40">
              <span className="text-[11px] text-gray-400 mr-1 font-medium">የሙከራ ምሳሌዎችን ተጠቀም፡</span>
              <button
                type="button"
                onClick={() => setExample("recap")}
                className="text-[10px] px-2.5 py-1 rounded-md bg-[#1d1d2f] hover:bg-[#25253c] border border-gray-800 text-blue-300 transition-all"
              >
                🎬 ፊልም
              </button>
              <button
                type="button"
                onClick={() => setExample("scary")}
                className="text-[10px] px-2.5 py-1 rounded-md bg-[#1d1d2f] hover:bg-[#25253c] border border-gray-800 text-red-300 transition-all"
              >
                👻 አስፈሪ
              </button>
              <button
                type="button"
                onClick={() => setExample("product")}
                className="text-[10px] px-2.5 py-1 rounded-md bg-[#1d1d2f] hover:bg-[#25253c] border border-gray-800 text-green-300 transition-all"
              >
                🛍️ ምርት
              </button>
              <button
                type="button"
                onClick={() => setExample("history")}
                className="text-[10px] px-2.5 py-1 rounded-md bg-[#1d1d2f] hover:bg-[#25253c] border border-gray-800 text-purple-300 transition-all"
              >
                📜 ታሪክ
              </button>
            </div>

            {/* Input Form Submission */}
            <form onSubmit={generateScript} className="space-y-4">
              
              {/* Main Subject Input */}
              <div className="text-left">
                <label htmlFor="title" className="block text-xs font-bold text-gray-400 mb-1.5">
                  {scriptType === "recap" && "የፊልሙ ወይም የቲቪ ተከታታይ ድራማ ስም (Movie/TV Show Title)"}
                  {scriptType === "scary" && "የአስፈሪው ታሪክ ርዕስ ወይም ዋና ሃሳብ (Scary Topic/Title)"}
                  {scriptType === "product" && "የምርቱ ስም ወይም አገልግሎት አይነት (Product Name/Service)"}
                  {scriptType === "history" && "የታሪኩ ርዕሰ-ጉዳይ ወይም የታሪካዊው ሰው ስም (History Topic/Figure)"}
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={
                    scriptType === "recap"
                      ? "ምሳሌ፡ ቴይታኒክ (Titanic)"
                      : scriptType === "scary"
                      ? "ምሳሌ፡ እኩለ ሌሊት በቤተ-ክርስቲያን"
                      : scriptType === "product"
                      ? "ምሳሌ፡ ሳምሰንግ ጋላክሲ ኤስ24"
                      : "ምሳሌ፡ የአድዋ ጦርነት ጀግኖች ታሪክ"
                  }
                  className="w-full bg-[#12121c] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 text-gray-100 transition-colors"
                />
              </div>

              {/* Grid selectors for Duration and Style */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Duration select */}
                <div className="text-left">
                  <label htmlFor="duration" className="block text-xs font-bold text-gray-400 mb-1.5">
                    የቪዲዮው ርዝመት (Video Duration)
                  </label>
                  <select
                    id="duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-[#12121c] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500 text-gray-100"
                  >
                    <option value="short">አጭር ርዝመት (ከ3 እስከ 5 ደቂቃ)</option>
                    <option value="medium">መካከለኛ ርዝመት (ከ8 እስከ 10 ደቂቃ)</option>
                    <option value="long">ረጅም ርዝመት (ከ12 እስከ 15 ደቂቃ)</option>
                  </select>
                </div>

                {/* Narrative Style Select */}
                <div className="text-left">
                  <label htmlFor="style" className="block text-xs font-bold text-gray-400 mb-1.5">
                    የአተራረክ ስልት (Narrative Style / Vibe)
                  </label>
                  <select
                    id="style"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full bg-[#12121c] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500 text-gray-100"
                  >
                    <option value="suspenseful">አስደናቂ እና ሚስጥራዊ (Suspenseful & Mysterious)</option>
                    <option value="dramatic">አሳዛኝ እና ስሜታዊ (Dramatic & Emotional)</option>
                    <option value="funny">አስቂኝ እና አዝናኝ (Funny & Humorous)</option>
                    <option value="thrilling">አስደናቂ እና ተለዋዋጭ (Thrilling & Dynamic)</option>
                    <option value="informative">ትምህርታዊ እና እውነታ-ተኮር (Informative & Educational)</option>
                  </select>
                </div>

              </div>

              {/* Additional Context Note Textarea */}
              <div className="text-left">
                <label htmlFor="notes" className="block text-xs font-bold text-gray-400 mb-1.5">
                  ተጨማሪ ማስታወሻዎች ወይም ልዩ ትዕዛዝ (ተመራጭ)
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="ምሳሌ፡ ስክሪፕቱ በስሜታዊነት እንዲጀመር ይፈልጋሉ? ወይም የተወሰኑ ክፍሎችን ብቻ እንዲተነትን? እዚህ ይጻፉ..."
                  className="w-full bg-[#12121c] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 text-gray-100 transition-colors resize-none"
                />
              </div>

              {/* Error messages if any */}
              {errorMessage && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-xl text-xs text-left animate-fade-in">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <p>{errorMessage}</p>
                </div>
              )}

              {/* Submit trigger button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 ${
                  loading
                    ? "bg-[#1b1b2a] border border-gray-800 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-[0.99]"
                }`}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-amber-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>ምርጥ የአማርኛ ስክሪፕት እየተዘጋጀ ነው... እባክዎን ይጠብቁ...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>አዲስ ስክሪፕት ፍጠር (Generate Script)</span>
                  </>
                )}
              </button>

            </form>
          </div>

          {/* Result Output Display area */}
          {loading && (
            <div className="bg-[#0d0d14] border border-gray-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
              <div className="relative mb-6">
                <div className="w-16 h-16 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin"></div>
                <Sparkles className="w-6 h-6 text-amber-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <h3 className="font-bold text-lg text-gray-200 mb-2">አርቴፊሻል ኢንተለጀንስ (AI) ስክሪፕት እየፈጠረ ነው</h3>
              <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
                የቪዲዮ ርዕሶችን፣ ማራኪ መግቢያዎችን፣ ዝርዝር ስክሪፕት፣ የማውጫ ምስል ሃሳቦች እና SEO መግለጫዎችን በአማርኛ ቋንቋ በትክክል በማጠናቀር ላይ ነው። ጥቂት ሰከንዶች ሊወስድ ይችላል።
              </p>
              
              <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-lg">
                <span className="text-[10px] px-2.5 py-1 bg-[#141421] text-amber-400 border border-amber-500/20 rounded-full">ታሪካዊ ተገቢነትን ማጣራት...</span>
                <span className="text-[10px] px-2.5 py-1 bg-[#141421] text-amber-400 border border-amber-500/20 rounded-full">ማራኪ ርዕሶችን መምረጥ...</span>
                <span className="text-[10px] px-2.5 py-1 bg-[#141421] text-amber-400 border border-amber-500/20 rounded-full">የድምጽ አተራረክ (VO) መግለጫዎችን መጨመር...</span>
              </div>
            </div>
          )}

          {currentScript && !loading && (
            <div className="bg-[#0d0d14] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl animate-fade-in text-left">
              
              {/* Result header */}
              <div className="p-4 sm:p-6 bg-gradient-to-r from-amber-950/20 via-[#0d0d14] to-[#0d0d14] border-b border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        currentScript.type === "recap"
                          ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                          : currentScript.type === "scary"
                          ? "bg-red-500/20 text-red-400 border border-red-500/30"
                          : currentScript.type === "product"
                          ? "bg-green-500/20 text-green-400 border border-green-500/30"
                          : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                      }`}
                    >
                      {currentScript.type === "recap"
                        ? "የፊልም ማጠቃለያ"
                        : currentScript.type === "scary"
                        ? "አስፈሪ ታሪክ"
                        : currentScript.type === "product"
                        ? "የምርት ማስተዋወቂያ"
                        : "የታሪክ ቪዲዮ"}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {currentScript.createdAt}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-100">{currentScript.title}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => downloadScriptTxt(currentScript)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-xs font-bold transition-all"
                    title="ሁሉንም ይዘቶች በTXT ቅርጸት አውርድ"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>አውርድ (TXT)</span>
                  </button>

                  <button
                    onClick={exportPrintable}
                    className="flex items-center gap-1.5 px-3 py-2 bg-[#12121c] border border-gray-800 hover:border-gray-700 text-gray-300 rounded-lg text-xs font-bold transition-all"
                    title="ስክሪፕቱን ለህትመት ወይም ለፒዲኤፍ አዘጋጅ"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>ወደ ውጭ ላክ / አትም</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs for Results */}
              <div className="flex border-b border-gray-800 bg-[#0c0c12]">
                <button
                  onClick={() => setActiveTab("script")}
                  className={`flex-1 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                    activeTab === "script"
                      ? "border-amber-500 text-amber-400 bg-amber-500/5"
                      : "border-transparent text-gray-400 hover:text-gray-300"
                  }`}
                >
                  📝 ዋና ቪዲዮ ስክሪፕት
                </button>
                <button
                  onClick={() => setActiveTab("metadata")}
                  className={`flex-1 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                    activeTab === "metadata"
                      ? "border-amber-500 text-amber-400 bg-amber-500/5"
                      : "border-transparent text-gray-400 hover:text-gray-300"
                  }`}
                >
                  🏷️ ርዕሶች እና መግለጫ
                </button>
                <button
                  onClick={() => setActiveTab("thumbnail")}
                  className={`flex-1 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                    activeTab === "thumbnail"
                      ? "border-amber-500 text-amber-400 bg-amber-500/5"
                      : "border-transparent text-gray-400 hover:text-gray-300"
                  }`}
                >
                  🖼️ የማውጫ ምስል (Thumbnail) ሃሳቦች
                </button>
              </div>

              {/* Render Output Content based on active tab */}
              <div className="p-4 sm:p-6 min-h-[300px]">
                
                {/* 1. Full Script Tab */}
                {activeTab === "script" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex justify-between items-center bg-[#10101a] p-3 rounded-xl border border-gray-800/60 mb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-amber-500" />
                        <span className="text-xs text-gray-300 font-bold">ሙሉ የአማርኛ ስክሪፕት</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(currentScript.scriptContent, "script")}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1a1a2e] hover:bg-[#25253c] text-gray-300 rounded-md text-xs transition-colors border border-gray-800"
                      >
                        {copiedSection === "script" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-400" />
                            <span className="text-green-400">ተቀድቷል!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>ኮፒ አድርግ</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="bg-[#0b0b10] border border-gray-900 rounded-xl p-4 sm:p-5 text-gray-200 text-sm sm:text-base leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-[600px] overflow-y-auto font-mono scrollbar-thin">
                      {currentScript.scriptContent}
                    </div>

                    <div className="text-xs text-gray-500 flex items-start gap-1.5 mt-2 bg-[#10101a] p-3 rounded-xl">
                      <HelpCircle className="w-4 h-4 text-amber-500/70 shrink-0 mt-0.5" />
                      <p>
                        <strong>ጠቃሚ ምክር፡</strong> ስክሪፕቱ [ቪዥዋል] እና [ድምፅ] የሚሉ መመሪያዎችን የያዘ ነው። ስክሪፕቱን በሚያነቡበት ጊዜ የድምፅ ክፍሎችን ብቻ ያንብቡ፤ የቪዥዋል ክፍሎችን ደግሞ ለቪዲዮ አርትዖት ይጠቀሙባቸዋል።
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. Title & SEO Metadata Tab */}
                {activeTab === "metadata" && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* Title Ideas Box */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          የቪዲዮው ርዕስ ሃሳቦች (Title Ideas)
                        </h3>
                        <button
                          onClick={() => copyToClipboard(currentScript.titleIdeas.join("\n"), "titles")}
                          className="text-xs text-gray-400 hover:text-amber-400 flex items-center gap-1"
                        >
                          {copiedSection === "titles" ? "ኮፒ ተደርጓል!" : "ሁሉንም ኮፒ አድርግ"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5">
                        {currentScript.titleIdeas.map((idea, index) => (
                          <div
                            key={index}
                            className="bg-[#10101a] border border-gray-800 p-3.5 rounded-xl flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-3">
                              <span className="flex items-center justify-center w-6 h-6 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-bold">
                                {index + 1}
                              </span>
                              <p className="text-sm font-semibold text-gray-200 text-left">{idea}</p>
                            </div>
                            <button
                              onClick={() => copyToClipboard(idea, `title-${index}`)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-[#1a1a2e] rounded-lg text-gray-400 hover:text-amber-400 transition-all"
                              title="ይህን ርዕስ ኮፒ አድርግ"
                            >
                              {copiedSection === `title-${index}` ? (
                                <Check className="w-3.5 h-3.5 text-green-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SEO Video Description Box */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" />
                          የቪዲዮው መግለጫ እና ታጎች (Description & Tags)
                        </h3>
                        <button
                          onClick={() => copyToClipboard(currentScript.videoDescription, "desc")}
                          className="flex items-center gap-1 px-2 py-1 bg-[#1a1a2e] rounded-md text-xs border border-gray-800 text-gray-300 hover:text-amber-400"
                        >
                          {copiedSection === "desc" ? "ተቀድቷል!" : "መግለጫውን ኮፒ አድርግ"}
                        </button>
                      </div>

                      <div className="bg-[#0b0b10] border border-gray-900 rounded-xl p-4 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                        {currentScript.videoDescription}
                      </div>
                    </div>

                  </div>
                )}

                {/* 3. Thumbnail Ideas Tab */}
                {activeTab === "thumbnail" && (
                  <div className="space-y-4 animate-fade-in">
                    
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                        <ImageIcon className="w-3.5 h-3.5" />
                        ለማውጫ ምስል (Thumbnail) የዲዛይን ሃሳቦች
                      </h3>
                      <button
                        onClick={() => copyToClipboard(currentScript.thumbnailIdeas.join("\n\n"), "thumbs")}
                        className="text-xs text-gray-400 hover:text-amber-400"
                      >
                        {copiedSection === "thumbs" ? "ኮፒ ተደርጓል!" : "ሁሉንም ኮፒ አድርግ"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentScript.thumbnailIdeas.map((idea, index) => (
                        <div
                          key={index}
                          className="bg-[#10101a] border border-gray-800 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/30 transition-all text-left relative overflow-hidden group"
                        >
                          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                          
                          <div className="pl-2">
                            <span className="text-[10px] uppercase font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md mb-2 inline-block">
                              ሃሳብ {index + 1}
                            </span>
                            <p className="text-sm text-gray-200 font-medium leading-relaxed mb-4">
                              {idea}
                            </p>
                          </div>

                          <div className="flex items-center justify-between border-t border-gray-800/60 pt-3 mt-2 pl-2">
                            <span className="text-[10px] text-gray-500">በዲዛይነር ወይም በAI ለመስራት ምቹ</span>
                            <button
                              onClick={() => copyToClipboard(idea, `thumb-${index}`)}
                              className="flex items-center gap-1 text-xs text-gray-400 hover:text-amber-400"
                            >
                              {copiedSection === `thumb-${index}` ? (
                                <Check className="w-3.5 h-3.5 text-green-400" />
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>ኮፒ</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl text-xs text-gray-400 mt-4 leading-relaxed">
                      💡 <strong>ምርጥ ማሳሰቢያ፡</strong> የማውጫ ምስል (Thumbnail) የቪዲዮዎ ፊት ነው። እነዚህን ሃሳቦች መነሻ በማድረግ ማራኪ ምስል በፎቶሾፕ፣ በካንቫ ወይም በምስል መፍጠሪያ AI በማዘጋጀት የሰዎችን እይታ መሳብ ይችላሉ።
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Prompt Assist Information Card */}
          {!currentScript && !loading && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#0d0d14] border border-gray-800 rounded-2xl p-4 text-left">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center mb-3">
                  <Film className="w-4 h-4 text-blue-400" />
                </div>
                <h4 className="font-bold text-sm text-gray-200 mb-1">የፊልም ማጠቃለያዎች</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  ፊልሞች ወይም ድራማዎች ላይ ያሉትን ዋና ዋና ውቅሮች እና ማጠቃለያዎች በአማርኛ ማራኪ አቀራረብ ይፍጠሩ።
                </p>
              </div>

              <div className="bg-[#0d0d14] border border-gray-800 rounded-2xl p-4 text-left">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center mb-3">
                  <Ghost className="w-4 h-4 text-red-400" />
                </div>
                <h4 className="font-bold text-sm text-gray-200 mb-1">አስፈሪ ታሪኮች</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  ለዩቲዩብ ሰርጥዎ የሚሆኑ በጣም አስደንጋጭ እና ተመልካችን በጉጉት የሚያስሩ ምርጥ የአስፈሪ ታሪኮች ስክሪፕቶችን ይፍጠሩ።
                </p>
              </div>

              <div className="bg-[#0d0d14] border border-gray-800 rounded-2xl p-4 text-left">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center mb-3">
                  <BookOpen className="w-4 h-4 text-purple-400" />
                </div>
                <h4 className="font-bold text-sm text-gray-200 mb-1">ታሪክ እና ምርት</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  አስገራሚ ታሪካዊ ክስተቶች ወይም ምርቶችን ጎልቶ በሚያሳይ መልኩ የሚያስተዋውቁ ፕሮፌሽናል ስክሪፕቶችን በአማርኛ ያዘጋጁ።
                </p>
              </div>
            </div>
          )}

        </section>
      </main>

      {/* Printable CSS Helper inside App */}
      <style>{`
        @media print {
          header, aside, form, button, nav, .bg-gradient-to-r, .border-b, select, textarea, input, label {
            display: none !important;
          }
          body {
            background-color: white !important;
            color: black !important;
          }
          .min-h-screen, .bg-[#0a0a0f], .bg-[#0d0d14] {
            background: white !important;
            color: black !important;
          }
          .text-gray-100, .text-gray-200, .text-gray-300 {
            color: black !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .max-w-7xl {
            max-w: 100% !important;
          }
          .whitespace-pre-wrap {
            max-height: none !important;
            overflow: visible !important;
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            color: black !important;
          }
        }
      `}</style>

      {/* Footer Info */}
      <footer className="border-t border-gray-800 bg-[#07070b] py-6 text-center text-xs text-gray-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 የዩቲዩብ ቪዲዮ ስክሪፕት ጄነሬተር። ሁሉም መብቱ የተጠበቀ ነው።</p>
          <div className="flex gap-4">
            <span className="text-amber-500">PWA ጭነት ዝግጁ</span>
            <span>•</span>
            <span>ለአማርኛ የዩቲዩብ ፈጣሪዎች የተሰራ</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
