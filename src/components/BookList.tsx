import { useState, useMemo } from "react";
import { Book, FilterState } from "../types";
import { Search, Star, MessageSquare, ExternalLink, Calendar, X, Filter, SlidersHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BookListProps {
  books: Book[];
  selectedBook: Book | null;
  onSelectBook: (book: Book | null) => void;
}

// Generate an elegant procedural gradient background for book covers
function getBookGradient(id: number) {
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

export default function BookList({ books, selectedBook, onSelectBook }: BookListProps) {
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    category: "전체",
    minRating: 0,
    sortBy: "rank",
  });

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Available unique categories extracted dynamically
  const categories = useMemo(() => {
    const list = new Set(books.map((b) => b.category));
    return ["전체", ...Array.from(list)];
  }, [books]);

  // Filter and sort the books list
  const filteredBooks = useMemo(() => {
    let result = [...books];

    // Search Query filter (title, author, description, publisher)
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.publisher.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (filters.category !== "전체") {
      result = result.filter((b) => b.category === filters.category);
    }

    // Rating filter
    if (filters.minRating > 0) {
      result = result.filter((b) => b.rating >= filters.minRating);
    }

    // Sorting
    result.sort((a, b) => {
      if (filters.sortBy === "rank") {
        return a.rank - b.rank; // 1st rank is top
      }
      if (filters.sortBy === "rating") {
        return b.rating - a.rating || a.rank - b.rank;
      }
      if (filters.sortBy === "salesIndex") {
        return b.salesIndex - a.salesIndex;
      }
      if (filters.sortBy === "discount") {
        return b.discountRate - a.discountRate;
      }
      return 0;
    });

    return result;
  }, [books, filters]);

  const handleCategoryClick = (category: string) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="booklist-root">
      {/* Sidebar Filter for Desktop */}
      <div className="hidden lg:block lg:col-span-1 space-y-6" id="desktop-filters">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 sticky top-6">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 pb-4 border-b border-slate-200">
            <Filter className="w-4 h-4 text-indigo-500" />
            도서 필터 옵션
          </h3>

          {/* Search Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500">도서 검색</label>
            <div className="relative">
              <input
                type="text"
                value={filters.searchQuery}
                onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="제목, 저자, 내용 검색..."
                className="w-full bg-slate-50 text-slate-800 text-sm pl-10 pr-4 py-2.5 rounded-xl border border-transparent focus:border-indigo-400 focus:bg-white outline-hidden transition-all placeholder:text-slate-400"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Sort Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500">정렬 기준</label>
            <select
              value={filters.sortBy}
              onChange={(e: any) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
              className="w-full bg-slate-50 text-slate-700 text-sm px-4 py-2.5 rounded-xl border border-transparent focus:border-indigo-400 focus:bg-white outline-hidden transition-all cursor-pointer"
            >
              <option value="rank">인기 순위순 (베스트셀러)</option>
              <option value="salesIndex">판매지수 높은순</option>
              <option value="rating">독자 평점 높은순</option>
              <option value="discount">할인율 높은순</option>
            </select>
          </div>

          {/* Rating Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-slate-500">최소 독자 평점</label>
              <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                {filters.minRating === 0 ? "모든 평점" : `★ ${filters.minRating}점 이상`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={filters.minRating}
              onChange={(e) => setFilters((prev) => ({ ...prev, minRating: parseFloat(e.target.value) }))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0점</span>
              <span>9.0점</span>
              <span>9.5점</span>
              <span>10점</span>
            </div>
          </div>

          {/* Reset Filters button */}
          {(filters.searchQuery || filters.category !== "전체" || filters.minRating > 0 || filters.sortBy !== "rank") && (
            <button
              onClick={() =>
                setFilters({
                  searchQuery: "",
                  category: "전체",
                  minRating: 0,
                  sortBy: "rank",
                })
              }
              className="w-full text-center text-xs text-indigo-600 font-semibold bg-indigo-50 hover:bg-indigo-100/80 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              필터 초기화
            </button>
          )}
        </div>
      </div>

      {/* Books Display Area (Top Categories Tag + Books Grid) */}
      <div className="col-span-1 lg:col-span-3 space-y-6" id="books-display">
        {/* Categories Bar (Scrollable tags) */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none" id="categories-bar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all cursor-pointer ${
                filters.category === cat
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden p-2 rounded-full bg-white text-slate-600 border border-slate-200 ml-auto cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Filters active label list */}
        <div className="flex items-center justify-between text-xs text-slate-400">
          <p>
            검색 결과: <span className="font-semibold text-slate-700">{filteredBooks.length}</span>개의 엄선 도서
          </p>
          <p className="font-mono">Current Sort: {filters.sortBy.toUpperCase()}</p>
        </div>

        {/* Books Grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredBooks.map((book) => (
                <motion.div
                  layout
                  key={book.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => onSelectBook(book)}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col group h-full"
                >
                  {/* Procedural Book Cover Cover Preview */}
                  <div className={`h-48 bg-gradient-to-br ${getBookGradient(book.id)} p-5 text-white flex flex-col justify-between relative`}>
                    <div className="flex justify-between items-start">
                      <span className="bg-white/20 backdrop-blur-md text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                        {book.category}
                      </span>
                      <span className="text-3xl font-extrabold tracking-tight opacity-40 font-mono">
                        #{String(book.rank).padStart(2, "0")}
                      </span>
                    </div>
                    <div>
                      <h5 className="font-bold text-base leading-snug line-clamp-2 drop-shadow-sm group-hover:text-indigo-200 transition-colors">
                        {book.title}
                      </h5>
                      <p className="text-[11px] text-white/70 mt-1 truncate">{book.author}</p>
                    </div>
                    {/* Visual Spine Highlight */}
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-white/10"></div>
                  </div>

                  {/* Book Metadata */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1">
                        <span className="text-xs text-slate-400 truncate max-w-[120px]" title={book.publisher}>
                          {book.publisher}
                        </span>
                        <span className="text-slate-300 text-[10px]">•</span>
                        <span className="text-[10px] text-slate-400 font-mono">{book.publishDate}</span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                        {book.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      {/* Pricing block */}
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-sm font-bold text-slate-800">
                            {book.price.toLocaleString()}원
                          </span>
                          {book.discountRate > 0 && (
                            <span className="text-[10px] font-semibold text-rose-500">
                              {book.discountRate}%
                            </span>
                          )}
                        </div>
                        {book.discountRate > 0 && (
                          <span className="text-[10px] text-slate-400 line-through block">
                            {book.originalPrice.toLocaleString()}원
                          </span>
                        )}
                      </div>

                      {/* Ratings and Reviews */}
                      <div className="text-right space-y-0.5">
                        <div className="flex items-center justify-end text-amber-500 space-x-0.5">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="text-xs font-bold text-slate-800">{book.rating}</span>
                        </div>
                        <div className="flex items-center justify-end text-[10px] text-slate-400 space-x-1">
                          <MessageSquare className="w-3 h-3" />
                          <span>{book.reviews}개 리뷰</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white py-16 px-4 text-center rounded-2xl border border-slate-200 shadow-sm" id="no-books-found">
            <Search className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">검색 조건에 맞는 도서가 없습니다.</p>
            <p className="text-xs text-slate-400 mt-1">다른 검색어 또는 필터 기준을 적용해 보세요.</p>
          </div>
        )}
      </div>

      {/* Book Detail Overlay Modal */}
      <AnimatePresence>
        {selectedBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" id="book-detail-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 relative flex flex-col"
            >
              {/* Cover Gradient Banner in Modal */}
              <div className={`h-40 bg-gradient-to-br ${getBookGradient(selectedBook.id)} p-6 text-white flex flex-col justify-between relative`}>
                <button
                  onClick={() => onSelectBook(null)}
                  className="p-1.5 rounded-full bg-black/25 text-white hover:bg-black/40 absolute top-4 right-4 cursor-pointer transition-colors"
                  id="close-modal-button"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="bg-white/20 backdrop-blur-md text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider w-max">
                  {selectedBook.category}
                </span>
                <div>
                  <span className="text-xs text-white/70 font-mono block mb-0.5">Bestseller Rank #{selectedBook.rank}</span>
                  <h3 className="text-xl font-bold leading-tight drop-shadow-xs">{selectedBook.title}</h3>
                </div>
                {/* Visual Spine Highlight */}
                <div className="absolute top-0 left-0 w-1.5 h-full bg-white/10"></div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 flex-1">
                {/* Metas Row */}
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
                    <span className="text-slate-800 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {selectedBook.publishDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-1">판매지수</span>
                    <span className="text-indigo-600 font-bold">{selectedBook.salesIndex.toLocaleString()}</span>
                  </div>
                </div>

                {/* Main Content Details */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-800">책 상세 소개</h4>
                  {/* Clean format for raw CSV content including HTML tags */}
                  <div
                    className="text-sm text-slate-600 leading-relaxed max-h-56 overflow-y-auto pr-2"
                    dangerouslySetInnerHTML={{ __html: selectedBook.description }}
                  ></div>
                </div>

                {/* Footer Pricing & Links */}
                <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* Pricing Details */}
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
                      {selectedBook.discountRate > 0 && (
                        <span className="text-xs text-slate-400 line-through block mt-0.5">
                          정가: {selectedBook.originalPrice.toLocaleString()}원
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Outbound detail buy link */}
                  <a
                    href={selectedBook.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-indigo-700 transition-all cursor-pointer shadow-xs text-center"
                  >
                    예스24 구매 상세페이지
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Filter Sheet */}
      <AnimatePresence>
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end" id="mobile-filter-modal">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFilterOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            ></motion.div>

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="bg-white w-80 h-full relative z-10 p-6 flex flex-col space-y-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-indigo-500" />
                  도서 필터 옵션
                </h3>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-full text-slate-400 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Inputs */}
              <div className="space-y-5 flex-1">
                {/* Search */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-500">도서 검색</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={filters.searchQuery}
                      onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
                      placeholder="제목, 저자, 내용 검색..."
                      className="w-full bg-slate-50 text-slate-800 text-sm pl-10 pr-4 py-2.5 rounded-xl border border-transparent focus:border-indigo-400 focus:bg-white outline-hidden transition-all"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                {/* Sort */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-500">정렬 기준</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e: any) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
                    className="w-full bg-slate-50 text-slate-700 text-sm px-4 py-2.5 rounded-xl border border-transparent focus:border-indigo-400 focus:bg-white outline-hidden transition-all cursor-pointer"
                  >
                    <option value="rank">인기 순위순</option>
                    <option value="salesIndex">판매지수 높은순</option>
                    <option value="rating">독자 평점 높은순</option>
                    <option value="discount">할인율 높은순</option>
                  </select>
                </div>

                {/* Rating */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-500">최소 독자 평점</label>
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {filters.minRating === 0 ? "모든 평점" : `★ ${filters.minRating}점 이상`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.1"
                    value={filters.minRating}
                    onChange={(e) => setFilters((prev) => ({ ...prev, minRating: parseFloat(e.target.value) }))}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              </div>

              {/* Reset on Mobile */}
              <button
                onClick={() => {
                  setFilters({
                    searchQuery: "",
                    category: "전체",
                    minRating: 0,
                    sortBy: "rank",
                  });
                  setIsMobileFilterOpen(false);
                }}
                className="w-full text-center text-xs text-indigo-600 font-semibold bg-indigo-50 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                필터 초기화
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
