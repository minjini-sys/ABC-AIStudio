import { useState, useEffect } from "react";
import { Book } from "./types";
import { BOOKS_DATA } from "./data/books";
import Dashboard from "./components/Dashboard";
import BookList from "./components/BookList";
import RagChatbot from "./components/RagChatbot";
import { BookOpen, Sparkles, BarChart3, ListCollapse, Award, Layers } from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "catalog" | "chat">("dashboard");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [books, setBooks] = useState<Book[]>(BOOKS_DATA);

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 font-sans" id="app-root">
      {/* Sleek Interface Left Sidebar - Desktop Only */}
      <aside className="w-20 bg-slate-900 hidden md:flex flex-col items-center py-8 space-y-10 shrink-0" id="desktop-sidebar">
        {/* Logo Emblem */}
        <div 
          onClick={() => setActiveTab("dashboard")}
          className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center cursor-pointer hover:bg-indigo-600 transition-colors shadow-lg"
        >
          <div className="w-6 h-6 border-2 border-white rounded-sm flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Vertical Navigation Bar */}
        <nav className="flex flex-col space-y-6">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all cursor-pointer relative group ${
              activeTab === "dashboard" ? "bg-slate-800 text-indigo-400 opacity-100" : "text-slate-400 hover:text-white opacity-60 hover:opacity-100"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            {activeTab === "dashboard" && (
              <span className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-indigo-400 rounded-r-md"></span>
            )}
            <span className="absolute left-16 scale-0 transition-all rounded-lg bg-slate-800 px-2 py-1 text-[11px] text-white group-hover:scale-100 z-50 whitespace-nowrap shadow-md">
              종합 분석 대시보드
            </span>
          </button>

          <button
            onClick={() => setActiveTab("catalog")}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all cursor-pointer relative group ${
              activeTab === "catalog" ? "bg-slate-800 text-indigo-400 opacity-100" : "text-slate-400 hover:text-white opacity-60 hover:opacity-100"
            }`}
          >
            <ListCollapse className="w-5 h-5" />
            {activeTab === "catalog" && (
              <span className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-indigo-400 rounded-r-md"></span>
            )}
            <span className="absolute left-16 scale-0 transition-all rounded-lg bg-slate-800 px-2 py-1 text-[11px] text-white group-hover:scale-100 z-50 whitespace-nowrap shadow-md">
              도서 목록 카탈로그
            </span>
          </button>

          <button
            onClick={() => setActiveTab("chat")}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all cursor-pointer relative group ${
              activeTab === "chat" ? "bg-slate-800 text-indigo-400 opacity-100" : "text-slate-400 hover:text-white opacity-60 hover:opacity-100"
            }`}
          >
            <Sparkles className="w-5 h-5 animate-pulse" />
            {activeTab === "chat" && (
              <span className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-indigo-400 rounded-r-md"></span>
            )}
            <span className="absolute left-16 scale-0 transition-all rounded-lg bg-slate-800 px-2 py-1 text-[11px] text-white group-hover:scale-100 z-50 whitespace-nowrap shadow-md">
              AI 추천 RAG 챗봇
            </span>
          </button>
        </nav>

        {/* Profile Avatar */}
        <div className="mt-auto">
          <div className="w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors cursor-pointer flex items-center justify-center text-xs font-bold text-slate-300">
            JD
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <main className="flex-1 flex flex-col min-w-0" id="app-main-wrapper">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs" id="app-header">
          <div className="flex flex-col min-w-0">
            <h1 className="text-base md:text-lg font-bold text-slate-900 truncate">Bestseller Intelligence Studio</h1>
            <p className="text-[10px] md:text-xs text-slate-500 truncate">도서 정보 종합 분석 대시보드 & 실시간 RAG 추천 비서</p>
          </div>
          <div className="flex items-center space-x-3 md:space-x-4 shrink-0">
            <div className="hidden sm:inline-block px-3 py-1 bg-indigo-50 text-indigo-600 text-[11px] font-semibold rounded-full border border-indigo-100">
              데이터 연동: 활성화됨
            </div>

            {/* Mobile Tab Navigation Bar */}
            <nav className="flex md:hidden bg-slate-100 p-1 rounded-xl border border-slate-200/40" id="mobile-navigation">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "dashboard" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                대시보드
              </button>
              <button
                onClick={() => setActiveTab("catalog")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "catalog" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                카탈로그
              </button>
              <button
                onClick={() => setActiveTab("chat")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "chat" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                AI챗
              </button>
            </nav>

            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold cursor-pointer hover:bg-slate-200 transition-colors">
              U
            </div>
          </div>
        </header>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-slate-50" id="app-main-content">
          {/* Banner Section - Styled Sleek like hot pick block */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 border border-slate-800 relative overflow-hidden shadow-lg">
            <div className="relative z-10 max-w-2xl space-y-3">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Award className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Bestseller Data Curation</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">대한민국 최고의 도서 트렌드를 한눈에</h2>
              <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                클로드 코드(Claude Code), 바이브 코딩(Vibe Coding)의 도래와 함께 AI 시대를 살아가는 일잘러를 위한 대한민국 베스트셀러 도서 데이터를 실시간 다차원 대시보드로 시각화하고, 고성능 sLLM Grounding RAG 챗봇으로 맞춤 도서를 검색 추천받으세요.
              </p>
            </div>
            {/* Decorative Design Elements */}
            <div className="absolute right-0 bottom-0 opacity-10 translate-x-10 translate-y-10 scale-150 pointer-events-none">
              <Layers className="w-64 h-64 text-indigo-500" />
            </div>
          </div>

          {/* Tab Components Router */}
          <div className="min-h-[500px]" id="tab-component-router">
            {activeTab === "dashboard" && (
              <Dashboard books={books} onSelectBook={(b) => setSelectedBook(b)} />
            )}

            {activeTab === "catalog" && (
              <BookList books={books} selectedBook={selectedBook} onSelectBook={(b) => setSelectedBook(b)} />
            )}

            {activeTab === "chat" && (
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                {/* Chat on left 3-cols */}
                <div className="col-span-1 xl:col-span-3">
                  <RagChatbot onSelectBook={(b) => setSelectedBook(b)} />
                </div>
                {/* Context Info sidepane on right 1-col */}
                <div className="col-span-1 xl:col-span-1 space-y-6">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    <h4 className="font-bold text-sm text-slate-800 flex items-center gap-1.5 pb-3 border-b border-slate-100">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      RAG 작동 메커니즘
                    </h4>
                    <ul className="space-y-3.5 text-xs text-slate-500 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">1</span>
                        <p><strong>실시간 키워드 매칭</strong>: 사용자의 자연어 쿼리에서 도서명, 카테고리, 저자, 출판사, 줄거리를 교차 매칭하여 가장 관련성 높은 6권의 도서를 런타임에 검색합니다.</p>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">2</span>
                        <p><strong>컨텍스트 주입</strong>: 검색된 도서들의 상세 메타데이터와 요약 정보를 Gemini 3.5 모델에 프롬프트 컨텍스트로 제공합니다.</p>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">3</span>
                        <p><strong>신뢰 기반 큐레이션</strong>: 외부 인터넷의 환각 지식을 지우고, 오직 제공받은 엄선 데이터만을 사실로 믿고 논리적으로 비교분석하여 답변과 구매 링크를 작성합니다.</p>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100/30 space-y-3">
                    <h4 className="font-bold text-xs text-indigo-800 uppercase tracking-wider">추천 Tip 💡</h4>
                    <p className="text-xs text-indigo-950/80 leading-relaxed">
                      챗봇 답변 하단에 생성되는 <strong>"추천 도서 카드"</strong>를 클릭해 보세요! 즉시 책 상세 정보가 팝업되어, 모달 창에서 YES24의 공식 도서 구매 상세페이지로 즉각 이동할 수 있습니다.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Global Bestsellers Footer */}
          <footer className="bg-white border-t border-slate-200 rounded-2xl py-6 text-center text-xs text-slate-400 shadow-xs" id="app-footer">
            <p>© 2026 Bestseller Intelligence Studio. Powered by Google AI Studio Gemini RAG Engine.</p>
            <p className="mt-1 text-[10px] text-slate-300">All book names, rankings, and details remain intellectual properties of their respective publishers.</p>
          </footer>
        </div>
      </main>

      {/* Synchronized Global Modal Backdrop for Chat Recommended books */}
      {selectedBook && activeTab !== "catalog" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" id="global-book-modal">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-100 relative flex flex-col"
          >
            {/* Modal Cover Gradient */}
            <div className={`h-40 bg-gradient-to-br ${getBookCoverGradient(selectedBook.id)} p-6 text-white flex flex-col justify-between relative`}>
              <button
                onClick={() => setSelectedBook(null)}
                className="p-1.5 rounded-full bg-black/25 text-white hover:bg-black/40 absolute top-4 right-4 cursor-pointer transition-colors"
                id="close-global-modal-button"
              >
                <XButton />
              </button>
              <span className="bg-white/20 backdrop-blur-md text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider w-max">
                {selectedBook.category}
              </span>
              <div>
                <span className="text-xs text-white/70 font-mono block mb-0.5">Bestseller Rank #{selectedBook.rank}</span>
                <h3 className="text-xl font-bold leading-tight drop-shadow-xs">{selectedBook.title}</h3>
              </div>
              <div className="absolute top-0 left-0 w-1.5 h-full bg-white/10"></div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 flex-1">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 px-4 bg-slate-50 rounded-xl text-xs text-slate-600 font-medium">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">저자</span>
                  <span className="text-slate-800">{selectedBook.author}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">출판사</span>
                  <span className="text-slate-800">{selectedBook.publisher}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">출간일</span>
                  <span className="text-slate-800">{selectedBook.publishDate}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">판매지수</span>
                  <span className="text-indigo-600 font-bold">{selectedBook.salesIndex.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-800">책 상세 소개</h4>
                <div
                  className="text-sm text-slate-600 leading-relaxed max-h-56 overflow-y-auto pr-2"
                  dangerouslySetInnerHTML={{ __html: selectedBook.description }}
                ></div>
              </div>

              <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-baseline space-x-3">
                  <span className="text-xs text-slate-400">판매 가격 :</span>
                  <div>
                    <span className="text-xl font-bold text-slate-800">
                      {selectedBook.price.toLocaleString()}원
                    </span>
                    {selectedBook.discountRate > 0 && (
                      <span className="text-xs font-semibold text-rose-500 ml-2">
                        ({selectedBook.discountRate}% 할인)
                      </span>
                    )}
                  </div>
                </div>

                <a
                  href={selectedBook.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-indigo-700 transition-all cursor-pointer shadow-xs text-center"
                >
                  예스24 구매 상세페이지
                  <BookOpen className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// Inline mini helper components to keep file cleaner and self-contained
function XButton() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}

function getBookCoverGradient(id: number) {
  const gradients = [
    "from-slate-800 to-indigo-950",
    "from-indigo-900 to-slate-900",
    "from-emerald-950 to-slate-900",
    "from-stone-900 to-violet-950",
    "from-neutral-900 to-blue-950",
    "from-teal-950 to-neutral-950",
    "from-amber-950 to-slate-900",
    "from-rose-950 to-slate-950",
  ];
  return gradients[id % gradients.length];
}
