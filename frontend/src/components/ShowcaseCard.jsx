import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatShowcaseDate } from '../utils/showcase';
import ShowcaseArtwork from './ShowcaseArtwork';

export function assessmentClass(assessment) {
  if (assessment === 'Confirmed') return 'showcase-assessment--confirmed';
  if (assessment === 'Supported') return 'showcase-assessment--supported';
  return 'showcase-assessment--qualified';
}

export default function ShowcaseCard({ report, featured = false, wide = false }) {
  const classes = [
    'showcase-card',
    featured ? 'showcase-card--featured' : '',
    wide ? 'showcase-card--wide' : '',
  ].filter(Boolean).join(' ');
  const reportPath = `/explore/${report.slug}`;

  return (
    <article className={classes}>
      <div className="showcase-card-visual">
        <ShowcaseArtwork variant={report.art} title={report.title} />
      </div>
      <div className="showcase-card-body">
        <div className="showcase-card-meta">
          <span className="showcase-category">{report.category}</span>
          <span>{formatShowcaseDate(report.publishedDate)}</span>
        </div>
        <h3>
          <Link to={reportPath}>{report.title}</Link>
        </h3>
        <p className="showcase-card-intro">{report.intro}</p>
        {featured && (
          <dl className="showcase-key-facts">
            {report.keyFacts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="showcase-card-footer">
          <span className={`showcase-assessment ${assessmentClass(report.assessment)}`}>
            {report.assessment}
          </span>
          <Link className="showcase-read-link" to={reportPath} aria-label={`Read investigation: ${report.title}`}>
            Read investigation <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
