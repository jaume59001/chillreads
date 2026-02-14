import AsyncStorage from '@react-native-async-storage/async-storage';

export const BOOKS_STORAGE_KEY = 'chillreads.books.v1';

export type Book = {
  id: string;
  title: string;
  pagesRead: number;
  createdAt: number;
  updatedAt: number;
};

const normalizeBook = (raw: unknown): Book | null => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const book = raw as Partial<Book>;
  if (!book.id || typeof book.id !== 'string') {
    return null;
  }

  if (!book.title || typeof book.title !== 'string') {
    return null;
  }

  const pagesRead = typeof book.pagesRead === 'number' && Number.isFinite(book.pagesRead)
    ? Math.max(0, Math.floor(book.pagesRead))
    : 0;

  const createdAt = typeof book.createdAt === 'number' && Number.isFinite(book.createdAt)
    ? book.createdAt
    : Date.now();
  const updatedAt = typeof book.updatedAt === 'number' && Number.isFinite(book.updatedAt)
    ? book.updatedAt
    : createdAt;

  return {
    id: book.id,
    title: book.title.trim(),
    pagesRead,
    createdAt,
    updatedAt,
  };
};

export const loadBooks = async (): Promise<Book[]> => {
  try {
    const stored = await AsyncStorage.getItem(BOOKS_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(normalizeBook)
      .filter((book): book is Book => Boolean(book))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (error) {
    console.warn('Failed to load books', error);
    return [];
  }
};

export const saveBooks = async (books: Book[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
  } catch (error) {
    console.warn('Failed to save books', error);
  }
};
