import { ArrowLeft, ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  getShowcaseReport,
  showcaseEditorialLabel,
  showcaseReports,
} from '../data/showcase';
import { formatShowcaseDate } from '../utils/showcase';
import { assessmentClass } from './ShowcaseCard';
import ShowcaseArtwork from './ShowcaseArtwork';

function Paragraphs({ items }) {
  return items.map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

function EvidenceList({ items, className = '', sources = [] }) {
  return (
    <div className={`report-evidence-list ${className}`.trim()}>
      {items.map((item) => {
        const sourceLabels = item.sourceIds
          .map((id) => sources.find((source) => source.id === id)?.publisher)
          .filter(Boolean);
        return (
          <article className="report-evidence-item" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            <p className="hint report-source-ids">
              Sources: {sourceLabels.length > 0 ? [...new Set(sourceLabels)].join(' · ') : item.sourceIds.join(', ')}
            </p>
          </article>
        );
      })}
    </div>
  );
}

function ReportSection({ id, title, children, className = '' }) {
  return (
    <section className={`report-section ${className}`.trim()} id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

function ReportTable({ table }) {
  return (
    <div className="report-table">
      <h3>{table.title}</h3>
      <p className="hint">{table.caption}</p>
      <table>
        <thead>
          <tr>{table.headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => index === 0
                ? <th key={cell} scope="row">{cell}</th>
                : <td key={`${row[0]}-${index}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SourceList({ report }) {
  return (
    <ReportSection id="sources" title="Sources and attribution">
      <p className="report-section-intro">
        Primary records establish what a document or court found. Journalism and commentary are labelled separately. Repeated coverage of the same underlying document is not treated as independent confirmation.
      </p>
      <ol className="report-source-list">
        {report.sources.map((source) => (
          <li key={source.id} className="report-source-item">
            <div>
              <p className="eyebrow">{source.sourceType}</p>
              <h3>{source.title}</h3>
              <p className="report-source-publisher">{source.publisher} · {source.date}</p>
              <p>{source.role}</p>
              {source.note && <p className="hint">{source.note}</p>}
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                Open source <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ol>
      {report.suppliedReferences?.length > 0 && (
        <div className="report-supplied-references">
          <h3>Supplied starting points and access notes</h3>
          {report.suppliedReferences.map((reference) => (
            <div key={reference.url}>
              <p className="hint">{reference.label}</p>
              <a href={reference.url} target="_blank" rel="noopener noreferrer">
                {reference.url} <ExternalLink size={14} aria-hidden="true" />
              </a>
              <p className="hint">{reference.note}</p>
            </div>
          ))}
        </div>
      )}
    </ReportSection>
  );
}

export default function ShowcaseReportPage() {
  const { slug } = useParams();
  const report = getShowcaseReport(slug);

  if (!report) {
    return (
      <main className="page route-content showcase-report-page">
        <Link className="showcase-back" to="/explore"><ArrowLeft size={16} aria-hidden="true" />Back to Explore</Link>
        <div className="showcase-empty">
          <h1>Investigation not found</h1>
          <p>This public showcase report does not exist. Private investigations are never exposed through this route.</p>
          <Link className="button button-primary" to="/explore">Return to Explore</Link>
        </div>
      </main>
    );
  }

  const reportIndex = showcaseReports.findIndex((item) => item.slug === report.slug);
  const nextReport = showcaseReports[(reportIndex + 1) % showcaseReports.length];

  return (
    <main className="page route-content showcase-report-page">
      <Link className="showcase-back" to="/explore"><ArrowLeft size={16} aria-hidden="true" />Back to Explore</Link>
      <article className="showcase-report">
        <header className="showcase-report-header">
          <div className="showcase-card-meta">
            <span className="showcase-category">{report.category}</span>
            <span>{formatShowcaseDate(report.publishedDate)}</span>
            <span>{report.readingTime}</span>
          </div>
          <h1>{report.title}</h1>
          <p className="showcase-report-intro">{report.intro}</p>
          <div className="showcase-report-badges">
            <span className={`showcase-assessment ${assessmentClass(report.assessment)}`}>{report.assessment}</span>
            <span className="showcase-curated-label"><ShieldCheck size={15} aria-hidden="true" />{showcaseEditorialLabel}</span>
          </div>
        </header>

        <div className="showcase-report-artwork">
          <ShowcaseArtwork variant={report.art} title={report.title} />
        </div>

        <section className="report-claim" aria-labelledby="original-claim-title">
          <p className="eyebrow" id="original-claim-title">Original claim</p>
          <blockquote>{report.claim}</blockquote>
          <p>{report.assessmentNote}</p>
        </section>

        <div className="report-layout">
          <aside className="report-facts" aria-labelledby="report-facts-title">
            <h2 id="report-facts-title">At a glance</h2>
            <dl>
              {report.keyFacts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="hint">Curated public editorial content. Not a private user investigation.</p>
          </aside>

          <div className="report-content">
            <ReportSection id="background" title="Background">
              <Paragraphs items={report.background} />
            </ReportSection>

            <ReportSection id="question" title="Central investigative question" className="report-question">
              <p>{report.question}</p>
            </ReportSection>

            <ReportSection id="supporting-evidence" title="Evidence supporting the claim">
              <EvidenceList items={report.supportingEvidence} sources={report.sources} />
            </ReportSection>

            <ReportSection id="qualifying-evidence" title="Evidence challenging or qualifying the claim">
              <EvidenceList items={report.qualifyingEvidence} className="report-evidence-list--qualifying" sources={report.sources} />
            </ReportSection>

            {report.tables?.map((table) => <ReportTable key={table.title} table={table} />)}

            <ReportSection id="analysis" title="Analysis">
              {report.analysis.map((section) => (
                <section className="report-analysis-section" key={section.heading}>
                  <h3>{section.heading}</h3>
                  <Paragraphs items={section.paragraphs} />
                </section>
              ))}
            </ReportSection>

            <ReportSection id="conclusion" title="Conclusion" className="report-conclusion">
              <Paragraphs items={report.conclusion} />
            </ReportSection>

            <ReportSection id="limitations" title="Limitations and unanswered questions">
              <ul className="report-limitations">
                {report.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
              </ul>
            </ReportSection>

            <SourceList report={report} />
          </div>
        </div>
      </article>

      <nav className="report-next" aria-label="Next public investigation">
        <span className="hint">Next investigation</span>
        <Link to={`/explore/${nextReport.slug}`}>
          <span>{nextReport.title}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </nav>
    </main>
  );
}
