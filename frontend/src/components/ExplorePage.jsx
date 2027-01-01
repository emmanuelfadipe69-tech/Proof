import { useState } from 'react';
import { Search } from 'lucide-react';
import UnavailableState from './UnavailableState';

const sections = [
  {
    id: 'featured',
    title: 'Featured investigations',
    body: 'Featured public investigations will appear here when publishing is connected.',
  },
  {
    id: 'verified',
    title: 'Verified findings',
    body: 'No findings are marked verified. Verification requires completed evidence review.',
  },
  {
    id: 'under-investigation',
    title: 'Under investigation',
    body: 'Public investigations currently in progress will appear here.',
  },
  {
    id: 'recently-published',
    title: 'Recently published',
    body: 'Recently published investigations will appear here when public publishing is enabled.',
  },
  {
    id: 'recently-updated',
    title: 'Recently updated',
    body: 'Material updates to public investigations will appear here.',
  },
  {
    id: 'popular',
    title: 'Popular investigations',
    body: 'Popularity is not a measure of accuracy, so no engagement ranking is shown.',
  },
  {
    id: 'community',
    title: 'Community submissions',
    body: 'Public community submissions will appear only with appropriate authorisation.',
  },
];

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [searchMessage, setSearchMessage] = useState('');

  function handleSearch(event) {
    event.preventDefault();
    setSearchMessage('Search is not yet available. The backend does not expose a public investigation search endpoint, so no results have been invented.');
  }

  return (
    <main className="page route-content explore-page">
      <section className="explore-hero" aria-labelledby="explore-title">
        <p className="eyebrow">Independent research · Claim investigation</p>
        <h1 id="explore-title">Explore what holds up.</h1>
        <p className="hero-supporting">Investigations, claims and evidence. Independently examined.</p>
        <form className="explore-search" role="search" onSubmit={handleSearch}>
          <label htmlFor="explore-search">Search claims, companies, organisations, topics, or investigations</label>
          <div className="search-row">
            <div className="input-with-icon">
              <Search size={18} aria-hidden="true" />
              <input
                id="explore-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Enter a claim or subject"
              />
            </div>
            <button type="submit" className="button button-primary">Search</button>
          </div>
          {searchMessage && <p className="hint search-message" role="status">{searchMessage}</p>}
        </form>
      </section>

      <section className="explore-intro" aria-label="Explore information">
        <UnavailableState title="Public discovery is being prepared">
          Explore is public, but the backend does not yet publish investigations or provide public search. Private submissions remain private.
        </UnavailableState>
      </section>

      <div className="explore-sections">
        {sections.map((section) => (
          <section className="explore-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
            <div className="section-heading">
              <h2 id={`${section.id}-title`}>{section.title}</h2>
            </div>
            <UnavailableState title="No public items to display">{section.body}</UnavailableState>
          </section>
        ))}
      </div>
    </main>
  );
}
