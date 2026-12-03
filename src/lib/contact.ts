export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  project?: string;
}

interface RelayResponse {
  success?: boolean;
  ok?: boolean;
  message?: string;
  errors?: Array<{ message?: string }>;
}

const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT ?? "").trim();
const ACCESS_KEY = (import.meta.env.VITE_CONTACT_ACCESS_KEY ?? "").trim();

/* The destination inbox lives in the relay dashboard, never in this bundle.
   The access key is public by design; it only identifies the form. */
export const contactRelayConfigured = Boolean(ENDPOINT);

export class ContactError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContactError";
  }
}

export async function sendContactMessage(
  message: ContactMessage,
  signal?: AbortSignal,
): Promise<void> {
  if (!ENDPOINT) {
    throw new ContactError("The comms relay is not configured.");
  }

  const project = message.project?.trim() || "General inquiry";
  const name = message.name.trim();
  const email = message.email.trim();
  const subject = message.project
    ? `Portfolio transmission — ${project}`
    : "Portfolio transmission";
  const payload: Record<string, string | boolean> = {
    name,
    email,
    message: message.message.trim(),
    project,
    subject,
    _subject: subject,
    from_name: name,
    replyto: email,
    _replyto: email,
    botcheck: false,
  };

  if (ACCESS_KEY) payload.access_key = ACCESS_KEY;

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ContactError(
      "The relay could not be reached. Check your connection and try again.",
    );
  }

  if (response.status === 429) {
    throw new ContactError(
      "The relay is rate-limiting transmissions. Try again in a minute.",
    );
  }

  if (!response.ok) {
    throw new ContactError(
      `The relay rejected the transmission (${response.status}).`,
    );
  }

  const body = await response.text();
  if (!body) return;

  try {
    const data = JSON.parse(body) as RelayResponse;
    if (data.success === false || data.ok === false) {
      throw new ContactError(
        data.message ||
          data.errors?.[0]?.message ||
          "The relay rejected the transmission.",
      );
    }
  } catch (error) {
    if (error instanceof ContactError) throw error;
    /* A plain-text or empty success response is still a success. */
  }
}
