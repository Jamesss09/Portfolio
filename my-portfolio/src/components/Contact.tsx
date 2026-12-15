import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Loader2, Mail, Send } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import SectionHeading from './ui/SectionHeading';
import { links, profile } from '../../shared/portfolio';

/** Contact endpoints — single-sourced from `shared/portfolio` (also feeds Jamelet). */
const EMAIL = links.email;
const GITHUB_URL = links.github;
const GITHUB_HANDLE = links.githubHandle;
const LINKEDIN_URL = links.linkedin;
const LINKEDIN_HANDLE = links.linkedinHandle;

/**
 * Web3Forms access key — verified. Form submissions go
 * straight to jamescarlenquig26@gmail.com.
 */
const WEB3FORMS_ACCESS_KEY = '0bface83-8003-4449-852b-682755464861';

const PURPOSES = [
  'Internship opportunity',
  'Part-time opportunity',
  'Freelance project',
  'Collaboration',
  'Project help',
  'Just saying hi',
] as const;

const MESSAGE_MAX = 1000;

type Status = 'idle' | 'sending' | 'success' | 'error';
type FieldName = 'name' | 'email' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;

const fieldBaseClasses =
  'w-full border bg-bg-primary/45 px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/80 transition-colors focus:outline-none focus:ring-2';

function inputClasses(invalid: boolean) {
  return `${fieldBaseClasses} ${
    invalid
      ? 'border-red-400/70 focus:border-red-400 focus:ring-red-400/70'
      : 'border-border/70 focus:border-primary-soft focus:ring-primary-soft/70'
  }`;
}

const labelClasses =
  'mb-2 block text-[10px] font-medium uppercase tracking-[0.18em] text-text-secondary';

const Contact = () => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]>('Collaboration');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState('');
  const [copied, setCopied] = useState(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);

  const clearFieldError = (field: FieldName) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  // Clear a stale success/error banner as soon as the visitor edits again.
  const resetFeedback = () => {
    if (status !== 'idle' && status !== 'sending') setStatus('idle');
    if (apiError) setApiError('');
  };

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — fall back to opening the mail app
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError('');

    const trimmedName = name.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = message.trim();

    const nextErrors: FieldErrors = {};
    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (trimmedMessage.length < 10) {
      nextErrors.message = 'Please write a message of at least 10 characters.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('idle');
      // Wait for the summary to render, then move focus to it so keyboard and
      // screen-reader users land on the list of problems.
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    // Fallback: no access key configured yet → open the visitor's email app
    if (!WEB3FORMS_ACCESS_KEY) {
      const subject = encodeURIComponent(`Portfolio contact [${purpose}] — ${trimmedName}`);
      const body = encodeURIComponent(
        `Name: ${trimmedName}\nEmail: ${trimmedEmail}\nPurpose: ${purpose}\n\n${trimmedMessage}`
      );
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          // Deliverability: explicit sender identity + reply-to keeps
          // Gmail from filing Web3Forms mail as spam.
          // Note: `email` is already used as reply-to by default;
          // `replyto` here is just explicit. `botcheck` must be
          // boolean false (empty string fails validation).
          from_name: `Portfolio Contact — ${trimmedName}`,
          replyto: trimmedEmail,
          subject: `Portfolio contact [${purpose}] — ${trimmedName}`,
          botcheck: false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setName('');
        setSenderEmail('');
        setMessage('');
      } else {
        const reason =
          data?.message || data?.body?.message || `Request failed (HTTP ${res.status}).`;
        console.error('Web3Forms error:', reason, data);
        setApiError(String(reason));
        setStatus('error');
      }
    } catch (err) {
      console.error('Web3Forms network error:', err);
      setApiError('Network error — check your connection or adblocker and try again.');
      setStatus('error');
    }
  };

  const errorEntries = (
    Object.entries(fieldErrors) as Array<[FieldName, string | undefined]>
  ).filter((entry): entry is [FieldName, string] => Boolean(entry[1]));

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-border/50 bg-bg-dark/35 px-6 pb-36 pt-20 md:px-10 md:pb-28 md:pt-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionHeading title="Let's Build Something Together" />
          <p className="mb-12 max-w-2xl text-lg font-light leading-relaxed text-text-secondary sm:text-xl">
            {profile.tagline}
          </p>

          <div className="grid items-start gap-12 lg:grid-cols-5 lg:gap-16">
            {/* Left: info + socials */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-3xl font-medium tracking-tight text-text-primary">
                Let's connect
              </h3>
              <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-text-secondary">
                The fastest way to reach me is the form — it lands straight in my inbox.
                Prefer email or socials? Use the links below.
              </p>

              <ul className="mt-8 border-t border-border/70">
                <li className="border-b border-border/70">
                  <div className="flex items-center gap-4 py-4">
                    <span className="flex size-9 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-primary-light">
                      <Mail size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                        Email
                      </p>
                      <a
                        href={`mailto:${EMAIL}`}
                        className="mt-1 block truncate text-sm text-text-primary transition-colors hover:text-primary-soft"
                      >
                        {EMAIL}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label="Copy email address"
                      title="Copy email"
                      className="flex size-8 shrink-0 items-center justify-center border border-border/70 text-text-secondary transition-colors hover:border-primary-soft hover:text-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                    >
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                  </div>
                </li>
                <li className="border-b border-border/70">
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-primary-light">
                      <LinkedinIcon width={17} height={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                        LinkedIn
                      </span>
                      <span className="mt-1 block truncate text-sm text-text-primary transition-colors group-hover:text-primary-soft">
                        {LINKEDIN_HANDLE}
                      </span>
                    </span>
                  </a>
                </li>
                <li className="border-b border-border/70">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-primary-light">
                      <GithubIcon width={17} height={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                        GitHub
                      </span>
                      <span className="mt-1 block truncate text-sm text-text-primary transition-colors group-hover:text-primary-soft">
                        {GITHUB_HANDLE}
                      </span>
                    </span>
                  </a>
                </li>
              </ul>

              {copied && (
                <p className="mt-4 text-sm text-green-400" role="status">
                  Email copied!
                </p>
              )}
            </div>

            {/* Right: form card */}
            <form
              noValidate
              onSubmit={handleSubmit}
              className="border border-border/70 bg-bg-card/40 p-6 text-left shadow-[0_32px_80px_-52px_rgba(0,0,0,0.9)] sm:p-8 lg:col-span-3"
            >
              {/* Honeypot — invisible to humans, catches bots */}
              <input
                type="checkbox"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {errorEntries.length > 0 && (
                <div
                  ref={errorSummaryRef}
                  role="alert"
                  tabIndex={-1}
                  aria-labelledby="form-error-title"
                  className="mb-5 border border-red-400/50 bg-red-400/5 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-400/70"
                >
                  <p id="form-error-title" className="text-sm font-semibold text-red-400">
                    There is a problem with this form
                  </p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {errorEntries.map(([field, message]) => (
                      <li key={field}>
                        <a
                          href={`#${field}`}
                          onClick={(event) => {
                            event.preventDefault();
                            document.getElementById(field)?.focus();
                          }}
                          className="text-red-400 underline decoration-red-400/40 underline-offset-4 hover:decoration-red-400"
                        >
                          {message}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mb-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelClasses}>
                    Your Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                      resetFeedback();
                    }}
                    placeholder="Jemuzu"
                    autoComplete="name"
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                    className={inputClasses(Boolean(fieldErrors.name))}
                  />
                  {fieldErrors.name && (
                    <p id="name-error" className="mt-1.5 text-xs text-red-400">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className={labelClasses}>
                    Your Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => {
                      setSenderEmail(e.target.value);
                      clearFieldError('email');
                      resetFeedback();
                    }}
                    placeholder="jemuzu@example.com"
                    autoComplete="email"
                    aria-invalid={fieldErrors.email ? true : undefined}
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    className={inputClasses(Boolean(fieldErrors.email))}
                  />
                  {fieldErrors.email && (
                    <p id="email-error" className="mt-1.5 text-xs text-red-400">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mb-5">
                <label htmlFor="purpose" className={labelClasses}>
                  What's this about?
                </label>
                <select
                  id="purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as (typeof PURPOSES)[number])}
                  className={inputClasses(false)}
                >
                  {PURPOSES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <div className="mb-2 flex items-baseline justify-between">
                  <label htmlFor="message" className={`${labelClasses} mb-0`}>
                    Message
                  </label>
                  <span className="text-[10px] tracking-wide text-text-secondary">
                    {message.length}/{MESSAGE_MAX}
                  </span>
                </div>
                <textarea
                  id="message"
                  required
                  rows={5}
                  minLength={10}
                  maxLength={MESSAGE_MAX}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearFieldError('message');
                    resetFeedback();
                  }}
                  placeholder="Share your idea, project, or just say hi..."
                  aria-invalid={fieldErrors.message ? true : undefined}
                  aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                  className={`${inputClasses(Boolean(fieldErrors.message))} resize-none`}
                />
                {fieldErrors.message && (
                  <p id="message-error" className="mt-1.5 text-xs text-red-400">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex w-full items-center justify-center gap-2 bg-primary px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-bg-card disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send size={15} aria-hidden="true" />
                    Send Message
                  </>
                )}
              </button>

              {/* Status messages */}
              {status === 'success' && (
                <p
                  ref={successRef}
                  tabIndex={-1}
                  role="status"
                  className="mt-3 text-center text-sm text-green-400 focus:outline-none"
                >
                  Sent! Thanks for reaching out — I'll get back to you soon.
                </p>
              )}
              {status === 'error' && (
                <p role="alert" className="mt-3 text-center text-sm text-red-400">
                  {apiError
                    ? `Send failed: ${apiError}`
                    : `Something went wrong. Please try again, or email me directly at ${EMAIL}.`}
                </p>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
