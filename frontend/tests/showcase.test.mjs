import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getShowcaseReport,
  showcaseCategories,
  showcaseEditorialLabel,
  showcaseReports,
} from '../src/data/showcase/index.js';
import { filterShowcaseReports, percentChange } from '../src/utils/showcase.js';

const suppliedUrls = [
  'https://www.apple.com/newsroom/2025/01/apple-reports-first-quarter-results/',
  'https://courtlistener.com/opinion/11226230/united-states-of-america-v-google-llc/',
  'https://news.bloomberglaw.com/litigation/googles-payments-to-apple-reached-20-billion-in-2022-cue-says',
  'https://www.nejm.org/doi/full/10.1056/NEJMoa2034577',
  'https://www.epa.gov/archive/epa/newsreleases/epa-california-notify-volkswagen-clean-air-act-violations-carmaker-allegedly-used.html',
  'https://www.justice.gov/archives/opa/pr/volkswagen-ag-pleads-guilty-connection-conspiracy-cheat-us-emissions-tests',
  'https://www.unep.org/en/news-and-stories/press-release/ozone-layer-recovery-track-helping-avoid-global-warming-05degc',
  'https://wmo.int/media/news/wmo-ozone-and-uv-bulletin-published-world-ozone-day',
];

test('the showcase contains the five required investigations in editorial order', () => {
  assert.deepEqual(showcaseReports.map((report) => report.slug), [
    'apple-quarterly-revenue',
    'google-apple-search-payment',
    'pfizer-biontech-efficacy',
    'volkswagen-emissions-scandal',
    'ozone-layer-recovery',
  ]);
  assert.equal(new Set(showcaseReports.map((report) => report.slug)).size, 5);
  assert.match(showcaseEditorialLabel, /Curated editorial showcase/);
  assert.match(showcaseEditorialLabel, /Not produced/);
});

test('every report has complete readable sections and attributed sources', () => {
  for (const report of showcaseReports) {
    assert.ok(report.title.length > 40, report.slug);
    assert.ok(report.claim.length > 30, report.slug);
    assert.ok(report.intro.length > 80, report.slug);
    assert.ok(report.background.length >= 2, report.slug);
    assert.ok(report.question.length > 40, report.slug);
    assert.ok(report.supportingEvidence.length >= 2, report.slug);
    assert.ok(report.qualifyingEvidence.length >= 2, report.slug);
    assert.ok(report.analysis.length >= 3, report.slug);
    assert.ok(report.conclusion.length >= 2, report.slug);
    assert.ok(report.limitations.length >= 3, report.slug);
    assert.ok(report.sources.length >= 2, report.slug);
    assert.ok(report.publishedDate, report.slug);
    assert.ok(report.assessment, report.slug);
    assert.ok(report.keyFacts.length >= 3, report.slug);
    assert.equal('ownerId' in report, false, report.slug);
    assert.equal('userId' in report, false, report.slug);

    for (const section of [...report.supportingEvidence, ...report.qualifyingEvidence]) {
      assert.ok(section.title && section.body && section.sourceIds.length > 0, report.slug);
      for (const sourceId of section.sourceIds) {
        assert.ok(report.sources.some((source) => source.id === sourceId), `${report.slug}: ${sourceId}`);
      }
    }
    for (const section of report.analysis) {
      assert.ok(section.heading && section.paragraphs.length > 0, report.slug);
    }
    for (const source of report.sources) {
      assert.ok(source.title && source.publisher && source.date && source.sourceType && source.role, report.slug);
      assert.match(source.url, /^https:\/\//, report.slug);
    }
    for (const reference of report.suppliedReferences || []) {
      assert.match(reference.url, /^https:\/\//, report.slug);
      assert.ok(reference.note, report.slug);
    }
  }
});

test('all supplied primary and additional source URLs are retained', () => {
  const urls = showcaseReports.flatMap((report) => [
    ...report.sources.map((source) => source.url),
    ...(report.suppliedReferences || []).map((reference) => reference.url),
  ]);
  for (const url of suppliedUrls) assert.ok(urls.includes(url), url);
});

test('Apple calculations are deterministic and preserve mixed category results', () => {
  const apple = getShowcaseReport('apple-quarterly-revenue');
  const rows = apple.tables[0].rows;
  assert.equal(rows.find((row) => row[0] === 'Total net sales')[3], '+4.0%');
  assert.equal(rows.find((row) => row[0] === 'Net income')[3], '+7.1%');
  assert.equal(rows.find((row) => row[0] === 'Services')[3], '+13.9%');
  assert.equal(rows.find((row) => row[0] === 'iPhone')[3], '-0.8%');
  assert.equal(percentChange(124300, 119575).toFixed(1), '4.0');
  assert.equal(percentChange(0, 0), null);
});

test('public showcase filtering is real and category aware', () => {
  assert.equal(filterShowcaseReports(showcaseReports).length, 5);
  assert.deepEqual(filterShowcaseReports(showcaseReports, 'ozone').map((report) => report.slug), ['ozone-layer-recovery']);
  assert.deepEqual(filterShowcaseReports(showcaseReports, '', 'Science').map((report) => report.slug), ['pfizer-biontech-efficacy']);
  assert.deepEqual(filterShowcaseReports(showcaseReports, 'Safari').map((report) => report.slug), ['google-apple-search-payment']);
  assert.deepEqual(filterShowcaseReports(showcaseReports, 'no-such-claim', 'All'), []);
  assert.ok(showcaseCategories.includes('Corporate Accountability'));
});
