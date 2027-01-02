export default {
  slug: 'pfizer-biontech-efficacy',
  title: 'The 95% claim: What did the original Pfizer-BioNTech trial actually establish?',
  shortTitle: 'What the 95% vaccine figure measured',
  category: 'Science',
  subject: 'Pfizer–BioNTech BNT162b2 trial',
  claim: 'The original Pfizer-BioNTech COVID-19 vaccine trial reported approximately 95% efficacy.',
  assessment: 'Supported, with important qualifications',
  assessmentNote: 'The original trial reported about 95% relative efficacy against a defined COVID-19 endpoint under its trial conditions—not guaranteed protection against every infection or outcome.',
  publishedDate: '2027-01-02',
  readingTime: '8 min read',
  art: 'vaccine',
  intro: 'The headline number was striking, but the trial measured a specific clinical endpoint under specific conditions. Here is what 95% does—and does not—mean.',
  keyFacts: [
    { label: 'Reported efficacy', value: '95%' },
    { label: 'Primary-endpoint cases', value: '8 vaccine / 162 placebo' },
    { label: 'Participants injected', value: '43,448' },
    { label: 'Follow-up', value: '2 months for half; up to 14 weeks for a smaller subset' },
  ],
  background: [
    'The claim came from the original phase 2/3 evaluation of BNT162b2, published in the New England Journal of Medicine in December 2020. The study was a multinational, placebo-controlled, observer-blinded trial. Participants aged 16 or older were randomly assigned to receive two 30-microgram doses of the vaccine candidate or placebo, 21 days apart.',
    'The paper reports that 43,548 participants were randomised and 43,448 received injections. Its first primary efficacy endpoint concerned laboratory-confirmed COVID-19 with onset at least seven days after the second dose in participants without evidence of prior infection. The reported result was 95 percent efficacy, with a 95 percent credible interval of 90.3 to 97.6 percent.',
    'That result matters because it provides evidence about a vaccine’s effect on a defined disease endpoint in a trial population. It does not, by itself, tell an individual that they are 95 percent protected from every infection, every transmission event, every variant or every possible health outcome.',
  ],
  question: 'What did the original trial’s 95% efficacy figure measure, how was it calculated, and which limitations prevent it from becoming a blanket promise of individual protection?',
  supportingEvidence: [
    {
      title: 'The trial used randomisation and a defined clinical endpoint',
      body: 'The paper describes random assignment to vaccine or placebo, two doses 21 days apart, and laboratory-confirmed COVID-19 defined using symptoms together with a positive SARS-CoV-2 nucleic acid amplification test. This gives the efficacy result a identifiable clinical meaning.',
      sourceIds: ['pfizer-nejm-pdf', 'fda-review'],
    },
    {
      title: 'The reported case split produced the headline estimate',
      body: 'For onset at least seven days after the second dose among participants without prior evidence of infection, the paper reports 8 cases in the vaccine group and 162 in the placebo group. It reports approximately 95 percent efficacy with a 95 percent credible interval of 90.3 to 97.6 percent.',
      sourceIds: ['pfizer-nejm-pdf'],
    },
    {
      title: 'The paper also reports preliminary severe-disease evidence',
      body: 'Among 10 severe COVID-19 cases with onset after the first dose, 9 occurred in placebo recipients and 1 in a vaccine recipient. The authors describe this as preliminary evidence, not as proof of protection against every severe outcome.',
      sourceIds: ['pfizer-nejm-pdf', 'fda-review'],
    },
  ],
  qualifyingEvidence: [
    {
      title: 'Follow-up was limited in this report',
      body: 'The authors state that the report includes two months of follow-up after the second dose for half of the trial participants and up to 14 weeks for a smaller subset. They also say the study was not large enough to detect less common adverse events reliably.',
      sourceIds: ['pfizer-nejm-pdf'],
    },
    {
      title: 'The trial population and endpoint are specific',
      body: 'Eligibility, prior-infection exclusions, the seven-day onset rule and the laboratory-confirmed disease definition all shape the result. The estimate should not be transferred unchanged to every age group, variant, exposure setting or later stage of the pandemic.',
      sourceIds: ['pfizer-nejm-pdf', 'fda-review'],
    },
    {
      title: 'The study was sponsored by the developers',
      body: 'Pfizer and BioNTech funded and conducted important parts of the trial and manuscript. An independent data and safety monitoring board reviewed efficacy and unblinded safety data, but this was still the developers’ pivotal study rather than an independent replication by Proof.',
      sourceIds: ['pfizer-nejm-pdf'],
    },
  ],
  analysis: [
    {
      heading: 'What the trial actually did',
      paragraphs: [
        'In a randomised trial, participants are assigned to comparison groups so that researchers can estimate whether an intervention changes an outcome. Here, the comparison was vaccine versus placebo, with two doses given 21 days apart. Observers responsible for safety evaluation were blinded to group assignments.',
        'The primary efficacy question was not “will every vaccinated person avoid COVID-19?” It was whether the rate of laboratory-confirmed COVID-19 meeting the protocol definition differed between the vaccine and placebo groups after the specified follow-up point.',
      ],
    },
    {
      heading: 'What relative efficacy means',
      paragraphs: [
        'The paper estimates vaccine efficacy as 100 × (1 − IRR), where IRR is the ratio of confirmed illness rates per 1,000 person-years in the vaccine group to the corresponding rate in the placebo group. A value of 95 percent therefore describes a relative reduction in the observed illness rate under the trial’s conditions.',
        'It does not mean that 95 percent of vaccinated individuals are individually immune, nor that 95 percent of all possible infections or transmission events were prevented. The case counts and follow-up period provide the context for the estimate; they are not a personal guarantee.',
      ],
    },
    {
      heading: 'Why follow-up and variants matter',
      paragraphs: [
        'The authors explicitly limited the safety and durability conclusions because of the short follow-up in this report. A pivotal trial conducted early in the pandemic also cannot answer every question about later variants, waning immunity, different exposure settings or real-world effectiveness. Those are separate questions requiring separate evidence.',
        'The severe-disease case split is encouraging preliminary evidence, but it is based on a small number of events. It should not be inflated into a claim that the trial established every possible benefit or risk.',
      ],
    },
    {
      heading: 'What this report does not advise',
      paragraphs: [
        'This is an educational reading of a published trial, not personal medical advice. It does not make a recommendation about vaccination for an individual, a current variant or a present-day public-health policy. Current guidance depends on additional evidence and professional advice.',
      ],
    },
  ],
  conclusion: [
    'The original Pfizer-BioNTech trial did report approximately 95 percent efficacy against the defined laboratory-confirmed COVID-19 endpoint under its protocol and follow-up conditions. The randomised design, case split and published statistical analysis support that narrow claim.',
    'The result should be described as relative efficacy in a specific trial population, with important qualifications about follow-up, variants and individual outcomes. It was not proof of 95 percent protection against every infection, transmission event or possible outcome.',
  ],
  limitations: [
    'The paper provides two months of follow-up for half the participants and up to 14 weeks for a smaller subset; rarer adverse events and longer-term durability were not established by this report.',
    'The pivotal study was conducted by the vaccine developers and reflects a particular population, protocol and early-pandemic context.',
    'This showcase does not independently replicate the trial or assess current variants, current real-world effectiveness or individual medical needs.',
    'The supplied NEJM page returned an automated-access restriction; the identical paper was reviewed through the accessible publisher-hosted PDF listed below.',
  ],
  sources: [
    {
      id: 'pfizer-nejm-pdf',
      title: 'Safety and Efficacy of the BNT162b2 mRNA Covid-19 Vaccine',
      publisher: 'Polack et al., New England Journal of Medicine; publisher-hosted PDF via Pfizer France',
      url: 'https://www.pfizer.fr/files/nejmoa2034577.pdf',
      date: '10 December 2020 (updated 16 December 2020)',
      sourceType: 'Primary peer-reviewed clinical trial article',
      role: 'Trial design, participant counts, efficacy endpoint, case split, statistical method and limitations.',
      note: 'N Engl J Med 2020;383:2603–2615. DOI: 10.1056/NEJMoa2034577.',
    },
    {
      id: 'fda-review',
      title: 'FDA Review of Efficacy and Safety of Pfizer-BioNTech COVID-19 Vaccine — Emergency Use Authorization Request',
      publisher: 'US Food and Drug Administration',
      url: 'https://www.fda.gov/media/144337/download',
      date: '10 December 2020',
      sourceType: 'Primary regulatory review',
      role: 'Regulatory context for the trial, efficacy and safety evidence.',
      note: 'Advisory committee presentation; it reviews the developers’ data rather than independently repeating the trial.',
    },
    {
      id: 'cdc-grade',
      title: 'GRADE: Pfizer-BioNTech COVID-19 Vaccine',
      publisher: 'US Centers for Disease Control and Prevention',
      url: 'https://www.cdc.gov/acip/grade/covid-19-pfizer-biontech-vaccine.html',
      date: '21 August 2024',
      sourceType: 'Government evidence review',
      role: 'Context for distinguishing trial efficacy from later real-world evidence.',
      note: 'Later evidence addresses different questions and should not be conflated with the original trial estimate.',
    },
  ],
  suppliedReferences: [
    {
      label: 'Supplied NEJM primary-source link',
      url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa2034577',
      note: 'The supplied DOI page returned HTTP 403 to automated retrieval. The same article was reviewed through the accessible PDF above; the DOI link is retained for attribution.',
    },
  ],
};
