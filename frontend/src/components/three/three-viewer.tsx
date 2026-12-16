"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ExpandIcon, PauseIcon, PlayIcon, RotateIcon } from "@/components/icons";

const TrolleyCanvas = dynamic(
  () => import("./trolley-scene").then((mod) => mod.TrolleyCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest-200 border-t-forest-700" />
      </div>
    ),
  },
);

type Labels = {
  reset: string;
  autoRotate: string;
  pauseRotate: string;
  fullscreen: string;
  exitFullscreen: string;
  loading: string;
  unsupportedTitle: string;
  unsupportedBody: string;
  fallbackTitle: string;
  fallbackBody: string;
  dragHint: string;
  viewerLabel: string;
};

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function Fallback({ labels, imageUrl }: { labels: Labels; imageUrl: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-cream-100 p-5 text-center sm:flex-row sm:text-left">
      <div className="relative aspect-[4/3] w-full max-w-[16rem] overflow-hidden rounded-sm border border-cream-300">
        <Image
          src={imageUrl}
          alt={labels.fallbackBody}
          fill
          sizes="256px"
          className="object-cover"
        />
      </div>
      <div className="max-w-xs">
        <h3 className="font-display text-xl text-forest-950">{labels.unsupportedTitle}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">{labels.unsupportedBody}</p>
      </div>
    </div>
  );
}

class ViewerErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export function ThreeDViewer({ labels }: { labels: Labels }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [webgl] = useState<boolean>(detectWebGL);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(() => !reduceMotion);
  const [resetSignal, setResetSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const fallbackImage = "/images/products/tractor-trolley/primary.webp";
  const toolbarClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-sm border border-forest-900/12 bg-white/95 text-forest-800 transition-colors hover:border-forest-900/35 hover:bg-white";

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function onChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function handleReset() {
    setResetSignal((n) => n + 1);
  }

  function handleToggleRotate() {
    setAutoRotate((value) => !value);
  }

  async function handleFullscreen() {
    const node = containerRef.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (node.requestFullscreen) {
        await node.requestFullscreen();
      }
    } catch {
      /* fullscreen may be blocked by the browser; ignore gracefully */
    }
  }

  const fallback = <Fallback labels={labels} imageUrl={fallbackImage} />;
  const canShowViewer = webgl !== false;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={labels.viewerLabel}
      className={`relative overflow-hidden border border-cream-300 bg-[radial-gradient(120%_120%_at_70%_10%,#ffffff_0%,#f1f7f2_55%,#e3ece4_100%)] ${
        isFullscreen
          ? "flex h-screen w-screen flex-col rounded-none"
          : "rounded-sm shadow-[0_28px_70px_-45px_rgba(7,35,26,0.5)]"
      }`}
    >
      <div className="relative h-[380px] w-full sm:h-[480px] lg:h-[540px]">
        {!canShowViewer && fallback}
        {canShowViewer && (
          <ViewerErrorBoundary fallback={fallback}>
            {visible ? (
              <>
                <TrolleyCanvas
                  autoRotate={autoRotate}
                  resetSignal={resetSignal}
                  onReady={() => setReady(true)}
                />
                {!ready && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-cream-50/60">
                    <div className="flex items-center gap-3 text-xs font-medium text-ink-500">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-forest-200 border-t-forest-700" />
                      {labels.loading}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <div className="flex items-center gap-3 text-xs font-medium text-ink-500">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-forest-200 border-t-forest-700" />
                  {labels.loading}
                </div>
              </div>
            )}
          </ViewerErrorBoundary>
        )}
      </div>

      {canShowViewer && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 sm:p-4">
          <span className="pointer-events-auto rounded-sm border border-forest-900/10 bg-white/90 px-2.5 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-forest-800">
            {labels.fallbackTitle} · 3D
          </span>
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              aria-label={labels.reset}
              title={labels.reset}
              className={toolbarClass}
            >
              <RotateIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleRotate}
              aria-label={autoRotate ? labels.pauseRotate : labels.autoRotate}
              title={autoRotate ? labels.pauseRotate : labels.autoRotate}
              className={toolbarClass}
            >
              {autoRotate ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label={isFullscreen ? labels.exitFullscreen : labels.fullscreen}
              title={isFullscreen ? labels.exitFullscreen : labels.fullscreen}
              className={toolbarClass}
            >
              <ExpandIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {canShowViewer && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 px-4 py-3 text-[0.65rem] tracking-[0.04em] text-ink-400">
          {labels.dragHint}
        </p>
      )}
    </div>
  );
}
