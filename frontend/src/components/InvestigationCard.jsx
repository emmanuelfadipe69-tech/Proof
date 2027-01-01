import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { formatDate } from '../utils/format';

export default function InvestigationCard({ investigation, to, showVisibility = false }) {
  const date = investigation.published_at || investigation.updated_at || investigation.created_at;
  const description = investigation.submission?.original_text;
  const subject = investigation.subject || investigation.company || investigation.organisation;

  return (
    <article className="investigation-card">
      <div className="card-badges">
        <span className="badge">{investigation.status}</span>
        {showVisibility && <span className="badge badge-neutral">{investigation.visibility}</span>}
      </div>
      <h3>{investigation.title}</h3>
      {subject && <p className="hint card-subject">{subject}</p>}
      {description && <p className="card-description">{description}</p>}
      <div className="card-meta">
        <span><CalendarDays size={15} aria-hidden="true" />{formatDate(date)}</span>
        {investigation.viewCount !== undefined && <span>Views: {investigation.viewCount}</span>}
        {investigation.category && <span className="badge">{investigation.category}</span>}
      </div>
      {to && <Link className="card-link" to={to}>Open investigation <ArrowUpRight size={16} aria-hidden="true" /></Link>}
    </article>
  );
}
