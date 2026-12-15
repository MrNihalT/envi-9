import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, CalendarDays, Clock, ExternalLink, IndianRupee, MapPin, Maximize2, MessageCircle, Phone, Ticket, Trophy, Users, X } from "lucide-react";
import type { Envi9Event } from "../data/types";
import { categorySuits, dialogArt, displayPoster, displayPosterSize, fileNumber, known, posterDetailsConfirmed, posterOriginal, type EventDetails } from "../data/eventMeta";
import { hallPosters, type HallPoster } from "../data/hallPosters";
import { telOf } from "../data/contacts";

interface EventQRModalProps {
  event: Envi9Event | null;
  onClose: () => void;
}

/** Event file dialog: card art, facts, poster and, when approved data exists, static payment instructions. */
export function EventQRModal({ event, onClose }: EventQRModalProps) {
  return createPortal(
    <AnimatePresence>
      {event && <EventDialog key={event.id} event={event} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function EventDialog({ event, onClose }: { event: Envi9Event; onClose: () => void }) {
  const lenis = useLenis();
  const reducedMotion = useReducedMotion() === true;
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const posterButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const changedView = useRef(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const [posterView, setPosterView] = useState(false);
  const [posterIndex, setPosterIndex] = useState(0);

  const details = event as EventDetails;
  const art = dialogArt(event.id);
  const poster = event.eventPoster;
  const eventHallPosters = hallPosters[event.id];
  const fullPosters: HallPoster[] | null = eventHallPosters ?? (poster && posterDetailsConfirmed
    ? [{ src: posterOriginal(poster), label: `${event.title} poster`, width: 900, height: 1200 }]
    : null);
  const activePoster = fullPosters?.[posterIndex];
  const suit = categorySuits[event.category];
  const file = fileNumber(event.id);
  const canPay = !event.preview && Boolean(event.payment?.qrSrc && event.payment.upiId && event.payment.payeeName && event.fee.trim());
  const rules = event.rules.filter(rule => !/will be announced/i.test(rule));
  const quick: { icon: typeof CalendarDays; label: string; value: string | null }[] = [
    ...(details.prizePool ? [{ icon: Trophy, label: "Prize pool", value: details.prizePool }] : []),
    { icon: CalendarDays, label: "Date", value: event.day ? `January ${event.day === 1 ? "11" : "12"}, 2027` : null },
    { icon: Clock, label: "Time", value: known(event.time) },
    { icon: MapPin, label: "Venue", value: known(event.venue) },
    { icon: IndianRupee, label: "Fee", value: known(event.fee) },
    ...(details.teamSize || details.maxParticipants ? [{
      icon: Users,
      label: "Team / Limit",
      value: [details.teamSize, details.maxParticipants ? `Max ${details.maxParticipants}` : null].filter(Boolean).join(" · "),
    }] : []),
  ].filter(item => Boolean(item.value));
  // Coordinators are confirmed contacts, so they show even while the rest of a preview event is pending.
  const coordinators = (event.coordinators ?? []).filter(person => person.name.trim() && person.phone.trim());
  const extraFacts: [string, string][] = event.preview ? [] : [
    ...(details.eligibility && !rules.some(rule => rule.toLowerCase().includes(details.eligibility!.toLowerCase()))
      ? [["Eligibility", details.eligibility] as [string, string]] : []),
    ...(details.registrationDeadline ? [["Last date to register", details.registrationDeadline] as [string, string]] : []),
    ...(details.organizer ? [["Organizer", details.organizer] as [string, string]] : []),
    ...(details.contact ? [["Contact", details.contact] as [string, string]] : []),
  ];

  // Native modality keeps the page inert until AnimatePresence finishes the exit.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (resume) lenis.start();
    };
  }, [lenis]);

  // Reset scroll when switching views; focus moves after the new view has finished entering.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    changedView.current = true;
    bodyRef.current?.scrollTo({ top: 0 });
  }, [posterView]);

  const copyUpiId = async (upiId: string) => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return <dialog ref={dialogRef} className="payment-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={e => { e.preventDefault(); if (posterView) setPosterView(false); else onClose(); }}>
    <motion.div className="evd-overlay" data-category={event.category}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .18 }}
      onMouseDown={mouseEvent => { if (mouseEvent.target === mouseEvent.currentTarget) onClose(); }}>
      <motion.article className="evd-panel"
        initial={reducedMotion ? false : { opacity: 0, y: 28, scale: .97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reducedMotion ? 0 : 18, scale: reducedMotion ? 1 : .98 }}
        transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 30 }}>

        <button type="button" onClick={onClose} aria-label="Close event details" className="evd-close"><X aria-hidden="true" size={22} /></button>

        <div ref={bodyRef} data-lenis-prevent className="evd-scroll">
          <AnimatePresence mode="wait" initial={false}>
          {posterView && activePoster ? <motion.div key="poster" className="evd-poster-view"
            initial="hidden" animate="shown" exit="hidden"
            variants={{ hidden: { opacity: 0, x: reducedMotion ? 0 : 12 }, shown: { opacity: 1, x: 0 } }}
            transition={{ duration: reducedMotion ? 0 : .18, ease: "easeOut" }}
            onAnimationComplete={state => { if (state === "shown" && changedView.current) backButton.current?.focus({ preventScroll: true }); }}>
            <div className="evd-poster-bar">
              <button ref={backButton} type="button" className="evd-chip" onClick={() => setPosterView(false)}><ArrowLeft aria-hidden="true" size={16} /> Back to {event.title}</button>
              <a className="evd-chip" href={activePoster.src} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" size={15} /> Open original<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
            <h2 id={titleId} className="sr-only">{activePoster.label}</h2>
            <p id={descriptionId} className="sr-only">Full event poster.</p>
            <img className="evd-poster-full" src={activePoster.src} alt={activePoster.label} width={activePoster.width} height={activePoster.height} />
          </motion.div> : <motion.div key="details" className="evd-details-view"
            initial="hidden" animate="shown" exit="hidden"
            variants={{ hidden: { opacity: 0, x: reducedMotion ? 0 : -12 }, shown: { opacity: 1, x: 0 } }}
            transition={{ duration: reducedMotion ? 0 : .18, ease: "easeOut" }}
            onAnimationComplete={state => { if (state === "shown" && changedView.current) posterButton.current?.focus({ preventScroll: true }); }}>
            {/* Hero: the event's card art, framed like the playing card on the page. */}
            <header className="evd-hero">
              {art && <img className="evd-hero-art" src={art.src} alt="" style={{ objectPosition: art.focus }} />}
              <span className="evd-corner" aria-hidden="true"><b>{file}</b>{suit}</span>
              <div className="evd-hero-text">
                <p className="evd-eyebrow">File {file} · {event.category} · {event.kind}</p>
                <h2 id={titleId} className="evd-title">{event.title}</h2>
              </div>
            </header>

            <div className={`evd-body${poster || fullPosters ? "" : " evd-body-full"}${event.preview ? " evd-body-preview" : ""}`}>
              <div className="evd-main">
                <p id={descriptionId} className="evd-lead">{event.preview ? (details.registrationUrl ? "Registration is open. Event details will be announced by the organizers." : "Event details and registration will be announced by the organizers.") : event.description}</p>

                {quick.length > 0 && <dl className="evd-quick">{quick.map(({ icon: Icon, label, value }) => <div key={label}>
                  <dt><Icon aria-hidden="true" size={14} /> {label}</dt>
                  <dd>{value}</dd>
                </div>)}</dl>}

                {canPay && event.payment ? <section className="evd-box evd-pay" aria-label="Payment">
                  <img src={event.payment.qrSrc} alt={`UPI payment QR code for ${event.title}`} />
                  <div>
                    <p>Pay in your UPI app. This site cannot verify a transaction.</p>
                    <p>Payee: <strong>{event.payment.payeeName}</strong></p>
                    <p className="evd-upi">UPI ID: <strong>{event.payment.upiId}</strong></p>
                    <button type="button" onClick={() => void copyUpiId(event.payment!.upiId)} className="evd-copy">Copy UPI ID</button>
                    <motion.p role="status" aria-live="polite" key={copyStatus} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .2 }} className="evd-copy-status">
                      {copyStatus === "copied" ? "UPI ID copied" : copyStatus === "error" ? "Copy unavailable; select the UPI ID above." : ""}
                    </motion.p>
                  </div>
                </section> : (!event.preview || details.registrationUrl) && <section className="evd-register" aria-label="Registration">
                  <Ticket aria-hidden="true" size={18} />
                  {details.registrationUrl
                    ? <a className="evd-register-link" href={details.registrationUrl} target="_blank" rel="noopener noreferrer">
                      Register for {event.title} <ExternalLink aria-hidden="true" size={16} /><span className="sr-only"> (opens the registration form in a new tab)</span>
                    </a>
                    : <p>Registration and payment instructions will be posted when confirmed.</p>}
                </section>}

                {!event.preview && (rules.length > 0 || Boolean(details.objectives?.length)) && <div className="evd-sections">
                  {rules.length > 0 && <section className="evd-box">
                    <h3>Rules</h3>
                    <ol className="evd-list">{rules.map((rule, index) => <li key={`${event.id}-rule-${index}`}>{rule}</li>)}</ol>
                  </section>}
                  {Boolean(details.objectives?.length) && <section className="evd-box">
                    <h3>Judging and deliverables</h3>
                    <ul className="evd-list">{details.objectives!.map(o => <li key={o}>{o}</li>)}</ul>
                  </section>}
                </div>}

                {extraFacts.length > 0 && <section className="evd-facts-wrap" aria-label="Additional details">
                  <h3>More information</h3>
                  <dl className="evd-facts">{extraFacts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                </section>}

                {coordinators.length > 0 && <section className="evd-facts-wrap evd-coordinators" aria-labelledby={`${titleId}-coordinators`}>
                  <h3 id={`${titleId}-coordinators`}>Event coordinators</h3>
                  <ul>{coordinators.map(person => <li key={person.name}>
                    <span>{person.name}</span>
                    <span className="evd-coord-actions">
                      <a href={`tel:${telOf(person.phone)}`}><Phone aria-hidden="true" size={15} /><span className="sr-only">Call {person.name}: </span>{person.phone}</a>
                      {person.whatsapp && <a href={person.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" size={15} />WhatsApp<span className="sr-only"> {person.name} (opens WhatsApp with a message ready to send)</span></a>}
                    </span>
                  </li>)}</ul>
                </section>}

                {(poster || fullPosters) && <section className="evd-side" aria-label={`${event.title} event poster`}>
                <h3 className="evd-poster-heading">{fullPosters?.length === 2 ? "Posters and rules" : "Event poster"}</h3>
                {fullPosters
                  ? <div className="evd-poster-gallery">{fullPosters.map((item, index) => item.visibleFraction
                    ? <figure key={item.src} className="evd-poster evd-poster-crop" style={{ aspectRatio: `${item.width} / ${item.height * item.visibleFraction}` }}>
                        <img src={item.src} alt={item.label} width={item.width} height={item.height} loading="lazy" decoding="async" />
                        <figcaption>Confirmed prize amounts are listed above.</figcaption>
                      </figure>
                    : <button key={item.src} type="button" className="evd-poster" onClick={click => {
                      posterButton.current = click.currentTarget;
                      setPosterIndex(index);
                      setPosterView(true);
                    }} aria-label={`View full ${item.label}`}>
                      <img src={item.src} alt={item.label} width={item.width} height={item.height} loading="lazy" decoding="async" />
                      <span className="evd-poster-hint"><Maximize2 aria-hidden="true" size={14} /> View full image</span>
                    </button>)}</div>
                  // Old template: printed fee, date, contacts and QR remain hidden until verified.
                  : <figure className="evd-poster evd-poster-top">
                      <img src={displayPoster(poster!)} alt={`${event.title} event poster title for ENVI 9`} {...displayPosterSize} loading="lazy" decoding="async" />
                      <figcaption>Poster artwork preview</figcaption>
                    </figure>}
                </section>}
              </div>
            </div>
          </motion.div>}
          </AnimatePresence>
        </div>
      </motion.article>
    </motion.div>
  </dialog>;
}
