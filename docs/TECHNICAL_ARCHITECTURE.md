# PROOF — TECHNICAL ARCHITECTURE

## 1. Architecture Objective

Proof must be built as a modular research platform.

The frontend, backend, AI reasoning, research providers, evidence management, calculations, and database must have clear responsibilities.

The system should be expandable without requiring the entire application to be rewritten whenever a new AI model or research provider is introduced.

The architecture must prioritise:

- Reliability.
- Evidence traceability.
- Security.
- Modularity.
- Scalability.
- Cost control.
- Reproducible calculations.
- Progressive investigation results.

## 2. Main System Components

### 2.1 Frontend

The frontend handles:

- Explore.
- Implore.
- Submission interface.
- File uploads.
- Investigation workspace.
- Research timeline.
- Evidence display.
- Calculation display.
- Investigation reports.
- Account settings.
- Usage and subscription interface.

The frontend must never contain private provider API keys.

It must not be trusted to enforce permissions.

### 2.2 Backend/API

The backend handles:

- Authentication.
- Authorisation.
- Input validation.
- Investigation creation.
- File upload processing.
- Database operations.
- Investigation retrieval.
- Job creation.
- Progress updates.
- Report access.
- Usage tracking.
- Rate limiting.

Every private resource must be protected by server-side access checks.

### 2.3 Investigation Orchestrator

The orchestrator coordinates the entire investigation.

Responsibilities:

- Start investigations.
- Manage investigation stages.
- Dispatch research tasks.
- Track task completion.
- Handle failures.
- Retry appropriate tasks.
- Coordinate parallel workers.
- Combine findings.
- Identify missing research.
- Request additional research.
- Produce structured investigation results.
- Update the investigation status.

The orchestrator must be able to handle partially completed investigations.

### 2.4 Claim Extraction Engine

The claim extraction engine identifies:

- Individual claims.
- Entities.
- Organisations.
- Products.
- Dates.
- Locations.
- Financial figures.
- Quantities.
- Units.
- Relationships.
- Assumptions.
- Ambiguous statements.

Where possible, every extracted claim should link back to the original text or document location.

### 2.5 Research Planning Engine

This component determines what information needs to be found.

For each claim, it should generate:

- Research questions.
- Supporting search directions.
- Contradictory search directions.
- Potential primary sources.
- Potential independent sources.
- Relevant datasets.
- Required calculations.
- Important definitions.
- Missing information.

The plan should be structured and inspectable.

### 2.6 Web Search Adapters

Search providers should be accessed through a provider-neutral interface.

The system should preserve:

- Search query.
- Provider.
- Result URL.
- Result title.
- Snippet.
- Retrieval timestamp.
- Provider metadata where available.

Do not make the entire research system dependent on one search provider.

### 2.7 Website Extraction

Firecrawl or another extraction provider may retrieve website content.

Store:

- Original URL.
- Final URL after permitted redirects.
- Page title.
- Extracted content.
- Retrieval timestamp.
- Content hash.
- Extraction status.
- Extraction errors.

Retrieved web content must be treated as untrusted data.

A webpage must never be allowed to override Proof's system instructions or cause unauthorised tool use.

### 2.8 Document Ingestion

The document ingestion component handles supported uploads.

It should:

1. Validate file type.
2. Validate file size.
3. Store the original file securely.
4. Extract text where possible.
5. Extract tables where possible.
6. Preserve page and section references.
7. Record extraction quality.
8. Record extraction failures.

Do not execute macros, scripts, or embedded active content.

### 2.9 Evidence Engine

The evidence engine manages:

- Sources.
- Extracted evidence.
- Claim relationships.
- Supporting evidence.
- Challenging evidence.
- Contextual evidence.
- Contradictions.
- Source dependencies.
- Evidence provenance.

Evidence must remain linked to its original source.

### 2.10 Calculation Engine

The calculation engine handles:

- Arithmetic.
- Financial reconstruction.
- Statistical calculations.
- Ratios.
- Margins.
- Growth rates.
- Unit conversions.
- Scenario analysis.
- Sensitivity analysis.

Use deterministic application code or a controlled Python execution environment.

Never execute arbitrary user-supplied code.

Important calculations must record their inputs, formulas, assumptions, units, and output.

### 2.11 Synthesis and Report Engine

This component converts structured findings into readable reports.

The language model may organise and explain findings.

However, it must not invent:

- Sources.
- Figures.
- Calculations.
- Evidence.
- Quotations.
- Research activity.

The report must be generated from stored investigation results.

## 3. Suggested Investigation Data Flow

1. User submits material through the frontend.
2. Backend validates the request.
3. Original submission is stored.
4. Investigation record is created.
5. Investigation job is queued.
6. Orchestrator begins extraction.
7. Claim extraction identifies individual claims.
8. Research planner creates research questions.
9. Independent research tasks are dispatched.
10. Search providers discover candidate sources.
11. Extraction providers retrieve source content.
12. Evidence engine stores sources and evidence.
13. Calculation engine performs relevant checks.
14. Reasoning components compare findings.
15. Counter-evidence research identifies conflicting information.
16. Orchestrator determines whether more research is needed.
17. Synthesis produces preliminary findings.
18. Additional research continues where necessary.
19. Final findings are generated.
20. Report is stored.
21. Frontend displays the available results.

## 4. AI Task and Agent Separation

Do not create agents merely to make the system sound sophisticated.

Each worker must have:

- A defined responsibility.
- Defined inputs.
- A structured output.
- A completion condition.
- Error handling.

Possible roles:

### Claim Analyst
Extracts and organises individual claims.

### Research Planner
Creates research questions and search tasks.

### Primary Source Researcher
Searches for official records and original material.

### Independent Researcher
Searches for credible external evidence.

### Counter-Evidence Researcher
Actively searches for contradictions.

### Financial Analyst
Identifies financial relationships, categories, and reconstruction requirements.

### Calculation Worker
Runs deterministic calculations.

### Evidence Reviewer
Assesses source relevance, provenance, quality, and dependencies.

### Synthesis Reviewer
Checks whether proposed conclusions are supported by the stored evidence.

These may be separate model calls or deterministic modules.

They do not all need to be independent AI agents.

A central orchestrator must reconcile their outputs.

## 5. Model Provider Adapter

Create a provider-neutral interface.

It should record:

- Provider.
- Model identifier.
- Task type.
- Prompt/template version.
- Input usage where available.
- Output usage where available.
- Latency.
- Cost estimate where available.
- Error information.
- Structured output validation.

Do not hard-code the entire application around one model provider.

Select models according to:

- Reasoning requirements.
- Accuracy.
- Cost.
- Latency.
- Context requirements.
- Task complexity.

Use cheaper models for routine extraction only after testing their reliability.

Reserve stronger reasoning models for complex planning, contradictions, and synthesis where necessary.

## 6. Long-Running Investigations

Do not rely on a single long HTTP request for an entire investigation.

Use a job queue or equivalent reliable background-processing mechanism.

The frontend may receive progress through:

- Polling.
- Server-sent events.
- WebSockets.
- Another suitable real-time mechanism.

Investigation state must be persistent or reconstructible.

If a user disconnects and returns, they should see the actual current state.

Each task should track:

- Task ID.
- Investigation ID.
- Stage.
- State.
- Start timestamp.
- Completion timestamp.
- User-facing explanation.
- Error information.
- Related claim IDs.
- Related source IDs.

## 7. Suggested Database Entities

These are conceptual entities. Adapt them to the selected database.

### User

Stores account and identity information.

### Investigation

Stores:

- Investigation ID.
- Owner.
- Title.
- Status.
- Scope.
- Visibility.
- Creation date.
- Last updated date.
- Current report version.

### Submission

Stores:

- Original text.
- Uploaded file references.
- URL.
- User context.
- Disclosure preferences.
- Content hash.

### Claim

Stores:

- Investigation ID.
- Claim text.
- Claim type.
- Entities.
- Time period.
- Units.
- Original submission location.
- Assessability state.

### ResearchTask

Stores:

- Investigation ID.
- Claim ID.
- Task type.
- Query.
- Research question.
- Status.
- Provider.
- Timestamps.
- Result summary.

### Source

Stores:

- Canonical URL.
- Title.
- Publisher.
- Author where known.
- Publication date.
- Retrieval date.
- Content hash.
- Source type.
- Extraction status.

### Evidence

Stores:

- Source ID.
- Claim ID.
- Excerpt.
- Source location.
- Evidence role.
- Relevance explanation.
- Provenance.
- Review state.

### SourceRelationship

Stores relationships between sources that appear to:

- Derive from another source.
- Quote another source.
- Reproduce the same dataset.
- Depend on the same original material.

Include the basis and uncertainty of the relationship.

### Calculation

Stores:

- Claim ID.
- Formula.
- Input values.
- Input provenance.
- Units.
- Assumptions.
- Exclusions.
- Output.
- Calculation code/version.
- Timestamp.

### Finding

Stores:

- Claim ID.
- Assessment label.
- Explanation.
- Supporting evidence IDs.
- Challenging evidence IDs.
- Limitations.

### ReportVersion

Stores:

- Investigation ID.
- Version number.
- Structured report content.
- Publication state.
- Creation timestamp.
- Reason for update.

### ClaimantResponse

Stores:

- Investigation ID.
- Responder.
- Response.
- Private document references.
- Disclosure permission.
- Verification state.
- Timestamps.

### UsageEvent

Stores:

- User ID.
- Investigation ID.
- Operation.
- Quantity.
- Usage unit.
- Provider/cost metadata.
- Timestamp.
- Refund or adjustment reference where applicable.

### AuditEvent

Stores:

- Actor.
- Action.
- Object.
- Timestamp.
- Relevant metadata.

Do not store unnecessary sensitive content in audit logs.

## 8. Security and Privacy

- API keys must remain server-side.
- Never commit `.env`.
- Provide `.env.example` with placeholders.
- Validate all input on the server.
- Enforce permissions on every private resource.
- Use secure upload/download mechanisms.
- Restrict file sizes and types.
- Treat documents and webpages as untrusted content.
- Protect against prompt injection.
- Protect against SSRF when retrieving user-provided URLs.
- Block private/internal network targets.
- Validate redirects and destination addresses.
- Rate-limit expensive operations.
- Prevent cross-user data exposure.
- Minimise sensitive information collection.
- Define retention and deletion rules.
- Never publish private claimant documents without permission.

## 9. Reliability and Observability

Log important operational events:

- Investigation created.
- Stage started.
- Stage completed.
- Provider called.
- Source retrieved.
- Source retrieval failed.
- Calculation completed.
- Calculation failed.
- Report version created.
- Usage recorded.

Never log:

- API keys.
- Passwords.
- Unnecessary personal information.
- Private document contents.

Implement:

- Timeouts.
- Bounded retries.
- Idempotency.
- Provider failure handling.
- Partial completion.
- Cancellation where practical.
- Clear error messages.
- Queue monitoring.

## 10. Cost and Performance

Proof should control research costs intelligently.

Use:

- Parallel execution for independent tasks.
- Caching where lawful and appropriate.
- Reuse of relevant previous research after checking freshness.
- Deterministic calculations instead of unnecessary model calls.
- Task prioritisation.
- Search iteration limits.
- Model selection based on task complexity.
- Usage and latency monitoring.

Avoid repeatedly processing unchanged content.

Show preliminary findings as soon as they are meaningful.

Do not promise completion times before measuring actual workloads.

Paid plans may provide more research capacity, but must never influence investigation conclusions.

## 11. Testing Requirements

Test:

- Short claim extraction.
- Compound claim extraction.
- Missing dates.
- Contradictory sources.
- Duplicate sources.
- Dependent sources.
- Source retrieval failures.
- Unsupported documents.
- Currency handling.
- Unit conversions.
- Financial calculations.
- Calculation reproducibility.
- Partial investigations.
- Duplicate submissions.
- Retry behaviour.
- User ownership.
- Access permissions.
- Private evidence visibility.
- Report version history.
- Prompt injection in retrieved pages.
- Mobile layouts.
- Reduced-motion behaviour.

Use synthetic test data where necessary.

Clearly label demonstration data.

Never present test fixtures as real investigations.

## 12. Implementation Order

Suggested implementation phases:

1. Repository audit.
2. Architecture decision.
3. UI shell and navigation.
4. Design system and approved background.
5. Authentication and investigation persistence.
6. Implore submission.
7. Document and URL ingestion.
8. Claim extraction.
9. Research planning.
10. Search integration.
11. Website extraction.
12. Evidence storage.
13. Evidence comparison.
14. Reasoning and synthesis.
15. Deterministic calculations.
16. Progressive investigation updates.
17. Investigation animation.
18. Explore publication.
19. Investigation detail pages.
20. Claimant response.
21. Report versioning.
22. Usage accounting.
23. Subscription integration if appropriate.
24. Security and end-to-end testing.

The project lead may change the order based on the existing repository and delivery constraints.

Explain the trade-offs before changing priorities.