import { useMemo, useState } from 'react';
import { ArrowRight, Search, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  showcaseCategories,
  showcaseEditorialLabel,
  showcaseReports,
} from '../data/showcase';
import { filterShowcaseReports } from '../utils/showcase';
import ShowcaseCard from './ShowcaseCard';

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const filteredReports = useMemo(
    () => filterShowcaseReports(showcaseReports, query, category),
    [query, category],
  );
  const isDefaultView = query.trim() === '' && category === 'All';

  function clearFilters() {
    setQuery('');
    setCategory('All');
  }

  return (
    <main className="page route-content public-explore">
      <section className="public-explore-hero" aria-labelledby="explore-title">
        <div className="public-explore-hero-copy">
          <p className="eyebrow">Public investigation showcase</p>
          <h1 id="explore-title">Claims deserve a closer look.</h1>
          <p className="hero-supporting">
            Explore is Proof’s public reading room for claims, evidence and the reasoning behind a conclusion.
            Start with a real-world question, then follow the sources yourself.
          </p>
          <div className="public-explore-actions">
            <Link className="button button-primary" to="/implore">
              Start an investigation <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <a className="button button-secondary" href="#showcase-reports">Browse the showcase</a>
          </div>
        </div>
        <aside className="public-explore-note" aria-label="About this showcase">
          <ShieldCheck size={22} aria-hidden="true" />
          <div>
            <strong>Public by design.</strong>
            <p>No account is needed to read these reports. Private investigations, evidence and attachments stay separate.</p>
            <p className="hint">{showcaseEditorialLabel}.</p>
          </div>
        </aside>
      </section>

      <section className="showcase-search" aria-labelledby="showcase-search-title">
        <div className="showcase-search-heading">
          <h2 id="showcase-search-title">Find an investigation</h2>
          <span className="hint">Five curated reports · source-linked analysis</span>
        </div>
        <div className="showcase-search-row">
          <div className="showcase-search-field">
            <label htmlFor="explore-search">Search claims, companies, topics or titles</label>
            <div className="input-with-icon">
              <Search size={18} aria-hidden="true" />
              <input
                id="explore-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “ozone”, “Apple” or “vaccine”"
              />
            </div>
          </div>
          <div className="showcase-category-field">
            <label htmlFor="showcase-category">Filter by category</label>
            <select id="showcase-category" value={category} onChange={(event) => setCategory(event.target.value)}>
              {showcaseCategories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <p className="hint showcase-search-note">
          This searches only the public editorial showcase on this device. It does not search or expose private user investigations.
        </p>
        {!isDefaultView && (
          <div className="showcase-filter-status" role="status">
            <span>{filteredReports.length} {filteredReports.length === 1 ? 'report' : 'reports'} found</span>
            <button type="button" className="button button-ghost" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </section>

      {isDefaultView ? (
        <>
          <section className="showcase-featured-section" id="showcase-reports" aria-labelledby="featured-title">
            <div className="section-heading showcase-section-heading">
              <div>
                <p className="eyebrow">Featured investigation</p>
                <h2 id="featured-title">Start with the evidence.</h2>
              </div>
              <span className="showcase-edition">01 / 05</span>
            </div>
            <ShowcaseCard report={showcaseReports[0]} featured />
          </section>

          <section className="showcase-more" aria-labelledby="more-title">
            <div className="section-heading showcase-section-heading">
              <div>
                <p className="eyebrow">The public archive</p>
                <h2 id="more-title">More investigations to inspect.</h2>
              </div>
              <p className="hint">Four stories. Different questions. The same standard of evidence.</p>
            </div>
            <div className="showcase-grid">
              {showcaseReports.slice(1).map((report, index) => (
                <ShowcaseCard
                  key={report.slug}
                  report={report}
                  wide={index === 0 || index === 3}
                />
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="showcase-results" id="showcase-reports" aria-labelledby="results-title">
          <div className="section-heading showcase-section-heading">
            <div>
              <p className="eyebrow">Public showcase results</p>
              <h2 id="results-title">Matching investigations</h2>
            </div>
            <span className="showcase-edition">{filteredReports.length} / 05</span>
          </div>
          {filteredReports.length > 0 ? (
            <div className="showcase-grid showcase-grid--results">
              {filteredReports.map((report) => <ShowcaseCard key={report.slug} report={report} />)}
            </div>
          ) : (
            <div className="showcase-empty">
              <h3>No curated reports match that search.</h3>
              <p>Try a broader term or clear the category filter. Private investigations are not included in this public search.</p>
              <button type="button" className="button button-primary" onClick={clearFilters}>Clear filters</button>
            </div>
          )}
        </section>
      )}

      <section className="showcase-method" aria-labelledby="method-title">
        <div className="showcase-method-heading">
          <p className="eyebrow">How to read Proof</p>
          <h2 id="method-title">Every conclusion has a trail.</h2>
          <p className="hint">A headline is a starting point. The evidence and its qualifications are the report.</p>
        </div>
        <div className="showcase-method-grid">
          <article>
            <span>01</span>
            <h3>Start with the claim</h3>
            <p>Each report preserves the original statement and identifies the period, population or legal scope being examined.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Look for both sides</h3>
            <p>Supporting evidence sits beside qualifications and counter-evidence, so a conclusion does not hide its weak points.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Open the sources</h3>
            <p>Primary records, regulatory documents and journalism are labelled separately, with access notes where needed.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
