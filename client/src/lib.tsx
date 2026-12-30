
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Instagram,
  Linkedin,
  Github,
  Search,
  Sparkle
} from 'lucide-react';

export type Post = {
  _id: string;
  title: string;
  subtitle?: string;
  category: string;
  cover?: string;
  content: string;
  published: boolean;
  views: number;
  createdAt: string;
};

export const CATS: [string, string][] = [
  ['Reflections', 'reflections'],
  ['Travel', 'travel'],
  ['Technology', 'technology'],
  ['Journal', 'journal']
];

// API configuration
const API_URL = import.meta.env.API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 60000
});

// Attach admin token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});


// Optimise Cloudinary images and use AVIF for local images
export const optimizedImage = (
  url?: string,
  width = 1000
): string => {
  if (!url) return '';

  // Cloudinary images: automatic format and quality
  if (url.includes('res.cloudinary.com')) {
    return url.replace(
      '/upload/',
      `/upload/f_auto,q_auto,w_${width},c_limit/`
    );
  }

  // Local images: change JPG/PNG extensions to AVIF
  return url.replace(/\.(jpe?g|png)$/i, '.avif');
};


export const responsiveImage = (url?: string) => {
  if (!url) return undefined;

  return {
    src: optimizedImage(url, 800),
    srcSet: `
      ${optimizedImage(url, 400)} 400w,
      ${optimizedImage(url, 800)} 800w,
      ${optimizedImage(url, 1200)} 1200w
    `
  };
};


// Fetch posts
export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    let active = true;

    const fetchPosts = async () => {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const response = await api.get('/posts');
          const data = response.data;

          const result = Array.isArray(data)
            ? data
            : Array.isArray(data?.posts)
              ? data.posts
              : Array.isArray(data?.data)
                ? data.data
                : [];

          if (active) setPosts(result);
          return;
        } catch (error) {
          console.error(`Fetch posts attempt ${attempt} failed:`, error);

          if (attempt === 2) {
            if (active) setPosts([]);
            return;
          }

          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    };

    fetchPosts();

    return () => {
      active = false;
    };
  }, []);

  return posts;
}

// Article information
export const info = (post: Post) => {
  const words = (post.content || '')
    .replace(/<[^>]*>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const readingTime = Math.max(1, Math.ceil(words / 200));

  return `${new Date(post.createdAt).toLocaleDateString(
    'en-US',
    { dateStyle: 'medium' }
  )} • ${readingTime} min read`;
};

// Existing background helper
export const bg = (url?: string) =>
  url
    ? {
        backgroundImage: `url("${url}"), linear-gradient(160deg,#e9cdbb,#4d4a48)`
      }
    : undefined;

// Branding
export const Brand = () => (
  <Link
    to="/"
    className="flex items-center gap-3 font-serif text-xl"
  >
    <Sparkle size={22} />
    The Curious Human
  </Link>
);

// Social links
export const Socials = () => (
  <div className="flex gap-4">
    {([
      [Instagram, 'instagram.com/akshaykviit023'],
      [Linkedin, 'linkedin.com/in/akshay-girish-b12726264/'],
      [Github, 'github.com/Akshaykviit023']
    ] as const).map(([Icon, url]) => (
      <a
        key={url}
        href={`https://www.${url}`}
        aria-label={url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon size={20} />
      </a>
    ))}
  </div>
);

// Navigation
export function Nav() {
  const cls = ({ isActive }: { isActive: boolean }) =>
    `py-1 border-b ${
      isActive ? 'border-ink' : 'border-transparent'
    }`;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-line">
      <Brand />

      <nav className="flex items-center gap-8 text-sm">
        <NavLink to="/" end className={cls}>
          Home
        </NavLink>

        <NavLink to="/articles" className={cls}>
          Articles
        </NavLink>

        <details className="relative">
          <summary className="cursor-pointer">
            Categories
          </summary>

          <div className="absolute z-10 w-48 bg-paper border border-line p-3 grid gap-2">
            {CATS.map(([category]) => (
              <a
                key={category}
                href={`/articles?category=${category}`}
              >
                {category}
              </a>
            ))}
          </div>
        </details>

        <NavLink to="/about" className={cls}>
          About
        </NavLink>
      </nav>

      <div className="flex items-center gap-5">
        <Link to="/articles" aria-label="Search">
          <Search size={20} />
        </Link>

        <a href="/#subscribe" className="btn">
          Subscribe
        </a>
      </div>
    </header>
  );
}

// Footer
export const Footer = () => (
  <footer className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 border-t border-line text-sm">
    <Brand />

    <div className="flex gap-8">
      <Link to="/about">About</Link>
      <Link to="/admin">Owner login</Link>
    </div>

    <Socials />
  </footer>
);
