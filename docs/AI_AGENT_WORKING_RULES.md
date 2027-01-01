# PROOF — AI CODING AGENT WORKING RULES

## 1. Your Responsibility

You are an engineering agent working on Proof.

Your responsibility is to implement the product faithfully.

Do not redesign its purpose, remove important requirements, or invent features that change the product's direction.

You must read the root README and all documents inside the docs directory before beginning substantial development.

## 2. Start With Repository Discovery

Before editing any code:

1. Inspect the repository structure.
2. Read package and configuration files.
3. Identify the framework and runtime.
4. Inspect existing pages and components.
5. Inspect the backend and database.
6. Inspect authentication.
7. Inspect existing API routes.
8. Inspect environment variable names without exposing their values.
9. Inspect existing integrations.
10. Read the available documentation.
11. Identify what already works.
12. Identify what is incomplete or broken.

Do not assume the repository is empty.

Do not replace existing architecture simply because you prefer another framework.

## 3. Understand Proof

Proof is an independent research and claim-investigation platform.

Explore is the public discovery environment.

Implore is the investigation workspace.

Proof's value comes from its ability to:

- Decompose claims.
- Research independently.
- Find supporting evidence.
- Find contradictory evidence.
- Evaluate source quality.
- Identify source dependencies.
- Reconstruct figures.
- Perform reproducible calculations.
- Explain uncertainty.
- Preserve evidence provenance.
- Maintain investigation history.

Read `REASONING_STANDARD.md` before implementing investigation prompts or workflows.

## 4. Reason Before Implementing

For every substantial feature, determine:

1. What user problem does this solve?
2. Why does this feature belong in Proof?
3. What should the user experience?
4. What data is required?
5. What backend behaviour is required?
6. What happens when something fails?
7. What are the security implications?
8. What are the privacy implications?
9. How will the feature be tested?

Do not add features merely because they are fashionable.

Do not use AI where deterministic code would be safer, more accurate, or simpler.

## 5. Preserve the Visual Identity

Use the approved luminous blue-white flowing-light background image.

Preserve the actual image asset.

Do not replace it with:

- A generic CSS gradient.
- Another generated wallpaper.
- A flat blue background.
- A different colour interpretation.
- Decorative glowing circles.
- A visually unrelated theme.

Build readable interface surfaces around the image.

Keep animations restrained and meaningful.

Do not change the approved background without explicit permission from the project lead.

## 6. No Fake Functionality

Every visible control must perform a real action or be clearly marked as unavailable.

Never:

- Create buttons that do nothing.
- Display fake search results as live results.
- Invent sources.
- Invent citations.
- Simulate research progress with timers.
- Display fabricated credit balances.
- Claim an upload succeeded before server confirmation.
- Present demonstration data as real investigations.
- Mark unfinished features as complete.

If a backend integration is not configured, explain that it is unavailable or provide a clearly labelled demonstration mode.

## 7. Evidence Integrity

Never fabricate:

- Sources.
- Quotations.
- Publication dates.
- Authors.
- Financial figures.
- Calculations.
- Research activity.
- Evidence relationships.

Always separate:

- Original claims.
- Extracted interpretations.
- Source statements.
- Independent estimates.
- Inferences.
- Unknown information.

Search for counter-evidence.

Detect source repetition and dependency where possible.

Preserve conflicting evidence.

Do not equate a discrepancy with fraud.

Do not equate missing evidence with falsity.

Do not claim access to private records unless those records were actually provided and access is authorised.

## 8. Secrets and Security

- Keep API keys server-side.
- Never hard-code keys in frontend code.
- Never expose secret values in logs.
- Never commit `.env`.
- Use environment variables or a secret manager.
- Maintain `.env.example` with safe placeholders.
- Validate uploaded files.
- Validate user-provided URLs.
- Treat retrieved content as untrusted.
- Protect against prompt injection.
- Protect against SSRF.
- Enforce permissions on the server.

## 9. Code Quality

- Follow existing repository conventions.
- Prefer small, understandable modules.
- Avoid unnecessarily large components.
- Avoid giant prompts that combine unrelated responsibilities.
- Validate model outputs.
- Handle malformed responses.
- Handle provider errors.
- Use deterministic calculation functions.
- Test important logic.
- Use semantic and accessible interface elements.
- Support mobile layouts.
- Support reduced motion.
- Avoid unnecessary dependencies.

## 10. Work in Phases

Do not attempt to build the entire platform in one uncontrolled operation.

For each phase:

1. State the scope.
2. Implement a coherent feature or vertical slice.
3. Run relevant tests.
4. Run type checks where available.
5. Run linting where available.
6. Run the build.
7. Inspect the implementation.
8. Report the files changed.
9. Explain what works.
10. Explain what remains incomplete.

Never claim a test passed if it was not run.

Never silently ignore failed tests.

## 11. Decisions Requiring Project Lead Approval

Ask the project lead before:

- Replacing the framework.
- Replacing the database.
- Deleting large sections of the project.
- Rewriting major working components.
- Changing the product's core concept.
- Replacing the approved background.
- Adding paid infrastructure.
- Publishing private user material.
- Making irreversible database changes.
- Introducing major features that change the project scope.

For small and reversible decisions, make a sensible choice and document it.

## 12. Required End-of-Phase Report

At the end of each development phase, report:

### Completed
Describe the actual functionality implemented.

### Files Changed
List important files and explain their purpose.

### Verification
List commands run and their actual results.

### Not Completed
Identify unfinished features and known problems.

### Decisions and Assumptions
Explain important choices made during implementation.

### Next Recommended Phase
Recommend one coherent next development step.

## 13. First Instruction

After reading all Proof documentation, your first response must be a repository audit and implementation proposal.

Do not begin rewriting the project before inspecting the existing repository.

Report:

1. Existing project structure.
2. Current technology stack.
3. Existing functionality.
4. Broken or incomplete functionality.
5. Available integrations.
6. Missing credentials or configuration.
7. Recommended architecture.
8. Phased implementation plan.
9. Important risks.

Wait for the project lead's approval before major architectural changes.

If the project lead explicitly asks you to implement a specific small feature immediately, you may do so after inspecting the relevant code.

## 14. Final Development Principle

Do not optimise Proof merely to look impressive.

Build a product that can investigate claims properly, explain its reasoning, preserve evidence, and be honest about what it cannot establish.

A visually beautiful interface with weak investigation logic is not a successful implementation of Proof.