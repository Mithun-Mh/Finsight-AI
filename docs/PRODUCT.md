# FinSight AI Product Brief

FinSight AI is a secure, multi-tenant financial intelligence SaaS. This brief defines an MVP from the requested product direction. It does not represent customer research or validated market demand.

## Business problem

Organizations need a dependable way to bring financial data together, monitor performance against budgets, understand variances, and prepare management reporting. These activities can otherwise involve disconnected files, manual comparisons, and time-consuming explanation. The MVP will provide a structured workflow for these tasks, with AI assistance to help investigate variances. AI output is advisory and must be reviewable; financial records and decisions remain grounded in source data and human judgment.

## Target users

- **Administrators** configure an organization workspace, manage membership and roles, and control access to its financial data.
- **Analysts** upload and review financial data, monitor performance, investigate variances, and prepare management reports.
- **Viewers** consume authorized dashboards and reports without changing source data or configuration.

These are product-defined user types, not claims about validated customer segments.

## MVP scope and requirements

### Functional requirements

1. **Tenant workspaces and access:** Users authenticate into an organization workspace. An Administrator can invite or manage members and assign Admin, Analyst, or Viewer roles. Requests are authorized server-side and every data access is scoped to the active tenant.
2. **Financial data upload:** An authorized Analyst can upload supported, documented financial data files. The system validates file type, size, required fields, and numeric values; reports row-level errors; and allows the user to review import results. Failed or invalid rows are not silently accepted.
3. **Performance monitoring:** Analysts and Viewers can see authorized financial actuals and budget performance over a selected reporting period, with currency, units, and period labels shown clearly. Analysts can maintain or upload the budget data required for comparison.
4. **Variance investigation:** An Analyst can select a variance and request an AI-generated explanation grounded in authorized financial records and cited source values or records. The interface distinguishes facts from generated interpretation and shows when evidence is unavailable. Users can inspect the evidence and rerun or dismiss the explanation.
5. **Management reports:** An Analyst can generate a period-based management report from authorized performance data and reviewed variance explanations, preview it, and export it in a supported format. A Viewer can read or export reports only when permitted by workspace policy. Generated content remains reviewable before distribution.
6. **Auditability and errors:** Users receive clear outcomes for upload, AI, and report operations. Security-relevant actions and data changes are attributable to a user and tenant without logging secrets or unnecessary sensitive content.

### Non-functional requirements

- **Security and isolation:** Deny access by default; enforce server-side RBAC and tenant isolation for reads, writes, exports, and AI retrieval. Treat files and model output as untrusted. Keep credentials out of source control and client bundles.
- **Financial correctness:** Parse financial amounts using decimal-safe representations, preserve currency and precision, and make rounding rules explicit. AI must not create or alter authoritative financial values.
- **Reliability:** Reject malformed imports safely, avoid partial/duplicate imports on retry, and preserve a clear operation status for long-running AI and report jobs.
- **Privacy:** Collect and retain only data needed for the workflow. Avoid exposing financial data in logs, error messages, or another tenant's results.
- **Usability and accessibility:** Provide keyboard-operable flows, clear validation and status messages, and readable layouts for common desktop and mobile widths.
- **Performance:** Proposed initial targets, to be confirmed against deployment conditions: standard dashboard views load within 3 seconds at the 95th percentile; upload validation and report generation show progress and complete or fail with a useful status within 60 seconds for the documented MVP input limits.
- **Maintainability:** Keep frontend, backend, and installable `ai-engine` boundaries clear; validate API inputs and outputs; maintain automated checks for core authorization and financial workflows.

## Role permissions

| Capability | Admin | Analyst | Viewer |
|---|---:|---:|---:|
| Manage workspace members and roles | Yes | No | No |
| Upload financial data and budgets | Yes | Yes | No |
| View workspace performance data | Yes | Yes | Yes |
| Request AI variance investigation | Yes | Yes | No |
| Create and edit report drafts | Yes | Yes | No |
| View and export authorized reports | Yes | Yes | Yes, subject to workspace policy |
| Change workspace configuration | Yes | No | No |

Role checks are enforced on the server. A UI control being hidden is not authorization. Admin access does not grant access across tenants.

## User journeys and acceptance criteria

### J1: Set up a workspace

An Admin signs in, creates or enters a workspace, and assigns roles to members.

- **AC1.1:** A member can access only workspaces to which they belong.
- **AC1.2:** Only an Admin can change workspace membership or roles; unauthorized attempts are denied server-side.
- **AC1.3:** Role changes take effect on subsequent protected requests and are attributable to the acting Admin.

### J2: Upload financial data

An Analyst chooses a supported file, reviews validation feedback, and confirms a valid import.

- **AC2.1:** Unsupported, oversized, malformed, or unauthorized uploads are rejected with actionable errors and no silent partial import.
- **AC2.2:** Valid rows preserve their period, currency, and decimal values; validation totals reconcile with accepted and rejected row counts.
- **AC2.3:** Retrying an import does not duplicate records when the same idempotency key or documented duplicate-detection rule applies.
- **AC2.4:** A Viewer cannot upload data, including through a direct API request.

### J3: Monitor performance

An Analyst or Viewer selects a period and reviews actuals against the available budget.

- **AC3.1:** Results include clear period, currency, and measure labels and match the underlying authorized records for the selected scope.
- **AC3.2:** Empty periods and missing budgets are shown as unavailable or empty, not as zero or a fabricated comparison.
- **AC3.3:** A user cannot retrieve another tenant's metrics by changing a URL, identifier, or request parameter.

### J4: Investigate a variance with AI

An Analyst selects a material variance, requests an explanation, and reviews the result with its evidence.

- **AC4.1:** The request uses only records the user is authorized to access and identifies the period, measure, and comparison basis.
- **AC4.2:** The result separates source-backed facts from generated interpretation and provides traceable evidence for factual claims.
- **AC4.3:** If evidence is missing, contradictory, or the model fails, the system says so and does not present an unsupported explanation as fact.
- **AC4.4:** A Viewer or unauthorized caller cannot invoke the investigation tool or retrieve its output.

### J5: Generate a management report

An Analyst selects a period, reviews a draft report, and exports it; a Viewer reads an authorized report.

- **AC5.1:** Report figures reconcile to the selected authorized source data and retain currency and period labels.
- **AC5.2:** Generated narrative is marked for review and does not imply that unverified AI statements are established facts.
- **AC5.3:** Users can preview before export; access checks are repeated for report retrieval and export.
- **AC5.4:** A report from one tenant cannot be read or exported by a member of another tenant.

## MVP exclusions

- Direct bank feeds, ERP integrations, or continuous transaction synchronization.
- Forecasting, recommendations that execute actions, or autonomous financial decisions.
- Arbitrary SQL, unrestricted AI tools, or AI modification of source financial records.
- Multi-currency consolidation or automated foreign-exchange conversion unless explicitly specified in a later approved requirement.
- Custom report designer, scheduled report delivery, and external sharing links.
- Native mobile applications, billing, and enterprise SSO beyond the selected MVP authentication approach.
- Claims of regulatory certification or compliance not established by a separate review.

## Proposed measurable success criteria

These are initial MVP targets for evaluation, not customer-validated benchmarks. Establish a baseline and review targets with stakeholders before treating them as commitments.

- At least 95% of valid rows in the documented supported upload formats import without data loss in acceptance tests.
- 100% of automated authorization tests deny cross-tenant reads, writes, AI retrieval, and exports.
- At least 95% of generated report totals reconcile to the same scoped source data in the test corpus.
- At least 90% of AI variance responses either provide traceable supporting evidence for factual claims or clearly state that evidence is insufficient, measured on a reviewed evaluation set.
- At least 90% of representative management reports can be prepared through the defined workflow within 10 minutes in a moderated internal usability evaluation. This evaluation is future work; no results are claimed here.
- Meet the proposed dashboard and operation-status targets stated under non-functional requirements in the agreed deployment test environment.

## Assumptions to resolve before implementation

- Supported upload formats, schemas, size limits, and duplicate detection rules.
- Authentication and workspace provisioning approach.
- Currency and precision policy, reporting calendar, and variance materiality definition.
- Export formats and workspace policy for Viewer report exports.
- Production performance envelope, retention policy, and evaluation datasets.

Follow shared engineering and security rules in [AGENTS.md](../AGENTS.md). Implementation remains subject to approval of these requirements and resolution of blocking assumptions.
