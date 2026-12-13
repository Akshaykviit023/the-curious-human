import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { Nav, Footer } from './lib';
import { Home, Articles, Article, About } from './pages';
import Admin from './admin';
import './index.css';

const Site = () => <div className="max-w-6xl mx-auto border-x border-line"><Nav /><Outlet /><Footer /></div>;
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Routes>
      <Route element={<Site />}>
        <Route path="/" element={<Home />} /><Route path="/articles" element={<Articles />} />
        <Route path="/post/:id" element={<Article />} /><Route path="/about" element={<About />} />
      </Route>
      <Route path="/admin" element={<Admin />} />
    </Routes>
  </BrowserRouter>
);
