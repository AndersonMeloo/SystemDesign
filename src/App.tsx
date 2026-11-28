import { useEffect } from 'react';
import { SettingsButton } from './components/Settings';
import { findModule } from './data/modules';
import { useRoute } from './lib/router';
import { settingsStore } from './lib/store';
import { ChallengePage } from './pages/ChallengePage';
import { Home } from './pages/Home';
import { LessonPage } from './pages/LessonPage';
import { ModulePage } from './pages/ModulePage';
import { Icon } from './viz/kit';

function ThemeToggle() {
  const { theme } = settingsStore.use();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button className="icon-btn" onClick={() => settingsStore.set({ theme: next })}
      aria-label={`Mudar para tema ${next === 'light' ? 'claro' : 'escuro'}`} title={next === 'light' ? 'Tema claro' : 'Tema escuro'}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
    </button>
  );
}

export function App() {
  const r = useRoute();
  const { theme } = settingsStore.use();
  const m = r[0] === 'm' ? findModule(r[1]) : undefined;

  useEffect(() => {
    if (theme === 'light') document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
  }, [theme]);

  let page = <Home />;
  if (m && r[2] === 'l' && r[3]) page = <LessonPage m={m} lessonId={r[3]} />;
  else if (m && r[2] === 'desafio') page = <ChallengePage m={m} />;
  else if (m) page = <ModulePage m={m} />;

  return (
    <>
      <div className="bg-grid" aria-hidden />
      <nav className="topbar">
        <a href="#/" className="brand mono"><span className="brand-dot" /> System Design</a>
        <div className="topbar-actions">
          <ThemeToggle />
          <SettingsButton />
        </div>
      </nav>
      <main key={r.join('/')}>{page}</main>
      <footer className="footer">
        Desenvolvido por{' '}
        <a href="https://www.andersonrmelo.com.br" target="_blank" rel="noopener noreferrer">Anderson Melo</a>
      </footer>
    </>
  );
}
