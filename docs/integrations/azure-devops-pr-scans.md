---
id: azure-devops-pr-scans
title: Azure DevOps PR Scans
sidebar_label: PR Scans
description: Enable automated security scanning for Azure DevOps Pull Requests with diff-based analysis.
keywords: [Azure DevOps, PR Scans, Pull Request, SAST, Application Lifecycle Management]
---

# Azure DevOps PR Scans

The Conviso Platform **PR Scans** for Azure DevOps provide automated security feedback directly in Pull Requests.

When a developer creates or updates a PR, the platform detects the event and runs a scan focused on the PR context, then publishes status and findings back to the PR timeline.

## Key Benefits

- **Native PR feedback:** Security status is posted in Azure DevOps PR checks.
- **Automated execution:** No manual trigger is required for each PR update.
- **Developer-friendly output:** Findings are summarized as a PR comment with severity and code context.
- **Fast remediation loop:** New commits in the same PR trigger a new scan cycle.

---

## Prerequisites

Before enabling PR Scans, ensure that:

1. The **[Azure DevOps connection](./azure-devops.md)** that owns the repositories is already configured and connected. A company has one connection per Microsoft Entra tenant, and PR scans are turned on for each connection.
2. Repositories are imported and mapped as assets.
3. You have permission to edit integration and scan settings in Conviso Platform.
4. The identity that connected that connection (the Microsoft account, or the [service principal](./azure-devops-service-principal.md)'s application) has **Edit subscriptions** and **View subscriptions** on each Azure DevOps **project** you scan. Conviso registers Service Hooks on the project to receive pull request events. Accepting the Microsoft OAuth consent screen does **not** grant this. By default only **Project Administrators** have it. See **[Service hook permissions](./azure-devops.md#service-hook-permissions)**.

---

## Enabling PR Scans

### Step 1 - Open the Azure DevOps setup

1. Go to **DevSecOps → Scan Setup** in Conviso Platform.
2. Click the row of the Azure DevOps connection that owns the repositories, or click **New setup** and choose that connection if it has no setup yet. A connection is named by its first organization, for example `fabrikam +2`. See [Scan Setup](../security-scans/scan-setup.md).

With connections in more than one tenant, repeat these steps for each connection whose pull requests you want scanned.

### Step 2 - Turn on PR Scans

1. Turn **Conviso PR Scans** **On**: in a new setup, at the **PR Scans** step; on the setup page, with the switch of the **Conviso PR Scans** card.
2. Optionally, set **Target branches** to limit the scan to pull requests into the branches it matches. Left empty, it uses the branches that run the AST.

### Step 3 - Validate Repository Mapping

Ensure the target repositories are present and enabled in the setup's **Repositories** card.  
PR scans only run for repositories of that connection.

:::info
Turning **Conviso PR Scans** on does not register Azure Service Hooks. Those are created when the connection can edit subscriptions on the project. If the connecting user lacks that permission, the toggle stays on in Conviso and Azure never notifies the platform.

After hooks exist, changes take effect for new PRs and new commits pushed to existing PRs.
:::

---

## Developer Workflow

### 1. Trigger

A scan is triggered when:

- A Pull Request is created.
- New commits are pushed to an open Pull Request.

### 2. Status Check

Conviso posts a PR status in Azure DevOps while the scan is running (`pending`) and updates it when processing finishes.

In a [monorepo](../platform/monorepo.md#pull-request-scans), there is still one status for each PR:

{/* monorepo-pr-scans off: start */}

- While PR scans of monorepos are off for your company, the PR is not scanned. The status says so and does not block the merge.

{/* monorepo-pr-scans off: end */}

{/* monorepo-pr-scans on: start */}

- When they are on, the status shows the worst result among the folders that the PR affects.

{/* monorepo-pr-scans on: end */}

### 3. Findings Comment

After completion, Conviso updates a PR comment with:

- Severity summary (Critical, High, Medium, Low).
- Vulnerability details with file and line context.
- Guidance for remediation.

### 4. Re-scan Cycle

If the developer pushes a fix, the PR is scanned again and the status/comment are updated.

---

## PR Scans vs AST Orchestrator

Conviso offers two complementary Azure DevOps security flows:

| Feature | PR Scans | AST Orchestrator |
| :-- | :-- | :-- |
| Primary goal | Fast PR feedback | Merge/branch pipeline execution |
| Trigger source | PR create/update events | Pipeline configuration on Azure DevOps |
| Typical scope | Pull Request context | Configurable by pipeline strategy |
| Setup effort | Low (switch in Scan Setup) | Requires orchestrator pipeline setup |

For orchestrator setup, see **[Azure DevOps AST Orchestrator](./azure-devops-ast-orchestrator.md)**.

---

## Troubleshooting

### PR scan did not trigger

Check:

1. **Conviso PR Scans** is on in the setup of the Azure DevOps connection that owns the repository, and **Target branches** matches the PR's target branch. Each connection has its own switch.
2. The repository is authorized/imported in that connection.
3. The account that connected it has **Edit subscriptions** on that Azure **project**, and **Project settings** → **Service hooks** shows a Web Hook whose URL contains `/callback/azure-devops`. If assets imported but this list is empty, grant the permission and re-register hooks — see **[Service hook permissions](./azure-devops.md#service-hook-permissions)**.
4. The PR event reached the platform and worker processing completed.

### Status or comment not updated

Check:

1. The connection's credentials and permissions are still valid: use **Check connection** on its page.
2. The repository remains enabled in the setup's **Repositories** card.
3. There were no processing errors in background workers.

---

## Support

If PR scans are not triggering or results look inconsistent, contact Conviso support with:

- Integration ID, and the **Tenant** of the connection as the **Azure DevOps** page lists it
- Repository full name
- Pull Request number
- Approximate event timestamp
