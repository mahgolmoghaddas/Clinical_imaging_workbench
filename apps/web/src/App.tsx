import { useEffect, useRef, useState } from "react";
import { createViewer } from "@ciw/viewer-core";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewerRef = useRef<ReturnType<typeof createViewer> | null>(null);

  const COUNT = 100;
  const [slice, setSlice] = useState(0);
  const [windowV, setWindowV] = useState(0.5);
const [levelV, setLevelV] = useState(0.5);


  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const viewer = createViewer(canvas);
    viewerRef.current = viewer;

    const onResize = () => viewer.resize();
    window.addEventListener("resize", onResize);
    requestAnimationFrame(() => viewer.resize());

    viewer.loadSyntheticStack(COUNT);
    viewer.setWindowLevel(windowV, levelV);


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

      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
  Window
  <input
    type="range"
    min={0.01}
    max={1}
    step={0.01}
    value={windowV}
    onChange={(e) => {
      const v = Number(e.target.value);
      setWindowV(v);
      viewerRef.current?.setWindowLevel(v, levelV);
    }}
  />
</label>

<label style={{ display: "flex", gap: 8, alignItems: "center" }}>
  Level
  <input
    type="range"
    min={0}
    max={1}
    step={0.01}
    value={levelV}
    onChange={(e) => {
      const v = Number(e.target.value);
      setLevelV(v);
      viewerRef.current?.setWindowLevel(windowV, v);
    }}
  />
</label>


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
