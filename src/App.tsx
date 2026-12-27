import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CatMovieEngine } from './scene/catMovie/CatMovieEngine';
import { CAT_CHAPTERS, CAT_DURATION } from './scene/catMovie/catTimeline';
import { DuckMovieEngine } from './scene/DuckMovieEngine';
import { PuppyMovieEngine } from './scene/puppyMovie/PuppyMovieEngine';
import { CHAPTERS, MOVIE_DURATION } from './scene/storyTimeline';
import { PUPPY_CHAPTERS, PUPPY_DURATION } from './scene/puppyMovie/puppyTimeline';
import type { PlaybackSnapshot, StoryChapter } from './scene/types';

type MovieId = 'ducks' | 'puppy' | 'cat';

interface CinemaEngine {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  restart: () => void;
  seek: (time: number) => void;
  setMuted: (muted: boolean) => void;
  dispose: () => void;
}

interface MovieMeta {
  id: MovieId;
  title: string;
  description: string;
  endMessage: string;
  duration: number;
  chapters: StoryChapter[];
}

const MOVIES: Record<MovieId, MovieMeta> = {
  ducks: {
    id: 'ducks',
    title: 'El Viaje de Mamá Pata',
    description:
      'Mamá pata y sus 8 patitos cruzan perros ladrando, calles con tráfico y llegan a una laguna al atardecer.',
    endMessage: 'Todos los patitos aprendieron a nadar felices junto a mamá pata.',
    duration: MOVIE_DURATION,
    chapters: CHAPTERS,
  },
  puppy: {
    id: 'puppy',
    title: 'El Perrito Blanco',
    description:
      'Un perrito blanco, chiquito y crespo busca comida hasta encontrar un hogar lleno de amor antes de la lluvia.',
    endMessage: 'Diez años después, creció sano y fuerte… y sigue feliz hasta los días de hoy.',
    duration: PUPPY_DURATION,
    chapters: PUPPY_CHAPTERS,
  },
  cat: {
    id: 'cat',
    title: 'El Gato de Ojos Verdes',
    description:
      'Un gato blanco con manchas negras y herida en la pierna llega donde Jaime y su mamá, se cura con venda y hojas de matico, conoce a Dobi y pasea feliz.',
    endMessage: 'Vacunado, cuidado con amor y saliendo a pasear con su correa… sigue siendo muy feliz.',
    duration: CAT_DURATION,
    chapters: CAT_CHAPTERS,
  },
};

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export default function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CinemaEngine | null>(null);
  const mutedRef = useRef(false);

  const [activeMovie, setActiveMovie] = useState<MovieId>('cat');
  const [hasStarted, setHasStarted] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const meta = MOVIES[activeMovie];

  const [snapshot, setSnapshot] = useState<PlaybackSnapshot>({
    time: 0,
    duration: MOVIES.cat.duration,
    isPlaying: false,
    isEnded: false,
    chapter: MOVIES.cat.chapters[0],
    subtitle: null,
  });

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    setWebglError(false);
    const currentMeta = MOVIES[activeMovie];
    setSnapshot({
      time: 0,
      duration: currentMeta.duration,
      isPlaying: false,
      isEnded: false,
      chapter: currentMeta.chapters[0],
      subtitle: null,
    });

    const engine: CinemaEngine =
      activeMovie === 'cat'
        ? new CatMovieEngine(
            el,
            (snap) => setSnapshot(snap),
            () => setWebglError(true),
          )
        : activeMovie === 'puppy'
          ? new PuppyMovieEngine(
              el,
              (snap) => setSnapshot(snap),
              () => setWebglError(true),
            )
          : new DuckMovieEngine(
              el,
              (snap) => setSnapshot(snap),
              () => setWebglError(true),
            );
    engine.setMuted(mutedRef.current);
    engineRef.current = engine;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setHasStarted(true);
        engine.togglePlay();
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((prev) => {
          const next = !prev;
          engine.setMuted(next);
          return next;
        });
      } else if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, [activeMovie]);

  const enterFullscreen = () => {
    const el = rootRef.current;
    if (!el || document.fullscreenElement) return;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      enterFullscreen();
    }
  };

  const handleSelectMovie = (id: MovieId) => {
    if (id === activeMovie) return;
    setHasStarted(false);
    setActiveMovie(id);
  };

  const handleBackToMenu = () => {
    engineRef.current?.pause();
    engineRef.current?.seek(0);
    setHasStarted(false);
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleStart = () => {
    setHasStarted(true);
    enterFullscreen();
    engineRef.current?.play();
  };

  const handleTogglePlay = () => {
    if (!hasStarted) {
      setHasStarted(true);
      enterFullscreen();
    }
    engineRef.current?.togglePlay();
  };

  const handleRestart = () => {
    setHasStarted(true);
    enterFullscreen();
    engineRef.current?.restart();
  };

  const handleSeek = (value: number) => {
    if (!hasStarted) setHasStarted(true);
    engineRef.current?.seek(value);
  };

  const handleChapterClick = (startTime: number) => {
    if (!hasStarted) {
      setHasStarted(true);
      enterFullscreen();
    }
    engineRef.current?.seek(startTime);
    engineRef.current?.play();
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  };

  const progressPct = snapshot.duration > 0 ? (snapshot.time / snapshot.duration) * 100 : 0;

  return (
    <div ref={rootRef} className="relative w-full h-full overflow-hidden bg-[#111510]">
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* WebGL Context Lost Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#161914] p-6 text-center">
          <h2 className="font-display text-2xl text-stone-100">
            No se pudo iniciar la escena 3D
          </h2>
          <p className="mt-2 max-w-md text-sm text-stone-300">
            El contexto gráfico se interrumpió. Recarga la página para volver a reproducir la historia.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-[#f5c542] px-6 py-2.5 text-sm font-semibold text-[#161814] hover:bg-[#ffcf4f] transition-colors cursor-pointer"
          >
            Recargar
          </button>
        </div>
      )}

      {/* Top readout once playing */}
      {hasStarted && (
        <div className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent px-6 pt-5 pb-10 pointer-events-none">
          <div className="flex items-baseline gap-2.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            <span className="font-display text-lg font-medium tracking-tight">
              {meta.title}
            </span>
            <span className="text-white/50" aria-hidden="true">·</span>
            <span className="text-sm text-stone-200">
              {snapshot.chapter.index}. {snapshot.chapter.title}
            </span>
          </div>
          <button
            type="button"
            onClick={handleBackToMenu}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-black/55 border border-white/15 px-3 py-1.5 text-xs font-medium text-stone-100 hover:bg-black/75 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Film className="h-3.5 w-3.5" />
            Películas
          </button>
        </div>
      )}

      {/* Initial Movie Selector & Play Overlay over live sunlit 3D scene */}
      {!hasStarted && !webglError && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-t from-black/80 via-black/30 to-black/25 px-6 text-center">
          <div className="max-w-xl">
            <div className="inline-flex flex-wrap justify-center items-center gap-1 rounded-lg bg-black/55 border border-white/15 p-1 mb-6">
              {(['ducks', 'puppy', 'cat'] as MovieId[]).map((id) => {
                const active = activeMovie === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectMovie(id)}
                    className={`rounded-md px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#f5c542] text-[#161814]'
                        : 'text-stone-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {MOVIES[id].title}
                  </button>
                );
              })}
            </div>

            <h1
              className="font-display text-4xl sm:text-6xl font-medium tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]"
              style={{ textWrap: 'balance' }}
            >
              {meta.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-stone-200/95 leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
              {meta.description}
            </p>
            <button
              type="button"
              onClick={handleStart}
              className="mt-8 inline-flex items-center gap-2.5 rounded-lg bg-[#f5c542] px-8 py-3 text-sm font-semibold text-[#161814] shadow-lg hover:bg-[#ffcf4f] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5c542]"
            >
              <Play className="h-4 w-4 fill-current" />
              Reproducir
            </button>
          </div>
        </div>
      )}

      {/* Ending "Fin" overlay */}
      {snapshot.isEnded && !webglError && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-black/55 px-6 text-center">
          <h2 className="font-display text-6xl sm:text-7xl font-medium tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)]">
            Fin
          </h2>
          <p className="mt-3 max-w-md text-sm sm:text-base text-stone-200">
            {meta.endMessage}
          </p>
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg bg-[#f5c542] px-6 py-2.5 text-sm font-semibold text-[#161814] hover:bg-[#ffcf4f] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Volver a ver
            </button>
            <button
              type="button"
              onClick={() => {
                const next: MovieId =
                  activeMovie === 'cat' ? 'puppy' : activeMovie === 'puppy' ? 'ducks' : 'cat';
                handleSelectMovie(next);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/55 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Film className="h-4 w-4" />
              Ver{' '}
              {activeMovie === 'cat'
                ? 'Perrito Blanco'
                : activeMovie === 'puppy'
                  ? 'Mamá Pata'
                  : 'Gato de Ojos Verdes'}
            </button>
          </div>
        </div>
      )}

      {/* Cinema Subtitle positioned cleanly above bottom dock */}
      {hasStarted && snapshot.subtitle && !snapshot.isEnded && (
        <div
          className={`pointer-events-none fixed left-1/2 z-10 -translate-x-1/2 px-4 w-full max-w-2xl text-center transition-transform duration-200 ${
            controlsOpen ? 'bottom-36 sm:bottom-32' : 'bottom-14'
          }`}
        >
          <div className="inline-block rounded-md bg-black/72 px-5 py-2.5 shadow-md">
            <span className="block text-xs font-medium text-[#f5c542] tracking-wide mb-0.5">
              {snapshot.subtitle.speaker}
            </span>
            <p className="text-sm sm:text-base font-medium text-white leading-snug">
              {snapshot.subtitle.text}
            </p>
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Cinema Control Dock */}
      {hasStarted && !webglError && (
        <div className="fixed bottom-4 left-1/2 z-30 w-[min(980px,94vw)] -translate-x-1/2">
          <div className="flex justify-center mb-1.5">
            <button
              type="button"
              onClick={() => setControlsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md bg-[rgba(18,22,17,0.86)] border border-white/15 px-3 py-1 text-xs font-medium text-stone-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-expanded={controlsOpen}
            >
              {controlsOpen ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Ocultar controles
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Mostrar controles
                </>
              )}
            </button>
          </div>

          <div
            className={`rounded-xl bg-[rgba(18,22,17,0.92)] border border-white/15 px-4 py-3 shadow-2xl transition-all duration-200 ${
              controlsOpen
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-6 pointer-events-none h-0 py-0 overflow-hidden border-0'
            }`}
          >
            {/* Scrubber bar with chapter markers */}
            <div className="relative flex items-center">
              <div className="pointer-events-none absolute left-0 right-0 h-1 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-[#f5c542]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {meta.chapters.slice(1).map((ch) => (
                <div
                  key={ch.id}
                  className="pointer-events-none absolute h-2 w-0.5 bg-black/75"
                  style={{ left: `${(ch.startTime / snapshot.duration) * 100}%` }}
                />
              ))}
              <input
                type="range"
                min={0}
                max={snapshot.duration}
                step={0.1}
                value={snapshot.time}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                aria-label="Línea de tiempo de la película"
                className="cinema-scrubber relative z-10"
              />
            </div>

            {/* Playback row & compact scene jump buttons */}
            <div className="mt-2 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={snapshot.isPlaying ? 'Pausar' : 'Reproducir'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#f5c542] text-[#161814] hover:bg-[#ffcf4f] transition-colors cursor-pointer shrink-0"
                >
                  {snapshot.isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Reiniciar película"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-stone-200 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Activar sonido' : 'Silenciar'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-stone-200 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-stone-200 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
                <span className="ml-1 text-xs font-mono tabular-nums text-stone-300 whitespace-nowrap shrink-0">
                  {formatTime(snapshot.time)} / {formatTime(snapshot.duration)}
                </span>
              </div>

              {/* Scrollable single-line chapter jump bar */}
              <div className="hidden md:flex items-center gap-1 overflow-x-auto">
                {meta.chapters.map((ch) => {
                  const active = ch.id === snapshot.chapter.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleChapterClick(ch.startTime)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/15 text-[#f5c542]'
                          : 'text-stone-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {ch.index}. {ch.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
