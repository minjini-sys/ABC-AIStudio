export interface Book {
  id: number;
  rank: number;
  title: string;
  author: string;
  publisher: string;
  publishDate: string;
  price: number;
  originalPrice: number;
  discountRate: number;
  rating: number;
  reviews: number;
  salesIndex: number;
  link: string;
  description: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
  recommendedBooks?: Book[];
}

export interface FilterState {
  searchQuery: string;
  category: string;
  minRating: number;
  sortBy: "rank" | "rating" | "salesIndex" | "discount";
}
