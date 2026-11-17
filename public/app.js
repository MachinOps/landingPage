const french = document.documentElement.lang === 'fr';
const copy = french ? {
  sending: 'Envoi de votre demande…',
  failure: 'Votre demande n’a pas pu être enregistrée. Veuillez réessayer.',
  success: 'Merci ! Votre demande de démo a bien été reçue. L’équipe MachinOps pourra vous répondre à l’adresse courriel indiquée.',
  connection: 'Connexion interrompue. Veuillez réessayer.',
  submit: 'Demander une démo',
  invalid: 'Veuillez fournir votre nom, un courriel valide, votre entreprise, votre choix de produit et votre consentement.',
  limited: 'Trop de demandes. Veuillez réessayer plus tard.'
} : {
  sending: 'Sending your request…',
  failure: 'Your request could not be saved. Please try again.',
  success: 'Thank you — your walkthrough request has been received. The MachinOps team can follow up using the email you provided.',
  connection: 'Connection interrupted. Please try again.',
  submit: 'Request a walkthrough',
  invalid: 'Please provide your name, valid email, company, product interest, and consent.',
  limited: 'Too many requests. Please try again later.'
};
const languageLink = document.querySelector('.language-switch');
if (languageLink) {
  const destination = new URL(languageLink.href);
  destination.search = location.search;
  languageLink.href = destination.pathname + destination.search;
  languageLink.addEventListener('click', () => { const target = new URL(languageLink.href); target.hash = location.hash; languageLink.href = target.pathname + target.search + target.hash; });
}
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); });
nav.addEventListener('click', event => { if (event.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); } });
document.querySelectorAll('[data-interest]').forEach(link => link.addEventListener('click', () => { document.querySelector('[name=interest]').value = link.dataset.interest; }));
document.querySelector('#year').textContent = new Date().getFullYear();
const form = document.querySelector('#lead-form');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const status = document.querySelector('#form-status');
  const button = form.querySelector('button');
  button.disabled = true; button.textContent = copy.sending; status.textContent = ''; status.classList.remove('error');
  try {
    const fields = Object.fromEntries(new FormData(form));
    fields.locale = french ? 'fr' : 'en';
    fields.source = new URLSearchParams(location.search).get('utm_source') || 'website';
    fields.campaign = new URLSearchParams(location.search).get('utm_campaign') || '';
    const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) });
    await response.json();
    if (!response.ok) throw new Error(response.status === 400 ? copy.invalid : response.status === 429 ? copy.limited : copy.failure);
    form.reset(); status.textContent = copy.success;
  } catch (error) { status.textContent = error.message === 'Failed to fetch' ? copy.connection : error.message; status.classList.add('error'); }
  finally { button.disabled = false; button.textContent = copy.submit; }
});
