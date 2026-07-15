import { useMemo } from "react";
import { Book } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { BookOpen, Star, TrendingUp, Percent, Award, Landmark } from "lucide-react";
import { motion } from "motion/react";

interface DashboardProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
}

const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#64748b"];

export default function Dashboard({ books, onSelectBook }: DashboardProps) {
  // 1. KPI Statistics Calculations
  const stats = useMemo(() => {
    if (!books.length) return { total: 0, avgRating: 0, topSales: null, avgDiscount: 0 };

    const total = books.length;
    const avgRating = books.reduce((sum, b) => sum + b.rating, 0) / total;
    const avgDiscount = books.reduce((sum, b) => sum + b.discountRate, 0) / total;

    // Find highest sales index book
    const topSales = [...books].sort((a, b) => b.salesIndex - a.salesIndex)[0];

    return {
      total,
      avgRating: parseFloat(avgRating.toFixed(2)),
      topSales,
      avgDiscount: parseFloat(avgDiscount.toFixed(1)),
    };
  }, [books]);

  // 2. Data processing for Category Chart
  const categoryData = useMemo(() => {
    const map: Record<string, { count: number; totalSales: number }> = {};
    books.forEach((b) => {
      const cat = b.category || "기타";
      if (!map[cat]) {
        map[cat] = { count: 0, totalSales: 0 };
      }
      map[cat].count += 1;
      map[cat].totalSales += b.salesIndex;
    });

    return Object.entries(map).map(([name, val]) => ({
      name,
      count: val.count,
      avgSalesIndex: Math.round(val.totalSales / val.count),
    }));
  }, [books]);

  // 3. Data processing for Rating Pie Chart
  const ratingData = useMemo(() => {
    const ratings = {
      "10.0 만점": 0,
      "9.8 ~ 9.9점": 0,
      "9.5 ~ 9.7점": 0,
      "9.4점 이하": 0,
    };

    books.forEach((b) => {
      if (b.rating === 10) ratings["10.0 만점"] += 1;
      else if (b.rating >= 9.8) ratings["9.8 ~ 9.9점"] += 1;
      else if (b.rating >= 9.5) ratings["9.5 ~ 9.7점"] += 1;
      else ratings["9.4점 이하"] += 1;
    });

    return Object.entries(ratings).map(([name, value]) => ({ name, value }));
  }, [books]);

  // 4. Top 5 Best Sellers
  const topFiveBooks = useMemo(() => {
    return [...books]
      .sort((a, b) => b.salesIndex - a.salesIndex)
      .slice(0, 5)
      .map((b) => ({
        name: b.title.length > 15 ? b.title.slice(0, 15) + "..." : b.title,
        salesIndex: b.salesIndex,
        rawBook: b,
      }));
  }, [books]);

  // 5. Publisher Distribution
  const publisherData = useMemo(() => {
    const map: Record<string, number> = {};
    books.forEach((b) => {
      // Split and cleanse publisher string
      const pub = b.publisher.split(" ")[0];
      map[pub] = (map[pub] || 0) + 1;
    });

    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);
  }, [books]);

  return (
    <div className="space-y-8" id="dashboard-container">
      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4 hover:border-indigo-100 transition-colors"
          id="stat-total-books"
        >
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">총 도서 수</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.total}권</h3>
            <p className="text-xs text-slate-400 mt-1">베스트셀러 엄선 카탈로그</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4 hover:border-emerald-100 transition-colors"
          id="stat-avg-rating"
        >
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Star className="w-6 h-6 fill-current" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">평균 도서 평점</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.avgRating} / 10</h3>
            <p className="text-xs text-emerald-500 mt-1">최고 수준의 독자 만족도</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4 hover:border-amber-100 transition-colors"
          id="stat-top-seller"
        >
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">최고 인기 도서</p>
            <h3 className="text-base font-bold text-slate-800 truncate" title={stats.topSales?.title}>
              {stats.topSales?.title}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              판매지수: <span className="font-semibold text-slate-600">{stats.topSales?.salesIndex.toLocaleString()}</span>
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4 hover:border-violet-100 transition-colors"
          id="stat-avg-discount"
        >
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">평균 할인율</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.avgDiscount}%</h3>
            <p className="text-xs text-slate-400 mt-1">스마트 합리적 혜택 적용</p>
          </div>
        </motion.div>
      </div>

      {/* Charts Grid - First Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Count & Popularity Analysis */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
          id="chart-category-analysis"
        >
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              카테고리별 비중 및 평균 판매지수
            </h4>
            <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">장르별 분석</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" orientation="left" stroke="#818cf8" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}
                  formatter={(value: any, name: string) => {
                    if (name === "도서 수") return [`${value}권`, name];
                    return [`${value.toLocaleString()}`, "평균 판매지수"];
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="left" dataKey="count" name="도서 수" fill="#818cf8" radius={[4, 4, 0, 0]} barSize={25} />
                <Bar yAxisId="right" dataKey="avgSalesIndex" name="평균 판매지수" fill="#34d399" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Top 5 Bestsellers */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
          id="chart-top-five"
        >
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              최고 인기 도서 TOP 5 (판매지수 기준)
            </h4>
            <span className="text-xs text-amber-500 bg-amber-50 px-2.5 py-1 rounded-full font-semibold">인기 순위</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topFiveBooks}
                layout="vertical"
                margin={{ top: 10, right: 10, left: 30, bottom: 0 }}
                onClick={(data: any) => {
                  if (data && data.activePayload && data.activePayload[0]) {
                    onSelectBook(data.activePayload[0].payload.rawBook);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={100} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}
                  formatter={(value: any) => [`${value.toLocaleString()}`, "판매지수"]}
                />
                <Bar dataKey="salesIndex" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20}>
                  {topFiveBooks.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="cursor-pointer hover:opacity-80 transition-opacity" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Charts Grid - Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Rating Satisfaction Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-1"
          id="chart-rating-dist"
        >
          <h4 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Star className="w-5 h-5 text-emerald-500 fill-current" />
            독자 만족 평점대별 분포
          </h4>
          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ratingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {ratingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}
                  formatter={(value: any) => [`${value}권`, "수량"]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <p className="text-3xl font-extrabold text-slate-800">{books.length}</p>
              <p className="text-xs text-slate-400">총 엄선 도서</p>
            </div>
          </div>
          {/* Custom Legends */}
          <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
            {ratingData.map((entry, index) => (
              <div key={entry.name} className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="text-slate-600 font-medium">{entry.name}</span>
                <span className="text-slate-400 ml-auto">({entry.value}권)</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Publisher Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-1"
          id="chart-publisher-dist"
        >
          <h4 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-indigo-500" />
            주요 출판사 점유 분포 (Top 7)
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={publisherData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}
                  formatter={(value: any) => [`${value}권`, "등록 도서"]}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={25}>
                  {publisherData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-slate-400 mt-2">
            골든래빗, 한빛미디어, 이지스퍼블리싱 등의 비중이 두드러집니다.
          </p>
        </motion.div>

        {/* Dynamic Insight Note */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-xs lg:col-span-1 flex flex-col justify-between"
          id="bestseller-insight-box"
        >
          <div>
            <div className="flex items-center space-x-2 text-indigo-300 mb-4 bg-indigo-500/20 px-3 py-1.5 rounded-lg w-max">
              <Award className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">주요 인사이트 리포트</span>
            </div>
            <h4 className="text-lg font-bold mb-3">AI & 코딩 생태계의 비약적 도약</h4>
            <div className="space-y-3.5 text-slate-300 text-xs leading-relaxed">
              <p>
                ✓ <strong>클로드 코드(Claude Code)</strong>와 <strong>바이브 코딩(Vibe Coding)</strong>이 개발 트렌드의 중심축으로 떠오르며, 비전공자용 입문서의 비중이 비약적으로 증가했습니다.
              </p>
              <p>
                ✓ 교사 및 교육 현장을 겨냥한 에듀테크 도구(캔바, 패들렛, 제미나이 등)가 베스트셀러 순위권의 한 축을 견고하게 차지하고 있습니다.
              </p>
              <p>
                ✓ 평점 <strong>9.8점 이상 도서가 80% 이상</strong>을 차지하여 독자들의 평점 만족도가 매우 높게 상향 평준화되어 있습니다.
              </p>
            </div>
          </div>
          <div className="pt-4 border-t border-indigo-800 mt-4 text-[10px] text-indigo-300/80 font-mono">
            Generated by Antigravity AI Book Dashboard
          </div>
        </motion.div>
      </div>
    </div>
  );
}
