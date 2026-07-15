import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { BOOKS_DATA } from "./src/data/books.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI on the server side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper function to search/filter books based on keywords for RAG
function getRelevantBooks(query: string, maxResults = 8) {
  const q = query.toLowerCase().trim();
  if (!q) return BOOKS_DATA.slice(0, maxResults);

  // Score each book based on matches in title, description, category, author, publisher
  const scored = BOOKS_DATA.map((book) => {
    let score = 0;
    if (book.title.toLowerCase().includes(q)) score += 10;
    if (book.category.toLowerCase().includes(q)) score += 8;
    if (book.description.toLowerCase().includes(q)) score += 5;
    if (book.author.toLowerCase().includes(q)) score += 4;
    if (book.publisher.toLowerCase().includes(q)) score += 3;

    // Split query into words for additional matching
    const words = q.split(/\s+/);
    words.forEach((word) => {
      if (word.length > 1) {
        if (book.title.toLowerCase().includes(word)) score += 3;
        if (book.description.toLowerCase().includes(word)) score += 1.5;
        if (book.category.toLowerCase().includes(word)) score += 2;
      }
    });

    return { book, score };
  });

  // Filter out zero-score books if there are any matches, otherwise return top popular books
  const filtered = scored.filter((item) => item.score > 0);
  const results = filtered.length > 0 ? filtered : scored;

  // Sort by score first, then by salesIndex (popularity)
  results.sort((a, b) => b.score - a.score || b.book.salesIndex - a.book.salesIndex);

  return results.slice(0, maxResults).map((item) => item.book);
}

// 1. API route to fetch all books (Dashboard data)
app.get("/api/books", (req, res) => {
  try {
    res.json({ success: true, books: BOOKS_DATA });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. API route to handle RAG Chatbot recommendations
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }

    // Retrieve relevant books context
    const relevantBooks = getRelevantBooks(message, 6);

    // Format context for LLM
    const contextText = relevantBooks
      .map((b, idx) => {
        return `[도서 #${idx + 1}]
제목: ${b.title}
순위: ${b.rank}위
저자: ${b.author}
출판사: ${b.publisher}
출간일: ${b.publishDate}
카테고리: ${b.category}
가격: ${b.price.toLocaleString()}원 (정가: ${b.originalPrice.toLocaleString()}원, 할인율: ${b.discountRate}%)
평점: ${b.rating}점 (리뷰수: ${b.reviews}개)
판매지수: ${b.salesIndex.toLocaleString()}
설명: ${b.description}
링크: ${b.link}
`;
      })
      .join("\n\n");

    const systemInstruction = `당신은 대한민국 베스트셀러 도서 정보를 추천하고 분석하는 전문 북 큐레이터 RAG 에이전트입니다.
제공된 [도서 데이터베이스 콘텍스트]만을 절대적인 사실로 바탕으로 사용자의 질문에 귀 기울여서 가장 유용하고 어울리는 도서를 비교, 추천하고 설명해 주세요.

[답변 작성 시 필수 준수 사항]
1. 도서 데이터베이스에 존재하지 않는 책은 절대 거짓으로 지어내지 마세요.
2. 도서를 추천할 때, 책의 정확한 정보(제목, 순위, 평점, 판매지수, 가격, 카테고리, 저자 등)를 언급해 신뢰성을 높여주세요.
3. 추천하는 이유를 책의 '설명'과 사용자의 관심사를 엮어서 친절하고 전문적으로 서술해 주세요.
4. 마지막에는 책의 구매 링크 (상세페이지링크)를 "[예스24 상세페이지](${relevantBooks[0]?.link || "https://www.yes24.com"})" 같은 형태의 마크다운 링크로 함께 제공해 주어 사용자가 원하면 바로 찾아볼 수 있도록 하세요.
5. 마크다운 형식(글머리 기호, 볼드체, 테이블 등)을 사용하여 구조적이고 아름다운 가독성 높은 한국어 답변을 구성해 주세요.
`;

    // Map history to format standard for GenAI
    // history format: Array<{ role: 'user' | 'model', text: string }>
    const contents = [];
    if (history && Array.isArray(history)) {
      for (const turn of history) {
        contents.push({
          role: turn.role,
          parts: [{ text: turn.text }],
        });
      }
    }

    // Push the current user query along with the fetched books context
    const userPrompt = `[도서 데이터베이스 콘텍스트]
${contextText}

[사용자의 질문]
${message}
`;

    contents.push({
      role: "user",
      parts: [{ text: userPrompt }],
    });

    // Call Gemini 3.5 Flash server-side (as recommended by the gemini-api skill for general text)
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "죄송합니다. 추천 답변을 생성하지 못했습니다.";

    res.json({
      success: true,
      reply: reply,
      recommendedBooks: relevantBooks,
    });
  } catch (error: any) {
    console.error("Gemini RAG Chat Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Setup Vite Dev server middleware or static directory serve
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
    console.log(`[Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
