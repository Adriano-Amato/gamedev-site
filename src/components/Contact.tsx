import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import type { ContactRequest } from "../types";
import { sound } from "../lib/audio";
import {
  ContactError,
  contactRelayConfigured,
  sendContactMessage,
} from "../lib/contact";

interface ContactProps {
  request: ContactRequest | null;
}

interface FormValues {
  name: string;
  email: string;
  message: string;
}

interface Receipt {
  id: string;
  project: string;
}

type FieldName = keyof FormValues;
type FieldErrors = Partial<Record<FieldName, string>>;
type FormStatus = "idle" | "sending" | "sent" | "error";

const EMPTY_FORM: FormValues = { name: "", email: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 2000;
const RELAY_TIMEOUT = 15000;

const makeReceiptId = () =>
  `VT-${Date.now().toString(36).toUpperCase().slice(-6)}`;

export function Contact({ request }: ContactProps) {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [project, setProject] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef(0);

  /* A case-study “Ask me about it” hands the project title over here. Keep
     any draft the visitor already typed; just attach the reference and move
     focus to the transmission field. */
  useEffect(() => {
    if (!request || request.token === lastRequestRef.current) return;
    lastRequestRef.current = request.token;
    setProject(request.project);
    setError("");
    setFieldErrors({});
    setStatus((current) => (current === "sending" ? current : "idle"));

    const frame = window.requestAnimationFrame(() => {
      messageRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [request]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const updateField =
    (field: FieldName) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      setFieldErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });

      if (status === "error") {
        setStatus("idle");
        setError("");
      }
    };

  const validate = () => {
    const next: FieldErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();

    if (!name) next.name = "Callsign required.";
    else if (name.length < 2) next.name = "Use at least two characters.";
    else if (name.length > 80) next.name = "Keep the callsign under 80 characters.";

    if (!email) next.email = "Return frequency required.";
    else if (!EMAIL_PATTERN.test(email)) next.email = "Enter a valid email address.";

    if (!message) next.message = "Transmission required.";
    else if (message.length < 10) {
      next.message = "Add a little more detail (10+ characters).";
    } else if (message.length > MAX_MESSAGE) {
      next.message = `Keep the transmission under ${MAX_MESSAGE.toLocaleString()} characters.`;
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const honeypot =
      (form.elements.namedItem("company") as HTMLInputElement | null)?.value.trim() ??
      "";
    const botcheck =
      (form.elements.namedItem("botcheck") as HTMLInputElement | null)?.checked ??
      false;

    /* Quietly accept and drop obvious bots; they never reach the relay. */
    if (honeypot || botcheck) {
      setReceipt({ id: "VT-000000", project: project || "General inquiry" });
      setStatus("sent");
      return;
    }

    if (!validate()) {
      window.requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus();
      });
      return;
    }

    if (!contactRelayConfigured) {
      setStatus("error");
      setError(
        import.meta.env.DEV
          ? "Comms relay not configured. Set VITE_CONTACT_ENDPOINT in .env.local."
          : "The comms relay is offline. Please try again later, or reach out on LinkedIn or GitHub.",
      );
      window.requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, RELAY_TIMEOUT);

    setStatus("sending");
    setError("");

    try {
      await sendContactMessage(
        {
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          project: project || undefined,
        },
        controller.signal,
      );

      setReceipt({
        id: makeReceiptId(),
        project: project || "General inquiry",
      });
      setStatus("sent");
      setValues(EMPTY_FORM);
      setProject("");
      setFieldErrors({});
      sound.morale("liked");
      window.requestAnimationFrame(() => successRef.current?.focus());
    } catch (caught) {
      if (controller.signal.aborted && !timedOut) return;
      setStatus("error");
      setError(
        timedOut
          ? "The relay timed out. Check your connection and try again."
          : caught instanceof ContactError
            ? caught.message
            : "Transmission failed. Check your connection and try again.",
      );
      window.requestAnimationFrame(() => statusRef.current?.focus());
    } finally {
      window.clearTimeout(timeout);
      abortRef.current = null;
    }
  };

  const resetForm = () => {
    setValues(EMPTY_FORM);
    setProject("");
    setStatus("idle");
    setError("");
    setFieldErrors({});
    setReceipt(null);
    window.requestAnimationFrame(() => nameRef.current?.focus());
  };

  const isSending = status === "sending";

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <div className="contact-panel reveal">
          <div className="contact-grid-bg" aria-hidden="true" />
          <span className="hud-corners" aria-hidden="true" />
          <div className="contact-inner">
            <p className="contact-kicker mono">
              <span className="status-dot" aria-hidden="true" />
              Co-op request // comms open
            </p>
            <p className="eyebrow">
              04 <span>/</span> Comms
            </p>
            <h2 className="contact-title">
              Let's build something
              <br />
              <span className="accent">that plays well.</span>
            </h2>
            <p className="contact-copy">
              I'm always happy to talk about game development, Unity, XR, or a
              prototype you're trying to get out of your head. Send a
              transmission through the secure relay and I'll get back to you.
            </p>

            <div className="contact-comms">
              <div className="comms-head">
                <h3 className="comms-title" id="comms-title">
                  Form 88-A <span>//</span> Co-op requisition
                </h3>
                <p className="comms-meta mono">
                  {status === "sent"
                    ? "Receipt logged"
                    : "Secure relay // direct to inbox"}
                </p>
              </div>

              {status === "sent" && receipt ? (
                <div
                  className="comms-receipt"
                  aria-labelledby="comms-receipt-title"
                >
                  <span className="comms-stamp-boy" aria-hidden="true" />
                  <div className="comms-receipt-copy">
                    <p className="comms-receipt-kicker mono">
                      Vault-Tec // Comms Division
                    </p>
                    <h3
                      className="comms-receipt-title"
                      id="comms-receipt-title"
                      ref={successRef}
                      tabIndex={-1}
                    >
                      Transmission received
                    </h3>
                    <p>
                      Your message is in the queue. A reply will be routed to
                      your frequency as soon as possible.
                    </p>
                    <p className="comms-receipt-id mono">
                      Receipt {receipt.id} <span>//</span> {receipt.project}
                    </p>
                    <button
                      className="btn btn--ghost"
                      type="button"
                      onClick={resetForm}
                    >
                      Send another transmission
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  className="comms-form"
                  ref={formRef}
                  aria-labelledby="comms-title"
                  aria-busy={isSending}
                  noValidate
                  onSubmit={handleSubmit}
                >
                  <div className="comms-grid">
                    <div className="comms-field">
                      <label className="comms-label" htmlFor="comms-name">
                        <span>Callsign / name</span>
                        <span className="comms-label-meta">Required</span>
                      </label>
                      <input
                        className="comms-input"
                        id="comms-name"
                        ref={nameRef}
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={80}
                        placeholder="Vault dweller"
                        value={values.name}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={
                          fieldErrors.name ? "comms-name-error" : undefined
                        }
                        onChange={updateField("name")}
                      />
                      {fieldErrors.name ? (
                        <p className="comms-error" id="comms-name-error">
                          {fieldErrors.name}
                        </p>
                      ) : null}
                    </div>

                    <div className="comms-field">
                      <label className="comms-label" htmlFor="comms-email">
                        <span>Return frequency / email</span>
                        <span className="comms-label-meta">Required</span>
                      </label>
                      <input
                        className="comms-input"
                        id="comms-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={120}
                        placeholder="you@example.com"
                        value={values.email}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={
                          fieldErrors.email ? "comms-email-error" : undefined
                        }
                        onChange={updateField("email")}
                      />
                      {fieldErrors.email ? (
                        <p className="comms-error" id="comms-email-error">
                          {fieldErrors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {project ? (
                    <div className="comms-project">
                      <span>RE: {project}</span>
                      <button
                        className="comms-project-clear"
                        type="button"
                        aria-label={`Remove reference to ${project}`}
                        onClick={() => setProject("")}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </div>
                  ) : null}

                  <div className="comms-field">
                    <label className="comms-label" htmlFor="comms-message">
                      <span>Transmission / message</span>
                      <span className="comms-label-meta">
                        {values.message.length}/{MAX_MESSAGE}
                      </span>
                    </label>
                    <textarea
                      className="comms-textarea"
                      id="comms-message"
                      ref={messageRef}
                      name="message"
                      rows={6}
                      required
                      minLength={10}
                      maxLength={MAX_MESSAGE}
                      placeholder="What are you building?"
                      value={values.message}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={
                        fieldErrors.message ? "comms-message-error" : undefined
                      }
                      onChange={updateField("message")}
                    />
                    {fieldErrors.message ? (
                      <p className="comms-error" id="comms-message-error">
                        {fieldErrors.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="comms-honeypot" aria-hidden="true">
                    <label htmlFor="comms-company">Company</label>
                    <input
                      id="comms-company"
                      name="company"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                    <input
                      name="botcheck"
                      type="checkbox"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="comms-foot">
                    <p className="comms-note">
                      Your message is relayed by a third-party form service. No
                      analytics, and no address is published on this page.
                    </p>
                    <button
                      className="btn btn--primary comms-submit"
                      type="submit"
                      disabled={isSending}
                    >
                      {isSending ? "Transmitting..." : "Transmit message"}
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>

                  <p
                    className={`comms-status mono${
                      error ? " comms-status--error" : ""
                    }`}
                    role={error ? "alert" : "status"}
                    aria-live={error ? "assertive" : "polite"}
                    ref={statusRef}
                    tabIndex={-1}
                  >
                    {isSending ? "Contacting relay..." : error}
                  </p>
                </form>
              )}
            </div>

            <div className="contact-meta">
              <p className="availability mono">
                <span className="status-dot" aria-hidden="true" /> Ascea, Italy ·
                UTC+1 · open to a conversation
              </p>
              <ul className="socials" aria-label="Social links">
                <li>
                  <a
                    href="https://github.com/Adriano-Amato"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <span aria-hidden="true">↗</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/adrianoloved"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn <span aria-hidden="true">↗</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
