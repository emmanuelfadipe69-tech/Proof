import { formatPercentChange } from '../../utils/showcase.js';

const change = (current, previous) => formatPercentChange(current, previous);

export default {
  slug: 'apple-quarterly-revenue',
  title: 'Apple reported $124.3 billion in quarterly revenue. What does that actually tell us?',
  shortTitle: "Apple's $124.3 billion quarter",
  category: 'Business',
  subject: 'Apple Inc.',
  claim: 'Apple generated $124.3 billion in revenue during its fiscal first quarter of 2025.',
  assessment: 'Supported',
  assessmentNote: 'Supported by Apple’s official announcement and condensed financial statements for the quarter ended 28 December 2024.',
  publishedDate: '2027-01-02',
  readingTime: '7 min read',
  art: 'apple',
  intro: 'A record quarter is more than a number. Apple’s own statements separate top-line growth from profit, product mix and a fiscal calendar that does not match the calendar year.',
  keyFacts: [
    { label: 'Reported revenue', value: '$124.3B' },
    { label: 'Net income', value: '$36.33B' },
    { label: 'Revenue growth', value: '+4% year over year' },
    { label: 'Quarter ended', value: '28 Dec 2024' },
  ],
  background: [
    'The claim began with Apple’s announcement on 30 January 2025. Apple described the period as its fiscal first quarter of 2025, which ended on 28 December 2024. That distinction matters: this was not the calendar first quarter of 2025, and the headline should not be read as though it were.',
    'Apple reported quarterly revenue of $124.3 billion, up 4 percent year over year, and diluted earnings per share of $2.40, up 10 percent. Its accompanying condensed financial statements provide a fuller picture: net income was $36.330 billion, compared with $33.916 billion in the year-ago quarter. Revenue, profit and earnings per share are related, but they answer different questions.',
    'The central investigative question is therefore not simply whether the headline number appeared. It is what that number establishes about Apple’s scale and performance, which parts of the business contributed, and where an official company announcement stops and independent interpretation begins.',
  ],
  question: 'What does Apple’s reported $124.3 billion quarter establish about revenue, profitability and business performance—and what would be an unjustified interpretation?',
  supportingEvidence: [
    {
      title: 'The reporting period and total are explicitly stated',
      body: 'Apple’s press release identifies the fiscal quarter ended 28 December 2024 and reports $124.3 billion in quarterly revenue. The consolidated statements report total net sales of $124,300 million, matching the headline after rounding.',
      sourceIds: ['apple-release', 'apple-statements'],
    },
    {
      title: 'The statements distinguish revenue from net income',
      body: 'The same statements report $36,330 million in net income and $2.40 in diluted earnings per share. Those figures allow a reader to see that a revenue total is not the same thing as profit.',
      sourceIds: ['apple-statements'],
    },
    {
      title: 'Category and geographic figures are available for inspection',
      body: 'Apple reports net sales by product category and by geographic segment. The category figures show growth in Services, Mac and iPad alongside declines in iPhone and Wearables, Home and Accessories; the geographic figures also contain a decline in Greater China.',
      sourceIds: ['apple-statements'],
    },
  ],
  qualifyingEvidence: [
    {
      title: 'This is company-reported, unaudited condensed information',
      body: 'Apple’s statements are labelled unaudited. The SEC exhibit is another copy of the company’s own disclosure, not an independent audit or a second investigation of the underlying sales.',
      sourceIds: ['apple-statements', 'apple-sec'],
    },
    {
      title: 'Growth was not uniform across the business',
      body: 'The headline growth rate conceals mixed category and regional results. A statement that every part of Apple grew would go beyond the figures.',
      sourceIds: ['apple-statements'],
    },
    {
      title: 'Revenue growth is not the same as earnings growth',
      body: 'Net income increased by a different percentage from revenue, and diluted EPS increased by yet another percentage. Expenses, other income, taxes and the share count all influence those measures.',
      sourceIds: ['apple-statements'],
    },
  ],
  tables: [
    {
      title: 'Reported figures and calculated year-over-year changes',
      caption: 'USD millions except per-share amounts. Changes are calculated from Apple’s reported current and year-ago figures; small differences from Apple’s rounded percentages are possible.',
      headers: ['Measure', 'Quarter ended 28 Dec 2024', 'Year-ago quarter', 'Calculated change'],
      rows: [
        ['Total net sales', '$124,300', '$119,575', change(124300, 119575)],
        ['Net income', '$36,330', '$33,916', change(36330, 33916)],
        ['iPhone', '$69,138', '$69,702', change(69138, 69702)],
        ['Mac', '$8,987', '$7,780', change(8987, 7780)],
        ['iPad', '$8,088', '$7,023', change(8088, 7023)],
        ['Wearables, Home and Accessories', '$11,747', '$11,953', change(11747, 11953)],
        ['Services', '$26,340', '$23,117', change(26340, 23117)],
        ['Diluted EPS', '$2.40', '$2.18', change(2.40, 2.18)],
      ],
    },
  ],
  analysis: [
    {
      heading: 'The fiscal calendar changes the story',
      paragraphs: [
        'Apple’s fiscal first quarter of 2025 ended on 28 December 2024. A reader comparing this result with a calendar-year report could easily align the wrong periods. The year-ago comparator in the statements ends on 30 December 2023, so the comparison is internally consistent even though the fiscal label can be confusing.',
        'This is a useful reminder that a large quarterly figure is a snapshot, not a full-year forecast. The announcement does not, by itself, establish what Apple will earn for the rest of fiscal 2025.',
      ],
    },
    {
      heading: 'Revenue, profit and EPS answer different questions',
      paragraphs: [
        'Revenue is the total sales recognised by the company before costs are deducted. Net income is what remains after cost of sales, operating expenses, other income or expense and income taxes. Diluted EPS divides earnings by a share count that accounts for potential dilution; it is not a second measure of total profit.',
        'Apple’s figures show why the distinction matters. Revenue rose by about 4 percent, while net income rose by about 7 percent and diluted EPS by about 10 percent using the unrounded statement values. Those different rates do not contradict one another; they reflect different calculations.',
      ],
    },
    {
      heading: 'The business mix was more complicated than the headline',
      paragraphs: [
        'Services increased from $23,117 million to $26,340 million, while Mac and iPad also grew. iPhone revenue was slightly lower than in the year-ago quarter, and Wearables, Home and Accessories declined. The geographic statements show another qualification: Greater China fell from $20,819 million to $18,513 million even as several other regions increased.',
        'It is reasonable to say that Services and several product categories contributed positively to the result. It is not reasonable to infer that every business line or every region participated in the growth. The figures describe contributions; they do not prove why customers bought or why management made particular decisions.',
      ],
    },
    {
      heading: 'Official announcement versus independent interpretation',
      paragraphs: [
        'Apple’s announcement is strong evidence of what Apple reported for this quarter. It is not independent proof that every underlying transaction occurred as described, and it does not independently validate a broader narrative about the company’s future. The appropriate conclusion is narrower: the reported revenue figure and the accompanying accounting measures are supported by Apple’s own disclosure.',
        'A reader wanting an independent assessment would need to examine the audited annual filing, segment discussions and other evidence. This showcase does not claim to have reconstructed unit sales, realised prices or full-year profitability.',
      ],
    },
  ],
  conclusion: [
    'The claim is supported as a statement about Apple’s reported revenue for its fiscal first quarter ended 28 December 2024. Apple’s official release and consolidated statements agree on the $124.3 billion total after rounding.',
    'The result should not be shortened into “Apple made $124.3 billion in profit” or “every part of the business grew.” The fuller record shows $36.330 billion in net income and a mixed category and geographic picture. The assessment is supported, with the source and reporting-period qualifications stated here.',
  ],
  limitations: [
    'Apple’s condensed statements are unaudited and originate with the company; the SEC exhibit does not provide independent corroboration.',
    'This review does not independently reconstruct unit sales, realised pricing, audited full-year results or the causes of the reported changes.',
    'The fiscal quarter ended in December 2024 and should not be confused with the calendar first quarter of 2025.',
    'No conclusion is offered about Apple’s future revenue, product demand or the success of any particular product initiative.',
  ],
  sources: [
    {
      id: 'apple-release',
      title: 'Apple reports first quarter results',
      publisher: 'Apple Newsroom',
      url: 'https://www.apple.com/newsroom/2025/01/apple-reports-first-quarter-results/',
      date: '30 January 2025',
      sourceType: 'Primary company announcement',
      role: 'Reporting period, revenue, year-over-year growth and diluted EPS.',
      note: 'Company statement; useful for what Apple reported, not independent verification of every underlying transaction.',
    },
    {
      id: 'apple-statements',
      title: 'FY25 Q1 Consolidated Financial Statements',
      publisher: 'Apple Inc.',
      url: 'https://www.apple.com/newsroom/pdfs/fy2025-q1/FY25_Q1_Consolidated_Financial_Statements.pdf',
      date: '30 January 2025',
      sourceType: 'Primary financial statements (unaudited)',
      role: 'Net income, EPS, category revenue and geographic segment figures.',
      note: 'Condensed consolidated statements; figures are in millions except per-share amounts.',
    },
    {
      id: 'apple-sec',
      title: 'Apple Form 8-K Exhibit 99.1: first-quarter results',
      publisher: 'U.S. Securities and Exchange Commission / Apple Inc.',
      url: 'https://www.sec.gov/Archives/edgar/data/320193/000032019325000007/a8-kex991q1202512282024.htm',
      date: '30 January 2025',
      sourceType: 'Regulatory filing exhibit',
      role: 'Public filing location for the same company disclosure.',
      note: 'Source dependency: this is the same Apple disclosure, not an independent second source.',
    },
  ],
};
