import { useState, useRef, useEffect } from "react";
import { ChatMessage, Book } from "../types";
import { Send, Bot, User, Loader2, Sparkles, MessageSquare, ArrowRight, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface RagChatbotProps {
  onSelectBook: (book: Book) => void;
}

const QUICK_PROMPTS = [
  {
    emoji: "💻",
    label: "초보자를 위한 바이브 코딩 추천책",
    prompt: "코딩을 전혀 모르는 초보자인데 바이브 코딩이나 생성형 AI 앱 제작을 실습하기 가장 좋은 책 2~3권을 추천해 주세요.",
  },
  {
    emoji: "🏫",
    label: "교실 수업 & 에듀테크용 구글/제미나이 책",
    prompt: "학교 교사입니다. 수업 설계나 구글 제미나이, 에듀테크 에디터 캔바 등을 교실에서 유익하게 활용할 수 있는 추천 도서가 있나요?",
  },
  {
    emoji: "📊",
    label: "직장인 엑셀 및 업무 자동화 추천책",
    prompt: "회사에서 야근을 줄이고 업무를 자동화하기 위해 엑셀 함수나 클로드/제미나이 비서를 엑셀에 붙여 활용하는 최신 실무 바이블을 골라주세요.",
  },
  {
    emoji: "📈",
    label: "가장 인기 있는 최신 인공지능/반도체 트렌드",
    prompt: "요즘 인공지능 반도체 생태계나 엔비디아의 미래, sLLM 튜닝처럼 최신 기술 트렌드와 인사이트를 깊이 있게 담고 있는 트렌드 분석 베스트셀러를 알려주세요.",
  },
];

export default function RagChatbot({ onSelectBook }: RagChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "안녕하세요! 저는 대한민국 베스트셀러 도서 데이터를 완벽하게 파악하고 있는 **AI 북 큐레이터**입니다. \n\n어떤 책을 찾고 계신가요? 찾고자 하는 장르나 관심 주제(예: 바이브 코딩, 엑셀 실무, 에듀테크, AI 반도체 등)를 말씀해 주시면, RAG 데이터베이스 검색을 기반으로 여러분에게 가장 완벽하게 어울리는 책들을 엄선하여 비교 추천해 드리겠습니다! 😊",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Structure the conversation history format for API
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: history,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const aiMsg: ChatMessage = {
          id: Math.random().toString(36).substring(7),
          role: "model",
          text: data.reply,
          timestamp: new Date(),
          recommendedBooks: data.recommendedBooks || [],
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || "알 수 없는 에러가 발생했습니다.");
      }
    } catch (error: any) {
      console.error("Chat Error:", error);
      const errMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: "model",
        text: `⚠️ 죄송합니다. 답변을 생성하는 중 서버 오류가 발생했습니다: \n\n\`${error.message}\` \n\n Settings Secrets의 GEMINI_API_KEY가 등록되어 있는지 다시 확인해 주세요.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPromptClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  // Convert raw markdown text to simple HTML markup
  const parseMarkdown = (text: string) => {
    // Simple bolding: **text** to <strong>text</strong>
    let html = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    
    // Convert links: [text](url) to <a href="url" target="_blank">text</a>
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" class="text-indigo-600 hover:underline font-medium inline-flex items-center gap-0.5">$1 <span class="text-[10px]">↗</span></a>');

    // Convert newlines to breaks
    html = html.split("\n").join("<br />");

    return html;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[650px] overflow-hidden" id="chatbot-container">
      {/* Chatbox Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4 flex items-center justify-between text-white">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/20 rounded-xl">
            <Sparkles className="w-5 h-5 text-indigo-300 animate-pulse" />
          </div>
          <div>
            <h4 className="font-bold text-sm">AI 북 큐레이터 RAG 챗봇</h4>
            <p className="text-[10px] text-indigo-200">Bestseller Database Grounding • Gemini 3.5</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs text-indigo-200 bg-indigo-500/20 px-3 py-1 rounded-full">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>실시간 지식 기반</span>
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex items-start max-w-[85%] space-x-3 ${msg.role === "user" ? "flex-row-reverse space-x-reverse" : "flex-row"}`}>
                {/* Avatar Icon */}
                <div className={`p-2 rounded-xl mt-1 shrink-0 ${msg.role === "user" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-indigo-600"}`}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble content */}
                <div className="space-y-3">
                  <div
                    className={`rounded-2xl px-5 py-3.5 text-sm shadow-sm ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-tr-none"
                        : "bg-white text-slate-700 border border-slate-200 rounded-tl-none markdown-body"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.text) }} />
                    )}
                  </div>

                  {/* Grounded Recommended Books list below model bubbles */}
                  {msg.role === "model" && msg.recommendedBooks && msg.recommendedBooks.length > 0 && (
                    <div className="space-y-2 mt-1.5" id={`recommended-shelf-${msg.id}`}>
                      <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider pl-1">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        추천된 실시간 도서 매핑 :
                      </p>
                      <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-none max-w-lg md:max-w-xl">
                        {msg.recommendedBooks.map((book) => (
                          <div
                            key={book.id}
                            onClick={() => onSelectBook(book)}
                            className="bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-xs transition-all p-3 rounded-xl cursor-pointer flex flex-col justify-between w-48 shrink-0 space-y-3"
                          >
                            <div>
                              <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1">
                                <span className="bg-slate-100 px-1.5 py-0.5 rounded-sm font-semibold truncate max-w-[80px]">{book.category}</span>
                                <span className="font-mono">Rank {book.rank}</span>
                              </div>
                              <h5 className="font-bold text-xs text-slate-800 line-clamp-1 group-hover:text-indigo-600">
                                {book.title}
                              </h5>
                              <p className="text-[10px] text-slate-400 truncate mt-0.5">{book.author}</p>
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-50 pt-2 text-[10px]">
                              <span className="font-extrabold text-slate-700">{book.price.toLocaleString()}원</span>
                              <span className="text-amber-500 font-bold flex items-center gap-0.5">
                                ★ {book.rating}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading Indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
            id="chat-loading-indicator"
          >
            <div className="flex items-start max-w-[80%] space-x-3">
              <div className="p-2 bg-white border border-slate-200 text-indigo-600 rounded-xl mt-1 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white rounded-2xl rounded-tl-none px-5 py-4 border border-slate-200 shadow-sm flex items-center space-x-2 text-sm text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                <span>데이터베이스에서 도서를 검색하고 맞춤형 큐레이션 작성 중...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick query Chips */}
      {messages.length === 1 && !isLoading && (
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50 space-y-2" id="quick-starters">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">추천 질문 스타터 칩 :</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickPromptClick(qp.prompt)}
                className="text-left bg-white border border-slate-200/80 hover:border-indigo-400 hover:bg-indigo-50/20 px-3.5 py-2.5 rounded-xl text-xs text-slate-600 hover:text-slate-800 transition-all flex items-center space-x-2 cursor-pointer group"
              >
                <span className="text-sm bg-slate-100 p-1 rounded-md group-hover:bg-white transition-colors">{qp.emoji}</span>
                <span className="truncate flex-1 font-medium">{qp.label}</span>
                <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message Inputs */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
        className="px-6 py-4 border-t border-slate-200 flex items-center space-x-3 bg-white"
        id="chat-input-form"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="AI 북 큐레이터에게 질문해 보세요... (예: 파이썬 베스트셀러 추천해줘)"
          disabled={isLoading}
          className="flex-1 bg-slate-50 text-slate-800 text-sm px-4 py-3 rounded-xl border border-transparent focus:border-indigo-500 focus:bg-white outline-hidden transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all disabled:opacity-40 disabled:hover:bg-indigo-600 cursor-pointer shadow-xs flex items-center justify-center shrink-0"
          id="chat-submit-button"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
