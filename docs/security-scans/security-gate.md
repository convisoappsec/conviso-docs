---
id: security-gate
title: CI/CD Pipeline Security Control with Security Gate
sidebar_label: CI/CD Pipeline Security Control with Security Gate
description: Configure Security Gate in the Platform, monitor executions in the web interface, and enforce policies in CI/CD with Conviso AST.
keywords: [CI/CD Pipeline Security Control, Security Gate, AST, policy, pipeline]
image: '/static/img/securitygateseo.png'
---

## Overview

**Security Gate** is the control that lets you define vulnerability thresholds and use them to evaluate whether a build should proceed in CI/CD.

The feature combines two layers:

* **Platform configuration and monitoring**: define the rules, review executions, and inspect why a pipeline passed, failed, or generated a warning.
* **AST enforcement in CI/CD**: run the assertion command during the pipeline so the configured policy is enforced automatically.

This guide covers both parts.

## Prerequisites

Before using Security Gate with Conviso AST, set your API key:

```bash
export CONVISO_API_KEY='your-api-key'
```

## How Security Gate Works

At a high level, the flow is:

1. Define the policy that will be used for an asset.
2. Run the Security Gate assertion in CI/CD.
3. Review the execution result in the Platform when needed.

Security Gate evaluates vulnerabilities that are still considered open risks, especially those in `Identified`, `In Progress`, and `Awaiting Validation`.

For status definitions, see [Workflow Status](/vulnerability-management/workflow-status).

## Configuring Security Gate in the Platform

The Platform is the recommended place to manage Security Gate because policies take effect immediately and remain centralized.

There are two main configuration models:

* **Global rule**: default rule applied to all assets.
* **Asset rule**: override for a specific asset.

### Global Rule Configuration

Use the global rule to define the default company-wide baseline.

1. In the side menu, open **Risks**, click **Policies** and select **Security Gate**.
2. Under **Limits by severity**, set for each severity:
   * **Open allowed**: how many open vulnerabilities are allowed. Leave it empty for no limit.
   * **Blocks after (days)**: how old a vulnerability can be before the severity blocks. Leave it empty to block at once.
3. Under **Pull requests**, choose the [target branches](#pull-request-target-branches) and the **Findings that count**:
   * **Added by the pull request**: findings already in the branch do not count.
   * **Added and already in the branch**: findings already in the branch count as well.
4. Under **Pipelines**, choose the [branches](#pipeline-branches) the rule applies to.
5. Click **Save changes**.

![Security Gate policy with the limits by severity, the pull request branches and the pipeline branches](../../static/img/screenshots/policies-security-gate-20261222-144656.png "The global Security Gate rule in Policies. The What happens column describes the effect of each limit.")

The **What happens** column describes each limit as you set it:

| Open allowed | Blocks after (days) | Result |
| --- | --- | --- |
| Empty | Any | The severity is not evaluated |
| `0` | Empty | `Failed` if there is any vulnerability |
| `5` | Empty | `Failed` above 5 |
| `5` | `30` | Above 5, `Warning` until one of the vulnerabilities is older than 30 days, then `Failed` |

Within the number allowed, the severity passes, whatever the age of its vulnerabilities.

:::note
With **Added by the pull request**, a severity that has days set only warns on pull requests: the findings it counts are new, so they are never that old.
:::

In the asset rule, these fields are called **Max vulnerabilities allowed** and **Max days to fix**. In the execution details, they are **Threshold** and **Max days to fix**.

### Asset Rules

Use an asset rule when a specific asset needs different thresholds from the global baseline.

Common cases:

* legacy applications that need a gradual hardening path;
* critical assets that require stricter limits;
* special projects with different operational constraints.

To review the active rule for an asset:

1. Navigate to **Assets**.
2. Open the target asset.
3. Go to the **CI/CD** tab.
4. Review the **Security Gate** card.

<div style={{textAlign: 'center'}}>

![Security Gate Card in Asset View](../../static/img/security-gate-asset-card.png "Security Gate Card in Asset View")

</div>

To create or edit an asset rule:

1. Open the Security Gate card options menu.
2. Select **Add/Edit configuration**.
3. Define the desired thresholds.
4. Review the pending changes.
5. Save the configuration.

:::note
An asset rule replaces the global rule entirely, including its pull request settings. Creating an asset rule requires configuring at least one vulnerabilities source: an asset rule with no rules would leave the asset without a Security Gate.
:::

<div style={{textAlign: 'center'}}>

![Security Gate Asset Rule Card](../../static/img/security-gate-custom-dialog.png "Security Gate Asset Rule Card")

</div>

<div style={{textAlign: 'center'}}>

![Asset Rule Configuration Modal](../../static/img/security-gate-batch-config.png "Asset Rule Configuration Modal")

</div>

To remove the override and return to the global rule:

1. Open the Security Gate card options menu.
2. Select the reset option.
3. Confirm the removal.

<div style={{textAlign: 'center'}}>

![Delete Asset Rule Option](../../static/img/security-gate-custom-delete.png "Delete Asset Rule Option")

</div>

<div style={{textAlign: 'center'}}>

![Delete Asset Rule Confirmation](../../static/img/security-gate-custom-delete-confirmation.png "Delete Asset Rule Confirmation")

</div>

### Pull Request Target Branches

By default, the Security Gate evaluates every pull request scanned by PR Scanning, whatever its target branch. You can limit it to the target branches that matter, such as release or production branches.

Pull requests into other branches are still scanned, and their findings are still reported on the pull request. Their check finishes as **Neutral** ("Security Gate not applied to this target branch") and does not block the merge.

Where to configure it:

* **Global rule**: in **Policies** > **Security Gate**, under **Pull requests**.
* **Asset rule**: in the asset's **Asset Rule Configuration** dialog, under the same settings.

Both screens are shown in [Global Rule Configuration](#global-rule-configuration) and [Asset Rules](#asset-rules).

In the global rule, select **Only these branches** to show the settings. With **Every branch**, the gate applies to every target branch.

* **Other branches** (**PR target branches** in the asset rule): a regular expression matched against the **whole** name of the pull request's target branch. Use `release/.*` to match `release/1.0`: `release/*` does not match it. Combine branches with `|`, for example `release/.*|hml`.
* **Default branch of the repository** (**Apply to the repository's default branch** in the asset rule): gates pull requests into the asset's default branch. It adds to the pattern: with both set, the gate applies to branches that match the pattern and to the default branch.

How the settings combine:

| Branch pattern | Default branch option | The gate applies to |
| --- | --- | --- |
| Empty | Off | Every target branch (default behavior). In the global rule, this is **Every branch** |
| `release/.*\|hml` | Off | Branches matching the pattern |
| Empty | On | The default branch only |
| `release/.*\|hml` | On | Branches matching the pattern, plus the default branch |

Points to keep in mind:

* The filter applies only to **PR Scanning**. CI/CD pipelines have [their own](#pipeline-branches), and the gate that runs after a scan ignores both.
* An asset rule replaces the global rule entirely, including these settings. An asset that already has its own rule does not inherit the global target branches.
* With the default branch option on, an asset whose default branch is not known is gated on every target branch.
* If a pull request's target branch changes, it is scanned again for the new target branch, and its check follows the new target.

### Pipeline Branches

By default, the Security Gate applies to a pipeline on any branch. To limit it in the global rule, open **Policies** > **Security Gate** and, under **Pipelines**, select **Only these branches**. The default branch and the pattern work as in [Pull Request Target Branches](#pull-request-target-branches).

On other branches, the pipeline passes with a warning. When the pipeline does not tell which branch it is building, the gate applies.

## Monitoring Security Gate in the Web Interface

The Platform is also the main place to inspect Security Gate executions after the pipeline runs.

### Execution List

Go to **CI/CD > Security Gate** to see the execution list across the company.

<div style={{textAlign: 'center'}}>

![Security Gate Executions List](../../static/img/security-gate-executions-list.png "Security Gate Executions List")

</div>

From this screen, you can:

* filter by status, asset, and execution date;
* search by execution ID or asset name;
* sort the list by ID, status, or execution time;
* save a default filter view.

### Execution Statuses

Each execution is displayed with one of these statuses:

* **Passed**: the evaluated vulnerabilities are within the configured thresholds.
* **Warning**: the configured quantity threshold was exceeded, but there are no overdue vulnerabilities according to `Max Days to Fix`.
* **Failed**: at least one vulnerability exceeded the configured aging rule or another threshold that blocks the pipeline.

### Execution Details

Click any execution to inspect the result in detail.

<div style={{textAlign: 'center'}}>

![Security Gate Execution Details](../../static/img/security-gate-execution-details.png "Security Gate Execution Details")

</div>

This view helps you confirm:

* which asset and execution time were evaluated;
* which rule type was applied:
  * `Global`
  * `Asset`
  * `Custom`
* what threshold was expected for each severity;
* how many vulnerabilities were found;
* how many were already expired based on the configured aging window;
* which recent scans provide context for the result.

## Running Security Gate in CI/CD with AST

After the policy is defined, execute Security Gate in the pipeline with Conviso AST. It is a **step of its own**, run after the scan: a `conviso ast run` reports findings and exits `0`, and this command is what decides whether the build proceeds.

The gate evaluates **one branch** — the checked-out one, or the one named with `--branch-name`. It reads a verdict and never creates an asset: when no asset matches the repository, it warns and exits `0`, so set `CONVISO_ASSET_ID` to point at the right one.

:::info Deprecated
`conviso vulnerability assert-security-rules` prints a deprecation banner and will be removed. It stays supported so a pipeline that gates on it keeps blocking while it migrates to the policy configured on the Platform.
:::

### Using Platform-based Configuration

If the policy is managed in the Platform, use:

```bash
conviso vulnerability assert-security-rules
```

This command fetches the active Security Gate rule for the asset, evaluates the vulnerabilities against it, and records the execution in the Platform.

#### Optional: export the full result as JSON

To persist the complete gate response (including all vulnerability fields returned by the API), use `--output`:

```bash
conviso vulnerability assert-security-rules --output gate-result.json
```

The JSON file contains the same payload used by the CLI, which is useful for CI artifacts, downstream automation, or debugging large SCA advisories that are summarized in the terminal output.

### Monorepos

In a [monorepo](../platform/monorepo.md), each registered folder is an asset with its own Security Gate. At the root of the repository, name the folders to evaluate:

```bash
conviso vulnerability assert-security-rules --folder services/auth --folder services/payments
```

The command prints one result for each folder:

```text
💬 Security gate by folder:
   services/auth: FAIL
   services/payments: PASS
```

If any folder fails, or if the command names no folder at the root, it exits with a non-zero status. With `--output`, the JSON file holds the overall status and a `folders` list with the result of each one. This requires Conviso AST 4.2.0 or newer.

The SAST, IaC, and secret findings in the [code outside the folders](../platform/monorepo.md#code-outside-the-folders), such as `infra/`, count in the gate of each folder. See [Security Gate in a monorepo](../platform/monorepo.md#security-gate).

### Using YAML-based Configuration

If you prefer to keep the rule in the repository, use:

```bash
conviso vulnerability assert-security-rules --rules-file 'FILE_NAME.yml'
```

This makes the pipeline apply the thresholds declared in the repository instead of the ones configured on the Platform.

## Understanding CLI Results

After running the assertion command, the pipeline receives a success or failure result. Both configuration models print the same report; the first line names which policy was applied.

### Platform-based Results

When the policy comes from the Platform, the CLI prints a severity summary for every run and, on failure, an enriched breakdown of the vulnerabilities that caused the gate to fail.

#### Success Response

If the rule is respected, the output is similar to:

```text
💬 Running security gate with platform rules...
💬 Security Gate Result for Asset: my-api (ID: 42)
   Execution Date: 2026-06-10T14:32:11Z

   Severity Summary:
   ✅ CRITICAL: 0/0
   ✅ HIGH: 2/5
   ✅ MEDIUM: 1/10
   ⚪ LOW: N/A (not configured)

✅ Security gate PASSED.
```

Each severity line shows the current count versus the configured limit. Icons reflect the backend evaluation status when available (`✅` pass, `⚠️` warning, `❌` fail).

#### Failure Response

If the rule is violated, the CLI still prints the severity summary and then lists up to **10** offending vulnerabilities inline:

```text
💬 Running security gate with platform rules...
💬 Security Gate Result for Asset: my-api (ID: 42)
   Execution Date: 2026-06-10T14:32:11Z

   Severity Summary:
   ❌ CRITICAL: 1/0
   ✅ HIGH: 2/5
   ✅ MEDIUM: 1/10
   ⚪ LOW: N/A (not configured)

🔴 Security Gate FAILED — 3 vulnerabilities exceeded threshold

┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [CRITICAL] SQL Injection                                                                         │
│ File: app/models/user.rb:42                                                                      │
│                                                                                                  │
│ Unsanitized user input is passed directly to a query.                                            │
│ CVSS: 9.1                                                                                        │
│                                                                                                  │
│ Link:                                                                                            │
│ https://app.conviso.io/spa/company/11/vulnerabilities/123?assetId=42                      │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘

💡 Full vulnerability details: re-run with --output gate-result.json
Error: Security gate FAILED. Vulnerabilities exceed configured limits.
```

For each failing vulnerability, the CLI shows:

* severity and title;
* file path and line number, when available;
* a short description summary (markdown and code blocks are stripped; long SCA advisories are truncated for readability);
* CVSS score, when available;
* a direct link to open the vulnerability in the Conviso Platform.

When more than 10 vulnerabilities caused the failure, the CLI prints how many remain and provides an `issuesUrl` link to review the full filtered list in the Platform.

Use `--output gate-result.json` to save the complete API response, including full descriptions, instead of relying only on the terminal summary. When `--output` is provided, the CLI writes the JSON file before printing the failure details and updates the hint to point to the saved path.

The command exits with a non-zero status on failure, so the pipeline should be treated as blocked.

### YAML-based Results

When you pass `--rules-file`, the report is the same as above — severity summary, failure breakdown, and `--output` — with the header naming the file the thresholds came from:

```text
💬 Running security gate with rules from security-gate.yml...
💬 Security Gate Result for Asset: my-api (ID: 42)
   Execution Date: 2026-06-10T14:32:11Z
   Branch: main

   Severity Summary:
   ✅ CRITICAL: 0/0
   ❌ HIGH: 7/2
   ✅ MEDIUM: 1/10
   ⚪ LOW: N/A (not configured)
```

Only the limits come from the file: the vulnerabilities behind the verdict are the ones the Platform's own gate counts, on the same branch and with the same statuses, so both configuration models produce comparable numbers for the same asset.

An invalid rules file is an error, not a pass — the command says what is wrong with it and exits non-zero. The same applies when the Platform cannot be reached: a verdict that could not be obtained never reads as a success.

## Programmatic Access via GraphQL

Custom integrations can trigger and inspect Security Gate runs through the `securityGateRun` query. The response includes threshold evaluation (`reason`), a link to the filtered vulnerability list (`issuesUrl`), and paginated details for vulnerabilities that caused a failure (`failingVulnerabilities`).

```graphql
query SecurityGateRun($assetId: ID!) {
  securityGateRun(assetId: $assetId) {
    status
    executionDate
    issuesUrl
    asset {
      id
      name
    }
    reason {
      critical { limit count status }
      high { limit count status }
      medium { limit count status }
      low { limit count status }
    }
    failingVulnerabilities(pagination: { page: 1, perPage: 10 }) {
      collection {
        id
        title
        description
        severity
        cvssScore
        file
        line
        platformUrl
      }
      metadata {
        totalCount
      }
    }
  }
}
```

Notes:

* `failingVulnerabilities` is populated when the gate status is `FAIL`. It lists vulnerabilities that exceeded quantity thresholds or the configured `max_days_to_fix` grace period.
* The default page size is `10`. Use `pagination` to fetch additional pages when `metadata.totalCount` is greater than `perPage`.
* `issuesUrl` opens the Platform vulnerability list with filters that match the failing severities for the evaluated asset.
* `platformUrl` on each item is a deep link to the individual vulnerability.

## Creating Security Gate Rules in YAML

Use YAML configuration when you want the policy to live in the repository as code.

:::tip
If you prefer centralized administration, use the Platform configuration instead and keep YAML out of the repository.
:::

### Basic Example

The structure is based on one or more rules:

```yml
rules:
- from: any
  severity:
    critical:
      maximum: 0
    high:
      maximum: 5
    medium:
      maximum: 0
    low:
      maximum: 0
```

This example blocks the pipeline if the evaluated asset has more than `5` high vulnerabilities from any source.

If you want to validate only selected severities, omit the ones you do not want to enforce:

```yml
rules:
- from: any
  severity:
    critical:
      maximum: 0
    high:
      maximum: 5
```

### Vulnerability Aging

You can also enforce how long vulnerabilities may remain open before they start blocking the pipeline:

```yml
rules:
- from: any
  severity:
    critical:
      maximum: 0
    high:
      maximum: 0
      max_days_to_fix: 10
    medium:
      maximum: 1
      max_days_to_fix: 30
    low:
      maximum: 5
      max_days_to_fix: 90
```

Interpretation:

* `critical` blocks immediately if at least one matching vulnerability exists;
* `high` blocks when a high vulnerability remains open for more than `10` days;
* `medium` allows one open finding, but blocks when there are more than that and they exceed `30` days;
* `low` allows up to five open findings before the configured aging condition becomes blocking.

## Recommended Approach

For most teams, the most practical model is:

1. manage the rule in the Platform;
2. use asset overrides only when justified;
3. run `conviso vulnerability assert-security-rules` in CI/CD;
4. on failure, review the inline vulnerability details in the pipeline log or export the full result with `--output`;
5. investigate results in the web interface when you need the complete history or more than the first 10 failing vulnerabilities.

Use YAML rules when policy-as-code inside the repository is a stronger requirement than centralized administration.

## Support

If you have any questions or need help using Conviso AST, please don't hesitate to contact our [support team](mailto:support@conviso.io).
