---
id: azure-devops
title: Azure DevOps Integration
sidebar_label: Azure DevOps
description: Learn how to integrate Azure DevOps with Conviso Platform to import repositories as assets, with one connection per Microsoft Entra tenant.
keywords: [Azure DevOps, Integration, Repository Manager, Microsoft, Microsoft Entra, Tenant, Connections]
---

<div style={{textAlign: 'center'}}>

<img src="/img/azure-devops/azure-devops-logo.svg" alt="Azure DevOps logo" style={{maxWidth: '120px'}} />

</div>

## Introduction

The **Conviso Platform** integration with [Azure DevOps](https://azure.microsoft.com/products/devops) allows you to connect your Azure DevOps organizations and repositories to the platform. Once connected, you can import repositories as assets and manage them in a single place for security scanning and vulnerability management.

A company can have **several Azure DevOps connections, one per Microsoft Entra tenant**. Each connection signs in to its own tenant and works with the organizations of that tenant. Organizations that live in different tenants, including a tenant where your account is a guest, are connected side by side, each in its own connection. Imported repositories, Service Hooks, PR scans, and the AST orchestrator belong to the connection they were set up in.

Each connection is set up in two steps: **Connect to Azure DevOps** and **Authorize access** (organizations and repositories). After that, the connection's page shows what Conviso can access, and the scans are set up in [Scan Setup](../security-scans/scan-setup.md).

### Authentication modes

On **Connect to Azure DevOps** you choose how Conviso authenticates with Azure DevOps:

| Mode | Summary |
|------|---------|
| **OAuth** (this guide) | A Microsoft / Entra user signs in to the tenant of the organization and consents. Organizations are listed from that user’s membership in the tenant. |
| **Service Principal** | Your own Entra app registration + client secret. Organizations are typed by name. See **[Azure DevOps Service Principal](./azure-devops-service-principal.md)**. |

Both modes follow the same rule: one connection per tenant.

## Objective

By the end of this guide (OAuth), you will have:

- Added an Azure DevOps connection for the Microsoft Entra tenant of your organization, signing in with Microsoft Entra ID.
- Selected which organizations and repositories to authorize.
- Viewed the list of integrated assets (repositories imported as assets).

To connect organizations of another tenant, repeat the guide: each tenant gets its own connection.

## Prerequisites

This integration is supported only for Azure DevOps Services (cloud); for Azure DevOps Server (self-hosted / on-premises, formerly TFS) instances, use the [Azure Pipelines integration](./azure-pipelines-cli.md) instead.

Before you start with **OAuth**, ensure that:

- You can **authorize the Conviso Platform application** in the Microsoft consent screen (grant OAuth permissions) and you have **access to the Azure DevOps organization(s)** you want to connect. If your organization restricts who can install or authorize apps, an Entra ID or Azure DevOps administrator may need to approve the app first (see [Administrator consent](#administrator-consent)).
- You have a **Microsoft account** (or Microsoft Entra ID account) with access to the Azure DevOps organizations you want to connect.
- You know the name of the Azure DevOps **organization**, as it appears in `https://dev.azure.com/<organization>`. Conviso uses it to send your sign-in to the organization's tenant.
- If the organization belongs to a tenant where your account is a **guest** (Microsoft Entra B2B), for example a customer's or a partner's tenant:
  - An administrator of that tenant has invited your account as a guest.
  - Your account was added to the Azure DevOps organization with the **Basic** access level. **Stakeholder** cannot read repositories.
  - The organization allows guests: in Azure DevOps, **Organization settings** → **Policies** → **External guest access** is on.
- Your Conviso Platform **company** has the integration feature available (contact your administrator if the Azure DevOps card does not appear).
- The same Microsoft account used to connect must have **Edit subscriptions** and **View subscriptions** on each Azure DevOps **project** whose repositories you import. Conviso registers [Service Hooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/overview) on those projects so new repositories, pull requests, and merges can notify the platform. See [Service hook permissions](#service-hook-permissions).

For **Service Principal** prerequisites (Entra app registration, client secret, and adding the principal to each Azure DevOps organization), follow **[Azure DevOps Service Principal](./azure-devops-service-principal.md)** instead.

:::info
Many tenants let only administrators consent to applications such as Conviso Platform. The first time someone from such a tenant connects, Microsoft asks for an administrator's approval instead of showing the consent screen. [Administrator consent](#administrator-consent), in Step 3, shows how to send the consent link to an administrator. Consent is granted once per tenant.
:::

## Steps

### Step 1 – Open the Azure DevOps connections

1. In the Conviso Platform sidebar, click **Integrations**.
2. On the Integrations page, use the category filter if needed (e.g. **Application Lifecycle Management**).
3. Locate the **Azure DevOps** card and click **Connect**.

*Step 1: Integrations page with Azure DevOps and Connect button.*

![Step 1: Integrations list with Azure DevOps card](../../static/img/azure-devops/step-01-integrations-list.png)

The **Azure DevOps** page lists the Azure DevOps connections of your company, one per Microsoft Entra tenant. Click a connection to open it, or click **Add connection** to connect a new tenant.

*Step 1b: Azure DevOps connections, each in its own tenant.*

![Step 1b: Azure DevOps connections with Add connection](../../static/img/azure-devops/step-01-connections.png)

| Column | Description |
|--------|-------------|
| **Connection** | The organizations the connection authorized: the first one names it and the others are counted, for example `fabrikam +2`. Before any organization is authorized, it shows **Azure DevOps** and the start of the tenant ID. |
| **Tenant** | The first characters of the connection's Microsoft Entra tenant ID. |
| **Method** | **OAuth** or **Service Principal**. |
| **Orchestrator** | **Configured** when the [AST orchestrator](./azure-devops-ast-orchestrator.md) is set up. **Not configured** when it is not. **Merge AST is not running** when AST scans are on but no orchestrator is set up, so merges do not start scans yet. |

---

### Step 2 – Add a connection (Connect to Azure DevOps)

1. On the **Azure DevOps** page, click **Add connection**. The **Connect to Azure DevOps** card opens.
2. Under **Authentication**, keep **OAuth** selected (for Service Principal, see [Azure DevOps Service Principal](./azure-devops-service-principal.md)).
3. In **Organization**, type the name of the Azure DevOps organization, as it appears in `https://dev.azure.com/<organization>`. For `https://dev.azure.com/fabrikam`, type `fabrikam`. Conviso finds the organization's tenant and sends your sign-in there. If you leave **Organization** empty, the sign-in goes to the home tenant of the account you sign in with.
4. Optional: open **Advanced options** and type the **Tenant (ID or domain)**, such as `contoso.onmicrosoft.com` or the tenant ID. A tenant typed here takes precedence over the organization. Use it when Conviso cannot find the organization's tenant.
5. Click **Connect to Azure DevOps**.

*Step 2: Add connection, with the organization and the Advanced options.*

![Step 2: Add connection - Organization and Advanced options](../../static/img/azure-devops/step-02-add-connection.png)

Before sending you to Microsoft, Conviso checks the organization and the tenant. If something is wrong, the field shows it and you stay on the page:

- *"This organization was not found in Azure DevOps."* Check the name against the address of the organization in `https://dev.azure.com`.
- *"We could not find the tenant of this organization. Enter the tenant ID or domain."* Open **Advanced options** and type the tenant. The tenant ID is on the **Overview** page of the Microsoft Entra admin center, and an Azure DevOps organization shows its directory under **Organization settings** → **Microsoft Entra**.
- *"This tenant does not exist. Check the tenant ID or domain."* Correct the tenant typed in **Advanced options**.

*Step 2b: An organization that does not exist in Azure DevOps.*

![Step 2b: Organization not found in Azure DevOps](../../static/img/azure-devops/step-02-organization-not-found.png)

When the checks pass, you are redirected to Microsoft’s sign-in and consent flow.

---

### Step 3 – Sign in and accept permissions (Microsoft)

1. Choose the Microsoft account that has access to the organization, or sign in with it.
2. If your account is a guest in the tenant, Microsoft first shows the invitation of the tenant (**Permissions requested by** the organization that invited you). Accept it. Microsoft shows it only once per guest and tenant.
3. Review the **Permissions requested** by the Conviso Platform application (e.g. access to Visual Studio Team Services REST APIs, Code, Build, Project and team, etc.).
4. Click **Accept** to grant the requested permissions.

Accepting this screen authorizes Conviso to call Azure DevOps **as your user**. It does **not** grant **Edit subscriptions** on the project. If that account is not a Project Administrator (or equivalent), repositories can still import while Service Hooks fail to register — then [PR Scans](./azure-devops-pr-scans.md) and [AST Orchestrator](./azure-devops-ast-orchestrator.md) will not trigger. See [Service hook permissions](#service-hook-permissions).

*Step 3: Microsoft permissions consent screen.*

![Step 3: Microsoft permissions consent - Accept](../../static/img/azure-devops/step-03-microsoft-consent.png)

After accepting, you will be redirected back to the Conviso Platform:

- A sign-in to a tenant that has no connection yet creates one: **Azure DevOps connection created**.
- A sign-in to a tenant that already has a connection updates that connection instead of creating a second one: **Azure DevOps connection updated**.

Either way, the connection opens on **Authorize access** (Step 4).

If the account you chose is not a member or guest of the tenant, Conviso shows **Could not connect to Azure DevOps** with *"The account you signed in with is not a member or guest of this tenant. Sign in with an account from the tenant."* Click **Try another account** and sign in with an account of that tenant, or ask an administrator of the tenant to invite yours as a guest (see [Prerequisites](#prerequisites)). If you cancel or decline the consent screen, Conviso shows *"Failed to connect. Try the OAuth flow again."* and returns to **Add connection**.

You can review or revoke your consent later at [My Apps](https://myapps.microsoft.com). Administrators manage it in Microsoft Entra under **Enterprise applications**.

#### Administrator consent

In a tenant that lets only administrators consent to applications, an administrator must grant consent once, for the whole tenant, before anyone can connect. You see one of these:

- Microsoft shows **Approval required** (or **Need admin approval**) instead of the permissions screen. Go back to Conviso Platform from that page without requesting approval. Conviso shows **Could not connect to Azure DevOps**: *"Microsoft did not finish the sign-in. If it asked for the approval of an administrator, send the link to an administrator of the tenant."*
- Conviso shows **Could not connect to Azure DevOps**: *"This tenant requires an administrator to consent to Conviso before anyone can connect."*

*Step 3b: Microsoft asked for an administrator's approval. Send the consent link to an administrator.*

![Step 3b: Could not connect to Azure DevOps - Send link to admin](../../static/img/azure-devops/step-03-send-link-to-admin.png)

Then:

1. Click **Send link to admin**. Conviso copies the consent link of the tenant.
2. Send the link to an administrator of the tenant with the **Global Administrator**, **Application Administrator**, or **Cloud Application Administrator** role. The administrator opens it, signs in, and accepts the permissions for the whole tenant.
3. Microsoft returns the administrator to Conviso Platform, which shows **Consent granted**: *"The administrator granted consent to Conviso. Connect again to finish."* **Connect again**, on that screen, opens the **Azure DevOps** page.
4. Connect again from [Step 2](#step-2--add-a-connection-connect-to-azure-devops), with the same organization. This time Microsoft no longer asks for an administrator's approval.

*Step 3c: The administrator granted consent.*

![Step 3c: Consent granted - Connect again](../../static/img/azure-devops/step-03-consent-granted.png)

If the tenant has Microsoft's admin consent workflow turned on, the **Approval required** page also offers **Request approval**. It sends a request to the reviewers your tenant designated, outside Conviso Platform. Once they approve it, connect again.

---

### Step 4 – Select organizations and authorize repositories (Authorization)

1. Back in Conviso Platform, you will be on the **Authorize access** card.
2. In **Select organizations**, click the field and choose one or more Azure DevOps organizations to use. The list shows the organizations of the connection's tenant that your account can access. Repositories from these organizations will be available to import.
3. Choose how to authorize repositories:
   - **Authorize all repositories**: Turn the **Authorize all repositories** toggle **on** to automatically detect and authorize all repositories from the selected organization(s).
   - **Select specific repositories**: Turn the toggle **off** to open **Select repositories to authorize** and choose only the repositories you want.
4. Click **Authorize and import**.

*Step 4: Authorization – select organizations and authorize all or selected repositories.*

![Step 4: Authorization - Select organizations and toggle](../../static/img/azure-devops/step-04-authorization.png)

If you chose to select specific repositories, use the dropdown as in the image below:

*Step 4b: Selecting specific repositories to authorize.*

![Step 4b: Select repositories dropdown](../../static/img/azure-devops/step-05-select-repositories.png)

An organization can be in only one connection of your company. If an organization you select is already in another connection, Conviso does not save it and says the organization *"is already in another Azure DevOps connection of this company"*. Use that connection for the organization, or remove the organization from it first.

---

### Step 5 – Set up the scans

Once authorized, the connection's page shows:

- **Authorized access**: the authentication mode, organizations, and repositories Conviso can read. **Edit** reopens the authorization.
- **Conviso scans in this organization**: how scans run. **Set up scans** (or **Open setup**) takes you to [Scan Setup](../security-scans/scan-setup.md), where you turn on [PR Scans](./azure-devops-pr-scans.md) and AST scans on merge, set the [orchestrator pipeline](./azure-devops-ast-orchestrator.md), and manage the imported repositories.
- **Remove integration**: removes this connection only, with its Service Hooks. The other connections are kept. Assets already imported and their findings stay.
- **Check connection** and **Reconnect**, at the top, confirm or renew Conviso's access. **Reconnect** must sign in to the connection's own tenant. A sign-in to another tenant is refused with *"You signed in to a different tenant from this connection. To connect another tenant, add a new connection."* To connect another tenant, use **Add connection** on the **Azure DevOps** page.

Scans are set up per connection, and **Conviso PR Scans** and **Conviso AST Scans** are turned on for each one. PR scans run on Conviso's side and need no pipeline of yours. AST scans after a merge run the orchestrator pipeline of the connection that owns the repository. So each connection needs its own [orchestrator pipeline](./azure-devops-ast-orchestrator.md), in an organization of that connection's tenant. A connection without an orchestrator does not run AST scans.

---

## Authorize all repositories – how new repos and projects are included

If you turned on **Authorize all repositories** in Step 4, the platform keeps your assets in sync as follows:

- **New repository in an existing project:** When a repository is created in a project that is already part of the integration, the platform is notified and the new repository is imported as an asset automatically.
- **New project:** Azure DevOps does not notify the platform when a new project is created. The platform runs a **daily sync** (during the night, UTC) that finds new projects in your organization(s) and imports their existing repositories. Once a project is discovered, any new repositories created in it afterward are automatically imported in real time, just like existing projects.

If you chose **Select specific repositories**, only the repositories you selected at configuration time are imported; no automatic sync runs for new repos or new projects.

## Service hook permissions

Conviso creates Azure DevOps **Service Hooks** (webhooks) on each **project** that has imported repositories. Those subscriptions are how Azure notifies the platform of:

- A **new repository** in a project that is already connected (`git.repo.created`)
- A pull request **created or updated** — required for [PR Scans](./azure-devops-pr-scans.md)
- A pull request **merged** — required for [AST Orchestrator](./azure-devops-ast-orchestrator.md)

Microsoft grants **Edit subscriptions** and **View subscriptions** to **Project Administrators** by default. A user who can clone and import repositories may still lack this permission.

Turning on **Conviso PR Scans** or **Conviso AST Scans** in Scan Setup does not create the hooks by itself. If the connecting account cannot edit subscriptions, the toggle has no effect until an administrator grants the permission (or reconnects the integration with a Project Administrator account) and Conviso can register the hooks.

### Grant Edit subscriptions

On **each** Azure DevOps project you import from:

1. Open the project → **Project settings** → **Permissions** (or **Security**).
2. Select the user or group that connected Conviso Platform.
3. Set **Edit subscriptions** and **View subscriptions** to **Allow**.

Alternatively, add that account to **Project Administrators** on the project.

To confirm hooks exist after the permission is granted: **Project settings** → **Service hooks**. You should see Web Hooks subscriptions whose URL contains `/callback/azure-devops`.

## Validation

- **Connect**: After Step 2 and 3, you return to Conviso Platform on the **Authorize access** card, and the **Azure DevOps** page lists the connection with its tenant.
- **Authorization**: After Step 4, the page shows **Authorized access** with the organizations you chose.
- **Repositories**: The **Repositories** card of the Azure DevOps setup in Scan Setup lists each repository imported as an asset (e.g. `organization/repository-name`). You can open an asset to confirm it is linked correctly.

If **Check connection** is available, use it to confirm that the integration can still access Azure DevOps with the current credentials.

## Troubleshooting

| Problem | What to do |
|--------|------------|
| **"This sign-in link is invalid or has expired. Connect again."** | Do not modify the URL when returning from Microsoft. Use **Connect to Azure DevOps** again and complete the consent in one go. If the error persists, try in a new browser tab or clear cookies for the Conviso Platform domain. |
| **"Azure DevOps OAuth is not configured"** | The Conviso Platform instance is missing OAuth configuration (client ID, secret, redirect URI). Contact your platform administrator. |
| **No organizations in the dropdown** | Ensure your Microsoft account has access to at least one Azure DevOps organization in the connection's tenant. Check at [https://dev.azure.com](https://dev.azure.com). An organization of another tenant needs its own connection: add one with that organization's name (Step 2). |
| **"The integration must have at least one organization selected"** | You must select at least one organization on **Authorize access** before importing repositories. Select at least one organization and try again. |
| **Repositories do not appear after import** | Import is processed asynchronously. Wait a few moments and refresh the page. If they still do not appear, use **Check connection** and try importing again. |
| **Assets imported, but PR scans / merge AST / new-repo auto-import do not run** | The connecting account likely lacks **Edit subscriptions** on the Azure project. Grant it (see [Service hook permissions](#service-hook-permissions)), then reconnect or ask Conviso support to re-register the Service Hooks. In Azure, **Project settings** → **Service hooks** should list a Web Hook to Conviso. Accepting the Microsoft OAuth consent screen is not sufficient. |

## Support

If you have any questions or need assistance with the Azure DevOps integration, contact the Conviso support team.

## Related Guides

- [Scan Setup](../security-scans/scan-setup.md)
- [Azure DevOps Service Principal](./azure-devops-service-principal.md)
- [Azure DevOps PR Scans](./azure-devops-pr-scans.md)
- [Azure DevOps AST Orchestrator](./azure-devops-ast-orchestrator.md)

**[Explore other Conviso Platform integrations and get started.](https://bit.ly/3NzvomE)**
