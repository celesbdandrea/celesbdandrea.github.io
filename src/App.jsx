import { ToastProvider } from './components/Toast.jsx';
import { ScrollProgress, Nav, Aprende, Recursos, About, Footer } from './components/Sections.jsx';
// Hero anterior (placas de texto): importá { Hero } desde Sections.jsx y usalo en lugar de <HeroStory />.
import HeroStory from './components/HeroStory.jsx';
import Dolores from './components/Dolores.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  return (
    <ToastProvider>
      <ScrollProgress />
      <Nav />
      <main>
        <HeroStory />
        <About />
        <Aprende />
        <Recursos />
        <Dolores />
        <Contact />
      </main>
      <Footer />
    </ToastProvider>
  );
}
