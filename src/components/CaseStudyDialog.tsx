import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Project } from "../types";
import { prefersReducedMotion } from "../lib/dom";

interface CaseStudyDialogProps {
  project: Project | null;
  trigger: HTMLElement | null;
  onClose: () => void;
  onAskAboutProject: (projectTitle: string) => void;
}

interface PreviewImage {
  src: string;
  alt: string;
  focus?: string;
  index: number;
}

export function CaseStudyDialog({
  project,
  trigger,
  onClose,
  onAskAboutProject,
}: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const pendingHashRef = useRef<string | null>(null);
  const pendingAskRef = useRef<string | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const onAskAboutProjectRef = useRef(onAskAboutProject);
  onAskAboutProjectRef.current = onAskAboutProject;

  const [preview, setPreview] = useState<PreviewImage | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      document.body.classList.remove("is-modal-open");

      const hashTarget = pendingHashRef.current;
      pendingHashRef.current = null;
      const askProject = pendingAskRef.current;
      pendingAskRef.current = null;

      if (hashTarget) {
        const target = document.getElementById(hashTarget);
        if (target) {
          if (!target.hasAttribute("tabindex")) {
            target.setAttribute("tabindex", "-1");
          }
          target.focus({ preventScroll: true });
          target.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start",
          });
          try {
            window.history.pushState(null, "", `#${hashTarget}`);
          } catch {
            /* file:// and other opaque origins may disallow history updates. */
          }
        }
      } else if (askProject) {
        /* The contact form takes focus and scrolls itself. */
        onAskAboutProjectRef.current(askProject);
      } else {
        lastTriggerRef.current?.focus({ preventScroll: true });
      }

      onCloseRef.current();
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!project) {
      document.body.classList.remove("is-modal-open");
      if (dialog.open) dialog.close();
      return;
    }

    lastTriggerRef.current = trigger;

    const wasOpen = dialog.open;
    if (!wasOpen) {
      try {
        dialog.showModal();
      } catch {
        /* A browser without showModal support keeps the page usable. */
      }
      document.body.classList.add("is-modal-open");
      contentRef.current?.scrollTo({ top: 0 });
      closeRef.current?.focus({ preventScroll: true });
    }

    setPreview({
      src: project.image,
      alt: project.imageAlt,
      focus: project.imageFocus,
      index: -1,
    });
  }, [project, trigger]);

  const closeDialog = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) closeDialog();
  };

  const handleReadDevlog = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    pendingHashRef.current = "devlog";
    closeDialog();
  };

  const handleAskAboutProject = () => {
    if (!project) return;
    pendingAskRef.current = project.title;
    closeDialog();
  };

  const activeProject = project;
  const currentPreview = preview ?? {
    src: activeProject?.image ?? "",
    alt: activeProject?.imageAlt ?? "",
    focus: activeProject?.imageFocus,
    index: -1,
  };
  const codeNotes = activeProject?.code ?? [];
  const gallery = activeProject?.gallery ?? [];

  return (
    <dialog
      className="case-dialog"
      id="projectDialog"
      aria-labelledby="caseTitle"
      ref={dialogRef}
      onClick={handleBackdropClick}
    >
      <div className="case-shell">
        <span className="hud-corners" aria-hidden="true" />
        <button
          className="case-close"
          type="button"
          data-close-dialog
          aria-label="Close case study"
          ref={closeRef}
          onClick={closeDialog}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path
              d="m5 5 10 10M15 5 5 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {activeProject ? (
          <>
            <div className="case-media">
              <img
                data-case-image
                src={currentPreview.src}
                alt={currentPreview.alt}
                width="1200"
                height="675"
                style={
                  currentPreview.focus
                    ? ({
                        "--media-focus": currentPreview.focus,
                      } as CSSProperties)
                    : undefined
                }
              />
              <span className="case-media-tag mono" aria-hidden="true">
                Mission brief
              </span>
              <div className="case-media-meta mono">
                <span className="case-status" data-case-status>
                  {activeProject.status}
                </span>
                <span data-case-year>{activeProject.year}</span>
              </div>
            </div>

            {gallery.length > 0 ? (
              <div className="case-gallery-wrap" data-case-gallery-wrap>
                <span className="case-gallery-label mono">Capture reel</span>
                <div
                  className="case-gallery"
                  data-case-gallery
                  role="group"
                  aria-label="Project screenshots"
                >
                  {gallery.map((shot, index) => (
                    <button
                      className="case-thumb"
                      type="button"
                      key={`${shot.src}-${index}`}
                      aria-label={`Show screenshot ${index + 1}${
                        shot.label ? `: ${shot.label}` : ""
                      }`}
                      aria-current={
                        currentPreview.index === index ? "true" : undefined
                      }
                      onClick={() =>
                        setPreview({
                          src: shot.src,
                          alt: shot.alt || activeProject.imageAlt,
                          focus: shot.focus,
                          index,
                        })
                      }
                    >
                      <img
                        src={shot.src}
                        alt=""
                        width="480"
                        height="270"
                        loading="lazy"
                      />
                      {shot.label ? (
                        <span className="case-thumb-label mono">
                          {shot.label}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="case-content" ref={contentRef}>
              <p className="eyebrow" data-case-eyebrow>
                {activeProject.eyebrow}
              </p>
              <h2 className="case-title" id="caseTitle" data-case-title>
                {activeProject.title}
              </h2>
              <p className="case-lead" data-case-lead>
                {activeProject.lead}
              </p>

              <dl className="case-facts" data-case-facts>
                {activeProject.facts.map(([term, value]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="case-columns">
                <div>
                  <h3 className="case-subhead mono">The short version</h3>
                  <div className="case-body" data-case-body>
                    {activeProject.body.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="case-subhead mono">What I did</h3>
                  <ul className="case-highlights" data-case-highlights>
                    {activeProject.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <h3 className="case-subhead mono">Tools</h3>
                  <ul className="tags" data-case-tags>
                    {activeProject.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {codeNotes.length > 0 ? (
                <section
                  className="case-code"
                  data-case-code
                  aria-labelledby="caseCodeTitle"
                >
                  <h3 className="case-subhead mono" id="caseCodeTitle">
                    Code notes
                  </h3>
                  {activeProject.codeIntro ? (
                    <p className="code-intro" data-case-code-intro>
                      {activeProject.codeIntro}
                    </p>
                  ) : null}
                  <div className="case-code-list" data-case-code-list>
                    {codeNotes.map((note) => (
                      <figure className="code-note" key={note.path}>
                        <figcaption className="code-note-head">
                          <span className="code-path mono">{note.path}</span>
                          <span className="code-lang mono">
                            {note.label || note.language || "Code"}
                          </span>
                        </figcaption>
                        <p className="code-note-text">{note.note}</p>
                        <pre
                          tabIndex={0}
                          role="region"
                          aria-label={`Code excerpt: ${note.path}`}
                        >
                          <code>{note.snippet.trim()}</code>
                        </pre>
                      </figure>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="case-actions">
                {activeProject.build?.url ? (
                  <a
                    className="btn btn--primary"
                    href={activeProject.build.url}
                    data-case-build
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span data-case-build-label>
                      {activeProject.build.label || "Open build"}
                    </span>{" "}
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                {activeProject.url ? (
                  <a
                    className="btn btn--ghost"
                    href={activeProject.url}
                    data-case-repo
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View repository <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                {activeProject.devlog ? (
                  <a
                    className="btn btn--ghost"
                    href="#devlog"
                    data-close-dialog
                    data-case-devlog
                    onClick={handleReadDevlog}
                  >
                    Read the notes
                  </a>
                ) : null}
                <button
                  className="btn btn--ghost"
                  type="button"
                  data-case-ask
                  onClick={handleAskAboutProject}
                >
                  Ask me about it
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
