import { FormEvent, useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { api, bg, info, CATS, Post } from './lib';

const upload = async (file: File) => { const f = new FormData(); f.append('file', file); return (await api.post<{ url: string }>('/upload', f)).data.url; };
const blank = { title: '', subtitle: '', category: 'Journal', cover: '', content: '' };
type Draft = typeof blank & { _id?: string };

function Write({ start, done }: { start: Draft; done: () => void }) {
  const [d, setD] = useState(start);
  const [note, setNote] = useState('');
  const editor = useEditor({ extensions: [StarterKit, Image], content: start.content, editorProps: { attributes: { class: 'prose min-h-72 input' } } });
  const image = async (file: File | undefined, use: (url: string) => void) => {
    if (!file) return;
    setNote('Uploading…');
    try { use(await upload(file)); setNote(''); } catch { setNote('Upload failed. Use an image under 10 MB and check Cloudinary settings.'); }
  };
  async function save(published: boolean) {
    const body = { ...d, content: editor!.getHTML(), published };
    try { await (d._id ? api.put(`/posts/${d._id}`, body) : api.post('/posts', body)); done(); }
    catch { setNote('Could not save. Add a title, or log in again. Your text is still here.'); }
  }
  const c = () => editor!.chain().focus();
  const tools: [string, () => void][] = [['B', () => c().toggleBold().run()], ['I', () => c().toggleItalic().run()], ['H2', () => c().toggleHeading({ level: 2 }).run()], ['• List', () => c().toggleBulletList().run()], ['1. List', () => c().toggleOrderedList().run()], ['Quote', () => c().toggleBlockquote().run()]];
  return (
    <div className="grid gap-3 max-w-3xl">
      <h1 className="text-xl font-semibold">{d._id ? 'Edit Post' : 'Write a New Post'}</h1>
      <input className="input" placeholder="Title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} />
      <input className="input" placeholder="Subtitle" value={d.subtitle} onChange={e => setD({ ...d, subtitle: e.target.value })} />
      <select className="input" value={d.category} onChange={e => setD({ ...d, category: e.target.value })}>{CATS.map(([n]) => <option key={n}>{n}</option>)}</select>
      <label className="text-sm">Cover image <input type="file" accept="image/*" onChange={e => image(e.target.files?.[0], cover => setD(x => ({ ...x, cover })))} /></label>
      {d.cover && <div className="photo h-32 w-56 rounded" style={bg(d.cover)} />}
      <div className="flex flex-wrap gap-2 text-sm">
        {tools.map(([n, run]) => <button key={n} className="border border-line rounded px-3 py-1" onClick={run}>{n}</button>)}
        <label className="border border-line rounded px-3 py-1 cursor-pointer">Image<input hidden type="file" accept="image/*" onChange={e => image(e.target.files?.[0], src => c().setImage({ src }).run())} /></label>
      </div>
      <EditorContent editor={editor} />
      <p role="status">{note}</p>
      <div className="flex justify-end gap-2"><button onClick={done}>Cancel</button><button className="input !w-auto" onClick={() => save(false)}>Save Draft</button><button className="btn" onClick={() => save(true)}>Publish Post</button></div>
    </div>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [posts, setPosts] = useState<Post[]>([]);
  const [subs, setSubs] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const logout = () => { localStorage.removeItem('token'); setAuthed(false); };
  const load = () => Promise.all([api.get('/posts'), api.get('/subscribers/count')])
    .then(([p, s]) => { setPosts(p.data); setSubs(s.data.count); }).catch(e => e.response?.status === 401 && logout());
  useEffect(() => { if (authed) load(); }, [authed]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try { const r = await api.post('/login', Object.fromEntries(new FormData(e.currentTarget))); localStorage.setItem('token', r.data.token); setAuthed(true); }
    catch (err: any) { setError(err.response?.data?.error || 'Could not log in. Try again later.'); }
  }
  if (!authed) return (
    <form onSubmit={login} className="max-w-xs mx-auto py-32 grid gap-3">
      <h1 className="font-serif text-3xl">Owner login</h1>
      <input className="input" name="email" type="email" placeholder="Email" required />
      <input className="input" name="password" type="password" placeholder="Password" required />
      <button className="btn">Log in</button><p role="alert">{error}</p>
    </form>
  );
  return (
    <div className="grid md:grid-cols-[180px_1fr] min-h-screen">
      <aside className="bg-[#1c1e22] text-white p-5 flex md:flex-col gap-4 text-sm">
        <a href="/">✦ View site</a><button className="text-left" onClick={() => setDraft(null)}>Dashboard</button>
        <button className="text-left" onClick={() => setDraft(blank)}>New post</button><button className="text-left md:mt-auto" onClick={logout}>Logout</button>
      </aside>
      <main className="p-6">
        {draft ? <Write key={draft._id || 'new'} start={draft} done={() => { setDraft(null); load(); }} /> : (
          <>
            <h1 className="text-xl font-semibold mb-4">Dashboard</h1>
            <div className="grid grid-cols-3 gap-3 mb-6">{([['Total Posts', posts.length], ['Total Views', posts.reduce((n, p) => n + p.views, 0)], ['Subscribers', subs]] as const).map(([l, v]) =>
              <div key={l} className="border border-line rounded-md p-4 text-sm">{l}<b className="block text-2xl">{v}</b></div>)}</div>
            <h2 className="font-semibold mb-2">Recent Posts</h2>
            {posts.map(p => (
              <div key={p._id} className="flex items-center gap-3 py-2 border-b border-line text-sm">
                <div className="photo w-14 h-10 rounded" style={bg(p.cover)} />
                <div className="flex-1"><b>{p.title}</b><br />{info(p)} • {p.published ? 'Published' : 'Draft'}</div>
                <button onClick={() => setDraft({ ...blank, ...p })}>Edit</button>
                <button onClick={async () => { if (confirm(`Delete “${p.title}”?`)) { await api.delete(`/posts/${p._id}`); load(); } }}>Delete</button>
              </div>))}
          </>
        )}
      </main>
    </div>
  );
}
