# CASA (Cloud Application Security Assessment) Readiness Mapping

Map findings from finding-producing modules to **App Defense Alliance (ADA) CASA** requirements (mapped to **OWASP ASVS v4.0+**) for applications requesting restricted OAuth scopes (e.g., Google `gmail.readonly`, `gmail.modify`, `gmail.compose`, `drive`, Workspace admin scopes) and produce a Tier 2 (Assurance Level 1) or Tier 3 (Assurance Level 2) readiness report + CSV control matrix.

Outputs:
- `/docs/audits/compliance/casa-readiness.md`
- `/docs/audits/compliance/casa-controls.csv`

---

## Live Discovery

Fetch https://appdefensealliance.dev/casa and https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification — confirm current CASA tier definitions, assurance levels, and OWASP ASVS control mappings.

---

## Step 1: Determine CASA Tier / Assurance Level

| Tier | ADA Name | Trigger | Assessment Method | Typical Annual Lab Cost |
|---|---|---|---|---|
| **Tier 2** | **Assurance Level 1 (AL1)** | App requests restricted Google OAuth scopes (`gmail.*`, `drive`, etc.) | Self-Assessment Questionnaire (SAQ) + Lab-validated AST (SAST/DAST) scan against CASA OWASP ASVS profile | ~$500–$1,500/yr (per OAuth client) |
| **Tier 3** | **Assurance Level 2 (AL2)** | High-scale restricted-scope apps or sensitive multi-platform delegation as designated by Google | Full manual penetration test + architecture review by an ADA-authorized lab | ~$4,500–$8,000+/yr |

**Important distinction from SOC 2:**
- CASA does **not** include SOC 2, and holding a SOC 2 Type II report does **not** waive Google's requirement for an annual CASA Letter of Validation (LoV) on restricted scopes.
- CASA is nearly 100% **technical application security** (OWASP ASVS controls verifiable directly in code, configuration, and HTTP headers), making automated codebase pre-auditing unusually high-leverage before engaging an ADA lab.

---

## Step 2: Map findings to CASA / OWASP ASVS Control Domains

| ASVS Domain | CASA Control Focus | Evidence module(s) | What to verify in the codebase |
|---|---|---|---|
| **V1: Architecture & Threat Modeling** | Tenant isolation, privilege boundaries, minimal OAuth scope selection | Modules 01, 02, 05 | Incremental/granular OAuth scopes (`include_granted_scopes`), separate adapters per service, multi-tenant RLS |
| **V2: Authentication** | Password strength/hashing, MFA/step-up on sensitive actions, credential storage | Module 02 | WorkOS/OIDC session verification, `requireFreshStepUp` on ownership transfer/closure, PBKDF2/Argon2 iterations |
| **V3: Session Management** | Cookie security (`HttpOnly`, `Secure`, `SameSite`, `__Host-`), session revocation, idle/absolute timeouts | Module 02 | Cookie attributes, token binding (`iss`, `aud`), logout invalidation |
| **V4: Access Control** | Deny-by-default route guards, RBAC enforcement on every mutating route, CSRF protection | Module 02 | Operator/tenant choke points, `Origin`/`Sec-Fetch-Site` checks on resource routes, IDOR prevention |
| **V5: Validation, Sanitization & Encoding** | Parameterized SQL, XSS/SVG sanitization, upload magic-byte validation | Module 02 | Zero string-interpolated SQL, SVG/HTML sanitizer, strict upload MIME + magic-byte checks |
| **V6: Stored Cryptography** | Per-tenant encryption at rest for OAuth tokens & secrets, key rotation, no key reuse across purposes | Module 02 | AES-GCM / HKDF per-workspace key derivation for `workspace_integrations` OAuth refresh/access tokens |
| **V7: Error Handling & Logging** | No PII, OAuth tokens, capability keys, or SQL parameter values in logs or error responses | Module 02, 12 | Redacted query errors, masked capability tokens in request logs, generic 500 responses |
| **V8: Data Protection** | Minimum necessary retention, complete erasure on disconnect or account deletion, token revocation at provider | Module 02, 03 | Calling Google's `/revoke` endpoint and deleting tokens on disconnect/closure; no caching restricted-scope bodies unnecessarily |
| **V9: Communications** | TLS 1.2+ minimum, HSTS, verified webhook signatures | Module 02, 12 | Cloudflare zone `min_tls_version >= 1.2`, `Strict-Transport-Security`, HMAC/Svix webhook verification |
| **V10: Malicious Code & Supply Chain** | Dependency vulnerability scanning, lockfile integrity, zero known exploitable High/Critical CVEs | Module 08 | `npm audit` / `pnpm audit`, Dependabot/Renovate, secret scanning |
| **V12: Files & Resources** | Public bucket isolation, `X-Content-Type-Options: nosniff`, `Content-Disposition: attachment` on untrusted files | Module 02 | Blocking direct unauthenticated browser reads to R2/S3 origins, `nosniff` on all media responses |
| **V13: API & Web Service** | Rate limiting on auth/public endpoints, GraphQL/MCP/JSON input schema limits | Module 02, 18 | Durable Object / edge rate limiters, payload size and AI prompt ceilings |
| **V14: Configuration & HTTP Headers** | CSP (`frame-ancestors`), HSTS, `Referrer-Policy`, `X-Content-Type-Options`, CORS allowlists | Module 02, 26 | Global security headers on HTML and API responses |

---

## Step 3: Google OAuth Restricted-Scope Specific Checks

In addition to general OWASP ASVS controls, verify Google's API Services User Data Policy ("Limited Use") requirements in the codebase:
1. **Incremental Authorization:** Does the app request `gmail.readonly` (or other restricted scopes) *only* when the user explicitly enables that specific feature, rather than bundling it into sign-in or Calendar/Contacts OAuth?
2. **Token Revocation & Deletion:** Does disconnecting the integration call `https://oauth2.googleapis.com/revoke` and delete the stored refresh/access tokens?
3. **No Unauthorized Transfer / AI Training:** Is restricted-scope data excluded from third-party transfers and general model training, and limited strictly to user-facing features?
4. **Encrypted Token Storage:** Are OAuth refresh and access tokens encrypted at rest (AEAD with authenticated tenant context)?

---

## Step 4: Output Format

Emit `/docs/audits/compliance/casa-readiness.md` (executive readiness summary, Tier 2/3 classification, pass/gap counts by ASVS V1–V14 domain, and prioritized blockers before submitting to an ADA lab) and `/docs/audits/compliance/casa-controls.csv` (`Control ID,ASVS Domain,Requirement,Status,Codebase Evidence,Remediation Ticket`).
