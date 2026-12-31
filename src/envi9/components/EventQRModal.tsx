import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ExternalLink, MessageCircle, Phone, X } from "lucide-react";
import type { Envi9Event } from "../data/types";
import { categorySuits, dialogArt, fileNumber, known, type EventDetails } from "../data/eventMeta";
import { telOf } from "../data/contacts";
import { useModalDialog } from "./useModalDialog";

interface EventQRModalProps {
  event: Envi9Event | null;
  onClose: () => void;
}

/** A two-sided event card: confirmed details on the face, rules on the reverse. */
export function EventQRModal({ event, onClose }: EventQRModalProps) {
  return createPortal(
    <AnimatePresence>
      {event && <EventDialog key={event.id} event={event} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function EventDialog({ event, onClose }: { event: Envi9Event; onClose: () => void }) {
  const reducedMotion = useReducedMotion() === true;
  const dialogRef = useModalDialog();
  const flipButtonRef = useRef<HTMLButtonElement>(null);
  const didFlip = useRef(false);
  const [flipped, setFlipped] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);
  const details = event as EventDetails;
  const art = dialogArt(event.id);
  const suit = categorySuits[event.category];
  const file = fileNumber(event.id);
  const rules = event.rules.filter(rule => !/^Rules will be announced by the organizers\.?$/i.test(rule.trim()));
  const [poster, ...guidelines] = event.hallPosters ?? [];
  const canPay = !event.preview && Boolean(event.payment?.qrSrc && event.payment.upiId && event.payment.payeeName && event.fee.trim());
  const registrationUrl = canPay ? undefined : details.registrationUrl;
  const teamSize = details.teamSize?.trim();
  const teamLabel = /^(?:1|nil)\s*\(individual\)$/i.test(teamSize ?? "")
    ? "Individual"
    : /^\d+$/.test(teamSize ?? "") ? `${teamSize} per team` : known(teamSize);
  const participantLimit = details.maxParticipants?.trim();
  const limitLabel = participantLimit && !/^nil$/i.test(participantLimit) ? `Max ${participantLimit}` : null;
  const facts = [
    { label: "Date", value: event.preEvent ? known(event.preEventDate) ?? "Pre-event · Date to be announced" : event.day ? `January ${event.day === 1 ? "11" : "12"}, 2027` : null },
    { label: "Time", value: known(event.time) },
    { label: "Venue", value: known(event.venue) },
    { label: "Fee", value: known(event.fee) },
    { label: "Participation", value: [teamLabel, limitLabel].filter(Boolean).join(" · ") },
  ].filter(({ value }) => Boolean(value));
  const prizes = details.prizePool?.split(" · ");
  const extraFacts: [string, string][] = event.preview ? [] : [
    ...(details.eligibility && !rules.some(rule => rule.toLowerCase().includes(details.eligibility!.toLowerCase()) ||
      (/all students/i.test(rule) && /all students/i.test(details.eligibility!)))
      ? [["Eligibility", details.eligibility] as [string, string]] : []),
    ...(details.registrationDeadline && !rules.some(rule => rule.includes(details.registrationDeadline!))
      ? [["Last date to register", details.registrationDeadline] as [string, string]] : []),
    ...(details.organizer ? [["Organizer", details.organizer] as [string, string]] : []),
    ...(details.contact ? [["Contact", details.contact] as [string, string]] : []),
  ];
  const coordinators = (event.coordinators ?? []).filter(person => person.name.trim() && person.phone.trim());

  const copyUpiId = async (upiId: string) => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(upiId);
      setCopyStatus("copied");
      copyTimer.current = setTimeout(() => setCopyStatus("idle"), 3000);
    } catch {
      setCopyStatus("error");
    }
  };

  const flipCard = (next: boolean) => {
    didFlip.current = true;
    setFlipped(next);
  };
  const tapCard = (e: MouseEvent<HTMLDivElement>, next: boolean) => {
    if (e.target instanceof Element && e.target.closest("button,a")) return;
    if (window.getSelection()?.toString()) return;
    flipCard(next);
  };

  return <dialog ref={dialogRef} className="payment-dialog" aria-label={event.title + " event card"}
    onCancel={e => { e.preventDefault(); onClose(); }}>
    <m.div className="evd-overlay" data-category={event.category} data-event={event.id}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : .18 }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <m.article className="evd-panel evd-playing-card"
        initial={reducedMotion ? false : { opacity: 0, y: 24, scale: .97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reducedMotion ? 0 : 16, scale: reducedMotion ? 1 : .98 }}
        transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 30 }}>
        <button type="button" onClick={onClose} aria-label="Close event card" className="evd-close"><X aria-hidden="true" size={22} /></button>
        <AnimatePresence mode="wait" initial={false}>
          {!flipped ? <m.div key="front" className="evd-card-face evd-card-front"
            onClick={e => tapCard(e, true)}
            initial={reducedMotion ? false : { rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { rotateY: 90, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : .22, ease: "easeInOut" }}
            onAnimationComplete={() => { if (didFlip.current) flipButtonRef.current?.focus({ preventScroll: true }); }}>
            {art && <img className="evd-front-art" src={art.src} alt="" aria-hidden="true" style={{ objectPosition: art.focus }} />}
            <div className="evd-face-scroll" data-lenis-prevent>
              <header className="evd-hero">
                <span className="evd-corner" aria-hidden="true"><b>{file}</b>{suit}</span>
                <div className="evd-hero-text">
                  <p className="evd-eyebrow">{event.kind}</p>
                  <h2 className="evd-title">{event.title}</h2>
                </div>
              </header>
              <div className="evd-body evd-body-full">
                <div className="evd-main">
                  <p className="evd-lead">{event.preview
                    ? (details.registrationUrl ? "Registration is open. Event details will be announced by the organizers." : "Event details and registration will be announced by the organizers.")
                    : event.description}</p>
                  {(prizes || facts.length > 0) && <dl className="evd-quick">
                    {prizes && <div className="evd-prize">
                      <dt>Prize pool</dt>
                      <dd>{prizes.map(prize => <span key={prize}>{prize}</span>)}</dd>
                    </div>}
                    {facts.map(({ label, value }, index) => <div key={label}
                      className={facts.length % 2 !== 0 && index === facts.length - 1 ? "evd-fact-wide" : undefined}>
                      <dt>{label}</dt><dd>{value}</dd>
                    </div>)}
                  </dl>}
                  {canPay && event.payment ? <section className="evd-box evd-pay" aria-label="Payment">
                    <img src={event.payment.qrSrc} alt={"UPI payment QR code for " + event.title} />
                    <div>
                      <p>Pay in your UPI app. This site cannot verify a transaction.</p>
                      <p>Payee: <strong>{event.payment.payeeName}</strong></p>
                      <p className="evd-upi">UPI ID: <strong>{event.payment.upiId}</strong></p>
                      <button type="button" onClick={() => void copyUpiId(event.payment!.upiId)} className="evd-copy">Copy UPI ID</button>
                      <p role="status" aria-live="polite" className="evd-copy-status">
                        {copyStatus === "copied" ? "UPI ID copied" : copyStatus === "error" ? "Copy unavailable; select the UPI ID above." : ""}
                      </p>
                    </div>
                  </section> : !event.preview && !registrationUrl && <section className="evd-register" aria-label="Registration">
                    <p>Registration and payment instructions will be posted when confirmed.</p>
                  </section>}
                  {coordinators.length > 0 && <section className="evd-facts-wrap evd-coordinators" aria-label="Event coordinators">
                    <h3>Event coordinators</h3>
                    <ul>{coordinators.map(person => <li key={person.name}>
                      <span>{person.name}</span>
                      <span className="evd-coord-actions">
                        <a href={"tel:" + telOf(person.phone)}><Phone aria-hidden="true" size={15} /><span className="sr-only">Call {person.name}: </span>{person.phone}</a>
                        {person.whatsapp && <a href={person.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" size={15} />WhatsApp<span className="sr-only"> {person.name} (opens WhatsApp with a message ready to send)</span></a>}
                      </span>
                    </li>)}</ul>
                  </section>}
                  {poster && !poster.visibleFraction && <a className="evd-material-link" href={poster.src} target="_blank" rel="noopener noreferrer">
                    View official poster <ExternalLink aria-hidden="true" size={15} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>}
                </div>
              </div>
            </div>
            <footer className="evd-card-actions">
              <span className="evd-mirrored-corner" aria-hidden="true"><b>{file}</b>{suit}</span>
              {registrationUrl && <a className="evd-register-link" href={registrationUrl} target="_blank" rel="noopener noreferrer">
                Register<span className="sr-only"> for {event.title} (opens in a new tab)</span>
              </a>}
              <button ref={flipButtonRef} type="button" className="evd-flip-control" onClick={() => flipCard(true)}>
                <span>Flip for rules</span><ArrowRight aria-hidden="true" size={16} />
              </button>
            </footer>
          </m.div> : <m.div key="back" className="evd-card-face evd-card-back"
            onClick={e => tapCard(e, false)}
            initial={reducedMotion ? false : { rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { rotateY: 90, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : .22, ease: "easeInOut" }}
            onAnimationComplete={() => { if (didFlip.current) flipButtonRef.current?.focus({ preventScroll: true }); }}>
            <div className="evd-face-scroll" data-lenis-prevent>
              <div className="evd-back-heading">
                <span className="evd-back-corner" aria-hidden="true">J<span>{suit}</span></span>
                <p className="evd-eyebrow">Rules</p>
                <h2>{event.title}</h2>
              </div>
              <div className="evd-back-content">
                {guidelines.map(guideline => <a key={guideline.src} className="evd-material-link" href={guideline.src} target="_blank" rel="noopener noreferrer">
                  View official guidelines <ExternalLink aria-hidden="true" size={15} />
                  <span className="sr-only"> for {event.title} (opens in a new tab)</span>
                </a>)}
                {rules.length > 0 ? <section aria-label="Rules">
                  <ol className="evd-list">{rules.map((rule, index) => <li key={event.id + "-rule-" + index}>{rule}</li>)}</ol>
                </section> : <p>Rules will be announced by the organizers.</p>}
                {Boolean(details.objectives?.length) && <section>
                  <h3>Judging and deliverables</h3>
                  <ul className="evd-list">{details.objectives!.map((objective, index) => <li key={index}>{objective}</li>)}</ul>
                </section>}
                {extraFacts.length > 0 && <section>
                  <h3>More information</h3>
                  <dl className="evd-facts">{extraFacts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                </section>}
              </div>
            </div>
            <footer className="evd-card-actions">
              <span className="evd-mirrored-corner" aria-hidden="true"><b>J</b>{suit}</span>
              <button ref={flipButtonRef} type="button" className="evd-flip-control" onClick={() => flipCard(false)}>
                <ArrowLeft aria-hidden="true" size={16} /><span>Flip to details</span>
              </button>
            </footer>
          </m.div>}
        </AnimatePresence>
      </m.article>
    </m.div>
  </dialog>;
}
