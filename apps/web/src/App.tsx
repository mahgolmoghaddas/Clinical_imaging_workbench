import { useEffect, useRef } from "react";
import { createViewer } from "@ciw/viewer-core";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const viewer = createViewer(canvas);

    const onResize = () => viewer.resize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      viewer.dispose();
    };
  }, []);

  return (
    <div style={{ height: "100vh", display: "grid", gridTemplateRows: "auto 1fr" }}>
      <div style={{ padding: 12, borderBottom: "1px solid #ddd" }}>
        <strong>Clinical Imaging Workbench</strong> — Milestone 1
      </div>

      <div style={{ padding: 12 }}>
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", border: "1px solid #ddd" }}
        />
      </div>
    </div>
  );
}
