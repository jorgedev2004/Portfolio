import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Eraser,
  Mail,
  Menu,
  Moon,
  Pencil,
  Sun,
  X,
} from 'lucide-react';
import {
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILLS,
  type ProjectCategory,
} from './data/portfolio';
import {
  Scene3D,
  type PortfolioSection,
  type ProjectFilter,
} from './components/Scene3D';
import { Reveal, ScrollProgress } from './components/MotionEffects';
import { ProjectPreview } from './components/ProjectPreview';

function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  frontend: 'Front-end',
  backend: 'Back-end',
  bi: 'BI & Dados',
};

const FILTER_OPTIONS: Array<{ id: ProjectFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'frontend', label: 'Front-end' },
  { id: 'backend', label: 'Back-end' },
  { id: 'bi', label: 'BI & Dados' },
];

const NAV_ITEMS: Array<{ label: string; href: string; id: PortfolioSection }> = [
  { label: 'Sobre', href: '#sobre', id: 'sobre' },
  { label: 'Experiência', href: '#experiencia', id: 'experiencia' },
  { label: 'Projetos', href: '#projetos', id: 'projetos' },
  { label: 'Stack', href: '#tecnologias', id: 'tecnologias' },
  { label: 'Contato', href: '#contato', id: 'contato' },
];

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('portfolio-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('all');
  const [activeSection, setActiveSection] = useState<PortfolioSection>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [clearSignal, setClearSignal] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');

    try {
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignora caso o navegador bloqueie localStorage
    }
  }, [isDark]);

  // Permite sair do modo desenho pressionando Esc
  useEffect(() => {
    if (!drawMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawMode(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawMode]);

  // Sincroniza menu com a seção visível
  useEffect(() => {
    const ids: PortfolioSection[] = [
      'inicio',
      'sobre',
      'experiencia',
      'projetos',
      'tecnologias',
      'contato',
    ];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as PortfolioSection);
        }
      },
      { threshold: [0.2, 0.45, 0.7], rootMargin: '-15% 0px -25% 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filteredProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeFilter);

  const countFor = (filter: ProjectFilter) =>
    filter === 'all'
      ? PROJECTS.length
      : PROJECTS.filter((p) => p.category === filter).length;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.links.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.links.email}`;
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)] transition-colors duration-300">
      <ScrollProgress />

      {/* LAPISEIRA TÉCNICA 3D + LINHA DE ESBOÇO */}
      <Scene3D
        isDark={isDark}
        activeSection={activeSection}
        activeFilter={activeFilter}
        drawMode={drawMode}
        clearSignal={clearSignal}
      />

      {/* CONTROLE DISCRETO DO MODO RABISCAR (CANTO INFERIOR DIREITO) */}
      <div className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 sm:flex">
        {drawMode && (
          <button
            type="button"
            onClick={() => setClearSignal((c) => c + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/95 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] shadow-sm backdrop-blur-md transition hover:border-[var(--accent)] hover:text-[var(--ink)]"
          >
            <Eraser className="h-3.5 w-3.5" />
            Limpar
          </button>
        )}
        <button
          type="button"
          onClick={() => setDrawMode((prev) => !prev)}
          title="Ativar modo desenho com a lapiseira 3D (Esc para sair)"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium shadow-sm backdrop-blur-md transition ${
            drawMode
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
              : 'border-[var(--line-strong)] bg-[var(--surface)]/95 text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
          }`}
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>{drawMode ? 'Concluir' : 'Rabiscar'}</span>
        </button>
      </div>

      <div className="relative z-10">
        {/* CABEÇALHO EDITORIAL */}
        <header
          className="sticky top-0 z-50 border-b border-[var(--line)] backdrop-blur-md transition-colors duration-300"
          style={{ backgroundColor: 'var(--header-bg)' }}
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <a
              href="#inicio"
              className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ink)]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-[var(--accent)] font-mono-tech text-[11px] font-medium text-[var(--accent-text)]">
                {PROFILE.shortTag}
              </span>
              <span>{PROFILE.brand}</span>
            </a>

            {/* Navegação Desktop */}
            <nav className="hidden items-center gap-7 md:flex">
              {NAV_ITEMS.map((item) => {
                const isCurrent = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    className={`relative text-sm transition-colors ${
                      isCurrent
                        ? 'font-medium text-[var(--accent)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <span className="h-4 w-px bg-[var(--line)]" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Escuro</span>
                  </>
                )}
              </button>

              <a
                href={PROFILE.cvUrl}
                download
                className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-text)] transition hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                Currículo
              </a>
            </nav>

            {/* Controles Mobile */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
                className="rounded-full border border-[var(--line-strong)] bg-[var(--surface)] p-2 text-[var(--ink)]"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Abrir menu"
                className="rounded-sm border border-[var(--line)] p-2 text-[var(--ink)]"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav className="border-t border-[var(--line)] bg-[var(--surface)] px-6 py-5 md:hidden">
              <div className="flex flex-col gap-4">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href={PROFILE.cvUrl}
                  download
                  className="mt-1 inline-flex w-fit items-center gap-2 rounded-sm bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-text)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar Currículo (PDF)
                </a>
              </div>
            </nav>
          )}
        </header>

        {/* Margem direita reservada para a lapiseira 3D e a linha de desenho */}
        <main className="mx-auto max-w-5xl px-6 pr-12 sm:pr-16 xl:pr-6">
          {/* ABERTURA / HERO */}
          <section
            id="inicio"
            className="grid min-h-[calc(100vh-70px)] items-center gap-12 py-16 lg:grid-cols-12 lg:py-20"
          >
            <div className="space-y-7 lg:col-span-7">
              <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                {PROFILE.education} · {PROFILE.roleLine}
              </p>

              <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.5rem]">
                {PROFILE.headlineLead}{' '}
                <span className="font-serif-display text-[1.14em] font-normal italic text-[var(--accent)]">
                  {PROFILE.headlineItalic}
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
                {PROFILE.summary}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#projetos"
                  className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--accent-text)] transition hover:bg-[var(--accent-hover)]"
                >
                  Ver projetos
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={PROFILE.cvUrl}
                  download
                  className="inline-flex items-center gap-2 rounded-sm border border-[var(--line-strong)] bg-[var(--surface)]/85 px-5 py-3 text-sm font-medium text-[var(--ink)] backdrop-blur-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Baixar currículo
                  <Download className="h-4 w-4" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-sm text-[var(--ink-secondary)]">
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-b border-transparent pb-0.5 transition hover:border-[var(--accent)] hover:text-[var(--ink)]"
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-b border-transparent pb-0.5 transition hover:border-[var(--accent)] hover:text-[var(--ink)]"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  LinkedIn
                </a>
                <a
                  href={`mailto:${PROFILE.links.email}`}
                  className="inline-flex items-center gap-2 border-b border-transparent pb-0.5 transition hover:border-[var(--accent)] hover:text-[var(--ink)]"
                >
                  <Mail className="h-4 w-4" />
                  E-mail
                </a>
              </div>
            </div>

            {/* Retrato editorial emoldurado */}
            <div className="lg:col-span-5 lg:pl-6">
              <Reveal delay={100}>
                <figure
                  className="mx-auto max-w-xs border border-[var(--line)] bg-[var(--surface)]/92 p-3 backdrop-blur-sm lg:ml-auto lg:mr-0"
                  style={{ boxShadow: 'var(--shadow-frame)' }}
                >
                  <div className="overflow-hidden bg-[var(--surface-muted)]">
                    <img
                      src={PROFILE.photo}
                      alt={`Foto de ${PROFILE.name}`}
                      className="aspect-[4/5] w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between px-1 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                    <span>{PROFILE.name}</span>
                    <span>Portfólio</span>
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </section>

          {/* 01 · SOBRE */}
          <section
            id="sobre"
            className="scroll-mt-20 border-t border-[var(--line)] py-20 lg:py-24"
          >
            <div className="grid gap-10 lg:grid-cols-12">
              <Reveal className="lg:col-span-4">
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  01 /
                </span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
                  Sobre mim
                </h2>
              </Reveal>

              <Reveal delay={80} className="space-y-6 lg:col-span-8">
                <div className="max-w-2xl space-y-5 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {PROFILE.about.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 border-t border-[var(--line)] pt-6 font-mono-tech text-xs text-[var(--ink-secondary)]">
                  <span className="border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5">
                    {PROFILE.education}
                  </span>
                  <span className="border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5">
                    Dados & Programação
                  </span>
                  <span className="border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-[var(--accent)]">
                    Aberto a estágio
                  </span>
                </div>
              </Reveal>
            </div>
          </section>

          {/* 02 · EXPERIÊNCIA */}
          <section
            id="experiencia"
            className="scroll-mt-20 border-t border-[var(--line)] py-20 lg:py-24"
          >
            <div className="grid gap-10 lg:grid-cols-12">
              <Reveal className="lg:col-span-4">
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  02 /
                </span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
                  Experiência
                </h2>
              </Reveal>

              <div className="space-y-10 lg:col-span-8">
                {EXPERIENCES.map((exp, idx) => (
                  <Reveal key={exp.company} delay={idx * 90}>
                    <article className="border-l-2 border-[var(--accent)] bg-[var(--surface)]/85 p-7 backdrop-blur-sm sm:p-8">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-5">
                        <div>
                          <h3 className="text-xl font-semibold text-[var(--ink)]">
                            {exp.role}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-[var(--accent)]">
                            {exp.company}
                          </p>
                        </div>
                        <span className="font-mono-tech text-xs font-medium text-[var(--ink-secondary)]">
                          {exp.period}
                        </span>
                      </div>

                      <p className="mt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {exp.summary}
                      </p>

                      <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[var(--ink)]">
                        {exp.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {exp.techs.map((tech) => (
                          <span
                            key={tech}
                            className="border border-[var(--line)] bg-[var(--surface-muted)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* 03 · PROJETOS */}
          <section
            id="projetos"
            className="scroll-mt-20 border-t border-[var(--line)] py-20 lg:py-24"
          >
            <Reveal className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
              <div>
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  03 /
                </span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
                  Projetos
                </h2>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  Separados por frente: Front-end, Back-end e BI & Dados.
                </p>
              </div>

              {/* Abas limpas sublinhadas */}
              <div
                className="flex flex-wrap gap-5 border-b border-[var(--line)]"
                role="tablist"
                aria-label="Filtrar projetos por área"
              >
                {FILTER_OPTIONS.map((option) => {
                  const isActive = activeFilter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(option.id)}
                      className={`-mb-px cursor-pointer border-b-2 pb-3 text-sm transition ${
                        isActive
                          ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {option.label}
                      <span className="ml-1.5 font-mono-tech text-[11px] opacity-70">
                        ({countFor(option.id)})
                      </span>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* Lista editorial de projetos */}
            <div className="divide-y divide-[var(--line)] border-y border-[var(--line)] bg-[var(--bg)]/70 backdrop-blur-[2px]">
              {filteredProjects.map((project, idx) => (
                <Reveal
                  key={`${activeFilter}-${project.id}`}
                  delay={idx * 70}
                  className="relative z-0 hover:z-30 focus-within:z-30"
                >
                  <article className="group grid gap-7 py-9 transition-colors hover:bg-[var(--surface)]/65 md:grid-cols-12 md:items-center md:px-4">
                    <div className="md:col-span-5">
                      <ProjectPreview
                        project={project}
                        categoryLabel={CATEGORY_LABEL[project.category]}
                      />
                    </div>

                    <div className="flex flex-col space-y-4 md:col-span-7 md:pl-4">
                      <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs">
                        <span className="text-[var(--ink-muted)]">
                          P.{project.code}
                        </span>
                        <span className="text-[var(--line-strong)]">/</span>
                        <span className="font-medium text-[var(--accent)]">
                          {CATEGORY_LABEL[project.category]}
                        </span>
                      </div>

                      <h3 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
                        {project.title}
                      </h3>

                      <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-[var(--line)] bg-[var(--surface)] px-2.5 py-0.5 font-mono-tech text-[11px] text-[var(--ink-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-6 pt-2 text-sm font-medium">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 border-b border-[var(--accent)] pb-0.5 text-[var(--accent)] transition hover:opacity-80"
                          >
                            {project.liveLabel || 'Acessar'}
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 border-b border-[var(--line-strong)] pb-0.5 text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <GithubIcon className="h-3.5 w-3.5" />
                            Código no GitHub
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>

          {/* 04 · TECNOLOGIAS */}
          <section
            id="tecnologias"
            className="scroll-mt-20 border-t border-[var(--line)] py-20 lg:py-24"
          >
            <div className="grid gap-10 lg:grid-cols-12">
              <Reveal className="lg:col-span-4">
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  04 /
                </span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
                  Tecnologias
                </h2>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  Ferramentas com as quais estudo e desenvolvo projetos.
                </p>
              </Reveal>

              <div className="grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3 lg:col-span-8">
                {SKILLS.map((group, idx) => (
                  <Reveal
                    key={group.category}
                    delay={idx * 70}
                    className="h-full bg-[var(--surface)]/92 p-6 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between font-mono-tech text-xs text-[var(--ink-muted)]">
                      <span>{group.index}</span>
                      <span className="h-1.5 w-1.5 bg-[var(--accent)]" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[var(--ink)]">
                      {group.category}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {group.note}
                    </p>
                    <ul className="mt-5 space-y-2 border-t border-[var(--line)] pt-4 text-sm text-[var(--ink-secondary)]">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* 05 · CONTATO */}
          <section
            id="contato"
            className="scroll-mt-20 border-t border-[var(--line)] py-24"
          >
            <Reveal className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  05 / Contato
                </span>
                <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-[var(--ink)] sm:text-5xl">
                  Aberto a oportunidades de{' '}
                  <span className="font-serif-display font-normal italic text-[var(--accent)]">
                    estágio.
                  </span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Se houver alguma vaga ou projeto em Front-end, Back-end ou
                  BI & Dados, fique à vontade para entrar em contato.
                </p>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
                <div className="flex flex-wrap gap-3 lg:justify-end">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--accent-text)] transition hover:bg-[var(--accent-hover)]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4" />
                        E-mail copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copiar e-mail
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:${PROFILE.links.email}`}
                    className="inline-flex items-center gap-2 rounded-sm border border-[var(--line-strong)] bg-[var(--surface)]/90 px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Mail className="h-4 w-4" />
                    Abrir e-mail
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2 font-mono-tech text-xs text-[var(--ink-secondary)] lg:justify-end">
                  <a
                    href={PROFILE.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[var(--accent)]"
                  >
                    <LinkedinIcon className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                  <a
                    href={PROFILE.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[var(--accent)]"
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                </div>
              </div>
            </Reveal>
          </section>
        </main>

        <footer className="border-t border-[var(--line)] bg-[var(--bg)]/85 py-7 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 font-mono-tech text-xs text-[var(--ink-muted)]">
            <span>
              © {new Date().getFullYear()} {PROFILE.name}
            </span>
            <span>Engenharia de Computação · React, TypeScript & BI</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;