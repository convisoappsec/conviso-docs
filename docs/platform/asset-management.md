---
id: asset-management
title: Asset Management
sidebar_label: Asset Management
description: Find, create and manage the assets of your company in Conviso Platform, from repositories and their branches to FQDNs, APIs, hosts, networks and cloud resources.
keywords: [Asset Management, Conviso Platform, assets, repositories, branches, default branch, multibranch, FQDN, API, hosts, networks, cloud, risk score]
image: '/static/img/securityfeedseo.png'

---
## Introduction

An asset is something your company wants to protect, such as a repository, a domain or a server. Vulnerabilities, scans and the [risk score](./risk-score.md) belong to an asset.

To see your assets, go to **Inventory > Assets**.

## Asset types

| Type | What it is | Where it comes from |
| :--- | :--- | :--- |
| **Repository** | A source code repository, with its branches. In a [monorepo](./monorepo.md), one folder of the repository. | You, a pipeline or a scanner |
| **FQDN** | A domain or subdomain, such as `app.example.com`. | You or an integration |
| **API** | An API, linked to its FQDN when it has one. | An integration or API discovery |
| **Host** | A server, by its IP address. | You or an integration |
| **Network** | A block or range of IP addresses. | You or an integration |
| **Cloud** | A resource of your cloud account. | The cloud integration |

The types you see depend on your plan. SSL/TLS certificates have their own page, in **Inventory > Certificates**. See [SSL Certificates](./ssl-certificates/ssl-certificates.md).

## The asset list

One list shows the assets of every type.

![The asset list, with a repository opened to show its other branches](../../static/img/platform/asset-management-list.png "The asset list.")

| Column | What it shows |
| :--- | :--- |
| **Name** | The name and the type of the asset. |
| **Location** | Where the asset is: the default branch and the URL of a repository, the URL of an FQDN, the FQDN of an API, the network of a host, or the service of a cloud resource. |
| **Risk** | The risk score, from 0 to 100, and its last change. |
| **Open Vulnerabilities** | The open vulnerabilities by severity. |
| **Coverage** | How many of the test types that count for the asset are covered by a scan. Hover over it to see which ones. A repository counts SAST and SCA. |
| **Integrations** | The defect trackers connected to the asset. |

The list also has the **ID**, **Assignees**, **Tags** and **Last Updated** columns. To hide, reorder or resize columns, click **⋮** and then **Columns**.

The list starts with the highest risk. To change the order, click the **ID**, **Name**, **Risk** or **Last Updated** column. The **Risk** column can also sort by business impact.

Click an asset to open it in a side panel. The arrows of the panel go to the next asset, and **Open in full page** opens its page.

For a repository, **Risk** and **Open Vulnerabilities** are those of the [default branch](#setting-the-branch-that-represents-production). When the repository has more branches, click the branch in **Location** to see them.

### Search and filter

Search by ID or name, or use the quick filters: **Type**, **Compromised environment** and **Risk changed (7 days)**.

For more filters, click **Filters**. The list changes as you choose. To use the same filters again, click the bookmark icon and save them.

![The Filters panel of the asset list](../../static/img/platform/asset-management-filters.png "The Filters panel.")

Two filters work in a way you may not expect:

- **Status** starts as **Active**, so archived assets are hidden. Choose **Archived** or **All** to see them.
- **Branches** does not change which repositories are listed. It only changes the branches you see when you open a row. To list only the repositories that have a branch, click **Advanced filters**, open the **Advanced** tab and add a rule on **Branch**.

### Export the list {#export-asset-information}

1. Click **⋮** and then **Export to CSV**.
2. Click **Generate CSV**.

You need the **Export CSV** permission for assets. You get the file by email and in the notification center. The link works for 1 hour. The file has all the active assets you have access to.

## Create an asset {#creating-assets}

You need the **Create** permission for assets. Assets also count toward the limit of your plan.

Pipelines and scanners can create repositories for you. See [Conviso AST](../security-scans/conviso-ast/conviso-ast.md) and [Integrations](../integrations/integrations_intro.md). In a monorepo, a scan does not create the assets: [register the folders](./monorepo.md#register-the-folders) first.

To create an asset by hand, click **New** and choose the type. You cannot create APIs and cloud resources by hand.

Fill in **Business Impact**, **Data Classification** and **Attack Surface** whenever you can. The risk score needs them.

### Repository {#registering-a-repository}

1. Click **New** and then **Repository**.
2. In **Repository URL**, enter the address you use to clone it, such as `https://github.com/acme/shop`.
3. Check the **Asset Name**. The Platform suggests one from the URL, and you can change it.
4. If the form asks **What becomes an asset?**, choose **The whole repository**. For the other option, see [Set up a monorepo](./monorepo.md#register-the-folders).
5. Fill in the other fields and save.

The repository starts with one branch, `main`. If your production branch has another name, [rename it](#the-branches-tab) before the first scan.

:::caution Do not copy the URL from the address bar
An address such as `https://github.com/acme/shop/tree/main` points to a page, not to the repository. Your scans would never reach that asset. If the suggested name is not `organization/repository`, check the URL.
:::

Use the same URL in the Platform, in your pipelines and in your scanners. Two different addresses for the same code, such as the HTTPS and the SSH addresses of Azure DevOps, can become two repositories.

If the repository is not created, search the list for its name. Outside a [monorepo](./monorepo.md), your company can have only one repository for each URL.

### FQDN

1. Click **New** and then **FQDN**.
2. Enter the **Asset Name** and the **Domain URL**, such as `https://app.example.com`.
3. Fill in the other fields and save.

### Hosts and networks

You can create many hosts and networks at once.

1. Click **New** and then **Host**.
2. In **IPs, CIDR blocks and ranges**, paste the addresses, such as `203.0.113.10`, `10.0.0.0/24` or `192.168.1.10-192.168.1.50`. Separate them with new lines, commas or spaces.
3. If part of a network must stay out of tests, add it to **Exclusions**.
4. If you use the same addresses in more than one place, enter a **Network zone**. The same address in another zone is another host.
5. To also have one asset for each address of a network, select **Also create a host for each address**. It works for networks of up to 256 addresses.
6. Check the preview and create the assets.

One address becomes a host, and a block or a range becomes a network. If you leave **Attack Surface** empty, public addresses are set as internet-facing and private ones as internal.

A field takes up to 1,000 entries, and a network up to 65,536 addresses. Domain names are not accepted here: create an [FQDN](#fqdn) for them.

The assets are created in the background. If it stops halfway, paste the same list again. Addresses that already exist are skipped.

## Inside an asset

![The page of a repository, open on the Details tab](../../static/img/platform/asset-management-details.png "The page of a repository.")

| Tab | What it has | Shown for |
| :--- | :--- | :--- |
| **Details** | Risk score, vulnerabilities, assigned users and teams, projects, integrations, scanners, SBOM and tags. | All types |
| **Branches** | The branches and their open vulnerabilities. See [Branches](#branches). | Repositories |
| **Scans** | The scan settings and the last scan. See [Scan Setup](../security-scans/scan-setup.md). | Repositories and FQDNs |
| **Pull Requests** | The scans of pull requests. See [Pull Request Scanning](../security-scans/pull-requests/pull-requests.md). | Repositories |
| **Security Gate** | The rules and the results of the gate. See [Security Gate](../security-scans/security-gate.md). | Repositories |
| **Compliance Policy** | The licenses and packages that the repository cannot use. | Repositories |
| **APIs** | The APIs of the domain. | FQDNs |
| **Certificates** | The certificates of the domain. | FQDNs |

Some tabs depend on your plan and on your permissions. APIs, cloud resources, hosts and networks have only the details. The page of a network also lists its hosts.

### Scanners and defect trackers {#scanner-sync-status-per-branch}

<a id="importing-projects-from-a-scanner-integration"></a>
<a id="defect-trackers"></a>

In **Details**, click **Show Syncs** to see the last synchronization of each scanner. In a repository, each branch has its own line.

To choose the repository and the branch of a scanner project, see the page of the scanner, such as [Checkmarx](../integrations/checkmarx.md#importing-assets) or [Snyk](../integrations/snyk.md#importing-projects-from-snyk). To send the vulnerabilities of some branches to a defect tracker, see the page of the tracker, such as [Jira](../integrations/jira.md#configure-the-integration-between-conviso-platform-and-jira).

## Branches

A repository is one asset, and its branches are inside it. Each branch has its own vulnerabilities and scans.

![The Branches tab of a repository](../../static/img/platform/asset-management-branches.png "The Branches tab.")

### The default branch {#setting-the-branch-that-represents-production}

The risk score of a repository follows its default branch. Set as default the branch that you run in production.

<a id="setting-the-default-branch"></a>

1. Open the repository and go to **Branches**.
2. In the menu of the branch, click **Set as default**.
3. Enter the reason and confirm.

The risk score is calculated again, so it can change even if your code did not. The new score can take a few minutes.

### Add, rename or delete a branch {#the-branches-tab}

<a id="renaming-a-branch"></a>
<a id="deleting-a-branch"></a>
<a id="the-access-you-need"></a>

A branch is added the first time a scan reports it. You can also change the branches by hand. You need the **Edit** permission for assets, and the asset cannot be archived.

| To | Do this | Good to know |
| :--- | :--- | :--- |
| Add a branch | Click **New Branch**. | Names are case-sensitive: `main` and `Main` are two branches. |
| Rename a branch | In the menu of the branch, click **Rename branch**. | Only for a branch that has no scans yet, and for the `main` branch the Platform created. |
| Delete a branch | In the menu of the branch, click **Delete branch**. | You cannot delete the default branch. |

:::danger
Deleting a branch also deletes its vulnerabilities and scans. You cannot undo it.
:::

### Vulnerabilities by branch

The same problem in two branches is two vulnerabilities, each one with its own status. When you fix it in one branch, the other stays open until a scan of that branch finds it fixed.

<a id="false-positives-across-branches"></a>

You can apply a false positive to all the branches at once. See [False Positives Across Branches](../vulnerability-management/workflow-status.md#false-positives-across-branches).

In the [vulnerability list](./vulnerabilities.md):

- To see the branch of each vulnerability, show the **Branch** column. It is hidden at first.
- To see only some branches, use the **Branches** filter. Enter the exact name, with the same upper and lower case.
- To see only the default branches, use the **Default branch only** filter.

When you create a source code vulnerability by hand, the form starts with the default branch, and you can choose another one.

### Which branch each screen uses {#what-each-screen-shows}

Two screens can show different totals for the same repository, because they do not use the same branches.

| Screen | Branches |
| :--- | :--- |
| Risk score, asset list, **Details** tab and the CSV file of assets | Default branch |
| Dashboards of vulnerabilities | Default branch |
| SBOM | Default branch, until you choose another one |
| **Branches** tab | Each branch on its own line |
| Security Gate | The branch that was scanned. Without one, the default branch |
| Vulnerability list | All branches, until you filter |

When you open the vulnerability list from a repository, it is already filtered by the default branch. Remove the filter to see the other branches.

Assets that are not repositories have no branches, and all their vulnerabilities count.

## Manage your assets

The actions of an asset are in the menu at the end of its row and in the **Actions** button of its page. To archive or delete many assets at once, select them in the list. When the list shows only repositories, you can also add tags to them.

### Edit an asset {#editing-assets}

1. In the menu of the asset, click **Edit**.
2. Change the fields and save.

You cannot edit an archived asset or a cloud resource. The address of a host or a network cannot change: create another one.

If you change the **Repository URL**, the next scans of the new address go to this asset. The change is refused if another repository of your company has that URL.

Tags that no asset uses are removed from the Platform.

### Archive an asset

Archive an asset that you no longer use but want to keep. You need the **Archive** permission for assets.

An archived asset:

- is hidden from the list, unless you filter by **Status**;
- gets no new vulnerabilities, and the status of the current ones cannot change;
- does not count in the overall risk score of your company or toward the limit of your plan;
- has no scheduled DAST scans.

To bring it back, filter the list by **Archived** and click **Unarchive**. Your plan needs room for one more asset. For the folder of a monorepo, see [Archive or delete a folder](./monorepo.md#archive-or-delete-a-folder).

### Delete an asset {#removing-assets}

1. In the menu of the asset, click **Delete**.
2. Type `DELETE` and click **Confirm**.

:::danger
You cannot undo it. If you may need the history, archive the asset.
:::

### Merge, move, split or promote

The Conviso team does these operations for you. [Ask support](#support) and send the IDs of the assets.

| Operation | When to ask for it | What happens |
| :--- | :--- | :--- |
| **Merge** | Several assets are branches of the same code. | They become one repository, and each asset becomes a branch. It can be undone at any time. |
| **Move** | An asset has the wrong type, such as an FQDN registered as a repository. | The asset changes to repository, FQDN or API. The ID, the vulnerabilities and the history stay. It cannot be undone. |
| **Split** | A repository also has the vulnerabilities of a running application. | Those vulnerabilities go to a new FQDN or API. It counts as one more asset in your plan. |
| **Promote** | An older asset should be a repository, but no scan reports its URL and branch. | The asset becomes a repository. The ID, the vulnerabilities and the history stay. |

In a merge, vulnerabilities, scans, integrations, tags and access are kept, and the old IDs and links open the repository. **Business Impact**, **Data Classification** and **Attack Surface** come from one of the assets only, so check them after it.

## How your assets become repositories

In the past, each branch was a separate asset. Those older assets have no **Branches** tab. They become repositories when a scan reports where the code is.

<a id="what-your-pipeline-has-to-report"></a>

Your pipeline has to report **both** the repository URL and the branch. The [GitHub](../integrations/github-actions.md#repository-and-branch), [GitLab](../integrations/gitlab.md#repository-and-branch) and [Azure DevOps](../integrations/azure-pipelines-cli.md#repository-and-branch) integrations do it for you. Then:

- If no repository has that URL, the asset becomes the repository. The reported branch is the default one.
- If a repository already has that URL, the asset becomes a branch of it and leaves the list.

**What stays the same:** the vulnerabilities, with their status, comments and history. The old IDs and links keep working.

**What changes:** the risk score follows only the default branch, so it can be different from before.

:::caution
Nothing tells you when an asset does not change. If an asset still has no **Branches** tab after a scan, check that the pipeline reports the URL and the branch, and that its API key can edit the asset. To join a repository that already exists, the key also has to be able to delete assets.
:::

[Ask support](#support) when:

- more than one older asset has the same repository URL;
- the repository already has a branch with the reported name;
- no pipeline scans the asset;
- the result is not what you expected.

Archived assets, FQDNs, APIs and cloud resources never change by themselves.

## Related guides

- [Risk Score](./risk-score.md)
- [Vulnerabilities](./vulnerabilities.md)
- [Set up a monorepo](./monorepo.md)
- [SBOM Management](./sbom-management.md)
- [SSL Certificates](./ssl-certificates/ssl-certificates.md)

## Support

Should you have any questions or require assistance while using the Conviso Platform, feel free to reach out to our dedicated support team.
