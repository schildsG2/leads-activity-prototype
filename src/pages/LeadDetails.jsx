import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { leads } from '../data/leads';

function formatFullDate(date) {
  const d = new Date(date);
  const month = d.toLocaleDateString('en-US', { month: 'long' });
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours() % 12 || 12).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = d.getHours() >= 12 ? 'PM' : 'AM';
  return `${month} ${day}, ${year} ${hours}:${minutes} ${ampm} CDT`;
}

function timeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days < 1) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months === 1) return '1 month ago';
  if (months < 12) return `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}

function actionVerb(requestType) {
  switch (requestType) {
    case 'document_download': return 'downloaded a document';
    case 'contact': return 'requested to be contacted';
    case 'request_demo': return 'requested a demo';
    case 'free_trial': return 'started a free trial';
    case 'custom_quote': return 'requested a custom quote';
    default: return 'submitted a form';
  }
}

export default function LeadDetails() {
  const { uuid } = useParams();
  const lead = leads.find((l) => l.uuid === uuid);
  const [copied, setCopied] = useState(false);

  if (!lead) {
    return (
      <>
        <div className="leads-breadcrumbs">
          <Link to="/leads">Home</Link>
          <span className="leads-breadcrumbs__sep">/</span>
          <a href="#">Buyer Activity</a>
          <span className="leads-breadcrumbs__sep">/</span>
          <span>Leads Details</span>
        </div>
        <h1 className="leads-title">Lead Not Found</h1>
        <p className="leads-description">This lead could not be found. <Link to="/leads">Back to Leads Activity</Link></p>
      </>
    );
  }

  function handleCopyLink() {
    const url = `${window.location.origin}/leads/details/${lead.uuid}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <>
      <div className="leads-header">
        <div className="leads-breadcrumbs">
          <Link to="/leads">Home</Link>
          <span className="leads-breadcrumbs__sep">/</span>
          <a href="#">Buyer Activity</a>
          <span className="leads-breadcrumbs__sep">/</span>
          <span>Leads Details</span>
        </div>
        <a className="leads-learn-more" href="https://documentation.g2.com/docs/leads" target="_blank" rel="noopener noreferrer">
          Learn more about Leads Activity
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" clipRule="evenodd" d="M15 7V1.5H9.5l2.043 2.043L6 9.086V10.5h1.414l5.543-5.543L15 7zm-2 .5l-2 2v4H3v-8h4l2-2H1v12h12v-8z"/></svg>
        </a>
      </div>

      <h1 className="leads-title">Leads Details</h1>
      <p className="leads-description">
        Behold: Below are the details on your new lead. This view shows expanded information on this
        lead including which of your lead forms was completed.
      </p>

      <div className="leads-detail-card">
        <div className="leads-detail-card__header">
          <div>
            <h2 className="leads-detail-card__title">Lead for G2 Buyer Intent</h2>
            <p className="leads-detail-card__subtitle">
              Created <strong>{timeAgo(lead.submissionDate)}</strong> when{' '}
              <strong>{lead.firstName} {lead.lastName}</strong> {actionVerb(lead.requestType)}
            </p>
          </div>
          <button className="leads-detail-card__copy-link" onClick={handleCopyLink}>
            {copied ? 'Copied!' : 'Copy link to lead'}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M13 1H5a1 1 0 0 0-1 1v2h2V3h7v10H6v-1H4v2a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5h8v2H2V5zm0 3h8v2H2V8zm0 3h6v2H2v-2z"/></svg>
          </button>
        </div>

        <hr className="leads-detail-card__divider" />

        <div className="leads-detail-card__grid">
          <div>
            <div className="leads-detail-card__section">
              <div className="leads-detail-card__section-title">{lead.company}</div>
              <p className="leads-detail-card__field">Company Size: {lead.companySize}</p>
              <p className="leads-detail-card__field">Industry: {lead.industry}</p>
            </div>
            <div className="leads-detail-card__section">
              <div className="leads-detail-card__section-title">Individual Info</div>
              <p className="leads-detail-card__field">First Name: {lead.firstName}</p>
              <p className="leads-detail-card__field">Last Name: {lead.lastName}</p>
              <p className="leads-detail-card__field">Business Email: {lead.email}</p>
              <p className="leads-detail-card__field">Company: {lead.company}</p>
              <p className="leads-detail-card__field">Country: {lead.country}</p>
            </div>
          </div>
          <div>
            <div className="leads-detail-card__section">
              <div className="leads-detail-card__section-title">Created Date</div>
              <p className="leads-detail-card__field">{formatFullDate(lead.submissionDate)}</p>
            </div>
            <div className="leads-detail-card__section">
              <div className="leads-detail-card__section-title">Custom Fields</div>
              <p className="leads-detail-card__field">Job Title: {lead.jobTitle}</p>
              <p className="leads-detail-card__field">Company HQ Country: {lead.companyHqCountry}</p>
            </div>
          </div>
        </div>

        <div className="leads-detail-card__section">
          <div className="leads-detail-card__section-title">Remote IP Details</div>
          <p className="leads-detail-card__field">City Name: {lead.remoteIp.cityName}</p>
          <p className="leads-detail-card__field">Country Name: {lead.remoteIp.countryName}</p>
          <p className="leads-detail-card__field">Country Iso Code: {lead.remoteIp.countryIsoCode}</p>
          <p className="leads-detail-card__field">Continent Name: {lead.remoteIp.continentName}</p>
          <p className="leads-detail-card__field">Continent Iso Code: {lead.remoteIp.continentIsoCode}</p>
          <p className="leads-detail-card__field">State Name: {lead.remoteIp.stateName}</p>
          <p className="leads-detail-card__field">State Iso Code: {lead.remoteIp.stateIsoCode}</p>
        </div>
      </div>
    </>
  );
}
