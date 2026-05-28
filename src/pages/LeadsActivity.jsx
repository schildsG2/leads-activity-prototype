import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, setState } from '../store';
import { leads, REQUEST_TYPE_OPTIONS } from '../data/leads';

const PAGE_SIZE = 25;

const DATE_RANGES = [
  { key: '30d', label: '30 Days', days: 30 },
  { key: '90d', label: '90 Days', days: 90 },
  { key: '6mo', label: '6 Months', days: 180 },
  { key: '1yr', label: '1 Year', days: 365 },
  { key: 'custom', label: 'Custom', days: null },
];

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: '2-digit',
  });
}

export default function LeadsActivity() {
  const dateRange = useStore((s) => s.dateRange);
  const requestTypeFilter = useStore((s) => s.requestTypeFilter);
  const emailFilter = useStore((s) => s.emailFilter);
  const sortField = useStore((s) => s.sortField);
  const sortDirection = useStore((s) => s.sortDirection);
  const currentPage = useStore((s) => s.currentPage);
  const [copiedUuid, setCopiedUuid] = useState(null);

  const filteredLeads = useMemo(() => {
    let result = [...leads];

    const range = DATE_RANGES.find((r) => r.key === dateRange);
    if (range && range.days) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - range.days);
      result = result.filter((l) => new Date(l.submissionDate) >= cutoff);
    }

    if (requestTypeFilter) {
      result = result.filter((l) => l.requestType === requestTypeFilter);
    }

    if (emailFilter) {
      const term = emailFilter.toLowerCase();
      result = result.filter((l) => l.email.toLowerCase().includes(term));
    }

    result.sort((a, b) => {
      let aVal, bVal;
      switch (sortField) {
        case 'company':
          aVal = a.company.toLowerCase();
          bVal = b.company.toLowerCase();
          break;
        case 'industry':
          aVal = a.industry.toLowerCase();
          bVal = b.industry.toLowerCase();
          break;
        case 'requestType':
          aVal = a.requestTypeLabel.toLowerCase();
          bVal = b.requestTypeLabel.toLowerCase();
          break;
        case 'submissionDate':
        default:
          aVal = new Date(a.submissionDate).getTime();
          bVal = new Date(b.submissionDate).getTime();
          break;
      }
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [dateRange, requestTypeFilter, emailFilter, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredLeads.length / PAGE_SIZE);
  const safePage = Math.min(currentPage, totalPages || 1);
  const pagedLeads = filteredLeads.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleSort(field) {
    if (sortField === field) {
      setState({ sortDirection: sortDirection === 'asc' ? 'desc' : 'asc' });
    } else {
      setState({ sortField: field, sortDirection: 'desc' });
    }
  }

  function handleCopyShareLink(uuid) {
    const url = `${window.location.origin}/leads/details/${uuid}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedUuid(uuid);
      setTimeout(() => setCopiedUuid(null), 2000);
    });
  }

  function clearFilters() {
    setState({ dateRange: '6mo', requestTypeFilter: '', emailFilter: '', currentPage: 1 });
  }

  function SortIndicator({ field }) {
    const active = sortField === field;
    return (
      <span className={`leads-sort-icon ${active ? 'is-active' : ''}`}>
        {active ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}
      </span>
    );
  }

  return (
    <>
      <div className="leads-header">
        <div className="leads-breadcrumbs">
          <a href="#">Home</a>
          <span className="leads-breadcrumbs__sep">/</span>
          <a href="#">Buyer Activity</a>
          <span className="leads-breadcrumbs__sep">/</span>
          <span>Leads Activity</span>
        </div>
        <a className="leads-learn-more" href="https://documentation.g2.com/docs/leads" target="_blank" rel="noopener noreferrer">
          Learn more about Leads Activity
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" clipRule="evenodd" d="M15 7V1.5H9.5l2.043 2.043L6 9.086V10.5h1.414l5.543-5.543L15 7zm-2 .5l-2 2v4H3v-8h4l2-2H1v12h12v-8z"/></svg>
        </a>
      </div>

      <h1 className="leads-title">Leads Activity</h1>
      <p className="leads-description">
        Know how we know your G2 profile is working? You're generating leads! Now start contacting them.
        Below are the buyers who have filled out a form requesting your team reach out or to view your
        gated content. Click "See details" to learn more about each lead.
      </p>

      <div className="leads-card">
        <div className="leads-date-range">
          {DATE_RANGES.map((range) => (
            <button
              key={range.key}
              className={`leads-date-range__pill ${dateRange === range.key ? 'is-active' : ''}`}
              onClick={() => setState({ dateRange: range.key, currentPage: 1 })}
            >
              {range.label}
            </button>
          ))}
        </div>

        <div className="leads-filters">
          <div className="leads-filters__label">Lead filters</div>
          <div className="leads-filters__row">
            <div className="leads-filters__field">
              <label className="leads-filters__field-label">Request type</label>
              <select
                className="leads-filters__select"
                value={requestTypeFilter}
                onChange={(e) => setState({ requestTypeFilter: e.target.value, currentPage: 1 })}
              >
                {REQUEST_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="leads-filters__field">
              <label className="leads-filters__field-label">Email Contains</label>
              <div className="leads-filters__search-wrap">
                <span className="leads-filters__search-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M10 2a8 8 0 1 0 4.906 14.32l5.387 5.387 1.414-1.414-5.387-5.387A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z"/></svg>
                </span>
                <input
                  className="leads-filters__search"
                  type="search"
                  placeholder=""
                  value={emailFilter}
                  onChange={(e) => setState({ emailFilter: e.target.value, currentPage: 1 })}
                />
              </div>
            </div>
            <button className="leads-filters__clear" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        </div>

        <div className="leads-results-bar">
          <span className="leads-results-bar__count">
            {filteredLeads.length} Leads results found
          </span>
          <a className="leads-results-bar__download" href="#">
            Download Leads
          </a>
        </div>

        {pagedLeads.length > 0 ? (
          <table className="leads-table">
            <thead>
              <tr>
                <th>
                  <a onClick={() => handleSort('company')}>
                    Lead <SortIndicator field="company" />
                  </a>
                </th>
                <th>
                  <a onClick={() => handleSort('industry')}>
                    Industry <SortIndicator field="industry" />
                  </a>
                </th>
                <th>
                  <a onClick={() => handleSort('requestType')}>
                    Request type <SortIndicator field="requestType" />
                  </a>
                </th>
                <th>
                  <a onClick={() => handleSort('submissionDate')}>
                    Submission date <SortIndicator field="submissionDate" />
                  </a>
                </th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pagedLeads.map((lead) => (
                <tr key={lead.uuid}>
                  <td className="leads-table__lead-cell">
                    <ul className="leads-table__lead-info">
                      <li><strong>Company:</strong> {lead.company}</li>
                      <li><strong>Company Size:</strong> {lead.companySize}</li>
                    </ul>
                  </td>
                  <td>{lead.industry}</td>
                  <td>{lead.requestTypeLabel}</td>
                  <td>{formatDate(lead.submissionDate)}</td>
                  <td className="leads-table__actions">
                    <Link to={`/leads/details/${lead.uuid}`} className="leads-table__see-details">
                      See details ›
                    </Link>
                    <button
                      className="leads-table__share-btn"
                      title="Share this lead link"
                      onClick={() => handleCopyShareLink(lead.uuid)}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M13 1H5a1 1 0 0 0-1 1v2h2V3h7v10H6v-1H4v2a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5h8v2H2V5zm0 3h8v2H2V8zm0 3h6v2H2v-2z"/></svg>
                      {copiedUuid === lead.uuid && (
                        <span className="leads-tooltip">Copied!</span>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="leads-table__empty">No leads found matching your filters.</div>
        )}

        {totalPages > 1 && (
          <div className="leads-pagination">
            <button
              className="leads-pagination__btn"
              disabled={safePage <= 1}
              onClick={() => setState({ currentPage: safePage - 1 })}
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`leads-pagination__btn ${page === safePage ? 'is-active' : ''}`}
                onClick={() => setState({ currentPage: page })}
              >
                {page}
              </button>
            ))}
            <button
              className="leads-pagination__btn"
              disabled={safePage >= totalPages}
              onClick={() => setState({ currentPage: safePage + 1 })}
            >
              ›
            </button>
          </div>
        )}
      </div>
    </>
  );
}
