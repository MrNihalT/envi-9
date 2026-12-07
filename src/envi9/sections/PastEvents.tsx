import { pastEvents } from "../data/pastEvents";

export function PastEvents() {
  return <section id="past-events" className="past-events" aria-labelledby="past-events-title">
    <div className="past-events-heading wrap">
      <p className="kicker"><span className="pink-rule"/> FROM THE ARCHIVE · PREVIOUS EDITIONS</p>
      <h2 id="past-events-title">The nights<br/><em>we remember.</em></h2>
      <p>Moments from ENVI before this chapter began.</p>
    </div>
    <div className="past-events-reel" role="region" tabIndex={0} aria-label="Photographs from previous ENVI festivals">
      <div className="past-events-orbit" aria-hidden="true"/>
      <ol className="past-events-photos">
        {pastEvents.map((photo, index) => <li key={photo.src} className={`past-events-photo past-events-photo-${index + 1}`}>
          <figure>
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async"/>
            <figcaption><span>{String(index + 1).padStart(2, "0")}</span>{photo.caption}</figcaption>
          </figure>
        </li>)}
      </ol>
    </div>
    <p className="past-events-swipe wrap">Swipe to see the archive <span aria-hidden="true">→</span></p>
  </section>;
}
