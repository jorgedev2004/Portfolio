import { useEffect, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Code2, Maximize2, X } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface ProjectPreviewProps {
  project: Project;
  categoryLabel: string;
}

export function ProjectPreview({
  project,
  categoryLabel,
}: ProjectPreviewProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  // Fecha o lightbox no Esc e trava a rolagem do fundo enquanto estiver aberto
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const handlePointerEnter = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    setIsHovered(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 11,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const isContain = project.imageFit === 'contain';

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label={`Ampliar imagem do projeto ${project.title}`}
        className="group/preview relative block w-full cursor-zoom-in text-left focus:outline-none"
      >
        {/* Folha de trás pautada (efeito caderno abrindo em leque) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border border-[var(--line-strong)] bg-[var(--surface-muted)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0, transparent 15px, var(--line) 15px, var(--line) 16px)',
            transform: isHovered
              ? 'translate(13px, 11px) rotate(3.6deg) scale(1.03)'
              : 'translate(4px, 4px) rotate(0.8deg) scale(1)',
            opacity: isHovered ? 0.95 : 0.6,
          }}
        />

        {/* Folha intermediária em branco */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border border-[var(--line-strong)] bg-[var(--surface)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isHovered
              ? 'translate(-8px, 6px) rotate(-2.4deg) scale(1.02)'
              : 'translate(0px, 0px) rotate(0deg) scale(1)',
            opacity: isHovered ? 0.95 : 0,
          }}
        />

        {/* Folha principal com a foto (salta da tela com inclinação 3D suave) */}
        <div
          className="relative border bg-[var(--surface)] p-2 pb-2.5 will-change-transform transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-visible/preview:ring-2 group-focus-visible/preview:ring-[var(--accent)]"
          style={{
            borderColor: isHovered ? 'var(--accent)' : 'var(--line)',
            transform: isHovered
              ? `perspective(950px) translate3d(0, -10px, 28px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.12)`
              : 'perspective(950px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)',
            boxShadow: isHovered
              ? '0 30px 55px -16px rgba(10, 28, 20, 0.34), 0 10px 20px -8px rgba(10, 28, 20, 0.18)'
              : '0 4px 12px -6px rgba(10, 28, 20, 0.08)',
          }}
        >
          {/* Fita de rascunho translúcida no topo */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-1/2 z-20 h-3.5 w-16 -translate-x-1/2 border border-[var(--accent)]/25 bg-[var(--accent-soft)] backdrop-blur-[2px] transition-all duration-300"
            style={{
              opacity: isHovered ? 0.95 : 0,
              transform: isHovered
                ? 'translateX(-50%) rotate(-1.5deg)'
                : 'translateX(-50%) translateY(4px) rotate(0deg)',
            }}
          />

          {/* Cantoneiras técnicas de prancheta */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1 top-1 h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--accent)] transition-opacity duration-300"
            style={{ opacity: isHovered ? 1 : 0 }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 border-r-2 border-t-2 border-[var(--accent)] transition-opacity duration-300"
            style={{ opacity: isHovered ? 1 : 0 }}
          />

          {/* Área da imagem */}
          <div className="relative overflow-hidden border border-[var(--line)] bg-[var(--surface-muted)]">
            <img
              src={project.image}
              alt={project.title}
              className={`aspect-[16/10] w-full transition-transform duration-500 ease-out ${
                isContain ? 'object-contain p-5' : 'object-cover'
              }`}
              style={{
                transform:
                  isHovered && !isContain ? 'scale(1.035)' : 'scale(1)',
              }}
            />

            {/* Reflexo de luz sutil acompanhando o mouse */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: isHovered ? 1 : 0,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.24), transparent 58%)`,
              }}
            />
          </div>

          {/* Rodapé estilo prancheta / Polaroid */}
          <div className="mt-2 flex items-center justify-between px-0.5 font-mono-tech text-[10px]">
            <span className="text-[var(--ink-muted)]">
              FIG.{project.code} · {categoryLabel}
            </span>
            <span
              className="inline-flex items-center gap-1 font-medium text-[var(--accent)] transition-all duration-300"
              style={{
                opacity: isHovered ? 1 : 0.65,
                transform: isHovered ? 'translateX(0)' : 'translateX(4px)',
              }}
            >
              <Maximize2 className="h-3 w-3" />
              Ampliar
            </span>
          </div>
        </div>
      </button>

      {/* Lightbox (folha ampliada em tela cheia ao clicar) */}
      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Visualização ampliada: ${project.title}`}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07100c]/80 p-4 backdrop-blur-sm sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl border border-[var(--line-strong)] bg-[var(--surface)] p-4 shadow-2xl sm:p-6"
              style={{
                animation: 'folioPopIn 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="mb-4 flex items-start justify-between gap-4 border-b border-[var(--line)] pb-3">
                <div>
                  <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent)]">
                    FIG.{project.code} / {categoryLabel}
                  </p>
                  <h3 className="mt-0.5 text-lg font-semibold text-[var(--ink)] sm:text-xl">
                    {project.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Fechar visualização"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[var(--line-strong)] text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-hidden border border-[var(--line)] bg-[var(--surface-muted)]">
                <img
                  src={project.image}
                  alt={project.title}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-xl text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                  {project.description}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-text)] transition hover:bg-[var(--accent-hover)]"
                    >
                      {project.liveLabel || 'Abrir projeto'}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--line-strong)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      Ver código
                    </a>
                  )}
                </div>
              </div>
            </div>

            <style>{`
              @keyframes folioPopIn {
                from {
                  opacity: 0;
                  transform: translateY(14px) scale(0.95);
                }
                to {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
            `}</style>
          </div>,
          document.body
        )}
    </>
  );
}