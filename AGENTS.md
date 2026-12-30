# AGENTS.md

Read [docs/context.md](docs/context.md) first, before planning or making changes. Treat the problem and proposed features as assumptions until confirmed with real users.

Prioritize reliable end-to-end workflows. Do not add unrequested dependencies.

Sections 1-4 apply to every change. For new code, follow the conventions below and defer to the surrounding file when styles differ. Use judgment for trivial tasks.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.
- Don't change UI, behaviour or folder structure beyond what the task asks.
- Never restyle existing code to match this file. The style rules below are for the lines you write.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" -> "Write tests for invalid inputs, then make them pass"
- "Fix the bug" -> "Write a test that reproduces it, then make it pass"
- "Refactor X" -> "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] -> verify: [check]
2. [Step] -> verify: [check]
3. [Step] -> verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 5. Before editing

- Read the relevant files and inspect the working tree. Preserve concurrent edits and untracked files. Never run `git stash`, `git reset --hard`, or `git checkout -- <file>`.
- Reproduce the issue or run a relevant baseline check. Inspect actual output and logs. Report unrelated failures separately and leave other people's work intact.
- Ask for missing requirements, configuration, or credentials when they block progress. Never invent values.
- Keep typo and cosmetic fixes brief. Trace a feature or bug through its callers. For architecture, concurrency, security, performance, or broad refactors, examine failure modes and data integrity before editing.

## 6. Project structure and commands

- The technology stack is undecided until Design. Check the current documentation and configuration for setup, run, test, and deployment commands.
- Follow the existing directory structure and use repository-relative paths in instructions.

## 7. Planning and implementation

- For multi-file or architectural work, include affected files, edge cases, and checks in the numbered plan from section 4.
- Trace a similar workflow first. Define request and response shapes, stored fields, and expected side effects before changing an interface.
- Implement the smallest complete change. Update affected callers together and preserve existing contracts unless the task requires a change.
- Review the final diff and any untracked files for unintended edits, security risks, dead code, unnecessary work, and formatting churn.

## 8. Structure and reuse

- Search for existing helpers first. Give each business rule one owner. Keep HTTP details out of business logic.
- Prefer plain functions for stateless work. Introduce a class only when shared behavior or state warrants it. Avoid speculative frameworks and inheritance.
- Reuse configuration and path constants. Avoid repeated reads of the same data within one operation.
- Leave third-party code untouched. Only move or rename files or add top-level directories when required by the task or these guidelines.

## 9. Coding conventions

- Follow the chosen language and project conventions for formatting, imports, and naming. Prefer `is` or `has` for booleans.
- Keep field names and meanings consistent across stored records, APIs, and browser code. Document non-obvious input and return shapes.
- Use standard utilities for filesystem paths and UTF-8 for text. Avoid machine-specific paths.
- Handle expected failures explicitly. Preserve useful error context and never silently swallow exceptions.

## 10. Comments and documentation

- Explain non-obvious decisions in plain English above the code. Use sentence case, plain ASCII except for quoted UI text, and no trailing period for short comments.
- Keep explanations to two or three lines. Reserve inline comments for units or brief notes. Use short section headings in long files when helpful.
- Summarize module responsibilities and document unfamiliar function contracts briefly. If logic must be mirrored, reference the counterpart on both sides.
- Omit obvious narration, change history, commented-out code, and TODOs. Report unfinished work in the handoff.

## 11. Browser interface

- Reuse the existing HTTP helpers, event patterns, and CSS classes. Keep browser code aligned with API responses.
- Show actionable errors in plain language. Keep unrelated layout, styling, and behavior unchanged.
- Check the affected browser workflow after changing either side of an API.

## 12. Settlements and stored data

- **ASSUMPTION** — Shop and supplier accounts have separate balances for gold grams, silver grams and rupees, pending confirmation from the project owner's father. Never offset any two balances without an explicit conversion. Carry advances in their own balance.
- Recheck settlements with tested, deterministic arithmetic. Name the metal on every item and credit. Use three decimal places for weights in examples. Record values exactly as written, including old silver credit. Show conversions and rounding as separate entries. Never correct values automatically. Validate inputs before mutating records.
- Only on a due mismatch may staff enter written subtotals. Show the first differing subtotal among those entered in khata order. Never infer the cause. Carry unresolved written dues forward with a visible warning until staff resolve the mismatch.
- Use isolated synthetic data for write tests. Protect concurrent changes and keep real bills, personal data, backups, and test transactions out of the repository.

## 13. Verification gate

- Run configured lint, typecheck, test, and build checks before finishing. Use the appropriate syntax checks for changed code.
- For documentation-only edits, verify the instructions against the repository and review the rendered structure.
- For application changes, exercise the affected workflow. Check successful, boundary, and invalid inputs. Verify rejected writes leave data unchanged.
- Test matches and mismatches in all three balances against independent calculations. Verify that staff see the written due, recalculated due, difference and every step on a mismatch. Confirm the written values stay unchanged until staff correct them.
- Check that subtotal entry is optional and available only on a mismatch. Test missing, matching and differing subtotals, including out-of-order entry. Verify the first discrepancy in khata order and the written carry-forward. Check that the warning persists through later visits until staff resolve the mismatch.
- Include automated tests with every feature. Add or update focused regression tests when practical. Use descriptive behavior names and isolated fixtures. Where manual checks are needed, record reproducible steps and expected results.
- Fix failures introduced by the change and rerun affected checks. Never weaken rules, skip tests, or mock away core logic to force a pass. Report what passed, failed, or could not run.

## 14. Git, releases, and project records

- Keep commits small and focused on one logical change. Separate documentation into a `docs:` commit. Never commit secrets, `.env` files, or build artifacts.
- Use `type(scope): imperative summary` with an optional scope, lowercase summary, no final period, and at most 72 characters. Example: `fix(settlement): keep gold, silver and rupee balances separate`.
- Use `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build`, `chore`, or `ci`. Omit trailers. Add a body of up to three short lines only when essential.
- Limit each pull request to one feature. Describe the behavior change, link related issues, and include verification steps and results. Attach screenshots for visible UI changes.
- Keep `README.md` run and deployment instructions and existing CI workflows current when their behavior changes.
- Update `docs/evidence-log.md` after each significant task using its existing columns. Never invent entries or metadata.

## 15. Readable code

- Use full words and consistent shop terminology in code, messages, and docs. Make counts, amounts, units, and identifiers clear. Reserve single letters for short loop indices.
- Keep functions short and name each for its purpose. Give intermediate values names and use a simple loop when nested operations obscure the logic.
- For complex workflows, label the major steps in order. Name each business rule after what it does and explain unusual rules in terms shop staff would recognize.
- Return related results as objects with named fields. Describe non-obvious collection shapes and keep each term's meaning consistent throughout the workflow.
