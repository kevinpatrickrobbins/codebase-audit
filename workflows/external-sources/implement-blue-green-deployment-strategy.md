---
description: Perform zero-downtime deployments using a blue–green strategy with optional controlled traffic rollout.
---

## Mission

Deploy new application versions **without downtime** by maintaining two production-capable environments and controlling traffic between them.

This workflow prioritizes:
- Safe rollout
- Fast rollback
- Clear operational boundaries

---

## Core Concepts

- **Blue environment:** Current stable production version
- **Green environment:** New candidate version
- Only one environment is considered *primary* at any time

Both environments must be fully deployable and observable independently.

---

## Strategy Clarification

This workflow supports:

- **Blue–green deployment** (instant cutover)
- **Optional canary-style rollout** (controlled, partial traffic)

Gradual rollout is *not* required for blue–green, but may be used when risk warrants it.

---

## 1. Prepare Two Environments

Ensure both environments:

- Run identical infrastructure
- Share compatible database schemas
- Can be routed to independently
- Emit environment-specific telemetry

Example identifiers:
- `blue` → v1.0
- `green` → v1.1

---

## 2. Validate Green Readiness (Required)

Before routing any user traffic to green:

- Application boots successfully
- Health checks pass
- Migrations (if any) are complete
- Key flows work end-to-end
- Error rates are within baseline expectations

No traffic should be routed until these conditions are met.

---

## 3. Route Traffic (Controlled)

### Option A: Full Blue–Green Cutover

Switch all traffic from blue to green atomically (via load balancer, DNS, or platform control).

Use this when:
- Risk is low
- Rollback is fast
- Changes are well understood

---

### Option B: Controlled Rollout (Canary)

If gradual rollout is needed, use **explicit control**, not per-request randomness.

Avoid this pattern:

```ts
Math.random()
```

Instead, use:
- Feature flags
- Percentage-based routing at the edge
- Sticky assignment per user or session

Example (conceptual):

```ts
const rolloutPercent = await get('green_rollout');
if (userIsAssignedToGreen(userId, rolloutPercent)) {
  routeToGreen();
}
```

Traffic assignment must be **stable per user**.

---

## 4. Observe and Monitor

Track metrics **per environment**:

- Error rates
- Latency
- Business-critical signals
- User-reported issues

Example:

```ts
Sentry.setTag('environment', isGreen ? 'green' : 'blue');
```

Monitoring must allow clear attribution.

---

## 5. Rollback Strategy (Required)

Rollback is a **feature**, not a failure.

Trigger rollback if:
- Error rates spike
- Latency regresses significantly
- Data integrity issues appear
- Critical user flows break

Rollback should be:
- Immediate
- Automated where possible
- Non-destructive

Blue must remain intact until green is proven stable.

---

## 6. Promote Green to Primary

Once green is stable:

- Route all traffic to green
- Retire or reset blue
- Prepare blue for the next release cycle

Do not destroy blue until green has demonstrated stability over time.

---

## Completion Criteria

This workflow is complete when:

- New versions deploy without downtime
- Traffic can be shifted safely
- Rollback is fast and reliable
- Environment-specific metrics are visible
- Deployment decisions are explicit and controlled
