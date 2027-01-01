import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { OrderLinks } from '../components/OrderLinks';
import { pieceById } from '../data/pieces';
import { parseTilet } from '../lib/inquiry';
import { orderMessage, pieceLines, tiletLines } from '../lib/order';
import { site } from '../lib/site';
import { addisNow, useShopStatus } from './shopHours';
import { emailBody, mailtoFor, messageWithAttachments, patternName, subjectFor, TOPICS, type Draft } from './visitMessage';
import './Visit.css';

/** A form service that accepts a POST. Without it the form hands over to the visitor's email app. */
const ENDPOINT = (import.meta.env.VITE_FORM_ENDPOINT as string | undefined)?.trim() || '';
const TIMEOUT_MS = 20_000;
/** Some email apps cut off links much longer than this. */
const LONG_MAILTO = 1900;

type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'handed-off';
type Copy = 'idle' | 'copied' | 'manual';
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'date' | 'message', string>>;

function validate(d: Draft, hasAttachment: boolean, today: string, dateIncomplete: boolean): Errors {
  const e: Errors = {};
  const email = d.email.trim(), phone = d.phone.trim();
  if (!d.name.trim()) e.name = 'Enter your name.';
  if (!email && !phone) e.email = 'Enter an email address or a phone number so the shop can reply.';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'This email address is not complete. It should look like name@example.com.';
  if (phone && (phone.replace(/\D/g, '').length < 7 || !/^[+\d\s().-]+$/.test(phone))) e.phone = 'Enter the phone number with digits only, for example 0911 234 567.';
  if (dateIncomplete) e.date = 'Finish the date, or clear it.';
  else if (d.date && d.date < today) e.date = 'That date has passed. Choose a later one or leave it empty.';
  if (!d.message.trim() && !hasAttachment) e.message = 'Write what you would like to ask or order.';
  return e;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function Visit() {
  const [params, setParams] = useSearchParams();
  const piece = pieceById(params.get('piece'));
  const tilet = parseTilet(params.get('tilet'));
  const attached = Boolean(piece || tilet);
  const startTopic = tilet ? TOPICS[2] : piece ? TOPICS[0] : TOPICS[1];

  const [draft, setDraft] = useState<Draft>({ name: '', email: '', phone: '', topic: startTopic, date: '', message: '' });
  const [status, setStatus] = useState<Status>('idle');
  const [copy, setCopy] = useState<Copy>('idle');
  const [tried, setTried] = useState(false);
  const [dateIncomplete, setDateIncomplete] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const manualRef = useRef<HTMLTextAreaElement>(null);
  const shop = useShopStatus();

  const today = addisNow().date;
  const errors = tried ? validate(draft, attached, today, dateIncomplete) : {};
  const subject = subjectFor(draft, piece);
  const body = emailBody(draft, piece, tilet);
  const mailto = mailtoFor(subject, body);
  const chat = orderMessage(
    draft.message.trim() || `I'd like to ask about: ${draft.topic.toLowerCase()}.`,
    piece && pieceLines(piece),
    tilet && tiletLines(tilet),
    draft.name.trim() && `My name is ${draft.name.trim()}.`,
  );
  // Hidden from people; simple bots fill every field they find.
  const trapRef = useRef<HTMLInputElement>(null);

  // An "ask about this" link followed while already here.
  useEffect(() => {
    if (attached) setDraft((d) => ({ ...d, topic: startTopic }));
  }, [params.get('piece'), params.get('tilet')]);

  useEffect(() => {
    if (status === 'sent' || status === 'failed' || status === 'handed-off') {
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [status]);

  useEffect(() => { if (copy === 'manual') manualRef.current?.select(); }, [copy]);

  const set = (key: keyof Draft) => (e: { target: { value: string } }) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    // Earlier notices described the old text.
    if (status === 'handed-off' || status === 'failed') setStatus('idle');
    setCopy('idle');
  };

  const removeAttachment = (key: 'piece' | 'tilet') => {
    setParams((p) => { p.delete(key); return p; }, { replace: true });
    setStatus('idle');
    setCopy('idle');
    formRef.current?.querySelector<HTMLElement>('#vis-name')?.focus({ preventScroll: true });
  };

  const check = () => {
    setTried(true);
    const found = validate(draft, attached, today, dateIncomplete);
    const first = (['name', 'email', 'phone', 'date', 'message'] as const).find((k) => found[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#vis-${first}`)?.focus();
    return !first;
  };

  const post = async () => {
    setStatus('sending');
    const data = new FormData();
    data.append('name', draft.name.trim());
    if (draft.email.trim()) data.append('email', draft.email.trim());
    if (draft.phone.trim()) data.append('phone', draft.phone.trim());
    data.append('_subject', subject);
    data.append('about', draft.topic);
    if (draft.date) data.append('occasion_date', draft.date);
    if (piece) data.append('piece', `${piece.title} (${piece.id})`);
    if (tilet) data.append('tilet', `${patternName(tilet.pattern)}: ${tilet.colors.join(', ')}`);
    data.append('message', messageWithAttachments(draft, piece, tilet));

    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: abort.signal });
      setStatus(res.ok ? 'sent' : 'failed');
    } catch {
      setStatus('failed');
    } finally {
      clearTimeout(timer);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending' || !check()) return;
    setCopy('idle');
    // Show the other ways to reach the shop, in case autofill caught a real person.
    if (ENDPOINT && trapRef.current?.value) { setStatus('failed'); return; }
    if (ENDPOINT) { void post(); return; }
    const a = document.createElement('a');
    a.href = mailto;
    a.click();
    setStatus('handed-off');
  };

  const copyMessage = async () => {
    if (!check()) return;
    setCopy((await copyText(`To: ${site.email}\nSubject: ${subject}\n\n${body}`)) ? 'copied' : 'manual');
  };

  const startAgain = () => {
    setDraft((d) => ({ ...d, topic: TOPICS[1], date: '', message: '' }));
    setParams({}, { replace: true });
    setTried(false);
    setStatus('idle');
  };

  const field = (key: keyof Errors, hintId?: string) => ({
    id: `vis-${key}`,
    name: key,
    value: draft[key],
    onChange: set(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': [errors[key] && `vis-${key}-error`, hintId].filter(Boolean).join(' ') || undefined,
  });
  const error = (key: keyof Errors) => errors[key] && <p className="vis-error" id={`vis-${key}-error`}>{errors[key]}</p>;

  const copyButton = (
    <button type="button" className="btn" onClick={copyMessage}>{copy === 'copied' ? 'Message copied' : 'Copy the message'}</button>
  );

  return (
    <div className="vis">
      <header className="vis-intro">
        <h1>Ask the shop</h1>
        <p className="vis-lede">About a piece, a custom order or a tilet design of your own. You can also come to {site.address[0]}.</p>
        <p className="vis-quick">
          <span className={`vis-state${shop.open ? ' is-open' : ''}`}>{shop.label}</span>
          <span>{shop.next} (Addis Ababa time)</span>
          <a href={site.phoneHref}>Call {site.phoneDisplay}</a>
        </p>
      </header>

      <section className="vis-write" aria-label="Inquiry form">
        {status === 'sent' ? (
          <div className="vis-result" ref={resultRef} tabIndex={-1} role="status">
            <h2>Your message was sent</h2>
            <p>The shop can reply to {[draft.email.trim(), draft.phone.trim()].filter(Boolean).join(' or ')}. For anything urgent, call <a href={site.phoneHref}>{site.phoneDisplay}</a>.</p>
            <div className="vis-actions">
              <button type="button" className="btn" onClick={startAgain}>Write another message</button>
              <Link className="btn" to="/collection">See the collection</Link>
            </div>
          </div>
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate>
            {piece && (
              <div className="vis-attach">
                <img src={piece.image} alt="" />
                <div>
                  <p className="vis-attach-title">{piece.title}</p>
                  <p>Goes with your message.</p>
                  <button type="button" className="vis-remove" onClick={() => removeAttachment('piece')}>Remove this piece</button>
                </div>
              </div>
            )}
            {tilet && (
              <div className="vis-attach">
                <div className="vis-swatches" role="img" aria-label={`Colours ${tilet.colors.join(', ')}`}>
                  {tilet.colors.map((c, i) => <span key={i} style={{ background: c }} />)}
                </div>
                <div>
                  <p className="vis-attach-title">Your tilet design: {patternName(tilet.pattern)}</p>
                  <p>Goes with your message.</p>
                  <button type="button" className="vis-remove" onClick={() => removeAttachment('tilet')}>Remove this design</button>
                </div>
              </div>
            )}

            <fieldset className="vis-fields" disabled={status === 'sending'}>
              <div className="vis-field vis-wide">
                <label htmlFor="vis-name">Your name</label>
                <input {...field('name')} type="text" autoComplete="name" maxLength={100} required />
                {error('name')}
              </div>

              <p className="vis-hint vis-wide" id="vis-reply-hint">Give an email address, a phone number or both, so the shop can reply.</p>
              <div className="vis-field">
                <label htmlFor="vis-email">Email</label>
                <input {...field('email', 'vis-reply-hint')} type="email" autoComplete="email" inputMode="email" maxLength={150} />
                {error('email')}
              </div>
              <div className="vis-field">
                <label htmlFor="vis-phone">Phone</label>
                <input {...field('phone', 'vis-reply-hint')} type="tel" autoComplete="tel" maxLength={30} />
                {error('phone')}
              </div>

              <div className="vis-field">
                <label htmlFor="vis-topic">What is it about?</label>
                <select id="vis-topic" name="topic" value={draft.topic} onChange={set('topic')}>
                  {TOPICS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="vis-field">
                <label htmlFor="vis-date">Date of the occasion (optional)</label>
                <input
                  {...field('date')}
                  type="date"
                  min={today}
                  onBlur={(e) => setDateIncomplete(e.target.validity.badInput)}
                  onChange={(e) => { setDateIncomplete(e.target.validity.badInput); set('date')(e); }}
                />
                {error('date')}
              </div>

              <div className="vis-field vis-wide">
                <label htmlFor="vis-message">{attached ? 'Message (optional)' : 'Message'}</label>
                <textarea {...field('message')} rows={6} maxLength={1500} required={!attached} />
                {error('message')}
              </div>
            </fieldset>

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="vis-website">Leave this empty</label>
              <input ref={trapRef} id="vis-website" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="vis-actions">
              <button type="submit" className="btn btn--solid" disabled={status === 'sending'}>
                {ENDPOINT ? (status === 'sending' ? 'Sending…' : 'Send message') : 'Open in my email app'}
              </button>
              {!ENDPOINT && copyButton}
            </div>
            {!ENDPOINT && status !== 'handed-off' && (
              <p className="vis-hint">This opens your email app with the message filled in. Nothing is sent until you press send there.</p>
            )}
            {!ENDPOINT && mailto.length > LONG_MAILTO && (
              <p className="vis-hint">This message is long, so your email app may cut it short. Copy the message and paste it in to be sure it all arrives.</p>
            )}

            <OrderLinks lead="Or send it on chat" message={chat} />
            <p className="vis-hint">
              {ENDPOINT
                ? 'What you type here goes to the shop through an online form service, so it can answer you.'
                : 'This site does not store what you type. The email and chat buttons pass it to the app you choose.'}
              {ENDPOINT && ' Chat buttons open WhatsApp or Telegram instead.'}
            </p>

            <p className="sr-only" aria-live="polite">{status === 'sending' ? 'Sending your message' : copy === 'copied' ? 'Message copied' : ''}</p>

            {status === 'handed-off' && (
              <div className="vis-result" ref={resultRef} tabIndex={-1} role="status">
                <h2>Finish in your email app</h2>
                <p>Your message is not sent yet. Check it in your email app and press send there.</p>
                <p>Nothing opened? <a href={mailto}>Try opening it again</a>, or copy the message and send it to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
              </div>
            )}

            {status === 'failed' && (
              <div className="vis-result vis-result--failed" ref={resultRef} tabIndex={-1} role="alert">
                <h2>Your message was not sent</h2>
                <p>What you typed is still here. Check your connection and try again, or reach the shop another way.</p>
                <div className="vis-actions">
                  <a className="btn" href={mailto}>Email it instead</a>
                  <a className="btn" href={site.phoneHref}>Call {site.phoneDisplay}</a>
                  {copyButton}
                </div>
              </div>
            )}

            {copy === 'manual' && (
              <div className="vis-field">
                <label htmlFor="vis-manual">Your browser blocked copying. Select this text and copy it.</label>
                <textarea id="vis-manual" ref={manualRef} readOnly rows={8} value={`To: ${site.email}\nSubject: ${subject}\n\n${body}`} />
              </div>
            )}
          </form>
        )}
      </section>

      <aside className="vis-shop on-ink" aria-labelledby="vis-shop-title">
        <h2 id="vis-shop-title">The shop</h2>
        <address>{site.address.map((line) => <span key={line}>{line}</span>)}</address>
        <a className="btn" href={site.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps</a>

        <h3>Hours</h3>
        <p className="vis-now"><strong>{shop.label}.</strong> {shop.next}.</p>
        <dl className="vis-hours">
          {site.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}
        </dl>

        <h3>Contact</h3>
        <ul className="vis-contact">
          <li><a href={site.phoneHref}>{site.phoneDisplay}</a></li>
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><a href={site.instagramUrl} target="_blank" rel="noreferrer">Instagram {site.instagramHandle}</a></li>
        </ul>

        <ul className="vis-services">
          {site.services.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </aside>
    </div>
  );
}
