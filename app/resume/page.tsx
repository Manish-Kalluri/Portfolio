export default function ResumePage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--panel-border)] pb-3">
        <h1 className="glow-bright text-2xl tracking-widest uppercase">
          {">"} Resume_Viewer
        </h1>
        <p className="mt-1 text-sm text-[var(--phosphor-dim)]">
          // loading document from /public/resume.pdf...
        </p>
      </div>

      <div className="overflow-hidden border border-[var(--panel-border)]">
        <iframe
          src="/resume.pdf"
          title="Resume PDF"
          className="h-[75vh] w-full bg-white"
        />
      </div>

      <p className="text-sm text-[var(--phosphor-dim)]">
        {">"} Render failed?{" "}
        <a
          href="/resume.pdf"
          download
          className="glow underline"
        >
          DOWNLOAD_FILE
        </a>
      </p>
    </div>
  );
}
