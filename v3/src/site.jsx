import { renderToString } from 'react-dom/server';
import { Button } from '@astryxdesign/core/Button';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { defaultThemeSlug, themes } from '../../astryx-themes.js';

const email = 'post@vaglemc.no';
const mailto = `mailto:${email}`;

function ThemePicker() {
  return (
    <fieldset className="theme-picker" aria-label="Fargetema" hidden>
      <input id="v3-dark" type="radio" name="tema" value="dark" aria-label="Mørkt tema" defaultChecked />
      <label htmlFor="v3-dark">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 15a8.8 8.8 0 0 1-11.4-11.4A8.8 8.8 0 1 0 20.5 15Z" />
        </svg>
      </label>
      <input id="v3-light" type="radio" name="tema" value="light" aria-label="Lyst tema" />
      <label htmlFor="v3-light">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </label>
    </fieldset>
  );
}

function Site() {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
      <a className="skip-link" href="#innhold">Hopp til innhold</a>
      <main className="page-frame" id="innhold" tabIndex={-1}>
        <section className="hero" aria-labelledby="vagle-heading">
          <article className="shop-sign">
            <img className="shield" src="./assets/vagle-skjold.svg" alt="" width="56" height="61" />
            <Heading level={1} id="vagle-heading" className="sign-title" color="inherit">Vagle MC</Heading>
            <Text as="p" className="sign-lead" color="inherit">MC-verksted i Sandnes for Indian, Harley-Davidson og andre merker.</Text>
            <Button className="email-action" label="Send e-post" href={mailto} variant="primary" size="lg" />
          </article>
          <figure className="shop-photo">
            <img src="./assets/old-motorcycle-shop-mike-mcglothlen.jpg" width="900" height="600" alt="En klassisk motorsykkel foran verktøyveggen i et gammelt, solbelyst verksted" fetchPriority="high" />
            <figcaption>Illustrasjonsfoto av <a href="https://pixels.com/featured/old-motorcycle-shop-mike-mcglothlen.html" target="_blank" rel="noopener noreferrer">Mike McGlothlen</a></figcaption>
          </figure>
        </section>

        <section className="workshop" id="verkstedet" aria-labelledby="workshop-heading">
          <header>
            <Heading level={2} id="workshop-heading" className="section-title">På verkstedet</Heading>
            <Text as="p" className="workshop-copy" color="secondary">Har du en annen sykkel? Send oss en e-post og fortell hva du trenger hjelp med.</Text>
          </header>
          <ul className="specialties" aria-label="Våre spesialfelt">
            <li>Indian</li>
            <li>Harley-Davidson</li>
          </ul>
        </section>

        <section className="contact" id="kontakt" aria-labelledby="contact-heading">
          <header>
            <Heading level={2} id="contact-heading" className="section-title">Kontakt verkstedet</Heading>
            <dl className="contact-details">
              <dt>E-post</dt>
              <dd><a href={mailto}>{email}</a></dd>
              <dt>Besøksadresse</dt>
              <dd>Vagletunet 19<br />4323 Sandnes</dd>
            </dl>
          </header>
          <figure className="steering-figure" hidden>
            <span className="steering-stage" data-hairline="harley-steering" role="slider" tabIndex={0} aria-label="Styring på motorsykkelen" />
          </figure>
        </section>
      </main>
      <footer className="site-footer page-frame">
        <p>Vagle MC AS<br />Org.nr. 834 538 482</p>
        <p>Nettsiden utviklet av <a href="https://infinitycrown.no/">INFINITY CROWN AS</a>.</p>
        <ThemePicker />
      </footer>
    </Theme>
  );
}

export function renderSite() {
  return renderToString(<Site />);
}
