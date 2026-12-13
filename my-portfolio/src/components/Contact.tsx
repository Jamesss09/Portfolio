import { useState, type FormEvent } from 'react';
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

const fieldClasses =
  'w-full border border-border/70 bg-bg-primary/45 px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/80 transition-colors focus:border-primary-soft focus:outline-none focus:ring-1 focus:ring-primary-soft';
const labelClasses =
  'mb-2 block text-[10px] font-medium uppercase tracking-[0.18em] text-text-secondary';

const Contact = () => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]>('Collaboration');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [formError, setFormError] = useState('');
  const [apiError, setApiError] = useState('');
  const [copied, setCopied] = useState(false);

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
    setFormError('');
    setApiError('');

    const trimmedName = name.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setFormError('Please write a message of at least 10 characters.');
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

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-border/50 bg-bg-dark/35 px-6 py-20 md:px-10 md:py-28"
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
                      <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                        Email
                      </p>
                      <a
                        href={`mailto:${EMAIL}`}
                        className="mt-1 block truncate text-sm text-text-primary transition-colors hover:text-primary-light"
                      >
                        {EMAIL}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label="Copy email address"
                      title="Copy email"
                      className="flex size-8 shrink-0 items-center justify-center border border-border/70 text-text-secondary transition-colors hover:border-primary-light hover:text-primary-light"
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
                    className="group flex items-center gap-4 py-4"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-primary-light">
                      <LinkedinIcon width={17} height={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[9px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                        LinkedIn
                      </span>
                      <span className="mt-1 block truncate text-sm text-text-primary transition-colors group-hover:text-primary-light">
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
                    className="group flex items-center gap-4 py-4"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-primary-light">
                      <GithubIcon width={17} height={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[9px] font-medium uppercase tracking-[0.2em] text-text-secondary">
                        GitHub
                      </span>
                      <span className="mt-1 block truncate text-sm text-text-primary transition-colors group-hover:text-primary-light">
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
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jemuzu"
                    autoComplete="name"
                    className={fieldClasses}
                  />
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
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="jemuzu@example.com"
                    autoComplete="email"
                    className={fieldClasses}
                  />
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
                  className={fieldClasses}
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
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your idea, project, or just say hi..."
                  className={`${fieldClasses} resize-none`}
                />
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex w-full items-center justify-center gap-2 bg-primary px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    Send Message
                  </>
                )}
              </button>

              {/* Status messages */}
              <div aria-live="polite">
                {formError && (
                  <p className="mt-3 text-center text-sm text-red-400">{formError}</p>
                )}
                {status === 'success' && (
                  <p className="mt-3 text-center text-sm text-green-400">
                    Sent! Thanks for reaching out — I'll get back to you soon.
                  </p>
                )}
                {status === 'error' && !formError && (
                  <p className="mt-3 text-center text-sm text-red-400">
                    {apiError
                      ? `Send failed: ${apiError}`
                      : `Something went wrong. Please try again, or email me directly at ${EMAIL}.`}
                  </p>
                )}
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
