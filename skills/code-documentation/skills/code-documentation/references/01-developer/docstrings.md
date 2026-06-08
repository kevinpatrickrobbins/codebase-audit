# Docstrings

In-code documentation that an autodoc tool extracts into the published API reference. Docstrings are **Reference mode** (look up the exact contract), so apply the Reference rules: describe, do not instruct; be complete and neutral; mirror the code's structure. Read this before generating docstrings (`generate` action, `--type docstrings`).

## Contents
- [The governing rule](#the-governing-rule)
- [What to document, always](#what-to-document-always)
- [TypeScript / JavaScript — JSDoc + TSDoc](#typescript--javascript--jsdoc--tsdoc)
- [Python — Google / NumPy / reST](#python--google--numpy--rest)
- [Go — doc comments](#go--doc-comments)
- [Rust — `///` and `//!`](#rust----and-)
- [Java — Javadoc](#java--javadoc)
- [C# — XML doc comments](#c--xml-doc-comments)
- [Ruby — YARD](#ruby--yard)
- [Cross-language tag map](#cross-language-tag-map)
- [Verification before publish](#verification-before-publish)

---

## The governing rule

> **A docstring documents the contract, not the implementation.**

State what the symbol *promises* — inputs, outputs, errors, side effects, invariants — not how it currently computes them. The reader is a caller, not a maintainer.

- **Do:** parameter meaning and constraints, return value, what it throws/raises and when, side effects, units, nullability, thread/async safety, `@since`, `@deprecated`.
- **Don't:** restate the code ("loops over the array"), narrate internal steps, name private helpers, or pin behavior that is free to change. Algorithm notes belong in `code-comments.md`, not the public docstring.
- **Don't repeat the obvious.** `@param userId The user ID` adds nothing. Document the non-obvious: format, range, what an empty value does.
- **Public surface only is mandatory.** Every exported symbol gets a docstring; private symbols get one only when the contract is non-trivial.
- **Examples are tested, never invented** (`source-of-truth.md`). Where the tool runs doctests (Rust, Python), the example *is* a test — keep it green.

---

## What to document, always

| Element | Document when | Note |
|---|---|---|
| **Summary** | always | One imperative sentence: "Returns…", "Parses…". First line is the search/index snippet. |
| **Params** | every parameter | Meaning + constraints (range, format, units), not the type the signature already states. |
| **Returns** | non-void | What it is and its shape; call out nullable/optional and empty-collection cases. |
| **Raises / Throws** | any non-obvious error path | The exception/error type *and the condition* that triggers it. |
| **Example** | non-trivial or easy-to-misuse APIs | Real, runnable; a doctest where the toolchain supports it. |
| **Since** | API added after v1 | Version the symbol first appeared. |
| **Deprecated** | scheduled for removal | Reason + the replacement to migrate to. |

---

## TypeScript / JavaScript — JSDoc + TSDoc

**Convention:** JSDoc block syntax; TSDoc tightens it for TypeScript (Microsoft's standard, what API Extractor enforces). In `.ts`, let types live in the signature — do **not** repeat them in `@param {type}`; document meaning only. Use `@throws`, `@returns`, `@example`, `@deprecated`, `@since`, `@remarks`. Mark public API with `@public`/`@internal` for API Extractor trimming.

```typescript
/**
 * Charges a saved payment method and returns the settled transaction.
 *
 * @param customerId - Acme customer id, format `cus_<24hex>`.
 * @param amount - Amount in the currency's minor unit (cents). Must be > 0.
 * @param options - Idempotency and metadata overrides.
 * @returns The settled {@link Charge}; `status` is always `succeeded` on resolve.
 * @throws {CardDeclinedError} When the issuer declines the charge.
 * @throws {RangeError} When `amount` is not a positive integer.
 * @example
 * ```ts
 * const charge = await charge("cus_4f8a...", 1999, { idempotencyKey: "ord_42" });
 * console.log(charge.status); // "succeeded"
 * ```
 * @public
 * @since 2.1.0
 */
export async function charge(
  customerId: string,
  amount: number,
  options?: ChargeOptions,
): Promise<Charge> { /* … */ }
```

**Autodoc:** [TypeDoc](https://typedoc.org) — `npx typedoc src/index.ts` emits an HTML/Markdown site from TSDoc. For published npm packages, `@microsoft/api-extractor` + `api-documenter` produces the canonical Markdown reference and a rolled-up `.d.ts`.

---

## Python — Google / NumPy / reST

**Convention:** three are valid; **default to Google style** — most readable in source, widely linted. NumPy style suits numeric/scientific code; reST is raw Sphinx markup (verbose, avoid hand-writing). One first-line summary, then sections. Document raised exceptions under `Raises:`. Use type hints in the signature, not in the docstring text.

```python
def charge(customer_id: str, amount: int, *, idempotency_key: str | None = None) -> Charge:
    """Charge a saved payment method and return the settled transaction.

    Args:
        customer_id: Acme customer id, format ``cus_<24hex>``.
        amount: Amount in the currency's minor unit (cents). Must be > 0.
        idempotency_key: Replays the same charge if retried with this key.

    Returns:
        The settled :class:`Charge`; ``status`` is ``"succeeded"`` on success.

    Raises:
        CardDeclinedError: If the issuer declines the charge.
        ValueError: If ``amount`` is not a positive integer.

    Example:
        >>> charge("cus_4f8a", 1999, idempotency_key="ord_42").status
        'succeeded'

    .. deprecated:: 3.0
        Use :func:`charge_intent` for multi-step authentication.
    """
```

NumPy style differs only in section format (underlined headers, `Parameters\n----------`, `name : type` rows). Pick one per project and never mix.

**Autodoc:** [Sphinx](https://www.sphinx-doc.org) `autodoc` + the `napoleon` extension (parses Google/NumPy) is the long-standing standard; [mkdocstrings](https://mkdocstrings.github.io) renders the same docstrings inside MkDocs/Material. The `>>>` example above is a runnable doctest — `python -m doctest -v module.py` keeps it honest.

---

## Go — doc comments

**Convention:** a plain comment immediately above the declaration, no blank line between. **Start with the symbol's name** ("Charge settles…") — `go doc` and pkgsite key on this. No tag vocabulary; structure with prose, indented code blocks, and `// Output:` in `Example` test functions. Document the error contract in prose; deprecate with a `// Deprecated:` paragraph.

```go
// Charge settles amount against the customer's saved payment method and
// returns the resulting transaction. amount is in the currency's minor unit
// (cents) and must be positive.
//
// It returns [ErrCardDeclined] when the issuer declines the charge, and a
// non-nil error wrapping [ErrInvalidAmount] when amount <= 0.
//
// Deprecated: use ChargeIntent for flows requiring 3-D Secure.
func Charge(ctx context.Context, customerID string, amount int64) (*Charge, error) {
	// …
}
```

```go
// Runnable, verified example — appears in pkgsite under "Example".
func ExampleCharge() {
	c, _ := Charge(context.Background(), "cus_4f8a", 1999)
	fmt.Println(c.Status)
	// Output: succeeded
}
```

**Autodoc:** [pkgsite](https://pkg.go.dev) — `go install golang.org/x/pkgsite/cmd/pkgsite@latest && pkgsite` serves docs locally; the public mirror is pkg.go.dev. `go test` executes the `Example*` functions, so the `// Output:` line is asserted.

---

## Rust — `///` and `//!`

**Convention:** `///` documents the item that follows; `//!` documents the enclosing module/crate (top of `lib.rs`). Markdown body with conventional `# ` sections: `# Examples`, `# Errors` (what the `Err`/`panic!` conditions are), `# Panics`, `# Safety` (for `unsafe`). Deprecate with the `#[deprecated]` attribute, not prose.

```rust
/// Settles `amount` against the customer's saved payment method.
///
/// `amount` is in the currency's minor unit (cents) and must be greater than 0.
///
/// # Errors
/// Returns [`ChargeError::Declined`] if the issuer declines, or
/// [`ChargeError::InvalidAmount`] if `amount == 0`.
///
/// # Examples
/// ```
/// # use acme::{charge, ChargeError};
/// let c = charge("cus_4f8a", 1999)?;
/// assert_eq!(c.status, "succeeded");
/// # Ok::<(), ChargeError>(())
/// ```
#[deprecated(since = "3.0.0", note = "use `charge_intent` for 3-D Secure")]
pub fn charge(customer_id: &str, amount: u64) -> Result<Charge, ChargeError> {
    // …
}
```

**Autodoc:** [rustdoc](https://doc.rust-lang.org/rustdoc/) — `cargo doc --open`. Critically, `cargo test` **compiles and runs the fenced code blocks as doctests**, so a doc example that drifts from the API fails CI. Lines prefixed `# ` are hidden from the rendered docs but still compiled.

---

## Java — Javadoc

**Convention:** `/** … */` above the member. First sentence (to the first period) is the summary. Block tags in order: `@param`, `@return`, `@throws`, `@since`, `@deprecated`, `@see`. Use `{@code …}` for inline code and `{@link …}` for cross-references; pair the `@deprecated` tag with the `@Deprecated` annotation.

```java
/**
 * Settles the given amount against the customer's saved payment method.
 *
 * @param customerId Acme customer id, format {@code cus_<24hex>}; must be non-null.
 * @param amount     amount in the currency's minor unit (cents); must be positive.
 * @return the settled {@link Charge}, never {@code null}
 * @throws CardDeclinedError if the issuer declines the charge
 * @throws IllegalArgumentException if {@code amount} is not positive
 * @since 2.1
 * @deprecated use {@link #chargeIntent(String, long)} for 3-D Secure flows
 */
@Deprecated(since = "3.0")
public Charge charge(String customerId, long amount) { /* … */ }
```

**Autodoc:** [Javadoc](https://docs.oracle.com/en/java/javase/21/javadoc/javadoc.html) tool — `javadoc -d docs/api src/**/*.java`, or `mvn javadoc:javadoc` / `gradle javadoc`. Output is the canonical HTML API reference.

---

## C# — XML doc comments

**Convention:** `///` triple-slash with XML elements. `<summary>` is required; `<param>`, `<returns>`, `<exception cref="…">`, `<remarks>`, `<example>`/`<code>`. Enable `<GenerateDocumentationFile>true</GenerateDocumentationFile>` so the compiler validates `cref` references and emits the XML. Deprecate via `[Obsolete("…")]`, not a doc tag.

```csharp
/// <summary>Settles <paramref name="amount"/> against the customer's saved payment method.</summary>
/// <param name="customerId">Acme customer id, format <c>cus_&lt;24hex&gt;</c>.</param>
/// <param name="amount">Amount in the currency's minor unit (cents); must be positive.</param>
/// <returns>The settled <see cref="Charge"/>; never <see langword="null"/>.</returns>
/// <exception cref="CardDeclinedException">The issuer declined the charge.</exception>
/// <exception cref="ArgumentOutOfRangeException"><paramref name="amount"/> is not positive.</exception>
[Obsolete("Use ChargeIntent for 3-D Secure flows.")]
public Charge Charge(string customerId, long amount) { /* … */ }
```

**Autodoc:** [DocFX](https://dotnet.github.io/docfx/) — `docfx init` then `docfx docfx.json --serve` builds a site from the compiler's XML output and the source. (Sandcastle Help File Builder is the legacy alternative.)

---

## Ruby — YARD

**Convention:** `#` comments above the method. YARD tags: `@param [Type] name`, `@return [Type]`, `@raise [Class]`, `@example`, `@deprecated`, `@since`. Ruby has no static types, so the `[Type]` annotation is the contract — state it. `@option` documents hash/keyword option keys.

```ruby
# Settle +amount+ against the customer's saved payment method.
#
# @param customer_id [String] Acme customer id, format +cus_<24hex>+.
# @param amount [Integer] amount in the currency's minor unit (cents); must be > 0.
# @option opts [String] :idempotency_key replays the charge if retried with this key.
# @return [Charge] the settled charge; +#status+ is "succeeded" on success.
# @raise [CardDeclinedError] if the issuer declines the charge.
# @raise [ArgumentError] if +amount+ is not a positive integer.
# @example
#   charge("cus_4f8a", 1999, idempotency_key: "ord_42").status # => "succeeded"
# @since 2.1.0
# @deprecated Use {#charge_intent} for 3-D Secure flows.
def charge(customer_id, amount, **opts)
  # …
end
```

**Autodoc:** [YARD](https://yardoc.org) — `yard doc` builds the HTML site; `yard stats --list-undoc` reports undocumented public methods (wire it into CI as a coverage gate).

---

## Cross-language tag map

The same contract elements, named differently per ecosystem:

| Contract element | TS/JS | Python (Google) | Go | Rust | Java | C# | Ruby |
|---|---|---|---|---|---|---|---|
| Summary | first line | first line | first line (name-led) | first line | first sentence | `<summary>` | first line |
| Parameter | `@param` | `Args:` | prose | prose | `@param` | `<param>` | `@param` |
| Return | `@returns` | `Returns:` | prose | prose / `# Errors` | `@return` | `<returns>` | `@return` |
| Error path | `@throws` | `Raises:` | prose + `[ErrX]` | `# Errors` / `# Panics` | `@throws` | `<exception>` | `@raise` |
| Example | `@example` | `Example:` / doctest | `Example*` func | ` ``` ` doctest | `{@code}` | `<example>` | `@example` |
| Since | `@since` | `.. versionadded::` | prose | prose | `@since` | `<remarks>` | `@since` |
| Deprecated | `@deprecated` | `.. deprecated::` | `Deprecated:` | `#[deprecated]` | `@deprecated` + `@Deprecated` | `[Obsolete]` | `@deprecated` |

---

## Verification before publish

Docstrings feed the API reference, so they share the truth bar (`source-of-truth.md`):

- [ ] Every **exported** symbol has a docstring; the summary line is one sentence and accurate.
- [ ] Params/returns/errors describe the **contract**, not the implementation; no type-restating noise.
- [ ] Every `@throws`/`Raises:`/`# Errors` entry names a real, reachable error path (read the code).
- [ ] Examples **run**: Rust/Python doctests are green (`cargo test`, `python -m doctest`); Go `Example*` `// Output:` matches; others copy-run clean against the stated `version`.
- [ ] `@since`/`@deprecated` are present where due; deprecations name the replacement.
- [ ] Generated reference is wired into nav (TypeDoc/Sphinx/pkgsite/rustdoc/Javadoc/DocFX/YARD output), not orphaned.
- [ ] **`--site volume`:** the doc-coverage follow-up is an Airtable ticket — no GitHub Issue, no PR reference, no "Edit on GitHub" footer.
