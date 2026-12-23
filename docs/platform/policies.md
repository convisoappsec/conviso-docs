---
id: policies
title: Policies
sidebar_label: Policies
description: Set your company's policies in Conviso Platform - Security Gate, denied licenses and packages, remediation SLA, risk score, Auto-fix and risk acceptance expiry.
keywords: [Policies, Conviso Platform, security gate, license policy, package policy, remediation SLA, risk score, auto-fix, risk acceptance]
image: '/static/img/securityfeedseo.png'

---
## Introduction

**Policies** holds the rules that apply to your whole company: what blocks your code, how long a vulnerability can stay open, and what is fixed or accepted. Each policy is opened, edited and saved on its own.

## Prerequisites

* You are a **company administrator**. The page is not shown to other users.
* Your plan includes the policy. A policy that your plan does not include is not listed.

## Open a Policy

1. In the side menu, open **Risks** and click **Policies**.
2. In the list on the left, click the policy. It opens on the right.

![The Policies page with the list of policies on the left and the Security Gate open on the right](../../static/img/screenshots/policies-security-gate-20261222-144656.png "The list shows which policies are on. The Security Gate is open beside it.")

The **On** or **Off** badge beside each name tells whether the policy is in effect. It follows what is saved, not the changes you are still making.

| Policy | What it sets |
| --- | --- |
| [Security Gate](#security-gate) | When open vulnerabilities block a pull request or a pipeline |
| [License policy](#license-policy) | The dependency licenses your company does not allow |
| [Package policy](#package-policy) | The dependencies your company does not allow |
| [Vulnerability remediation SLA](#vulnerability-remediation-sla) | The days to fix a vulnerability |
| [Risk score policies](#risk-score-policies) | The risk parameters that assets receive from their tags |
| [Auto-fix](#auto-fix) | The issues that go to the Auto-fix queue on their own |
| [Risk acceptance expiry](#risk-acceptance-expiry) | What happens to a vulnerability when its risk acceptance expires |

Each policy has its own address, so you can copy it from the browser and share it with another administrator.

## Save Your Changes

1. Change the policy.
2. Click **Save changes**, at the top of the policy. To go back to what was saved, click **Discard changes**.

A message confirms which policy was saved. Saving one policy does not change the others.

If you leave a policy with unsaved changes, the platform asks before it discards them.

:::note
**Risk score policies** has no **Save changes** button: each policy in it is created, edited and deleted on its own.
:::

## Security Gate

Sets how many open vulnerabilities of each severity are allowed, and which pull requests and pipelines the rule applies to. This is the **global rule**: a repository can have its own, which replaces this one.

The **What happens** column describes the effect of each limit, such as *Warns above 5, blocks after 30 days*.

For each field, and for the rules of a repository, see [Configuring Security Gate in the Platform](../security-scans/security-gate.md#configuring-security-gate-in-the-platform).

## License Policy

Compares the license of each dependency with a list of licenses your company does not allow. An asset can have its own rule.

1. Turn on **Check licenses**.
2. Under **Denied licenses**, search and select the licenses. **All GPL**, **All AGPL** and **All LGPL** add every license of that family.
3. Under **What the scan does**, choose what happens in each case:
   * **When a denied license is found**: only flag it in the SBOM, or block the pipeline.
   * **When the license is unknown**: allow it, only flag it in the SBOM, or block the pipeline.
   * **When the licenses cannot be checked**: continue the scan, or block the pipeline.
4. Click **Save changes**.

![License policy turned on, with three denied licenses and the action for each case](../../static/img/screenshots/policies-license-policy-20261222-144656.png "License policy blocking the pipeline when a denied license is found.")

A pipeline blocked by a denied license ends with code `10`. One blocked because the licenses could not be checked ends with code `11`.

Points to keep in mind:

* A dependency offered under a choice of licenses passes when one of them is allowed. A Go module is bound by all of its licenses.
* Development dependencies and build tools are not checked.
* Pull request scans run by Conviso do not check licenses.

## Package Policy

Blocks the scan when it finds a dependency your company does not allow. An asset can have its own rule.

1. Turn on **Block denied packages**.
2. Under **Denied packages**, search the SBOM inventory and select the package. To add one that is not in the inventory, paste its Package URL, such as `pkg:npm/event-stream@3.3.6`, and press **Enter**.
3. Click **Save changes**.

![Package policy turned on, with one package denied in a single version and another in all versions](../../static/img/screenshots/policies-package-policy-20261222-144656.png "Package policy with two denied packages: one version of the first, and every version of the second.")

Without a version, every version of the package is denied. A scan that finds a denied package ends with code `10`.

Pull request scans run by Conviso do not check denied packages.

## Vulnerability Remediation SLA

Sets the days to fix a vulnerability, by its severity and the business impact of the asset. Leave a field empty to set no deadline for that combination.

![Vulnerability remediation SLA with the days to fix for each severity and business impact](../../static/img/screenshots/policies-vulnerability-sla-20261222-144656.png "Days to fix for each severity, by the business impact of the asset.")

Changing the days requires the **Manage SLA** permission. Without it, the fields are read-only.

To learn how the deadline is calculated, see [Remediation SLA](../vulnerability-management/remediation-sla.md).

## Risk Score Policies

Fill in the **Business Impact**, **Attack Surface** and **Data Classification** of your assets from their tags. These parameters are used in the [Risk Score](risk-score.md).

1. Click **New policy**.
2. Enter a name and select the **tags**. The policy applies to any asset with at least one of them.
3. Under **Applied parameters**, set only the ones you want to overwrite. The ones left empty stay as they are on the asset.
4. Click **Save**.

![Risk score policies with two active policies and an inactive one](../../static/img/screenshots/policies-risk-score-20261222-144656.png "Each policy lists its tags and the parameters it applies. An inactive policy applies nothing.")

Points to keep in mind:

* Each tag can belong to only one policy.
* When the tags of an asset match more than one policy, the platform asks which one to apply. Without a choice, the first active policy by name applies.
* Deleting a policy does not change the assets that already received its parameters. They are evaluated again the next time their tags change.

## Auto-fix

Sends SAST and SCA issues to the [Autofix](../ai-capabilities/autofix.md) queue without anyone having to send them. It requires an active **GitHub** integration.

1. Turn on **Queue eligible issues automatically**.
2. Under **Repositories**, turn on the ones you want. Use **Turn all on** to reach every repository, or search first to reach only the ones found.
3. Under **Severities queued**, select the severities of each repository. A repository starts with all four.
4. Click **Save changes**.

![Auto-fix turned on, with the severities queued for each repository](../../static/img/screenshots/policies-auto-fix-20261222-144656.png "Auto-fix turned on for some repositories, each with its own severities.")

The **All repositories turned on** row changes a severity in all of them at once. An outlined severity is selected in only some of them.

When the policy is off, issues go to Autofix only when someone sends them.

## Risk Acceptance Expiry

Sets what happens to a vulnerability when its risk acceptance expires. It can leave **Risk Accepted** on its own and go to **Identified**, **In Progress** or **Awaiting Validation**, keeping its SLA deadline or starting it over. It is off by default.

![Risk acceptance expiry turned on, with Identified and the original deadline selected](../../static/img/screenshots/policies-risk-acceptance-expiry-20261222-144656.png "Choosing where the vulnerability goes, and what happens to its SLA, when the acceptance expires.")

For the steps and the acceptances it covers, see [When a Risk Acceptance Expires](../vulnerability-management/workflow-status.md#when-a-risk-acceptance-expires).

## Policies That Moved to Settings

These are no longer in **Policies**. To change them, click the **Settings** icon in the top bar and look under **Vulnerabilities**:

| Looking for | Open in Settings |
| --- | --- |
| Creating issues in your defect tracker from vulnerabilities | **Defect tracker** |
| Creating scan findings already as **Identified** | **Scan findings** |
| Reviewing vulnerabilities with the AI agent for false positives | **False positive analysis** |

For how these statuses behave, see [Workflow Status](../vulnerability-management/workflow-status.md).

## Troubleshooting

* **A policy is not in the list:** your plan does not include it, or it [moved to Settings](#policies-that-moved-to-settings).
* **A policy shows "Not loaded":** open it and click **Try again**. The other policies keep working.
* **Save changes does not save the Security Gate:** with **Only these branches** selected, turn on the default branch or enter a pattern.
* **Auto-fix cannot be turned on:** connect the [GitHub integration](../integrations/github.md) first.

## Support

Should you have any questions or require assistance while using the Conviso Platform, feel free to reach out to our dedicated support team.
