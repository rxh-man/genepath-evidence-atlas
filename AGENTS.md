<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Application architecture

- Keep the second-opinion concept route presentation-only; replay remounts a CSS-only sequential flow with reduced-motion disabled animation, never a patient-processing action.
- Keep the business page informational and reuse shell translation; future patient workflows stay labelled and disconnected from upload, payment and account actions to avoid implying deployment.
- Keep the public-record prototype frontend-only with an in-memory, run-bound constructed review; no personal data is collected or persisted.
- Generate one independent result file per public-record case with the offline Python pipeline; lazily load only the selected case and reset review state on changes to prevent mixed evidence.
- Pin vendored ClawBio code and retain its MIT licence; distinguish classification-engine execution from the deferred annotation CLI so execution claims stay accurate.
- Repository research skills run offline on labelled public or artificial fixtures; reuse external pinned parsers by hash instead of copying existing ClawBio code, and keep real public download snapshots out of served assets and git except their manifest.
- Store raw fetched snapshots under data/raw and serve only processed public summaries; unverified usage terms withhold biomedical assertions.
- Define visual styling and motion in src/styles.css with semantic tokens; reusable report controls use the existing design-system buttons.

- Generate agent roles, Why panels, event timing and handoff metadata from measured Python execution logs; never fabricate outcomes or mark replay as live.
- Keep an exact-claim verification registry separate from source access; only an opened source, matched claim and dated record can produce a Verified badge.
- Use a shared evidence drawer for report facts and a stable Qatar-first source ordering; institution identity does not verify biomedical or event claims.

- Fixed cases use the first exact-gene record in saved ClinVar order without a review-star filter; the wider library retains its qualifying-record filter, so first records excluded by it are added separately and missing criteria never become a review star.
- Build the public library offline from saved API order and serve accession-keyed run summaries; abort stale loads and clear review approval whenever the selected accession changes to prevent mixed evidence.
- Keep story, evidence, clinician and family views on the same selected run; source-linked care is rendered before human release and only after release in the family view.
- Require all four review checks before creating the accession-bound, timestamped in-memory release; CF question choices are transient and source-pending facts cannot inherit verification from review.
- Mount the bundled 3D schematic only in client-rendered story routes with lazy imports and a vector still fallback, so WebGL never enters SSR and reduced motion has no rotating scene.
- Owl agents, gates, parent-question routing and PDF sections live in src/lib/genepath/addendum-rules.ts; owl status comes from recorded run data, and /ask answers only from Verified items in public/data/cf_knowledge.json, so unsourced items stay questions.
- The Ask GENEPATH drawer lives in the site shell (in-memory only) and the home library count comes from scripts/build_library_and_knowledge.py output; never hand-edit counts.
- Public workflow, aggregate charts and unreviewed report previews remain visible before review; family care guidance and final PDF actions require accession-bound release, so public context is not mistaken for clinical approval.
- Show snapshot, story and picker counts from their respective generated datasets together; they cover different collections and must not be presented as interchangeable totals.
- Render CF learning from dated, source-linked knowledge facts in collapsed groups of two to four; retain exact-claim checks separately so source access alone never establishes verification.
- Keep detailed owl roles on the workflow stage; the family page uses six collapsed sourced learning chapters and a workflow link, while the story links two introductory CF facts to avoid repeating agent descriptions.
- Generate input missing-field labels offline from saved accession runs and matching records; search and condition filters never change the source collections or fabricate coordinates.
- ClawBio genome services are external links only, with no embed, input transfer or query data; attribution must not imply that GENEPATH's local question retrieval runs through that service.
- Serve the shared ClawBio mark and favicon as local public WebP files so external hosting does not require Lovable's asset proxy.
- Language choice lives in src/lib/genepath/i18n.tsx (localStorage only, English fallback); page-translator.ts serializes AI Gateway batches, observes changes throughout requests, restores originals on language switches and caches only successful results so later content and stale responses cannot mix languages. Translations stay "Machine draft, not reviewed" until reviewedBy is filled; /ask answers in English for unreviewed languages.
