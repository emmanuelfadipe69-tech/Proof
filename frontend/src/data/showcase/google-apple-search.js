export default {
  slug: 'google-apple-search-payment',
  title: 'Did Google pay Apple an estimated $20 billion to remain the default search engine?',
  shortTitle: 'The price of the Safari default',
  category: 'Technology',
  subject: 'Google, Apple and Safari',
  claim: 'Google paid Apple an estimated $20 billion in 2022 through its search revenue-sharing arrangement.',
  assessment: 'Supported, with context',
  assessmentNote: 'The court record supports an estimated 2022 payment. It was not a recurring guaranteed annual payment.',
  publishedDate: '2027-01-02',
  readingTime: '8 min read',
  art: 'search',
  intro: 'The Safari default is valuable distribution. Court records put a price on it—and show why a 2022 estimate is not a permanent annual fee.',
  keyFacts: [
    { label: '2022 estimate', value: '$20B' },
    { label: 'Safari-default queries', value: '28% of US queries' },
    { label: 'Liability opinion', value: '5 Aug 2024' },
    { label: 'Payment basis', value: 'Revenue share' },
  ],
  background: [
    'The claim emerged from the United States antitrust case against Google and from reporting about newly unsealed court material in May 2024. The arrangement at the centre of the story is the Google-Apple Internet Services Agreement, often called the ISA. It connected default search placement on Apple’s products with revenue sharing.',
    'Safari’s default search engine is the service used when a reader starts a search without choosing another option. A user can change that setting, but the pre-selected option still shapes behaviour. The court discussed how powerful defaults are and found that queries entered through the Safari default accounted for 28 percent of all queries in the United States.',
    'The $20 billion figure needs careful handling. The court’s findings of fact describe it as an estimated payment for 2022, based on worldwide queries. Bloomberg Law reported the figure in secondary coverage. Neither source supports turning it into a guaranteed payment that Apple would receive every year, whatever happened to the contract or search market.',
  ],
  question: 'What did the Google-Apple arrangement do, where did the estimated $20 billion figure come from, and how did it become relevant to competition and the antitrust case?',
  supportingEvidence: [
    {
      title: 'The court describes default placements and revenue sharing',
      body: 'Findings of fact 298 and 299 describe payments made in return for default placements and state that Google’s 2022 revenue-share payment to Apple was an estimated $20 billion, based on worldwide queries. The opinion cites testimony from Apple senior vice president Eddy Cue.',
      sourceIds: ['google-opinion'],
    },
    {
      title: 'The court found the distribution arrangement anticompetitive in context',
      body: 'The August 2024 opinion concluded that Google was a monopolist and had violated Section 2 of the Sherman Act. The court examined how default distribution and revenue-sharing agreements helped preserve Google’s position and made it harder for rivals to reach users.',
      sourceIds: ['google-opinion', 'doj-remedies'],
    },
    {
      title: 'Later remedies confirm the continuing legal significance',
      body: 'In September 2025, the court ordered remedies restricting exclusive distribution contracts and requiring certain data and syndication access. Those later orders are evidence about the legal response to the arrangement, not a new verification of the 2022 dollar estimate.',
      sourceIds: ['doj-remedies'],
    },
  ],
  qualifyingEvidence: [
    {
      title: 'The amount is an estimate, not an audited fixed fee',
      body: 'The opinion’s wording is an estimated $20 billion for 2022, with worldwide queries as the basis. It does not establish a fixed annual amount or a guaranteed future payment.',
      sourceIds: ['google-opinion'],
    },
    {
      title: 'Journalism can compress the court’s precise wording',
      body: 'Bloomberg Law’s headline and summary use a direct $20 billion formulation. That is useful secondary reporting, but the court’s “estimated” and “2022” qualifications should remain attached to the number.',
      sourceIds: ['bloomberg-law', 'google-opinion'],
    },
    {
      title: 'Revenue share was one factor in a broader legal analysis',
      body: 'The court also examined Apple’s technical and financial capacity to enter search, the costs and risks of doing so, and other features of the agreements. The payment should not be presented as the sole explanation for every aspect of Apple’s behaviour.',
      sourceIds: ['google-opinion'],
    },
  ],
  analysis: [
    {
      heading: 'How the Safari default works',
      paragraphs: [
        'A default is a starting choice built into a browser or device. Apple devices come with Safari and a pre-selected search service; a user can replace it, but many people do not. The court found that defaults have a substantial effect on consumer decisions and that the Safari default carried a significant share of US search queries.',
        'This matters economically because search queries can generate advertising revenue and useful data for improving search products. A default placement is therefore not merely a convenience setting. It is a distribution channel with commercial value.',
      ],
    },
    {
      heading: 'Where the $20 billion figure came from',
      paragraphs: [
        'The official opinion cites Eddy Cue’s testimony for the estimated 2022 payment and describes the payment as revenue sharing connected to default placements. Bloomberg Law subsequently reported the newly unsealed court material. The court record is the stronger source for the precise scope and qualification of the number.',
        'The phrase “estimated $20 billion in 2022” should be read literally. It is not a statement that Google and Apple signed a guaranteed $20 billion annual contract, and it is not evidence that the same amount was paid in every later year. The opinion also notes that the 2022 payment was nearly double the 2020 payment, which itself had represented 17.5 percent of Apple’s operating profit.',
      ],
    },
    {
      heading: 'Why the arrangement became an antitrust issue',
      paragraphs: [
        'The US government alleged that Google used distribution agreements to maintain a monopoly in general search services. The 2024 court opinion accepted that Google was a monopolist and violated Section 2 of the Sherman Act. Default placement mattered because it gave Google access to users, while revenue sharing gave partners a financial interest in preserving that position.',
        'For competitors, the arrangement could mean fewer prominent search access points and fewer opportunities to win users. For consumers, the concern was not simply the price of a contract; it was whether choice, innovation and access to information were constrained. For Apple, the payments were financially significant, but the court also examined the costs and risks of developing a competing search engine.',
      ],
    },
    {
      heading: 'Findings, allegations and later remedies are different events',
      paragraphs: [
        'The 2020 complaint contained allegations. The August 2024 memorandum opinion contains the court’s liability findings. The September 2025 remedies decision contains later orders about exclusive contracts, data access and syndication. Keeping those stages separate prevents a reader from treating an allegation, a liability finding and a remedy as interchangeable statements.',
        'The later remedies provide context about competition policy, but they do not retroactively make the 2022 estimate an exact audited figure or prove what any current payment will be.',
      ],
    },
  ],
  conclusion: [
    'The claim is supported with context. The official court record supports an estimated $20 billion revenue-share payment to Apple for 2022, and Bloomberg Law also reported the figure from the unsealed material. The arrangement connected default search placement with revenue sharing and became central to the antitrust case.',
    'The number must not be presented as a recurring guaranteed annual payment. The court’s estimate, its worldwide-query basis and the distinction between allegations, findings and later remedies are essential parts of the conclusion.',
  ],
  limitations: [
    'The supplied CourtListener starting point could not be read through the automated retrieval tool; the official opinion PDF was used for the findings and numerical wording.',
    'The court’s percentage of revenue share was redacted in the public opinion, and the $20 billion figure is an estimate rather than an independently audited payment in this showcase.',
    'This report does not establish the current contract value or the payment for any year after 2022.',
    'Possible consumer and competition implications are analysis of the legal record, not a claim that every alleged effect occurred in every market.',
  ],
  sources: [
    {
      id: 'google-opinion',
      title: 'United States et al. v. Google LLC — Memorandum Opinion, Document 1033',
      publisher: 'U.S. District Court for the District of Columbia; public copy hosted by the Texas Attorney General',
      url: 'https://www.texasattorneygeneral.gov/sites/default/files/images/press/Google%20Search%20Engine%20Monopoly%20Ruling.pdf',
      date: '5 August 2024',
      sourceType: 'Primary legal record',
      role: 'Default-placement findings, revenue-share arrangement, estimated 2022 payment and liability findings.',
      note: 'Findings of fact 298–299 and the court’s conclusions are the basis for the numerical and legal analysis.',
    },
    {
      id: 'bloomberg-law',
      title: 'Google’s Payments to Apple Reached $20 Billion in 2022, Cue Says',
      publisher: 'Bloomberg Law',
      url: 'https://news.bloomberglaw.com/litigation/googles-payments-to-apple-reached-20-billion-in-2022-cue-says',
      date: '1 May 2024',
      sourceType: 'Journalism / secondary reporting',
      role: 'Reports the payment figure from newly unsealed court documents.',
      note: 'Secondary source; the court’s estimated-2022 wording is more precise than a flattened headline.',
    },
    {
      id: 'doj-remedies',
      title: 'Department of Justice Wins Significant Remedies Against Google',
      publisher: 'U.S. Department of Justice',
      url: 'https://www.justice.gov/opa/pr/department-justice-wins-significant-remedies-against-google',
      date: '2 September 2025',
      sourceType: 'Primary government statement',
      role: 'Later remedies and competition context.',
      note: 'Describes the 2025 orders; it is not used as independent proof of the 2022 estimate.',
    },
  ],
  suppliedReferences: [
    {
      label: 'Supplied CourtListener starting point',
      url: 'https://courtlistener.com/opinion/11226230/united-states-of-america-v-google-llc/',
      note: 'Automated retrieval returned an access response. The official opinion PDF above was used for the report’s findings and quotations; no unverified publication date is assigned to this supplied link.',
    },
  ],
};
