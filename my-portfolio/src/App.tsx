import TopBar from './components/TopBar';
import ShaderBackground from './components/ShaderBackground';
import { Hero } from './components/ui/hero-1';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Learning from './components/Learning';
import Now from './components/Now';
import GitHubContributions from './components/GitHubContributions';
import Contact from './components/Contact';
import ChatWidget from './components/chat/ChatWidget';
import { useJameletChat } from './hooks/useJameletChat';
import { profile } from '../shared/portfolio';
import './App.css';

function App() {
  const jamelet = useJameletChat();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-border focus:bg-bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-light"
      >
        Skip to content
      </a>
      <div className="relative min-h-screen">
        <ShaderBackground />
        <TopBar />
        <main id="main-content" className="relative z-10 flex-1 overflow-x-hidden">
          <Hero
            eyebrow="Welcome to my portfolio"
            title="JAMES CARL ENQUIG"
            subtitle={`${profile.education} · Aspiring Junior Web Developer`}
            ctaLabel="Get In Touch"
            ctaHref="#contact"
          />
          <About />
          <Skills />
          <Projects />
          <Learning />
          <Now />
          <GitHubContributions />
          <Contact />
        </main>
      </div>

      {/* Phase 3: floating Jamelet companion */}
      <ChatWidget controller={jamelet} />
    </>
  );
}

export default App;
