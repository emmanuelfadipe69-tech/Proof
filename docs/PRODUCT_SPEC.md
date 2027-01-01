# PROOF — PRODUCT AND INTERACTION SPECIFICATION

## 1. Product Experience

Proof has two primary destinations: Explore and Implore.

They must feel like two parts of one connected platform.

# PART A — EXPLORE

## 2. Explore Landing Page

Explore is the public discovery environment.

Its purpose is to help visitors discover, read, and inspect published investigations.

The landing page should include:

- Proof branding.
- A clear explanation of the platform.
- A prominent investigation search field.
- Recently published investigations.
- Recently updated investigations.
- Topic and category discovery.
- A clear route to start a new investigation in Implore.

Search should support:
- Claims.
- Organisations.
- Companies.
- People.
- Products.
- Events.
- Research topics.
- Investigation titles.

Do not display fabricated investigations as real.

If demonstration records are used, clearly label them as demonstrations.

## 3. Investigation Cards

Each investigation card may display:

- Investigation title.
- Short description.
- Subject or organisation.
- Research category.
- Investigation status.
- Date published.
- Last updated date.
- A concise evidence-status label where supported.

Do not display unsupported truth percentages.

Do not use popularity as an indication of credibility.

## 4. Investigation Detail Page

An investigation should have a structured detail page.

Suggested order:

1. Investigation title.
2. Current status.
3. Original submitted claim.
4. Investigation scope.
5. Executive finding.
6. Individual claim assessments.
7. Supporting evidence.
8. Challenging evidence.
9. Independent calculations.
10. Identified discrepancies.
11. Possible explanations.
12. Unresolved questions.
13. Limitations.
14. Claimant response, if available and authorised.
15. Sources and methodology.
16. Related investigations.
17. Version and update history.

Readers must be able to inspect the basis of a conclusion.

Do not require readers to trust an unexplained AI verdict.

# PART B — IMPLORE

## 5. Implore Submission Interface

Implore is where users initiate investigations.

The interface should accept supported submission types:

- Typed claims.
- Pasted text.
- URLs.
- PDF files.
- Word documents.
- Images.
- Screenshots.
- Financial statements.
- Reports.
- Tables and other supported structured information.

The interface should clearly show which formats are supported by the actual backend.

Do not advertise a file format as supported if the backend cannot process it.

## 6. Optional Context

Users should be able to provide additional information.

Possible fields:

- What should Proof investigate?
- What is the context behind the submission?
- Is there a particular figure or statement to examine?
- Is there a relevant organisation?
- Is there a specific time period?
- Is there a particular country, state, or location?
- Are there additional sources to consider?

Do not make all these fields mandatory.

The main submission should remain simple.

## 7. Submission Behaviour

When a user submits an investigation:

1. Validate the submission.
2. Send it to the backend.
3. Store the original submission.
4. Create an investigation record.
5. Return an investigation identifier.
6. Confirm receipt only after the backend confirms it.
7. Transition the user into the investigation workspace.

The original submission must remain accessible to the investigation owner.

## 8. Investigation Workspace

The workspace should display:

- Original submission.
- Extracted claims.
- Investigation scope.
- Research questions.
- Research progress.
- Sources discovered.
- Supporting evidence.
- Challenging evidence.
- Calculations.
- Discrepancies.
- Preliminary findings.
- Final report when available.

The interface should reveal findings progressively where practical.

A preliminary finding must be labelled preliminary.

## 9. Investigation Statuses

Use actual backend statuses.

Suggested statuses:

- `received`
- `extracting`
- `planning`
- `researching`
- `analysing`
- `calculating`
- `synthesising`
- `awaiting_clarification`
- `completed`
- `partially_completed`
- `failed`
- `cancelled`

Status transitions must be validated.

The frontend must never mark a stage complete simply because a certain amount of time has passed.

## 10. Investigation Timeline

The timeline should show the actual stages of an investigation.

Each stage should contain:

- Stage name.
- Current state.
- Short explanation.
- Start time where appropriate.
- Completion time where appropriate.
- Error information if it failed.
- Relevant findings or source references where available.

The timeline should distinguish:

- Completed.
- Currently running.
- Waiting.
- Failed.
- Skipped because not relevant.

A skipped calculation stage, for example, should not be displayed as a failed calculation.

## 11. Progressive Findings

Proof should not unnecessarily withhold useful information until the entire investigation is finished.

Where appropriate, it should progressively display:

- Extracted claims.
- Initial research questions.
- Sources retrieved.
- Early evidence comparisons.
- Completed calculations.
- Preliminary observations.
- Final assessment.

However, early observations must not be presented as final conclusions.

## 12. Claimant Clarification Process

When Proof identifies an unexplained discrepancy, it may request clarification.

Example:

A company claims that producing a batch cost ₦6 million.

Proof estimates the direct production cost at approximately ₦4 million based on available evidence.

Proof should explain:

- What it investigated.
- How the estimate was calculated.
- Which expenses were included.
- Which expenses were excluded.
- What assumptions were made.
- Why the figures differ.

It may then ask whether additional expenses exist.

Possible response categories:

- Additional labour costs.
- Equipment costs.
- Logistics.
- Taxes.
- Maintenance.
- Administrative overhead.
- Other expenses.
- Supporting document.
- General explanation.
- Information unavailable.
- Decline to respond.

These are examples, not an exhaustive list.

## 13. Response Investigation

When a claimant responds:

1. Store the response.
2. Preserve the original finding.
3. Identify which part of the investigation the response affects.
4. Extract new claims or figures.
5. Verify supporting documents where possible.
6. Conduct additional research where necessary.
7. Recalculate affected figures.
8. Update the assessment if justified.
9. Record what changed and why.

A claimant's response must not automatically become verified evidence.

Private documents must not automatically become public.

Before publication, the system must clearly distinguish private material from material authorised for public disclosure.

## 14. Investigation Detail and Publication

An investigation may be:

- Private.
- Shared with selected people.
- Prepared for publication.
- Published.
- Updated.
- Withdrawn where appropriate.

Visibility must be enforced by the backend.

The interface must not expose private investigations through public search or predictable URLs.

Publication should be an explicit action with clear disclosure information.

## 15. Account and Navigation

The main navigation should clearly expose:

- Explore.
- Implore.

The account/sidebar area should provide access to:

- Profile.
- Account settings.
- Subscription.
- Research credit balance.
- Research usage history.
- Investigation history.
- Privacy settings.
- Sign out.

Research credits must be based on actual usage.

Do not display invented credit balances.

## 16. Report Presentation

Reports should be readable and organised.

Each finding should explain:

- What is being assessed.
- What evidence supports it.
- What evidence challenges it.
- How the evidence connects to the finding.
- What assumptions were used.
- What remains unknown.

Technical calculations should be inspectable.

Do not hide important limitations behind vague disclaimers.

## 17. Suggested Assessment Labels

Possible labels:

- Strongly supported by available evidence.
- Supported with important limitations.
- Mixed or conflicting evidence.
- Not established by available evidence.
- Evidence weighs against the claim.
- Not assessable with available information.

These labels must be applied consistently.

They are not universal truth scores.

## 18. Source Display

Each source should display available information:

- Title.
- Publisher.
- Author where known.
- URL.
- Publication date.
- Retrieval date.
- Source type.
- Relevant excerpt.
- Related claim.
- Evidence role.
- Reliability considerations.
- Source dependency information.

Do not invent missing source metadata.

If retrieval fails, show that the source could not be retrieved.

## 19. Responsive Design

The interface must work on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Mobile must not simply be a squeezed desktop layout.

Prioritise:
- Readable reports.
- Usable submission forms.
- Accessible navigation.
- Clear source cards.
- Properly wrapping text.
- Touch-friendly controls.

## 20. Accessibility

Implement:

- Semantic headings.
- Accessible form labels.
- Keyboard navigation.
- Visible focus states.
- Adequate contrast.
- Screen-reader-friendly status updates.
- Reduced-motion support.
- Status communication that does not depend only on colour.

## 21. Visual Design

Use the approved luminous blue-white flowing-light background image.

Preserve the image itself.

Do not replace it with a CSS recreation or another image.

The interface should be clean and calm.

Avoid excessive:
- Glassmorphism.
- Shadows.
- Borders.
- Decorative gradients.
- Cards.
- Floating elements.

The background is part of the visual identity, not an excuse to decorate every component.

## 22. Animation

Animation must communicate a real event.

### Submission
A smooth transition into the investigation workspace after server confirmation.

### Research
A subtle scanning animation during active research.

### Evidence
Evidence items may appear as the backend records them.

### Connections
Evidence relationships may animate into view when a real relationship has been established.

### Timeline
Stages update when the backend confirms their state.

### Findings
New report sections may appear progressively.

### Reduced Motion
Respect the user's reduced-motion preference.

Never use a fake loading animation to imply that research is occurring.

## 23. Empty and Error States

Design proper states for:

- No investigations.
- No search results.
- No sources found.
- Upload failure.
- Unsupported file.
- Extraction failure.
- Source unavailable.
- Research provider unavailable.
- Calculation unavailable.
- Partial investigation.
- Failed investigation.
- Cancelled investigation.
- Private evidence unavailable to the current user.
- Report awaiting publication.

Explain what happened and what the user can do next.

Do not disguise errors as successful empty results.