import { useEffect, useRef, useState } from "react";
import { createViewer } from "@ciw/viewer-core";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewerRef = useRef<ReturnType<typeof createViewer> | null>(null);

  const COUNT = 100;
  const [slice, setSlice] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const viewer = createViewer(canvas);
    viewerRef.current = viewer;

    const onResize = () => viewer.resize();
    window.addEventListener("resize", onResize);
    requestAnimationFrame(() => viewer.resize());

    viewer.loadSyntheticStack(COUNT);

    return () => {
      window.removeEventListener("resize", onResize);
      viewer.dispose();
      viewerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewer = viewerRef.current;
    if (!canvas || !viewer) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dir = e.deltaY > 0 ? 1 : -1;
      setSlice((prev) => {
        const next = Math.max(0, Math.min(COUNT - 1, prev + dir));
        viewer.setSlice(next);
        return next;
      });
    };

    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div style={{ height: "100%", display: "grid", gridTemplateRows: "56px 1fr" }}>
      <div style={{ padding: 12, borderBottom: "1px solid #ddd", display: "flex", gap: 12, alignItems: "center" }}>
        <strong>Clinical Imaging Workbench</strong>
        <span>Slice: {slice + 1} / {COUNT}</span>
        <span style={{ opacity: 0.7 }}>(scroll wheel over canvas)</span>
      </div>

      <div style={{ padding: 12 }}>
        <canvas
          ref={canvasRef}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            border: "1px solid #ddd",
            borderRadius: 8,
          }}
        />
      </div>
    </div>
  );
}
