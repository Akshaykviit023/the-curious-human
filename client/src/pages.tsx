import { FormEvent, useEffect, useState, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, bg, info, usePosts, CATS, Post, Socials, optimizedImage } from './lib';

const Cards = ({ posts }: { posts: Post[] }) => (
  <div className="grid md:grid-cols-3 gap-6">
    {posts.map(p => (
      <Link
        to={`/post/${p._id}`}
        key={p._id}
        className="group rise"
      >
        <div className="relative aspect-video overflow-hidden rounded-md bg-stone-200">
          {p.cover && (
            <img
              src={optimizedImage(p.cover, 600)}
              srcSet={
                p.cover.includes('res.cloudinary.com')
                  ? `
                    ${optimizedImage(p.cover, 400)} 400w,
                    ${optimizedImage(p.cover, 600)} 600w,
                    ${optimizedImage(p.cover, 900)} 900w
                  `
                  : undefined
              }
              sizes="(max-width: 768px) 100vw, 33vw"
              alt={p.title}
              loading="lazy"
              decoding="async"
              width="600"
              height="338"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          )}

          <span className="absolute bottom-2 left-2 rounded-full bg-paper px-3 py-1 text-xs">
            {p.category}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold">
          {p.title}
        </h3>

        <p className="font-serif">{p.subtitle}</p>
        <small className="text-stone-500">{info(p)}</small>
      </Link>
    ))}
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
      <section className="relative isolate min-h-[460px] flex items-center px-10 overflow-hidden bg-stone-800">

  <img
    src="/images/hero.avif"
    alt=""
    aria-hidden="true"
    fetchPriority="high"
    loading="eager"
    decoding="async"
    width="1600"
    height="900"
    className="absolute inset-0 -z-10 h-full w-full object-cover"
  />

  <div className="absolute inset-0 -z-10 bg-black/25" />

  <div className="rise max-w-md font-serif text-paper">
    <i>Explore. Reflect. Belong.</i>

    <h1 className="my-4 text-5xl leading-[1.05]">
      A journey through thoughts, places and possibilities.
    </h1>

    <p className="mb-6">
      A personal space for ideas, stories, and the beautiful chaos of life.
    </p>

    {posts[0] && (
      <Link
        className="btn font-sans"
        to={`/post/${posts[0]._id}`}
      >
        Read Latest →
      </Link>
    )}
  </div>
</section>
      <section className="p-10">
        <div className="flex items-center gap-4 mb-6"><h2 className="font-serif text-2xl">Latest Articles</h2><hr className="flex-1 border-line" /><Link to="/articles" className="text-sm">View all →</Link></div>
        {posts.length ? <Cards posts={posts.slice(0, 3)} /> : <p>No stories published yet.</p>}
      </section>
      <section id="subscribe" className="grid md:grid-cols-[2fr_3fr]">
        <blockquote className="p-12 font-serif italic text-2xl">“Not all who wander are lost.”</blockquote>
        <form onSubmit={subscribe} className="photo p-8 text-white text-center" style={{ backgroundImage: 'linear-gradient(#0007,#0007),url(/images/forest.avif)' }}>
          <h2 className="text-xl font-semibold">Stay in the loop</h2><p className="text-sm mb-3">Get new stories, ideas and updates.</p>
          <div className="flex gap-2"><input name="email" type="email" required placeholder="Your email address" className="input text-ink !bg-white" /><button className="btn">Subscribe</button></div>
          <p role="status">{note}</p>
        </form>
      </section>
      <section className="p-5">
        <h2 className="font-serif text-2xl mb-4">Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
  {CATS.map(([name, slug]) => (
    <Link
      key={slug}
      to={`/articles?category=${name}`}
      className="relative isolate overflow-hidden photo h-24 rounded-md flex items-end p-3 text-white text-sm font-semibold transition hover:-translate-y-1"
    >
      <img
        src={`/images/${slug}.avif`}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        width="400"
        height="200"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 to-transparent" />

      {name}
    </Link>
  ))}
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
    <img
  src="/images/author.avif"
  alt="August Grey"
  loading="lazy"
  decoding="async"
  width="96"
  height="96"
  className="size-24 rounded-full object-cover mx-auto my-4"
/>
    <b className="font-serif">August Grey</b>
    <p className="text-sm my-3">A curious mind exploring ideas, places, creativity, and the human experience. Writing, capturing moments, and finding stories in the little things.

Always learning, always wondering..</p>
    <div className="flex justify-center"><Socials /></div>
  </div>
);
export const About = () => <section className="max-w-sm mx-auto p-10 min-h-[60vh]"><Author /></section>;


export function Article() {
  const { id } = useParams();

  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const all = usePosts();

  // Fetch individual article
  useEffect(() => {
    let active = true;

    setPost(undefined);
    window.scrollTo(0, 0);

    api.get<Post>(`/posts/${id}`)
      .then(r => {
        if (active) setPost(r.data);
      })
      .catch(() => {
        if (active) setPost(null);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Parse article HTML and generate table of contents
  const { html, heads } = useMemo(() => {
    if (!post) {
      return { html: '', heads: [] as string[] };
    }

    const doc = new DOMParser().parseFromString(
      post.content || '',
      'text/html'
    );

    // Optimise embedded article images
    doc.querySelectorAll('img').forEach(img => {
      const original = img.getAttribute('src');

      if (original) {
        img.setAttribute(
          'src',
          optimizedImage(original, 1000)
        );

        if (original.includes('res.cloudinary.com')) {
          img.setAttribute(
            'srcset',
            [
              `${optimizedImage(original, 500)} 500w`,
              `${optimizedImage(original, 800)} 800w`,
              `${optimizedImage(original, 1200)} 1200w`
            ].join(', ')
          );

          img.setAttribute(
            'sizes',
            '(max-width: 768px) 100vw, 800px'
          );
        }
      }

      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    });

    const headings = [
      ...doc.querySelectorAll('h2')
    ].map((heading, index) => {
      heading.id = `s${index}`;
      return heading.textContent || '';
    });

    return {
      html: doc.body.innerHTML,
      heads: headings
    };
  }, [post]);

  // Loading state
  if (post === undefined) {
    return <p className="p-10 min-h-[60vh]">Loading article…</p>;
  }

  // Error state
  if (post === null) {
    return (
      <p className="p-10 min-h-[60vh]">
        This story isn’t available.
      </p>
    );
  }

  // Related articles
  const related = all
    .filter(p => p.published && p._id !== post._id)
    .sort((a, b) =>
      Number(b.category === post.category) -
      Number(a.category === post.category)
    )
    .slice(0, 2);

  return (
    <div className="grid lg:grid-cols-[1fr_260px]">

      <article className="rise border-r border-line">

        {/* Article cover */}
        <div className="relative h-80 overflow-hidden bg-stone-200">
          {post.cover && (
            <img
              src={optimizedImage(post.cover, 1200)}
              alt={post.title}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              width="1200"
              height="600"
              className="h-full w-full object-cover"
            />
          )}
        </div>

        {/* Article heading */}
        <div className="px-12 py-5 border-b border-line">
          <span className="rounded-full bg-line px-3 py-1 text-xs">
            {post.category}
          </span>

          <h1 className="font-serif text-4xl mt-3">
            {post.title}
          </h1>

          <p className="font-serif italic text-lg my-2">
            {post.subtitle}
          </p>

          <small>
            {info(post)} • By August Grey
          </small>
        </div>

        {/* Article content */}
        <div className="grid md:grid-cols-[180px_1fr] gap-6 px-6 py-4">

          {/* Table of contents */}
          <nav className="text-sm">
            <b>Table of Contents</b>

            {heads.map((heading, index) => (
              <a
                key={index}
                href={`#s${index}`}
                className="block mt-2 font-serif"
              >
                {heading}
              </a>
            ))}
          </nav>

          {/* Article HTML */}
          <div
            className="prose min-w-0"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </article>

      {/* Sidebar */}
      <aside className="p-3">
        <Author />

        <h3 className="font-serif text-lg my-4">
          Related Articles
        </h3>

        {related.map(p => (
          <Link
            key={p._id}
            to={`/post/${p._id}`}
            className="flex gap-3 mb-3 text-sm"
          >
            {p.cover && (
              <img
                src={optimizedImage(p.cover, 150)}
                alt=""
                loading="lazy"
                decoding="async"
                width="56"
                height="56"
                className="size-14 rounded shrink-0 object-cover"
              />
            )}

            {p.title}
          </Link>
        ))}
      </aside>
    </div>
  );
}

