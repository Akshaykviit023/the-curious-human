import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, bg, info, usePosts, CATS, Post, Socials } from './lib';

const Cards = ({ posts }: { posts: Post[] }) => (
  <div className="grid md:grid-cols-3 gap-6">{posts.map(p => (
    <Link to={`/post/${p._id}`} key={p._id} className="group rise">
      <div className="relative h-44 overflow-hidden rounded-md">
        <div className="photo h-full transition duration-700 group-hover:scale-105" style={bg(p.cover)} />
        <span className="absolute bottom-2 left-2 rounded-full bg-paper px-3 py-1 text-xs">{p.category}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
      <p className="font-serif">{p.subtitle}</p><small className="text-stone-500">{info(p)}</small>
    </Link>))}
  </div>
);

export function Home() {
  const posts = usePosts().filter(p => p.published);
  const [note, setNote] = useState('');
  async function subscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try { await api.post('/subscribe', { email: new FormData(e.currentTarget).get('email') }); setNote('You’re on the list.'); }
    catch { setNote('Could not subscribe. Check the address and try again.'); }
  }
  return (
    <>
      <section className="photo min-h-[460px] flex items-center px-10" style={bg('/images/hero.jpg')}>
        <div className="rise max-w-md font-serif text-paper">
          <i>Explore. Reflect. Belong.</i>
          <h1 className="my-4 text-5xl leading-[1.05]">A journey through thoughts, places and possibilities.</h1>
          <p className="mb-6">A personal space for ideas, stories, and the beautiful chaos of life.</p>
          {posts[0] && <Link className="btn font-sans" to={`/post/${posts[0]._id}`}>Read Latest →</Link>}
        </div>
      </section>
      <section className="p-10">
        <div className="flex items-center gap-4 mb-6"><h2 className="font-serif text-2xl">Latest Articles</h2><hr className="flex-1 border-line" /><Link to="/articles" className="text-sm">View all →</Link></div>
        {posts.length ? <Cards posts={posts.slice(0, 3)} /> : <p>No stories published yet.</p>}
      </section>
      <section id="subscribe" className="grid md:grid-cols-[2fr_3fr]">
        <blockquote className="p-12 font-serif italic text-2xl">“Not all who wander are lost.”</blockquote>
        <form onSubmit={subscribe} className="photo p-8 text-white text-center" style={{ backgroundImage: 'linear-gradient(#0007,#0007),url(/images/forest.jpg)' }}>
          <h2 className="text-xl font-semibold">Stay in the loop</h2><p className="text-sm mb-3">Get new stories, ideas and updates.</p>
          <div className="flex gap-2"><input name="email" type="email" required placeholder="Your email address" className="input text-ink !bg-white" /><button className="btn">Subscribe</button></div>
          <p role="status">{note}</p>
        </form>
      </section>
      <section className="p-5">
        <h2 className="font-serif text-2xl mb-4">Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">{CATS.map(([name, slug]) => (
          <Link key={slug} to={`/articles?category=${name}`} className="photo h-24 rounded-md flex items-end p-3 text-white text-sm font-semibold transition hover:-translate-y-1" style={{ backgroundImage: `linear-gradient(transparent,#000a),url(/images/${slug}.jpg),linear-gradient(#a89b96,#4d4a48)` }}>{name}</Link>))}
        </div>
      </section>
    </>
  );
}

export function Articles() {
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const cat = params.get('category');
  const list = usePosts().filter(p => p.published && (!cat || p.category === cat) && `${p.title} ${p.subtitle}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="p-10 min-h-[60vh]">
      <h1 className="font-serif text-4xl mb-4">{cat || 'Articles'}</h1>
      <input className="input max-w-sm mb-8" placeholder="Search stories" value={q} onChange={e => setQ(e.target.value)} />
      <Cards posts={list} />
    </section>
  );
}

const Author = () => (
  <div className="text-center border border-line rounded-md p-5">
    <h3 className="font-serif text-lg">About the Author</h3>
    <div className="photo size-24 rounded-full mx-auto my-4" style={bg('/images/author.PNG')} />
    <b className="font-serif">August Grey</b>
    <p className="text-sm my-3">A curious mind exploring ideas, places, creativity, and the human experience. Writing, capturing moments, and finding stories in the little things.

Always learning, always wondering..</p>
    <div className="flex justify-center"><Socials /></div>
  </div>
);
export const About = () => <section className="max-w-sm mx-auto p-10 min-h-[60vh]"><Author /></section>;

export function Article() {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>();
  const all = usePosts();
  useEffect(() => { setPost(undefined); scrollTo(0, 0); api.get<Post>(`/posts/${id}`).then(r => setPost(r.data)).catch(() => setPost(null)); }, [id]);
  if (!post) return <p className="p-10 min-h-[60vh]">{post === null ? 'This story isn’t available.' : 'Loading…'}</p>;
  const doc = new DOMParser().parseFromString(post.content, 'text/html');
  const heads = [...doc.querySelectorAll('h2')].map((h, i) => { h.id = `s${i}`; return h.textContent; });
  return (
    <div className="grid lg:grid-cols-[1fr_260px]">
      <article className="rise border-r border-line">
        <div className="photo h-80" style={bg(post.cover)} />
        <div className="px-12 py-5 border-b border-line">
          <span className="rounded-full bg-line px-3 py-1 text-xs">{post.category}</span>
          <h1 className="font-serif text-4xl mt-3">{post.title}</h1>
          <p className="font-serif italic text-lg my-2">{post.subtitle}</p><small>{info(post)} • By August Grey</small>
        </div>
        <div className="grid md:grid-cols-[180px_1fr] gap-6 px-6 py-4">
          <nav className="text-sm"><b>Table of Contents</b>{heads.map((h, i) => <a key={i} href={`#s${i}`} className="block mt-2 font-serif">{h}</a>)}</nav>
          <div className="prose min-w-0" dangerouslySetInnerHTML={{ __html: doc.body.innerHTML }} />
        </div>
      </article>
      <aside className="p-3">
        <Author />
        <h3 className="font-serif text-lg my-4">Related Articles</h3>
        {all.filter(p => p.published && p._id !== post._id).sort(p => p.category === post.category ? -1 : 1).slice(0, 2).map(p => (
          <Link key={p._id} to={`/post/${p._id}`} className="flex gap-3 mb-3 text-sm"><div className="photo size-14 rounded shrink-0" style={bg(p.cover)} />{p.title}</Link>))}
      </aside>
    </div>
  );
}
