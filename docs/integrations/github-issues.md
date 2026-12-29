---
id: github-issues
title: GitHub Issues
sidebar_label: GitHub Issues
description: Connect GitHub Issues to Conviso Platform to send vulnerabilities and project requirements as issues in your repositories, add them to a GitHub Project, and receive status changes back.
keywords: [GitHub Issues, GitHub, Defect Tracker, Requirements Sync, GitHub App, GitHub Projects, Sub-issues, Webhook]
---

:::note
First time using GitHub Issues? See the [GitHub Issues documentation](https://docs.github.com/en/issues).
:::

## Introduction

The GitHub Issues integration turns Conviso Platform findings into issues in your GitHub repositories. It covers both:

- **Vulnerabilities** — an issue per vulnerability, in the repository you choose for each asset.
- **Requirements Sync** — the project, its requirements and their activities as issues nested with GitHub sub-issues, or one issue per activity. See [Requirements Sync](./requirements-defect-tracker.md) for the shared model.

Both run over the same connection, and each is configured on its own tab of the integration screen. You can set up one, the other, or both. Issues can also be added to a **GitHub Project** of your organization, so they show up on your board.

Status changes flow both ways: Conviso Platform moves the issue when a vulnerability or an activity changes, and a change made on GitHub comes back to Conviso Platform.

:::note This is not the GitHub repository integration
The [GitHub](./github.md) integration imports repositories as assets and runs scans. GitHub Issues is a separate integration, with a GitHub App of its own that asks only for what a defect tracker needs. You can use either one, or both.
:::

## Prerequisites

1. A GitHub organization, or a personal account. [GitHub Projects](#add-issues-to-a-github-project) are available only for organizations.
2. Permission to install GitHub Apps on that account: an organization owner, or someone the owners allowed to manage GitHub Apps.
3. Private or internal repositories with **Issues** turned on. Public repositories are refused: an open vulnerability there would be visible to anyone.

The **Conviso Defect Tracker** GitHub App asks for:

| Permission | Access | Why |
|---|---|---|
| Repository › Issues | Read and write | Create issues, set their status and labels, add comments and sub-issues. |
| Repository › Metadata | Read | List the repositories the App is installed on. |
| Organization › Projects | Read and write | List the organization's Projects and add issues to the one you choose. |

It subscribes to the **Issues** event only, which is how status changes made on GitHub reach Conviso Platform.

## Connect GitHub Issues

1. In the left menu, open **Developer Hub › Integrations**.
2. Open the **Defect Tracker** tab and click **Connect** on the **GitHub Issues** card.
3. Click **Install the GitHub App**. GitHub opens the installation page of the App.
4. Choose the organization, and either **All repositories** or the repositories Conviso Platform may create issues in.
5. Click **Install**. GitHub sends you back to Conviso Platform and asks you to confirm your access to that installation.

Conviso Platform checks that your GitHub user can access the installation before connecting it, so an installation cannot be connected from someone else's link. Credentials are held by the authorization service and are never stored by Conviso Platform; the platform keeps only a reference to the connection.

Once connected, the integration screen shows two tabs: **Vulnerabilities** and **Requirements**.

![GitHub Issues integration screen with the Vulnerabilities and Requirements tabs](../../static/img/screenshots/github-issues-integration-20261229-124207.png "The integration screen once connected. Recent deliveries shows the integration log, and Reconnect installs the App again.")

:::tip Adding repositories later
The repository lists show only the repositories the App is installed on. To add one, change the App's installation on GitHub (your organization's **Settings › GitHub Apps › Conviso Defect Tracker › Configure**). It appears in Conviso Platform the next time the list loads.
:::

## Configure vulnerabilities

On the **Vulnerabilities** tab, click **Add configuration**:

| Field | Meaning |
|---|---|
| Default configuration | Catches every asset without a configuration of its own. One per integration. |
| Assets | Which assets this configuration covers, when it is not the default. A repository asset can be narrowed to some of its branches. |
| Repository | The repository that receives the issues. Public repositories are listed but locked, with the reason. |
| GitHub Project | Optional. The organization Project the new issues are added to. See [Add issues to a GitHub Project](#add-issues-to-a-github-project). |
| Status Mapping | Which GitHub issue status each Conviso Platform vulnerability status corresponds to. |

Only the **Identified** status is required in the mapping. A vulnerability is born `identified`, so without that row no issue is ever created.

![Add configuration dialog with the repository, the GitHub Project and the status mapping](../../static/img/screenshots/github-issues-vulnerability-configuration-20261229-124312.png "A default configuration: the repository, an optional GitHub Project, and the mapping suggested from the repository's issue statuses.")

### Status mapping

The statuses offered are the repository's own [issue statuses](https://docs.github.com/en/issues), such as *Todo*, *In progress*, *In review*, *Done* and *Not planned*, and the mapping comes pre-filled with a suggestion you can change.

A repository without issue statuses offers the states GitHub always has instead: **Open**, **Closed as completed** and **Closed as not planned**.

Changing the repository clears the mapping and the GitHub Project: statuses belong to a repository, and a Project to an organization.

### What the issue contains

| Part | Content |
|---|---|
| Title | The vulnerability's title. |
| Body | ID, type, category, asset, severity, description, impact, steps to reproduce and solution, with code, requests and responses in code blocks, and a link back to the vulnerability in Conviso Platform. |
| Label | The vulnerability severity, such as `severity:high`. When the severity changes, the label is swapped. Only that label is touched: labels your team adds stay. |
| Status | The one mapped to the vulnerability's status. |

![A vulnerability issue created by the integration, with its severity label and its GitHub Project](../../static/img/screenshots/github-issues-vulnerability-issue-20261229-124718.png "A vulnerability issue: its status, the severity label, the body with the vulnerability's details, and the GitHub Project it was added to.")

GitHub refuses an issue body over 65,536 characters. When a vulnerability's code, request or response would go past it, those blocks are shortened with a note saying how much was left out, and the full content stays in Conviso Platform. The link back is always kept.

### When a mapped status no longer exists

Issue statuses can be renamed or removed on GitHub. When a mapped status disappears, Conviso Platform **does not pick another one for you**: the issue is not created or not moved, the reason goes to **Recent deliveries**, and the integration screen shows a warning naming the configuration and the missing status.

Edit the configuration and save a mapping that matches the repository again. The warning goes away, and the affected vulnerabilities are sent on their next status change, or right away with **Sync with defect tracker** on the vulnerability.

## Add issues to a GitHub Project

A configuration can name a Project of the organization that owns the repository. Projects linked to the repository are listed first.

- Only issues **created** after you choose a Project are added to it. Existing issues stay where they are.
- The issue's status stays on the issue. Conviso Platform never changes a column or a field of the Project, so your board automations keep working.
- Projects are not available for repositories of a personal account: GitHub grants an App no Projects permission there, and the field explains why it is disabled.
- A closed Project, or one the App can no longer reach, is refused when the configuration is saved, with the reason.

## Configure Requirements Sync

On the **Requirements** tab, click **Add configuration** and follow the wizard.

### Step 1 — Project, repository and structure

Choose which Conviso Platform projects to send, the repository that receives the issues, an optional GitHub Project, and the **structure**:

| Structure | What GitHub receives |
|---|---|
| **Nested** | An issue for the Conviso Platform project, an issue per requirement as its [sub-issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues), and an issue per activity as a sub-issue of its requirement. |
| **Flat** | One issue per activity, carrying its requirement and project as context. |

Projects already synced with this integration are not listed: a project can only have one configuration per tracker.

![Requirements configuration wizard, first step, with the project, the repository, the GitHub Project and the nested structure](../../static/img/screenshots/github-issues-requirements-structure-20261229-124249.png "The first step of the requirements wizard, in nested structure.")

In nested structure, when a GitHub Project is chosen, every issue of the tree is added to it — not only the top one. GitHub adds a sub-issue to its parent's Project only through the Project's *Auto-add sub-issues* workflow, which your team may have turned off.

![A Conviso project issue with its requirements as sub-issues, and the activities of one requirement under it](../../static/img/screenshots/github-issues-sub-issues-20261229-124801.png "Nested structure on GitHub: the project issue, a requirement as its sub-issue, and that requirement's activities under it.")

:::caution 100 sub-issues per issue
GitHub accepts at most 100 sub-issues under one issue. A project with more than 100 requirements, or a requirement with more than 100 activities, still gets every issue created and added to the Project, but the ones past the limit stay outside the hierarchy. **Recent deliveries** says which, and why.
:::

### Step 2 and 3 — Status mappings

In **nested** structure you map two levels:

- **Project issue status** — the status of the issue that stands for the Conviso Platform project.
- **Activity issue status** — the status of each activity's issue.

In **flat** structure only the activity level is mapped, because the project has no issue.

:::note Why there is no requirement mapping
A requirement has no status of its own in Conviso Platform: it is derived from its activities. The requirement's issue still moves — Conviso Platform works its status out from the activities under it and reuses their mapping.
:::

### What GitHub receives in flat structure

A flat activity issue carries its context in the body:

```
<the activity's detail>

Reference: <the activity's reference>

Requirement: <requirement name> — <link to the platform>

Project: <project name> — <link to the platform>
```

## Receiving status changes from GitHub

Status changes come back through the **GitHub App's own webhook**. There is nothing to create per repository or per configuration: installing the App is enough.

Deliveries are authenticated by signature, verified against the raw request body before the event is accepted.

When a delivery is processed, Conviso Platform reads the issue's **current** status from GitHub instead of trusting the one in the delivery. GitHub does not guarantee the order of its deliveries, so a late one would otherwise undo a newer change. A redelivery, from GitHub's **Redeliver** button, is safe for the same reason.

Changes made by Conviso Platform itself come back as deliveries too, and are ignored.

:::caution Conviso Platform does not close vulnerabilities from GitHub
Moving an issue to the status mapped to **Fixed** does not fix the vulnerability: in Conviso Platform a vulnerability is fixed only when a new scan of the asset no longer finds it, or after a validated retest.

When this happens, Conviso Platform moves the issue back to the status mapped to the vulnerability's current status and comments once on the issue explaining why, with a link to the vulnerability.
:::

![Comment the integration leaves on an issue moved to a fixed status](../../static/img/screenshots/github-issues-refusal-comment-20261229-124726.png "The comment left on the issue when a fixed status is refused.")

### Verify it works

1. Move an issue Conviso Platform created to another status.
2. Open the corresponding vulnerability or activity in Conviso Platform and confirm the status changed.
3. If it did not, open **Recent deliveries** on the integration screen. It is the integration log: what Conviso Platform sent, and the status events of linked issues it processed — applied, skipped, or refused, with the reason. Deliveries dropped before that, such as changes made by Conviso Platform itself or events of issues it did not create, are not listed.

## Rate limits and large batches

GitHub limits how fast an App can create content. Conviso Platform paces every write — issues, status changes, labels, comments, sub-issues and Project items — under that limit, at most **450 writes per hour** and **70 per minute** for each GitHub App installation. Vulnerabilities and requirements of the same installation share that budget.

What goes past the budget is not lost: it is queued and sent in order as the budget allows. While a queue exists, the integration screen shows about how many updates are still waiting and when sending should finish. Nothing needs to be done; the notice goes away when the queue is over.

The first sync of a large project, or many new vulnerabilities at once, can therefore take hours to reach GitHub in full.

## Remove the integration

**Remove integration**, at the bottom of the integration screen, disconnects GitHub Issues and deletes its vulnerability and requirement configurations. Issues already created stay on GitHub.

The GitHub App stays installed on your organization. To remove it, uninstall it on GitHub: your organization's **Settings › GitHub Apps › Conviso Defect Tracker › Uninstall**.

## Troubleshooting

| Symptom | Cause |
|---|---|
| A repository is missing from the list | The App is not installed on it. Add the repository to the App's installation on GitHub. |
| A repository is listed but cannot be chosen | It is public. Choose a private or internal repository. |
| Sending is refused with *Issues are turned off in this repository* | Issues are disabled in the repository's settings on GitHub. Turn them on, or choose another repository. |
| Sending is refused with *This repository is archived* | An archived repository cannot receive issues. Unarchive it, or choose another repository. |
| Sending is refused with *The GitHub Issues App cannot reach this repository* | The repository left the App's installation, or the App was uninstalled. Add the repository back, or install the App again. |
| The GitHub Project field is disabled | The repository belongs to a personal account. GitHub offers Projects only to organizations. |
| *This Project is no longer available* on the configuration | The Project was closed or deleted, or the App lost access to it. Choose another Project or clear the field. |
| A warning says the status mapping is out of date | A mapped issue status no longer exists in the repository. Edit the configuration and save the mapping again. |
| A vulnerability or activity does not change when the issue moves | The GitHub status is not mapped. **Recent deliveries** names the status that arrived. |
| An issue moved to the status mapped to *Fixed* came back with a comment | Expected: a vulnerability is fixed only by a new scan or a validated retest. See [Receiving status changes from GitHub](#receiving-status-changes-from-github). |
| Some requirement issues are not sub-issues of their parent | The parent already has GitHub's maximum of 100 sub-issues. **Recent deliveries** names them. |
| Updates take a while to reach GitHub | The sending queue is pacing writes under GitHub's limit. The integration screen shows how many are waiting and the estimated finish. |

## Support

If you have questions or need help configuring this integration, contact the Conviso support team.
