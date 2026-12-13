import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Instagram, Youtube, Linkedin, Github, Search, Sparkle } from 'lucide-react';

export type Post = { _id: string; title: string; subtitle?: string; category: string; cover?: string; content: string; published: boolean; views: number; createdAt: string };
export const CATS: [string, string][] = [['Reflections', 'reflections'], ['Travel', 'travel'], ['Technology', 'technology'], ['Journal', 'journal']];
export const api = axios.create({ baseURL: import.meta.env.API_URL, });
console.log('API BASE URL:', api.defaults.baseURL);
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });


export function usePosts() {
  const [posts, set] = useState<Post[]>([]);

  useEffect(() => {
    api.get('/posts')
      .then(r => {
        const data = r.data;

        // Support both plain arrays and wrapped API responses
        const result = Array.isArray(data)
          ? data
          : Array.isArray(data?.posts)
            ? data.posts
            : Array.isArray(data?.data)
              ? data.data
              : [];

        set(result);
      })
      .catch(error => {
        console.error('Failed to fetch posts:', error);
        set([]);
      });
  }, []);

  return posts;
}

export const info = (p: Post) => `${new Date(p.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })} • ${Math.max(1, Math.ceil(p.content.split(/\s+/).length / 200))} min read`;
export const bg = (url?: string) => url ? { backgroundImage: `url("${url}"), linear-gradient(160deg,#e9cdbb,#4d4a48)` } : undefined;
export const Brand = () => <Link to="/" className="flex items-center gap-3 font-serif text-xl"><Sparkle size={22} />The Curious Human</Link>;
export const Socials = () => (
  <div className="flex gap-4">{([[Instagram, 'instagram.com/akshaykviit023'], [Linkedin, 'linkedin.com/in/akshay-girish-b12726264/'], [Github, 'github.com/Akshaykviit023']] as const).map(([Icon, n]) =>
    <a key={n} href={`https://www.${n}`} aria-label={n}><Icon size={20} /></a>)}</div>
);
export function Nav() {
  const cls = ({ isActive }: { isActive: boolean }) => `py-1 border-b ${isActive ? 'border-ink' : 'border-transparent'}`;
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-line">
      <Brand />
      <nav className="flex items-center gap-8 text-sm">
        <NavLink to="/" end className={cls}>Home</NavLink><NavLink to="/articles" className={cls}>Articles</NavLink>
        <details className="relative"><summary className="cursor-pointer">Categories</summary>
          <div className="absolute z-10 w-48 bg-paper border border-line p-3 grid gap-2">{CATS.map(([c]) => <a key={c} href={`/articles?category=${c}`}>{c}</a>)}</div>
        </details>
        <NavLink to="/about" className={cls}>About</NavLink>
      </nav>
      <div className="flex items-center gap-5"><Link to="/articles" aria-label="Search"><Search size={20} /></Link><a href="/#subscribe" className="btn">Subscribe</a></div>
    </header>
  );
}
export const Footer = () => (
  <footer className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 border-t border-line text-sm">
    <Brand /><div className="flex gap-8"><Link to="/about">About</Link><Link to="/admin">Owner login</Link></div><Socials />
  </footer>
);
