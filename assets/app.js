// Derive the site root from this module so root and project hosting both work.
const siteRoot = new URL('../', import.meta.url);
const siteUrl = (path) => new URL(path.replace(/^\//, ''), siteRoot).href;

const data = await fetch(new URL('site.json', import.meta.url)).then((response) => {
  if (!response.ok) throw new Error('Could not load site data.');
  return response.json();
}).catch((error) => {
  // Never leave a visitor on a blank loading screen: show how to reach KKE.
  document.documentElement.classList.remove('intro-on');
  document.querySelector('.kke-intro')?.remove();
  document.querySelector('#app').innerHTML = '<div class="load-error" role="alert"><h1>KKE Cleaning Services</h1><p>This page did not load properly. Please refresh, or contact KKE directly.</p><p><a href="tel:+60122277323">+60 12 227 7323</a> &middot; <a href="mailto:kennyloh999@gmail.com">kennyloh999@gmail.com</a></p></div>';
  throw error;
});

const app = document.querySelector('#app');
const PAGES = { '/': 'home', '/about/': 'about', '/services/': 'services', '/work/': 'work', '/contact/': 'contact', '/privacy/': 'privacy' };
const relativePath = (url) => ('/' + url.pathname.slice(siteRoot.pathname.length)).replace(/index\.html$/, '') || '/';
const pageFor = (url) => (url.origin === window.location.origin && url.pathname.startsWith(siteRoot.pathname) ? PAGES[relativePath(url)] || null : null);
let page = pageFor(new URL(window.location.href)) || 'home';

const EASE = 'cubic-bezier(.22, 1, .36, 1)';
const stillMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const arrow = '<span class="button__arrow" aria-hidden="true">↗</span>';

function button(label, href = '/contact/', style = 'primary') {
  return `<a class="button button--${style}" href="${href}"><span>${label}</span>${arrow}</a>`;
}

function header() {
  const links = data.navigation.map((item, index) => {
    const target = item.href === '/' ? 'home' : item.href.split('/')[1];
    return `<a class="nav-link ${target === page ? 'is-active' : ''}" href="${item.href}" style="--nav-order:${index}" ${target === page ? 'aria-current="page"' : ''}><span>${item.label}</span></a>`;
  }).join('');
  return `
    <a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header" data-header>
      <a class="brand" href="/" aria-label="KKE Cleaning Services home">
        <img src="/assets/images/kke-logo-hd.png" alt="KKE Cleaning Services" width="136" height="60" />
      </a>
      <nav class="desktop-nav" aria-label="Primary navigation">${links}</nav>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu">
        <span>MENU</span><span class="menu-symbol">+</span>
      </button>
    </header>
    <div class="mobile-menu" id="mobile-menu" aria-hidden="true" inert>
      <div class="mobile-menu__top">
        <img src="/assets/images/kke-logo-hd.png" alt="" />
        <button class="menu-close" type="button" aria-label="Close menu">×</button>
      </div>
      <nav aria-label="Mobile navigation">${links}</nav>
      <div class="mobile-menu__contact">
        <a href="tel:${data.company.phoneHref}">${data.company.phone}</a>
        <a href="mailto:${data.company.email}">${data.company.email}</a>
      </div>
    </div>`;
}

function logoItem(client) {
  if (client.image) {
    return `<div class="logo-item"><img src="${client.image}" alt="${client.name}" loading="lazy" decoding="async" width="140" height="48" /></div>`;
  }
  return `<div class="logo-item logo-item--text"><strong>${client.name.toUpperCase()}</strong></div>`;
}

function logoLoop() {
  const sequence = data.clients.map(logoItem).join('');
  return `
    <section class="logo-loop section" aria-label="Selected KKE clients">
      <div class="logo-loop__viewport">
        <div class="logo-loop__track">${sequence}<span class="logo-loop__copy" aria-hidden="true">${sequence}</span></div>
      </div>
    </section>`;
}

function footer() {
  const links = data.navigation.map((item) => `<a href="${item.href}">${item.label}</a>`).join('');
  const year = new Date().getFullYear();
  return `
    <footer class="site-footer">
      <div class="footer-grid container">
        <div class="footer-intro">
          <h2>Get a quotation for your site.</h2>
          <p>Cleaning support for offices, factories, renovation sites and homes.</p>
          ${button('Request a quote', '/contact/', 'outline-light')}
        </div>
        <nav class="footer-links" aria-label="Footer navigation">${links}</nav>
        <div class="footer-links">
          <a href="https://wa.me/${data.company.phoneHref.replace('+', '')}" target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </div>
      <div class="footer-meta container">
        <p>SEREMBAN, NEGERI SEMBILAN, MALAYSIA</p>
        <p><a href="mailto:${data.company.email}">${data.company.email}</a> <a href="tel:${data.company.phoneHref}">${data.company.phone}</a></p>
        <p>© ${year} ${data.company.name}. ${data.company.registrationLabel}: ${data.company.registration} <a class="footer-privacy" href="/privacy/">Privacy notice</a></p>
      </div>
      <div class="footer-wordmark" aria-hidden="true">KKE CLEANING SERVICES</div>
    </footer>`;
}

function floatingWhatsapp() {
  return `<a class="floating-whatsapp" href="https://wa.me/${data.company.phoneHref.replace('+', '')}" target="_blank" rel="noreferrer" aria-label="Chat with KKE on WhatsApp">
    <span class="floating-whatsapp__icon" aria-hidden="true"><img src="/assets/images/kbot-head.webp?v=2" alt="" width="200" height="132" /><b>WA</b></span>
    <span>WhatsApp</span>
  </a>`;
}

function metrics(custom = data.metrics) {
  return `<div class="metrics" style="--count:${custom.length}">${custom.map((item) => {
    const numericValue = Number.parseInt(item.value, 10);
    const suffix = String(item.value).includes('+') ? '+' : '';
    const valueMarkup = numericValue < 1000
      ? `<strong data-count-target="${numericValue}" data-count-suffix="${suffix}" aria-hidden="true">0${suffix}</strong><span class="sr-only">${item.value}</span>`
      : `<strong>${item.value}</strong>`;
    return `<div class="metric reveal">${valueMarkup}<span>${item.label}</span></div>`;
  }).join('')}</div>`;
}

function comparison({ before, after, beforeLabel = 'BEFORE', afterLabel = 'AFTER', className = '' }) {
  return `
    <div class="comparison ${className}" style="--split: 50%">
      <img class="comparison__base" src="${after}" alt="Illustration of a site after cleaning" width="1600" height="900" decoding="async" />
      <div class="comparison__after"><img src="${before}" alt="Illustration of the same site before cleaning" width="1600" height="900" decoding="async" /></div>
      <span class="comparison__label comparison__label--before">${beforeLabel}</span>
      <span class="comparison__label comparison__label--after">${afterLabel}</span>
      <span class="comparison__note">Illustration, not a real KKE job</span>
      <div class="comparison__line" aria-hidden="true"><span>↔</span></div>
      <input class="comparison__range" type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after" />
    </div>`;
}

function pageIntro(eyebrow, title, copy) {
  return `<section class="page-intro container reveal">
    <div><h1>${title}</h1></div>
    <p class="page-intro__copy">${copy}</p>
  </section>`;
}

// K-Bot poses, each used where its action fits. [file, width, height]
const KBOT = {
  front: ['kbot', 337, 514], welcome: ['kbot-welcome', 362, 413], services: ['kbot-services', 449, 407],
  quality: ['kbot-quality', 301, 424], contact: ['kbot-contact', 317, 425], gallery: ['kbot-gallery', 294, 404],
  faq: ['kbot-faq', 248, 407], sent: ['kbot-sent', 337, 383]
};
function kbot(pose, className, alt = '') {
  const [file, width, height] = KBOT[pose];
  return `<img class="${className}" src="/assets/images/${file}.webp" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async" />`;
}

function homePage() {
  return `
    <main id="main" tabindex="-1">
      <div class="video-hero-shell">
        <section class="home-hero home-hero--video reveal">
          <img class="video-hero__background video-hero__background--motion" src="/assets/images/home-hero-cleaning-v2.webp" alt="" aria-hidden="true" width="1600" height="900" fetchpriority="high" />
          <div class="video-hero__veil" aria-hidden="true"></div>
          <div class="video-hero__content">
            <div class="video-hero__copy">
              <h1>Professional cleaning. Done properly.</h1>
              <p>Cleaning for offices, factories, renovation sites and homes in Seremban and across Negeri Sembilan. Since 2007, with a team of up to 35 cleaners.</p>
            </div>
            <article class="video-hero__stat">
              <div><strong>2007</strong><span>Established in Seremban</span></div>
            </article>
            <a class="video-hero__corner" href="/contact/" aria-label="Request a quotation">
              <span class="video-hero__mask video-hero__mask--top" aria-hidden="true"><svg width="100%" height="100%" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M56 56V0C56 30.9279 30.9279 56 0 56H56Z" fill="currentColor"/></svg></span>
              <span class="video-hero__mask video-hero__mask--left" aria-hidden="true"><svg width="100%" height="100%" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M56 56H0C30.9279 56 56 30.9279 56 0V56Z" fill="currentColor"/></svg></span>
              <span class="video-hero__corner-icon" aria-hidden="true">↗</span>
              <span class="video-hero__corner-copy"><strong>Request a quote</strong><small>Start enquiry <span aria-hidden="true">›</span></small></span>
            </a>
          </div>
        </section>
      </div>
      <section class="container metrics-section">${metrics()}</section>
      <section class="services-preview section container">
        <div class="section-heading reveal">
          <h2>Five cleaning services for offices, factories and homes.</h2>
        </div>
        <div class="service-browser reveal" data-service-browser>
          <div class="service-browser__tabs">
            ${data.services.map((service, index) => `<button type="button" data-service-index="${index}" aria-pressed="${index === 0}" class="service-tab ${index === 0 ? 'is-active' : ''}"><span>${service.number}</span>${service.name}</button>`).join('')}
          </div>
          <article class="service-feature">
            <div class="service-feature__copy">
              <h3 data-service-title>${data.services[0].title}</h3>
              <p data-service-copy>${data.services[0].description}</p>
              ${button('View services', '/services/', 'secondary')}
            </div>
            <img data-service-image src="${data.services[0].image}" alt="Illustration for office cleaning" width="1600" height="900" loading="lazy" decoding="async" />
          </article>
          <article class="mini-card"><h3>Up to 35 cleaners, with site supervision.</h3><p>Site supervision and operational support for projects of every size.</p></article>
        </div>
      </section>
      ${logoLoop()}
      <section class="proof-banner section container reveal">
        ${comparison({ before: '/assets/images/office-before-generated.webp', after: '/assets/images/project-office.webp', className: 'comparison--banner' })}
        <div class="proof-banner__content"><div><h2>Before and after.</h2><p>Drag to compare, then ask for a quotation for your site.</p></div>${button('View work', '/work/')}</div>
      </section>
      <section class="kbot-feature section container reveal">
        <div class="kbot-feature__art">${kbot('welcome', 'kbot-feature__bot', 'K-Bot, the KKE cleaning mascot, holding out a hand in welcome')}</div>
        <div class="kbot-feature__copy"><h2>Meet K-Bot.</h2><p>K-Bot is the KKE cleaning mascot. Tell us about your office, factory, renovation site or home, and KKE will review the details and prepare a quotation.</p>${button('Request a quote')}</div>
      </section>
    </main>`;
}

function workPage() {
  const filters = ['All', 'Industrial', 'Office', 'Healthcare', 'Post-renovation'];
  return `
    <main id="main" tabindex="-1">
      ${pageIntro('SELECTED WORK / PROOF', 'Factory, office, clinic and renovation cleaning.', 'The kinds of sites KKE cleans, across industrial, corporate, healthcare, property and institutional environments.')}
      <section class="container reveal">
        ${comparison({ before: '/assets/images/factory-before-generated.webp', after: '/assets/images/factory.webp', className: 'comparison--hero' })}
      </section>
      <section class="industries section container">
        <div class="section-heading reveal"><h2>Seven industries KKE cleans for.</h2></div>
        <div class="industry-grid">${data.industries.map((industry) => `
          <article class="industry-card reveal"><h3>${industry.name}</h3><p>${industry.copy}</p></article>`).join('')}</div>
      </section>
      <section class="client-list section container">
        <div class="section-heading reveal"><h2>Selected clients.</h2></div>
        <div class="client-groups">${data.clientGroups.map((group) => `<article class="client-group reveal"><h3>${group.sector}</h3><ul>${group.names.map((name) => `<li>${name}</li>`).join('')}</ul></article>`).join('')}</div>
      </section>
      <section class="work-grid section container">
        <div class="section-heading kbot-heading"><h2>Browse by site type.</h2>${kbot('gallery', 'kbot-gallery')}</div>
        <div class="filters" role="group" aria-label="Filter site types">${filters.map((filter, index) => `<button class="filter ${index === 0 ? 'is-active' : ''}" data-filter="${filter.toLowerCase()}" aria-pressed="${index === 0}">${filter}</button>`).join('')}</div>
        <div class="project-grid">${data.projects.map((project) => `
          <article class="project-card reveal" data-category="${project.tag.toLowerCase()}">
            <div class="project-card__image"><img src="${project.image}" alt="Illustration: ${project.title.toLowerCase()}" width="1600" height="900" loading="lazy" decoding="async" /><a class="project-card__go" href="/contact/" aria-label="Ask about ${project.title}">${arrow}</a></div>
            <h3>${project.title}</h3><p>${project.description}</p>
          </article>`).join('')}</div>
      </section>
    </main>`;
}

function servicesPage() {
  return `
    <main id="main" tabindex="-1">
      ${pageIntro('SERVICE SYSTEMS / 01—05', 'Office, factory, renovation, deep and house cleaning.', 'From daily maintenance to specialist handovers, every scope is shaped around the way your site operates.')}
      <section class="service-index container">
        <nav class="service-index__nav reveal" aria-label="Service categories">
          ${data.services.map((service, index) => `<a href="#service-${service.id}" class="${index === 0 ? 'is-active' : ''}" data-service-anchor="${service.id}">${service.short}</a>`).join('')}
          <p>Select a service to see its scope and environment.</p>
        </nav>
        <div class="service-stack" data-scroll-stack>${data.services.map((service, index) => `
          <div class="service-stack__anchor" id="service-${service.id}" style="--stack-index:${index}" aria-hidden="true"></div>
          <div class="service-stack__slot" style="--stack-index:${index}"><article class="service-card ${service.image ? '' : 'service-card--text'}">
            <div class="service-card__copy"><h2>${service.name}</h2><p>${service.description}</p><ul class="service-scope">${service.scope.map((item) => `<li>${item}</li>`).join('')}</ul>${button('Request ' + service.name.toLowerCase() + ' quote', '/contact/', 'secondary')}</div>
            ${service.image ? `<img src="${service.image}" alt="Illustration for ${service.name.toLowerCase()}" width="1600" height="900" loading="lazy" decoding="async" />` : ''}
          </article></div>`).join('')}</div>
      </section>
      <section class="service-proof section container">
        <div class="section-heading"><h2>Post-renovation cleaning: before and after.</h2></div>
        ${comparison({ before: '/assets/images/reno-before-generated.webp', after: '/assets/images/project-renovation.webp', className: 'comparison--wide' })}
      </section>
      <section class="process section container">
        <div class="section-heading"><h2>How a quotation works.</h2></div>
        <div class="process-grid">${data.process.map((step, index) => `<div class="process-step reveal"><span>0${index + 1}</span><h3>${step}</h3><p>${(data.processDetail || [])[index] || ''}</p></div>`).join('')}</div>
        <div class="process-cta reveal">${kbot('services', 'kbot-cta')}<div class="process-cta__text"><h2>Not sure which service fits?</h2><p>Send the site details and KKE will guide the scope.</p></div>${button('Start a quote')}</div>
      </section>
    </main>`;
}

function aboutPage() {
  const aboutMetrics = [
    { value: '2007', label: 'Established' }, { value: '35', label: 'Cleaners, up to' },
    { value: '5', label: 'Drivers, up to' }, { value: '7', label: 'Industries served' }
  ];
  return `
    <main id="main" tabindex="-1">
      <section class="about-hero container">
        <div class="about-hero__copy reveal"><h1>Built in Seremban. Trusted since 2007.</h1><p>From Vision Cleaning Services to KKE: a professional operation built on reliability, quality workmanship and long-term client relationships.</p>${button('Meet the operation', '#operation')}</div>
        <img class="reveal" src="/assets/images/about-team.webp" alt="Illustration of two cleaners working in a clinic corridor" width="1600" height="900" />
      </section>
      <section class="container metrics-section">${metrics(aboutMetrics)}</section>
      <section class="timeline-section section container" id="operation">
        <div class="section-heading"><h2>From Vision Cleaning Services to KKE.</h2>${kbot('quality', 'kbot-side')}</div>
        <div class="timeline">${data.timeline.map((item) => `<article class="timeline-item reveal"><span>${item.period}</span><div><h3>${item.title}</h3><p>${item.copy}</p></div></article>`).join('')}</div>
      </section>
      <section class="director section container reveal">
        <div class="director__portrait"><img src="/assets/images/director.svg" alt="" width="118" height="118" /></div>
        <div class="director__copy"><h2>Mr. Kenny Loh</h2><h3>Operations Director</h3><p>Operational planning, workforce coordination, quality assurance and client relationship management.</p></div>
        <div class="director__stat"><strong>A scalable team for projects of varying size.</strong><p>Cleaners, drivers, supervisors and admin support</p></div>
      </section>
      <section class="values section container">${data.values.map((value) => `<article class="value-card reveal"><p class="value-label">${value.label}</p><h3>${value.copy}</h3></article>`).join('')}</section>
    </main>`;
}

function field(label, placeholder, type = 'text', full = false, name = '', required = true) {
  const fieldName = name || label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const requiredAttribute = required ? 'required aria-required="true"' : '';
  const caption = `<span>${label}${required ? ' <em class="req" aria-hidden="true">*</em>' : ' <small class="optional">(optional)</small>'}</span>`;
  const error = '<small class="field-error" role="alert" hidden></small>';
  if (type === 'textarea') return `<label class="field ${full ? 'field--full' : ''}">${caption}<textarea name="${fieldName}" placeholder="${placeholder}" rows="4" maxlength="800" ${requiredAttribute}></textarea>${error}</label>`;
  if (type === 'select') return `<label class="field ${full ? 'field--full' : ''}">${caption}<select name="${fieldName}" ${requiredAttribute}><option value="">${placeholder}</option>${data.services.map((service) => `<option value="${service.id}">${service.name}</option>`).join('')}</select>${error}</label>`;
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const extra = type === 'date' ? `min="${today}"` : `maxlength="120"${fieldName === 'name' ? ' autocomplete="name"' : ''}`;
  return `<label class="field ${full ? 'field--full' : ''}">${caption}<input name="${fieldName}" type="${type}" placeholder="${placeholder}" ${extra} ${requiredAttribute} />${error}</label>`;
}

function contactPage() {
  return `
    <main id="main" tabindex="-1">
      ${pageIntro('REQUEST A QUOTATION', 'Request a cleaning quotation in three steps.', 'A guided quotation flow for corporate sites, factories, renovation handovers and homes.')}
      <section class="contact-layout container">
        <div class="contact-main">
        <form class="quote-form reveal" data-quote-form novalidate>
          <div class="form-heading">${kbot('contact', 'kbot-helper')}<h2>Request a site quotation</h2><p>Complete the three steps. KKE will review the details and contact you directly. Pricing depends on the size and scope of your site.</p><p class="required-note"><em class="req" aria-hidden="true">*</em> Required field</p></div>
          <ol class="form-steps"><li class="is-active" data-form-indicator="0"><b>1</b><span>Site</span></li><li data-form-indicator="1"><b>2</b><span>Schedule</span></li><li data-form-indicator="2"><b>3</b><span>Contact</span></li></ol>
          <div class="form-progress" aria-hidden="true"><span data-form-progress></span></div>
          <section class="form-panel" data-form-step="0">
            <div class="form-grid">
              ${field('Service category', 'Select a service', 'select', false, 'service')}
              ${field('Property / site type', 'Office, facility, warehouse, clinic, house…', 'text', false, 'site-type')}
              ${field('Site size / rooms', 'Approximate area, floors, rooms or zones', 'text', false, 'site-size', false)}
              ${field('Location / area', 'Seremban or surrounding area', 'text', false, 'location')}
            </div>
            <div class="form-actions form-actions--end"><button class="button button--primary" type="button" data-form-next><span>Continue</span>${arrow}</button></div>
          </section>
          <section class="form-panel" data-form-step="1" hidden>
            <div class="form-grid">
              ${field('Preferred schedule', 'One-off, daily, weekly or monthly', 'text', false, 'schedule')}
              ${field('Target start date', 'Preferred timing', 'date', false, 'start-date', false)}
              ${field('Site notes / access / special requirements', 'Add details that will help KKE prepare the scope…', 'textarea', true, 'notes', false)}
            </div>
            <div class="form-actions"><button class="button button--secondary" type="button" data-form-back><span>Back</span></button><button class="button button--primary" type="button" data-form-next><span>Continue</span>${arrow}</button></div>
          </section>
          <section class="form-panel" data-form-step="2" hidden>
            <div class="form-grid">
              ${field('Name / company', 'Contact person and organisation', 'text', false, 'name')}
              ${field('Phone / email', 'Best contact channel', 'text', false, 'contact')}
            </div>
            <label class="spam-trap" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off" /></label>
            <label class="consent"><input name="consent" type="checkbox" required aria-required="true" /><span>I agree to be contacted about this quotation request and have read the <a href="/privacy/">privacy notice</a>. <em class="req" aria-hidden="true">*</em></span><small class="field-error" role="alert" hidden></small></label>
            <div class="form-actions"><button class="button button--secondary" type="button" data-form-back><span>Back</span></button><button class="button button--primary form-submit" type="submit"><span>Prepare my quotation request</span>${arrow}</button></div>
            <p class="form-note">No payment or account required.</p>
          </section>
          <div class="form-success" role="status" hidden>${kbot('sent', 'kbot-success')}<strong>Your quotation request is ready to send.</strong><p>Choose how to send it to KKE. Nothing is sent until you do.</p><div class="form-success__actions"><a class="button button--primary" data-send-whatsapp target="_blank" rel="noreferrer"><span>Send via WhatsApp</span></a><a class="button button--secondary" data-send-email><span>Send via email</span></a></div><pre class="form-summary" data-form-summary></pre></div>
        </form>
          <article class="map-card reveal"><iframe class="map-embed" title="Map showing KKE Cleaning Services in Seremban" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(data.company.address.join(', '))}&output=embed"></iframe><p class="office-label">KKE OFFICE</p><h3>${data.company.address[0]}</h3><p>${data.company.address.slice(1).join(' ')}</p><div class="distance-tool"><button type="button" class="distance-btn" data-locate>Use my location</button><p class="distance-result" data-distance-result role="status" aria-live="polite">Optional. Your location stays in your browser and is not sent anywhere.</p></div><a href="https://maps.google.com/?q=${encodeURIComponent(data.company.address.join(', '))}" target="_blank" rel="noreferrer">Open in Google Maps ${arrow}</a></article>
        </div>
        <aside class="contact-aside">
          <article class="contact-card contact-card--dark reveal"><h2>Prefer a quick conversation?</h2><a href="tel:${data.company.phoneHref}">${data.company.phone}</a><a href="https://wa.me/${data.company.phoneHref.replace('+', '')}" target="_blank" rel="noreferrer">Chat on WhatsApp</a><a href="mailto:${data.company.email}">${data.company.email}</a><p class="contact-hours">${data.company.hours}</p></article>
        <article class="coverage-card reveal"><h2>Negeri Sembilan + surrounding areas.</h2><p>Corporate contracts, recurring maintenance and project cleaning.</p></article>
        </aside>
      </section>
      <section class="faq section container">
        <div class="section-heading"><h2>Common quotation questions.</h2>${kbot('faq', 'kbot-side')}</div>
        <div class="faq-list">${data.faqs.map((item) => `<details class="reveal"><summary>${item.q}<span>+</span></summary><p>${item.a}</p></details>`).join('')}</div>
      </section>
    </main>`;
}

function privacyPage() {
  return `
    <main id="main" tabindex="-1">
      ${pageIntro('', 'Privacy notice.', 'What happens to the details you enter or share on this website.')}
      <section class="legal section container">
        ${kbot('front', 'kbot-note')}
        <h2>Quotation form</h2>
        <p>When this website runs with KKE's form server, pressing Prepare my quotation request saves your details to KKE's enquiry list on that server. On the preview version without that server, nothing is saved. If you choose Send via WhatsApp or Send via email, that provider carries the message and ${data.company.name} receives it.</p>
        <h2>How KKE uses your details</h2>
        <p>KKE uses them to review your site, prepare a quotation and contact you about your request.</p>
        <h2>Your location</h2>
        <p>The Use my location button runs only when you press it. The distance is worked out in your browser and is not sent to KKE. If you then press Get directions, your position is passed to Google Maps.</p>
        <h2>Services from other companies</h2>
        <p>The map on the Contact page and the website fonts load from Google, which receives your IP address and browser details. Your browser also keeps one temporary note so the opening animation plays only once per visit. This website sets no advertising or analytics cookies.</p>
        <h2>Your requests</h2>
        <p>To see, correct or delete details you have sent, or to stop being contacted, email <a href="mailto:${data.company.email}">${data.company.email}</a> or call <a href="tel:${data.company.phoneHref}">${data.company.phone}</a>.</p>
        <p>${data.company.name}, ${data.company.address.join(', ')}. ${data.company.registrationLabel}: ${data.company.registration}.</p>
      </section>
    </main>`;
}

const renderers = { home: homePage, work: workPage, services: servicesPage, about: aboutPage, contact: contactPage, privacy: privacyPage };

// A single highlight that slides between tabs, instead of colour jumping from one to the next.
function slidingHighlight(containerSelector, itemSelector, signal) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const pill = document.createElement('span');
  pill.className = 'slide-pill';
  pill.setAttribute('aria-hidden', 'true');
  container.prepend(pill);
  container.classList.add('has-pill');
  let ready = false;
  const move = () => {
    const active = container.querySelector(`${itemSelector}.is-active`);
    if (!active || !active.offsetWidth) return;
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.height = `${active.offsetHeight}px`;
    pill.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    if (ready && container.scrollWidth > container.clientWidth + 2) {
      container.scrollTo({ left: active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2, behavior: stillMotion() ? 'auto' : 'smooth' });
    }
  };
  move();
  requestAnimationFrame(() => { move(); ready = true; pill.classList.add('is-ready'); });
  document.fonts.ready.then(move);
  const changes = new MutationObserver(move);
  changes.observe(container, { subtree: true, attributes: true, attributeFilter: ['class'] });
  const sizes = new ResizeObserver(move);
  sizes.observe(container);
  signal.addEventListener('abort', () => { changes.disconnect(); sizes.disconnect(); });
}

function scrollToService(marker, behavior) {
  const inset = parseFloat(getComputedStyle(marker).scrollMarginTop);
  window.scrollTo({ top: marker.getBoundingClientRect().top + window.scrollY - inset, behavior });
}

function mountServiceStack(stack, signal) {
  const section = stack.closest('.service-index');
  const nav = section.querySelector('.service-index__nav');
  const header = document.querySelector('.site-header');
  const links = [...nav.querySelectorAll('[data-service-anchor]')];
  const markers = [...stack.querySelectorAll('.service-stack__anchor')];
  const cards = [...stack.querySelectorAll('.service-card')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let frame = 0;
  let pin = 0;
  let step = 0;
  let height = 0;
  let stacked = false;

  function update() {
    frame = 0;
    const tops = markers.map((marker) => marker.getBoundingClientRect().top);
    const navTop = parseFloat(getComputedStyle(markers[0]).scrollMarginTop);
    const readingLine = Math.min(window.innerHeight * .48, navTop + height * .32);
    const current = Math.max(0, tops.findLastIndex((top) => top <= readingLine));
    if (current !== active) {
      active = current;
      links.forEach((link, index) => {
        link.classList.toggle('is-active', index === active);
        if (index === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    if (!stacked) return;

    // As a new card moves over the card before it, add depth to the cards below.
    let depth = 0;
    for (let index = cards.length - 1; index >= 0; index--) {
      const card = cards[index];
      card.style.setProperty('--service-scale', Math.max(.82, 1 - depth * .045).toFixed(3));
      card.style.setProperty('--service-dim', (1 - .88 ** depth).toFixed(3));
      const overlap = (pin + (index - 1) * step + height - tops[index]) / (height - step);
      depth += Math.max(0, Math.min(1, overlap));
    }
  }

  function measure() {
    const navTop = header.getBoundingClientRect().bottom + 14;
    pin = navTop + (getComputedStyle(nav).display === 'flex' ? nav.offsetHeight + 12 : 0);
    step = parseFloat(getComputedStyle(section).getPropertyValue('--service-step'));
    section.style.setProperty('--service-nav-top', `${navTop}px`);
    section.style.setProperty('--service-pin', `${pin}px`);
    stack.style.removeProperty('--service-card-height');
    height = Math.max(...cards.map((card) => card.offsetHeight));
    stacked = !motion.matches && pin + height + (cards.length - 1) * step + 20 <= window.innerHeight;
    section.classList.toggle('is-stacked', stacked);
    if (stacked) stack.style.setProperty('--service-card-height', `${height}px`);
    schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  links.forEach((link, index) => link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    scrollToService(markers[index], motion.matches ? 'instant' : 'smooth');
  }));
  stack.addEventListener('focusin', (event) => {
    const card = event.target.closest('.service-card');
    if (stacked && card && event.target.matches(':focus-visible') && cards.indexOf(card) < active) {
      scrollToService(markers[cards.indexOf(card)], 'instant');
    }
  });
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', measure, { signal });
  motion.addEventListener('change', measure, { signal });
  document.fonts.ready.then(() => { if (!signal.aborted) measure(); });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame));
  measure();
}

function mount(signal) {
  app.innerHTML = `${header()}${renderers[page]()}${footer()}${floatingWhatsapp()}`;

  // Keep internal navigation and image URLs inside the hosted project directory.
  app.querySelectorAll('[href^="/"], [src^="/"]').forEach((element) => {
    for (const attribute of ['href', 'src']) {
      const value = element.getAttribute(attribute);
      if (value?.startsWith('/') && !value.startsWith('//')) {
        element.setAttribute(attribute, siteUrl(value));
      }
    }
  });
  document.body.dataset.page = page;
  document.body.classList.remove('menu-open');
  document.querySelector('[data-header]')?.classList.toggle('is-condensed', window.scrollY > 16);
  slidingHighlight('.service-browser__tabs', '.service-tab', signal);
  slidingHighlight('.service-index__nav', 'a', signal);
  slidingHighlight('.filters', '.filter', signal);

  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  const closeButton = document.querySelector('.menu-close');
  function setMenu(open) {
    const wasOpen = menu.classList.contains('is-open');
    menu.inert = !open;
    document.querySelectorAll('#main, .site-footer, .site-header, .floating-whatsapp').forEach((element) => { element.inert = open; });
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuButton.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) window.setTimeout(() => closeButton?.focus(), 60);
    else if (wasOpen) menuButton?.focus({ preventScroll: true });
  }
  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  closeButton?.addEventListener('click', () => setMenu(false));
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu?.classList.contains('is-open')) setMenu(false);
  }, { signal });

  document.querySelectorAll('.comparison').forEach((component) => {
    const range = component.querySelector('input');
    let dragging = false;
    const updateFromPointer = (event) => {
      const bounds = component.getBoundingClientRect();
      const value = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
      range.value = String(Math.round(value));
      component.style.setProperty('--split', `${value}%`);
    };
    range.addEventListener('input', (event) => component.style.setProperty('--split', `${event.target.value}%`));
    component.addEventListener('pointerdown', (event) => {
      dragging = true;
      component.setPointerCapture?.(event.pointerId);
      updateFromPointer(event);
    });
    component.addEventListener('pointermove', (event) => {
      if (dragging) updateFromPointer(event);
    });
    component.addEventListener('pointerup', (event) => {
      dragging = false;
      component.releasePointerCapture?.(event.pointerId);
    });
    component.addEventListener('pointercancel', () => { dragging = false; });
  });

  const serviceBrowser = document.querySelector('[data-service-browser]');
  const serviceTabs = [...(serviceBrowser?.querySelectorAll('[data-service-index]') || [])];
  let swapId = 0;
  serviceTabs.forEach((tab, position) => {
    tab.addEventListener('click', async () => {
      if (tab.classList.contains('is-active')) return;
      const service = data.services[Number(tab.dataset.serviceIndex)];
      const feature = serviceBrowser.querySelector('.service-feature');
      const image = serviceBrowser.querySelector('[data-service-image]');
      serviceTabs.forEach((item) => { item.classList.remove('is-active'); item.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('is-active');
      tab.setAttribute('aria-pressed', 'true');
      const mine = ++swapId;
      const apply = () => {
        serviceBrowser.querySelector('[data-service-title]').textContent = service.title;
        serviceBrowser.querySelector('[data-service-copy]').textContent = service.description;
        image.hidden = !service.image;
        feature.classList.toggle('service-feature--text', !service.image);
        if (service.image) {
          image.src = siteUrl(service.image);
          image.alt = `Illustration for ${service.name.toLowerCase()}`;
        }
      };
      if (stillMotion()) { apply(); return; }
      // Load the next photo while the old one fades, so it never pops in late.
      const next = new Image();
      if (service.image) next.src = siteUrl(service.image);
      const loaded = service.image ? Promise.race([next.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 700))]) : Promise.resolve();
      feature.style.minHeight = `${feature.offsetHeight}px`;
      const out = feature.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 130, easing: 'ease-in', fill: 'forwards' });
      await Promise.all([out.finished.catch(() => {}), loaded]);
      if (mine !== swapId) { out.cancel(); return; }
      apply();
      out.cancel();
      await feature.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE }).finished.catch(() => {});
      if (mine === swapId) feature.style.minHeight = '';
    });
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const target = serviceTabs[(position + step + serviceTabs.length) % serviceTabs.length];
      target.focus();
      target.click();
    });
  });

  const serviceStack = document.querySelector('[data-scroll-stack]');
  if (serviceStack) mountServiceStack(serviceStack, signal);

  document.querySelectorAll('[data-filter]').forEach((filter) => {
    filter.addEventListener('click', () => {
      const cards = [...document.querySelectorAll('.project-card')];
      const apply = () => {
        document.querySelectorAll('[data-filter]').forEach((item) => { item.classList.remove('is-active'); item.setAttribute('aria-pressed', 'false'); });
        filter.classList.add('is-active');
        filter.setAttribute('aria-pressed', 'true');
        const selected = filter.dataset.filter;
        cards.forEach((card) => { card.hidden = selected !== 'all' && card.dataset.category !== selected; });
      };
      if (!document.startViewTransition || stillMotion()) {
        apply();
        if (!stillMotion()) cards.filter((card) => !card.hidden).forEach((card) => card.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE }));
        return;
      }
      cards.forEach((card, index) => { card.style.viewTransitionName = `project-${index}`; });
      document.startViewTransition(apply).finished.finally(() => cards.forEach((card) => { card.style.viewTransitionName = ''; }));
    });
  });

  // Questions open and close smoothly instead of jumping.
  document.querySelectorAll('details').forEach((detail) => {
    const summary = detail.querySelector('summary');
    const symbol = summary.querySelector('span');
    let running;
    detail.addEventListener('toggle', () => { symbol.textContent = detail.open ? '−' : '+'; });
    summary.addEventListener('click', (event) => {
      if (stillMotion()) return;
      event.preventDefault();
      const closing = detail.open && detail.dataset.closing !== 'true';
      const from = detail.offsetHeight;
      running?.cancel();
      detail.open = true;
      detail.dataset.closing = String(closing);
      symbol.textContent = closing ? '+' : '−';
      const border = detail.offsetHeight - detail.clientHeight;
      const to = closing ? summary.offsetHeight + border : detail.offsetHeight;
      detail.style.overflow = 'hidden';
      running = detail.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 280, easing: EASE });
      running.onfinish = () => {
        if (closing) detail.open = false;
        delete detail.dataset.closing;
        detail.style.overflow = '';
      };
    });
  });

  const quoteForm = document.querySelector('[data-quote-form]');
  if (quoteForm) {
    const panels = [...quoteForm.querySelectorAll('[data-form-step]')];
    const indicators = [...quoteForm.querySelectorAll('[data-form-indicator]')];
    const progress = quoteForm.querySelector('[data-form-progress]');
    let currentStep = 0;

    const showStep = (nextStep, animate = true) => {
      const previous = currentStep;
      const before = quoteForm.offsetHeight;
      currentStep = Math.max(0, Math.min(nextStep, panels.length - 1));
      panels.forEach((panel, index) => { panel.hidden = index !== currentStep; });
      indicators.forEach((indicator, index) => {
        indicator.classList.toggle('is-active', index === currentStep);
        indicator.classList.toggle('is-complete', index < currentStep);
      });
      progress.style.width = `${((currentStep + 1) / panels.length) * 100}%`;
      if (!animate || stillMotion() || previous === currentStep) return;
      const direction = currentStep > previous ? 1 : -1;
      panels[currentStep].animate([{ opacity: 0, transform: `translateX(${direction * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
      quoteForm.style.overflow = 'hidden';
      const grow = quoteForm.animate([{ height: `${before}px` }, { height: `${quoteForm.offsetHeight}px` }], { duration: 320, easing: EASE });
      grow.onfinish = () => { quoteForm.style.overflow = ''; };
    };

    const messages = {
      service: 'Please choose a service.',
      'site-type': 'Please enter the property or site type.',
      location: 'Please enter the location or area.',
      schedule: 'Please tell us the preferred schedule.',
      name: 'Please enter your name or company.',
      contact: 'Please enter a phone number or email.',
      consent: 'Please tick the box so KKE can contact you.'
    };
    const errorBox = (field) => field.closest('label')?.querySelector('.field-error');
    const clearError = (field) => {
      const box = errorBox(field);
      if (box) { box.hidden = true; box.textContent = ''; }
      field.removeAttribute('aria-invalid');
      field.closest('.field')?.classList.remove('has-error');
    };
    const showError = (field, text) => {
      const box = errorBox(field);
      if (box) { box.textContent = text; box.hidden = false; }
      field.setAttribute('aria-invalid', 'true');
      field.closest('.field')?.classList.add('has-error');
    };
    const contactLooksValid = (value) => /^\S+@\S+\.\S+$/.test(value.trim()) || value.replace(/\D/g, '').length >= 8;
    quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => clearError(field));
      field.addEventListener('change', () => clearError(field));
    });

    const stepIsValid = () => {
      const fields = [...panels[currentStep].querySelectorAll('input, select, textarea')];
      let firstInvalid = null;
      fields.forEach((field) => {
        clearError(field);
        const empty = field.type === 'checkbox' ? !field.checked : !field.value.trim();
        let text = '';
        if (field.required && empty) text = messages[field.name] || 'This field is required.';
        else if (field.name === 'contact' && !contactLooksValid(field.value)) text = 'Enter a valid email address or phone number.';
        if (text) {
          showError(field, text);
          firstInvalid = firstInvalid || field;
        }
      });
      if (firstInvalid) { firstInvalid.focus(); return false; }
      return true;
    };

    quoteForm.querySelectorAll('[data-form-next]').forEach((control) => control.addEventListener('click', () => {
      if (stepIsValid()) showStep(currentStep + 1);
    }));
    quoteForm.querySelectorAll('[data-form-back]').forEach((control) => control.addEventListener('click', () => showStep(currentStep - 1)));
    quoteForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!stepIsValid()) return;
      const values = Object.fromEntries(new FormData(quoteForm).entries());
      const serviceName = data.services.find((service) => service.id === values.service)?.name || values.service;
      const cap = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);
      const lines = [
        'Quotation request for KKE Cleaning Services',
        `Service: ${serviceName}`,
        `Site type: ${cap(values['site-type'])}`,
        values['site-size'] ? `Site size / rooms: ${values['site-size']}` : '',
        `Location: ${values.location}`,
        `Preferred schedule: ${cap(values.schedule)}`,
        values['start-date'] ? `Target start date: ${values['start-date']}` : '',
        values.notes ? `Notes: ${values.notes}` : '',
        `Name / company: ${values.name}`,
        `Phone / email: ${values.contact}`
      ].filter(Boolean);
      const message = lines.join('\n');
    const sendButton = quoteForm.querySelector('.form-submit');
    if (sendButton.disabled) return;
    sendButton.disabled = true;
    const saved = await saveEnquiry();
    sendButton.disabled = false;
      panels.forEach((panel) => { panel.hidden = true; });
      quoteForm.querySelector('.form-steps').hidden = true;
      quoteForm.querySelector('.form-progress').hidden = true;
      const success = quoteForm.querySelector('.form-success');
      success.querySelector('[data-send-whatsapp]').href = `https://wa.me/${data.company.phoneHref.replace('+', '')}?text=${encodeURIComponent(message)}`;
      success.querySelector('[data-send-email]').href = `mailto:${data.company.email}?subject=${encodeURIComponent('Quotation request')}&body=${encodeURIComponent(message)}`;
      success.querySelector('[data-form-summary]').textContent = message;
    if (saved) {
      success.querySelector('strong').textContent = saved.ok ? 'Your quotation request has been received.' : 'We could not save your request.';
      success.querySelector('p').textContent = saved.ok
        ? `Reference ${saved.reference || ''}. KKE will contact you. You can also send a copy by WhatsApp or email.`
        : 'Please send it to KKE by WhatsApp or email instead.';
    }
      success.hidden = false;
      if (!stillMotion()) success.animate([{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
      success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    showStep(0, false);

  // If the website runs on a PHP server, enquiries are also saved there. On static hosting this stays off.
  const endpoint = siteUrl('backend/submit.php');
  const server = fetch(`${endpoint}?ping=1`, { cache: 'no-store' }).then((response) => response.json()).then((body) => body.service === 'kke-enquiries').catch(() => false);
  async function saveEnquiry() {
    if (!(await server)) return null;
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(quoteForm) });
      const body = await response.json();
      return body.ok ? body : { ok: false };
    } catch (error) {
      return { ok: false };
    }
  }
  }

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.countTarget || 0);
      const suffix = element.dataset.countSuffix || '';
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1100;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.unobserve(element);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count-target]').forEach((element) => countObserver.observe(element));
  signal.addEventListener('abort', () => countObserver.disconnect());



  // Distance to the KKE office: only runs when the visitor taps the button, and the position never leaves the browser.
  const locateButton = document.querySelector('[data-locate]');
  if (locateButton) {
    const result = document.querySelector('[data-distance-result]');
    const office = data.company.coordinates;
    const toRad = (degrees) => (degrees * Math.PI) / 180;
    const distanceKm = (from, to) => {
      const dLat = toRad(to.lat - from.lat);
      const dLng = toRad(to.lng - from.lng);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
      return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };
    const showMessage = (text) => { result.textContent = text; };
    locateButton.addEventListener('click', () => {
      if (!('geolocation' in navigator)) {
        showMessage('Your browser cannot share its location. Use Open in Google Maps instead.');
        return;
      }
      locateButton.disabled = true;
      showMessage('Finding your location…');
      navigator.geolocation.getCurrentPosition((position) => {
        const here = { lat: position.coords.latitude, lng: position.coords.longitude };
        const km = distanceKm(here, office);
        const rounded = km < 10 ? km.toFixed(1) : String(Math.round(km));
        result.textContent = `You are about ${rounded} km from our Seremban office (straight-line distance). `;
        const link = document.createElement('a');
        link.href = `https://www.google.com/maps/dir/?api=1&origin=${here.lat.toFixed(5)},${here.lng.toFixed(5)}&destination=${office.lat},${office.lng}`;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = 'Get directions';
        result.append(link);
        locateButton.disabled = false;
        locateButton.textContent = 'Update my location';
      }, (error) => {
        const reasons = {
          1: 'Location access was blocked. Allow it in your browser settings to see the distance.',
          2: 'We could not work out your location. Please try again.',
          3: 'Finding your location took too long. Please try again.'
        };
        showMessage(reasons[error.code] || reasons[2]);
        locateButton.disabled = false;
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });
  }
}

window.addEventListener('scroll', () => {
  const headerElement = document.querySelector('[data-header]');
  const currentY = window.scrollY;
  headerElement.classList.toggle('is-condensed', currentY > 16);
}, { passive: true });

// ---- Moving between pages without a reload, so the header stays put and nothing flashes ----
let view = new AbortController();
const pageFiles = new Map();
const loadPageFile = (url) => {
  const key = url.pathname;
  if (!pageFiles.has(key)) {
    pageFiles.set(key, fetch(url.pathname).then((response) => {
      if (!response.ok) throw new Error('Page not available');
      return response.text();
    }).catch((error) => { pageFiles.delete(key); throw error; }));
  }
  return pageFiles.get(key);
};

function applyHead(markup) {
  const next = new DOMParser().parseFromString(markup, 'text/html');
  document.title = next.title;
  ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]'].forEach((selector) => {
    const value = next.querySelector(selector)?.getAttribute('content');
    if (value) document.querySelector(selector)?.setAttribute('content', value);
  });
  const canonical = next.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (canonical) document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
}

const scrollToTarget = (hash, fallback = 0) => {
  const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (target?.matches('.service-stack__anchor')) {
    scrollToService(target, 'instant');
    return;
  }
  const top = target ? target.getBoundingClientRect().top + window.scrollY - 100 : fallback;
  window.scrollTo({ top, behavior: 'instant' });
};

let navigation = 0;
async function visit(url, { push = true, top = 0 } = {}) {
  const mine = ++navigation;
  let markup;
  try { markup = await loadPageFile(url); } catch (error) { window.location.assign(url.href); return; }
  if (mine !== navigation) return;
  if (push) {
    history.replaceState({ ...history.state, top: window.scrollY }, '');
    history.pushState({ top: 0 }, '', url.href);
  }
  history.scrollRestoration = 'manual';
  const swap = () => {
    view.abort();
    view = new AbortController();
    page = pageFor(url);
    applyHead(markup);
    mount(view.signal);
    scrollToTarget(url.hash, top);
  };
  const settle = () => {
    document.documentElement.classList.remove('is-changing-page');
    if (!url.hash) document.querySelector('#main')?.focus({ preventScroll: true });
  };
  if (document.startViewTransition && !stillMotion()) {
    document.documentElement.classList.add('is-changing-page');
    document.startViewTransition(swap).finished.finally(settle);
  } else {
    swap();
    if (!stillMotion()) document.querySelector('#main')?.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
    settle();
  }
}

let shownPath = window.location.pathname;
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  if (!pageFor(url)) return;
  if (url.pathname === window.location.pathname) {
    if (url.hash) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: stillMotion() ? 'auto' : 'smooth' });
    return;
  }
  event.preventDefault();
  shownPath = url.pathname;
  visit(url);
});
window.addEventListener('popstate', (event) => {
  const url = new URL(window.location.href);
  if (url.pathname === shownPath || !pageFor(url)) return;
  shownPath = url.pathname;
  visit(url, { push: false, top: event.state?.top || 0 });
});
// Fetch a page as soon as someone points at or touches its link, so the click feels instant.
['pointerover', 'touchstart', 'focusin'].forEach((type) => document.addEventListener(type, (event) => {
  const link = event.target.closest?.('a[href]');
  if (!link) return;
  const url = new URL(link.href);
  if (pageFor(url) && url.pathname !== window.location.pathname) loadPageFile(url).catch(() => {});
}, { passive: true }));

mount(view.signal);
if (window.location.hash) scrollToTarget(window.location.hash, window.scrollY);
