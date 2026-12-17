import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import { books, ME, people } from './mock';
import type { Category } from '@/theme';

export type ReviewComment = {
  id: string;
  author: string;
  time: string;
  initials: string;
  tone: Category;
  text: string;
};

export type ReviewPost = {
  id: string;
  authorId: keyof typeof people;
  authorName?: string;
  role: string;
  time: string;
  bookId: keyof typeof books;
  rating: number;
  ratingLabel: string;
  headline: string;
  excerpt: string;
  themes: string[];
  hasSpoilers?: boolean;
  likes: number;
  comments: ReviewComment[];
  feed: 'pour-toi' | 'abonnements' | 'both';
};

const INITIAL_REVIEWS: ReviewPost[] = [
  {
    id: 'post-1',
    authorId: 'yassine',
    role: 'Lecteur de SF',
    time: 'il y a 2 h',
    bookId: 'chanson-douce',
    rating: 4,
    ratingLabel: '4/5',
    headline: "Le malaise s'installe dès la première phrase",
    excerpt:
      'Un thriller domestique glaçant. Slimani installe le malaise dès la première phrase et ne lâche plus le lecteur jusqu’à la dernière page.',
    themes: ['Psychologie', 'Roman contemporain'],
    likes: 128,
    comments: [
      {
        id: 'c1',
        author: 'Imane K.',
        time: '12 min',
        initials: 'IK',
        tone: 'psycho',
        text: "Exactement ça ! Cette première page m'a glacée, je n'ai pas pu m'arrêter.",
      },
      {
        id: 'c2',
        author: 'Karim O.',
        time: '35 min',
        initials: 'KO',
        tone: 'sf',
        text: "Tu l'as lu en combien de temps ? Je suis à la moitié et je n'ose plus le lâcher.",
      },
    ],
    feed: 'both',
  },
  {
    id: 'post-2',
    authorId: 'imane',
    role: 'Club Plumes du Maghreb',
    time: 'il y a 3 h',
    bookId: 'pain-nu',
    rating: 5,
    ratingLabel: '5/5',
    headline: 'Une écriture brute et inoubliable',
    excerpt:
      'Une écriture brute, sincère et sans détour. Choukri raconte Tanger et la survie avec une humanité qui reste longtemps après avoir fermé le livre.',
    themes: ['Classiques', 'Littérature maghrébine'],
    likes: 94,
    comments: [
      {
        id: 'c3',
        author: 'Nora D.',
        time: '1 h',
        initials: 'ND',
        tone: 'perso',
        text: 'Un chef-d’œuvre absolu. Je le relis chaque année.',
      },
    ],
    feed: 'both',
  },
  {
    id: 'post-3',
    authorId: 'karim',
    role: 'Les Nuits de la SF',
    time: 'il y a 5 h',
    bookId: 'fondation',
    rating: 5,
    ratingLabel: '4,5/5',
    headline: 'La politique galactique comme partie d’échecs',
    excerpt:
      'Asimov transforme la politique galactique en partie d’échecs passionnante. Chaque nouvelle crise de la psychohistoire donne envie d’enchaîner le chapitre suivant.',
    themes: ['Science-fiction', 'Classiques'],
    likes: 76,
    comments: [],
    feed: 'pour-toi',
  },
  {
    id: 'post-4',
    authorId: 'nora',
    role: 'Philo du dimanche',
    time: 'il y a 6 h',
    bookId: 'monde-sophie',
    rating: 5,
    ratingLabel: '4,5/5',
    headline: 'Apprendre la philosophie comme un roman policier',
    excerpt:
      'La meilleure porte d’entrée vers l’histoire de la philosophie. On apprend sans jamais sentir le poids d’un manuel, porté par le mystère des lettres.',
    themes: ['Philosophie', 'Roman'],
    likes: 63,
    comments: [],
    feed: 'both',
  },
  {
    id: 'post-5',
    authorId: 'omar',
    role: 'Classiques à voix haute',
    time: 'hier',
    bookId: 'etranger',
    rating: 5,
    ratingLabel: '5/5',
    headline: 'L’absurde lumineux de Camus',
    excerpt:
      'Relu dix ans plus tard : les phrases courtes de Camus frappent encore plus fort. L’absurde n’a jamais été aussi lumineux et dérangeant à la fois.',
    themes: ['Classiques', 'Philosophie'],
    likes: 112,
    comments: [],
    feed: 'pour-toi',
  },
  {
    id: 'post-6',
    authorId: 'lina',
    role: 'Psycho et lecture',
    time: 'hier',
    bookId: 'systeme-1-2',
    rating: 4,
    ratingLabel: '4/5',
    headline: 'Comprendre nos biais au quotidien',
    excerpt:
      'Impossible de prendre une décision de la même façon après avoir lu Kahneman. Les chapitres sur les biais cognitifs méritent d’être annotés page par page.',
    themes: ['Psychologie', 'Essai'],
    likes: 85,
    comments: [],
    feed: 'abonnements',
  },
];

type AddReviewInput = {
  bookId: string;
  rating: number;
  excerpt: string;
  themes: string[];
  hasSpoilers: boolean;
  authorName?: string;
};

type ReviewsState = {
  reviews: ReviewPost[];
  likedIds: string[];
  bookmarkedIds: string[];
  addReview: (input: AddReviewInput) => ReviewPost;
  toggleLike: (reviewId: string) => void;
  toggleBookmark: (reviewId: string) => void;
  addComment: (reviewId: string, comment: Omit<ReviewComment, 'id' | 'time'>) => void;
};

const ReviewsContext = createContext<ReviewsState | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<ReviewPost[]>(INITIAL_REVIEWS);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  const value = useMemo<ReviewsState>(
    () => ({
      reviews,
      likedIds,
      bookmarkedIds,
      addReview: ({ bookId, rating, excerpt, themes, hasSpoilers, authorName }) => {
        const book = books[bookId] ?? books['pain-nu'];
        const created: ReviewPost = {
          id: `post-${Date.now()}`,
          authorId: ME,
          authorName,
          role: 'Lectrice Warak',
          time: "à l'instant",
          bookId: book.id,
          rating,
          ratingLabel: `${rating}/5`,
          headline: `Mon avis sur ${book.title}`,
          excerpt: excerpt.trim(),
          themes: themes.length > 0 ? themes : ['Lecture'],
          hasSpoilers,
          likes: 0,
          comments: [],
          feed: 'both',
        };
        setReviews((prev) => [created, ...prev]);
        return created;
      },
      toggleLike: (id) =>
        setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      toggleBookmark: (id) =>
        setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      addComment: (reviewId, comment) => {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId
              ? {
                  ...r,
                  comments: [
                    ...r.comments,
                    { ...comment, id: `c-${Date.now()}`, time: "À l'instant" },
                  ],
                }
              : r,
          ),
        );
      },
    }),
    [reviews, likedIds, bookmarkedIds],
  );

  return <ReviewsContext value={value}>{children}</ReviewsContext>;
}

export function useReviews() {
  const ctx = use(ReviewsContext);
  if (!ctx) throw new Error('useReviews doit être utilisé sous <ReviewsProvider>.');
  return ctx;
}
