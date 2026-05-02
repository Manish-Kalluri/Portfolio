const projects = [
  {
    title: "Arrhythmia Detection",
    stack: ["Python", "HTML", "CSS", "JavaScript", "TensorFlow"],
    bullets: [
      "Developed an ECG-based deep learning model using image classification to detect arrhythmia from a custom dataset of 15,341 images, achieving 89% test accuracy and 99% training accuracy.",
      "Implemented both sequential and functional CNN architectures with TensorFlow for noise-free, high-quality image preprocessing and classification of heartbeat types.",
      "Demonstrated the potential of AI-powered diagnostic tools for early arrhythmia detection and cardiovascular risk classification, contributing to intelligent decision support systems in healthcare.",
    ],
  },
  {
    title: "Resume Classification",
    stack: ["Python", "pandas", "TensorFlow"],
    bullets: [
      "Prepared the dataset by updating a preexisting Kaggle dataset of 1,500 resumes from different industries.",
      "Used regular expressions to clean the RAW data to simplify text data before applying the Machine Learning model.",
      "Used Logistic Regression to evaluate Accuracy and Precision due to its interpretability and simplicity.",
    ],
  },
];

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="mb-6 border-b border-[var(--panel-border)] pb-3">
      <h2 className="glow-bright text-2xl tracking-widest uppercase">
        {">"} {label}
      </h2>
    </div>
  );
}

function StatusLine({ pct, text }: { pct: string; text: string }) {
  return (
    <div className="flex gap-3 py-1 text-sm leading-relaxed sm:text-base">
      <span className="w-14 shrink-0 text-right text-[var(--phosphor-dim)]">
        [{pct}]
      </span>
      <span className="glow">{text}</span>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* ── HERO / BOOT SEQUENCE ── */}
      <section>
        <p className="mb-2 text-sm text-[var(--phosphor-dim)]">
          // SYSTEM BOOT v2.4.1 — initializing profile...
        </p>
        <h1 className="glow-bright text-4xl tracking-widest sm:text-5xl">
          MANISH_KALLURI
        </h1>
        <div className="mt-6 space-y-1 leading-relaxed">
          <StatusLine pct="100%" text="Cloud architecture student — designing scalable, secure systems on AWS." />
          <StatusLine pct="92%" text="Working towards AWS Solutions Architect Associate certification." />
          <StatusLine pct="100%" text="Full-stack developer — Next.js, React, TypeScript, Tailwind CSS." />
          <StatusLine pct="100%" text="Avid distance runner — marathons, discipline, endurance." />
        </div>
        <div className="mt-8 flex gap-3">
          <a href="/resume" className="panel-btn">
            [ View Resume ]
          </a>
          <a href="/contact" className="panel-btn">
            [ Get in Touch ]
          </a>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section>
        <SectionHeader label="Projects" />
        <div className="space-y-8">
          {projects.map((project, idx) => (
            <div
              key={project.title}
              className="border border-[var(--panel-border)] bg-[var(--input-bg)] p-6"
            >
              <div className="mb-1 text-xs text-[var(--phosphor-dim)]">
                MODULE {String(idx + 1).padStart(2, "0")}
              </div>
              <h3 className="glow-bright text-xl tracking-wider uppercase">
                {project.title}
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-[var(--panel-border)] bg-[var(--panel-bg)] px-2 py-0.5 text-xs text-[var(--phosphor-dim)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-0.5">
                {project.bullets.map((point, i) => {
                  const pcts = ["33%", "66%", "100%"];
                  return (
                    <StatusLine
                      key={i}
                      pct={pcts[i % pcts.length]}
                      text={point}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── EXPERIENCE ── */}
      <section>
        <SectionHeader label="Experience" />
        <div className="border border-[var(--panel-border)] bg-[var(--input-bg)] p-6">
          <div className="mb-1 text-xs text-[var(--phosphor-dim)]">
            ROLE_LOG 01
          </div>
          <h3 className="glow-bright text-xl tracking-wider uppercase">
            Intern — Outreach, Data Mining &amp; Analysis
          </h3>
          <p className="mt-1 text-sm text-[var(--phosphor-dim)]">
            SRM University · Andhra Pradesh, India · May 2022 – Nov 2022
          </p>
          <div className="mt-4 space-y-0.5">
            <StatusLine
              pct="25%"
              text="Worked in the Department of International Relations at SRM University."
            />
            <StatusLine
              pct="60%"
              text="Played a pivotal role in establishing agreements and MOUs with Malaysian Universities while keeping tabs on group advancements."
            />
            <StatusLine
              pct="100%"
              text="Collaborated with the Director of the IR department to create PowerBI reports that improved the comprehension rate by 12% for data gathered through web scraping."
            />
          </div>
        </div>
      </section>

      {/* ── EDUCATION ── */}
      <section>
        <SectionHeader label="Education" />
        <div className="space-y-6">
          <div className="border border-[var(--panel-border)] bg-[var(--input-bg)] p-6">
            <div className="mb-1 text-xs text-[var(--phosphor-dim)]">
              DEGREE_LOG 01 — IN PROGRESS
            </div>
            <h3 className="glow-bright text-xl tracking-wider uppercase">
              M.S. in Computer Science
            </h3>
            <p className="mt-1 text-sm text-[var(--phosphor-dim)]">
              Rowan University · Glassboro, NJ
            </p>
            <p className="text-sm text-[var(--phosphor-dim)]">
              Expected Graduation: Dec 2026
            </p>
          </div>

          <div className="border border-[var(--panel-border)] bg-[var(--input-bg)] p-6">
            <div className="mb-1 text-xs text-[var(--phosphor-dim)]">
              DEGREE_LOG 02 — COMPLETED
            </div>
            <h3 className="glow-bright text-xl tracking-wider uppercase">
              B.Tech in Computer Science
            </h3>
            <p className="mt-0.5 text-sm text-[var(--phosphor)]">
              Specialization: Big Data Analytics
            </p>
            <p className="mt-1 text-sm text-[var(--phosphor-dim)]">
              SRM University · Andhra Pradesh, India
            </p>
            <p className="text-sm text-[var(--phosphor-dim)]">
              Aug 2020 – May 2024
            </p>
          </div>
        </div>
      </section>

      {/* ── CERTIFICATIONS ── */}
      <section>
        <SectionHeader label="Certifications" />
        <div className="border border-[var(--panel-border)] bg-[var(--input-bg)] p-6">
          <div className="flex items-center gap-4">
            <span className="glow-bright text-3xl">✦</span>
            <div>
              <h3 className="glow-bright text-lg tracking-wider uppercase">
                Microsoft Azure Fundamentals (Exam AZ-900)
              </h3>
              <p className="text-sm text-[var(--phosphor-dim)]">
                ISSUED: September 2025
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Terminal EOF */}
      <p className="text-center text-sm text-[var(--phosphor-dim)]">
        — END OF SYSTEM READOUT —
      </p>
    </div>
  );
}
