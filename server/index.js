import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import clean from 'sanitize-html';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import cors from 'cors';



const { MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD_HASH, PORT = 4000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET || !ADMIN_EMAIL || !ADMIN_PASSWORD_HASH) throw new Error('Fill in your environment variables (see .env.example)');

const Post = mongoose.model('Post', new mongoose.Schema({
  title: { type: String, required: true }, subtitle: String, category: String, cover: String,
  content: String, published: Boolean, views: { type: Number, default: 0 },
}, { timestamps: true }));
const Subscriber = mongoose.model('Subscriber', new mongoose.Schema({ email: { type: String, unique: true, match: /^\S+@\S+\.\S+$/ } }));

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(cors({
  origin: 'https://the-curious-human-five.vercel.app'
}));

const isOwner = req => { try { jwt.verify(req.headers.authorization?.slice(7), JWT_SECRET); return true; } catch { return false; } };
const owner = (req, res, next) => isOwner(req) ? next() : res.status(401).json({ error: 'Please log in' });
const limit = rateLimit({ windowMs: 15 * 60000, limit: 10 });
const fields = b => ({
  title: b.title, subtitle: b.subtitle, category: b.category, cover: b.cover, published: !!b.published,
  content: clean(b.content || '', { allowedTags: [...clean.defaults.allowedTags, 'img', 'h1', 'h2', 's'] }),
});

app.post('/api/login', limit, async (req, res) => {
  const { email, password } = req.body;
  const ok = email === ADMIN_EMAIL && await bcrypt.compare(String(password), ADMIN_PASSWORD_HASH);
  if (!ok) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: jwt.sign({ role: 'owner' }, JWT_SECRET, { expiresIn: '7d' }) });
});
app.get('/api/posts', async (req, res) => res.json(await Post.find(isOwner(req) ? {} : { published: true }).sort('-createdAt')));
app.get('/api/posts/:id', async (req, res) => {
  const mine = isOwner(req);
  const post = mongoose.isValidObjectId(req.params.id) && await Post.findOneAndUpdate(
    { _id: req.params.id, ...(!mine && { published: true }) }, { $inc: { views: mine ? 0 : 1 } }, { new: true, timestamps: false });
  post ? res.json(post) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/posts', owner, async (req, res) => res.json(await Post.create(fields(req.body))));
app.put('/api/posts/:id', owner, async (req, res) => res.json(await Post.findByIdAndUpdate(req.params.id, fields(req.body), { new: true, runValidators: true })));
app.delete('/api/posts/:id', owner, async (req, res) => { await Post.findByIdAndDelete(req.params.id); res.json({}); });
app.post('/api/upload', owner, multer({ limits: { fileSize: 10e6 } }).single('file'), (req, res, next) => {
  cloudinary.uploader.upload_stream({ folder: 'journal' }, (err, r) => err ? next(err) : res.json({ url: r.secure_url })).end(req.file.buffer);
});
app.post('/api/subscribe', limit, async (req, res) => {
  await Subscriber.updateOne({ email: String(req.body.email) }, {}, { upsert: true, runValidators: true });
  res.json({});
});
app.get('/api/subscribers/count', owner, async (req, res) => res.json({ count: await Subscriber.countDocuments() }));

// const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
// app.use(express.static(dist));
// app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }));

await mongoose.connect(MONGODB_URI);
app.listen(PORT, () => console.log(`Running on ${PORT}`));
