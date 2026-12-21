---
id: monorepo
title: Set up a monorepo
sidebar_label: Monorepo
description: Register the folders of a monorepo as separate assets on Conviso Platform, and scan each one with Conviso AST in your pipeline.
keywords: [monorepo, subproject, folder, asset, Conviso AST, CI/CD, security gate, pull request]
---

# Set up a monorepo

A monorepo is one repository that holds several services or applications. On Conviso Platform, you can register each of those folders as its own asset. Each asset has its own findings, Security Gate, owners, and history.

This guide is for whoever looks after the pipelines of the company. It uses one example from start to end: the repository `https://github.com/acme/shop`, with two services.

```text
shop/
├── .github/
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
├── services/
│   ├── auth/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── payments/
│       ├── Dockerfile
│       └── package.json
└── infra/
```

A few words that this guide uses often:

| Word | Meaning |
| :--- | :--- |
| **Asset** | What Conviso Platform keeps findings about. Here, a repository or a folder of it. |
| **Finding** | A vulnerability that a scan reports. |
| **Conviso AST** | The scanner. It is a Docker image with the `conviso` command, which your pipeline runs. |
| **Asset slot** | Your plan has a maximum number of assets. Each asset that is not archived uses one slot. |
| **Connection** | The integration between Conviso Platform and your GitHub, GitLab, Bitbucket, or Azure DevOps. |
| **Orchestrator** | A pipeline in your provider that Conviso starts to run scans for you. See [Scan Setup](../security-scans/scan-setup.md). |
| **Declare** | To tell the Platform that a repository is a monorepo. Registering its first folder does it. |

## Before you start

:::warning Update Conviso AST first, in every pipeline of your company
A monorepo requires **Conviso AST 4.2.0 or newer in every pipeline of your company**, not only in the pipelines of the monorepo. Once the first monorepo is registered, pipelines that run an older Conviso AST start to fail, including those of other repositories.
:::

### 1. Update Conviso AST

Check the version each pipeline runs. The safest way is to add this line to the pipeline, before the scan, and read the log:

```bash
conviso --version
```

It prints `conviso 4.2.0` or newer when the pipeline is ready. You can also check a tag on your machine:

```bash
docker run --rm convisoappsec/convisoast:latest conviso --version
```

| What the pipeline uses | What to do |
| :--- | :--- |
| `convisoappsec/convisoast:latest` | Nothing to edit, as long as the runner pulls the image again. A runner that keeps images in a cache may still hold an earlier one. |
| A fixed tag below 4.2.0 | Change the tag to 4.2.0 or newer. |
| A copy of the image in your own registry | Copy 4.2.0 or newer to it. |
| The old CLI (`convisocli`, version 3.x or earlier) | Replace it with the image above. The command is the same, `conviso ast run`. Check the other options you use in the [command reference](../security-scans/conviso-ast/conviso-ast.md#command-reference). |

Remember the pipelines that are easy to forget: scheduled ones, the ones of old branches, and the orchestrator. The orchestrator is a pipeline like the others: check the image tag in its file.

:::caution The old CLI does not work with monorepos
The old CLI does not know about folders. In a monorepo, the scan stops working, and nothing is recorded on the asset of the folder:

- `conviso ast run` and the Security Gate end with an error.
- Commands that run one scanner, such as `conviso sca run` and `conviso sast run`, can show the refusal in the log and **still end with success**. The pipeline stays green, but the folder is no longer scanned.

Replace the old CLI in the pipelines of the monorepo **before** you register the folders. Do not wait for an error: some 2.x versions are not refused, and can report the whole repository to the asset of one folder. In other repositories the old CLI keeps running, but we recommend that you replace it there too.
:::

### 2. Know what cannot be undone

Registering folders **declares** the repository as a monorepo. From then on:

- The root of the repository is never an asset. Only folders are.
- There is no button to undo it. The repository stops being a monorepo only when its **last folder asset is deleted**, and deleting an asset deletes its findings.

### 3. Check that the repository can be a monorepo

| Situation | Can it be declared? |
| :--- | :--- |
| The repository has no asset yet | Yes. |
| Some folders already have an asset, and the root has none | Yes. Those assets stay as they are. See [Declare without creating an asset](#declare-without-creating-an-asset). |
| The whole repository is already an asset, active or archived | No. Converting it is not available yet. The only way is to delete that asset, which **also deletes its findings**. |
| Two assets are in folders that sit one inside the other | No. Delete one of them first. |

To find out, go to **Inventory > Assets**, set **Type** to **Repository**, and search for the name of the repository. An asset with a folder below its name is of that folder. An asset without one is of the whole repository. The folder only appears while the list is filtered by that type. Archived assets count too, and the list hides them by default.

<div style={{textAlign: 'center'}}>

![List of assets filtered by type, with the folder of each asset below its name](../../static/img/platform/monorepo-asset-list.png "Each asset of a monorepo shows its folder below the name.")

</div>

:::caution Register the folders before the first scan or import
Two things create an asset for the whole repository, and then it can no longer be declared:

- **A scan at the root.** In a repository with no asset, `conviso ast run` creates one for the whole repository. Register the folders before you add the scan to the pipeline, or let the [first scan declare them](#from-the-pipeline).
- **A connection that imports all repositories.** Register the folders before that import, or leave the repository out of it.
:::

### 4. Check access and plan

- Each folder uses **one asset slot** of your plan.
- The API key of the pipeline needs to create assets and to write scan results. The default profile **Service Account (CI/CD)** has both. See [Conviso AST permissions](./user-management.md#conviso-ast-permissions).
- To register the folders on the screen, you need permission to create assets. To do it through a connection, you also need permission to edit that integration.
- If the form to create a repository does not ask **What becomes an asset?**, monorepo support is not on for your company. Ask your account manager.

## What changes

| | One asset for the repository | Monorepo |
| :--- | :--- | :--- |
| Assets | One, for all the code | One for each folder you register |
| Findings | All together | Each finding is on the asset of its folder |
| Security Gate | One result | One result for each folder |
| Plan slots | One | One for each folder |
| Scan at the root | Scans everything into one asset | Scans each registered folder into its own asset |
| Code outside the folders | Scanned | **Not scanned on any asset** |

The last line matters. In the example, `infra/` is on no asset until you register it as a folder too.

## Register the folders

There are three ways:

| | Through a connection | By URL | From the pipeline |
| :--- | :--- | :--- | :--- |
| What you need | A connection that has access to the repository | Only the URL | The scan command |
| How you choose the folders | From a list | You type them | You name them with `--folder` |
| Scans in your own pipeline | Yes | Yes | Yes |
| Scans run by Conviso (on merge, on pull requests, **Run AST**) | Yes, when they are set up | Not by itself | Not by itself |

If you want Conviso to run scans for you, connect the provider **before** you register the folders. One folder registered through the connection is enough: from then on, those scans cover **every** registered folder of the repository, including the ones registered by URL or from the pipeline.

The first two use the same form. It looks for a connection with access to the URL, and asks you to type the folders when there is none.

### Through a connection

1. Go to **Inventory > Assets**, click **New**, and choose **Repository**.
2. In **Repository URL**, enter `https://github.com/acme/shop`.
3. Under **What becomes an asset?**, choose **Folders of a monorepo**.

   <div style={{textAlign: 'center'}}>

   ![Form to create an asset, with the options The whole repository and Folders of a monorepo](../../static/img/platform/monorepo-what-becomes-an-asset.png "What becomes an asset?")

   </div>

4. Wait for the **Preview**. The Platform reads the default branch and marks the folders that look like a service. Those are the folders with a Dockerfile plus one of these: an app entry file that the Platform knows, such as `main.py`, or a `package.json` with a `start` script. In the example, it marks `services/auth` and `services/payments`. A folder with only one of those signs, such as `services/catalog` in the image, which has an entry file and no Dockerfile, appears under **Weaker clues: check before marking**, and does not come marked.

   <div style={{textAlign: 'center'}}>

   ![Preview with two folders marked and the number of plan slots they use](../../static/img/platform/monorepo-preview.png "The Preview marks the folders that look like a service.")

   </div>

5. **Check the list.** It is a guess, and a service may be missing. Use **Browse every folder** to add or remove folders.

   <div style={{textAlign: 'center'}}>

   ![Browse every folder open inside services, with three folders chosen](../../static/img/platform/monorepo-browse-every-folder.png "Browse every folder adds a folder that did not come marked.")

   </div>

6. If you want, fill in the optional details, such as business impact, users, and tags. They apply to every asset created now.
7. Click **Create 2 assets**.

The message **2 assets created.** appears, and the list of assets opens. To find the new assets, `acme/shop/services/auth` and `acme/shop/services/payments`, search for the name of the repository. To see the folder of each one below its name, set **Type** to **Repository**.

Creating the assets does not turn on any scan. The form shows whether the scans on merge and on pull requests are on for that connection, with a link to **Open scan setup**.

### By URL

Use this when no connection reaches the repository.

1. Follow steps 1 to 3 above.
2. In **Folders**, type one folder per line, from the root of the repository:

   ```text
   services/auth
   services/payments
   ```

   <div style={{textAlign: 'center'}}>

   ![Two folders typed in the form, with the warning that they are not checked against the repository](../../static/img/platform/monorepo-typed-folders.png "With no connection, you type the folders.")

   </div>

3. Click **Create 2 assets**.

The folders are not checked against the repository: **a misspelled folder becomes an asset too**. Use the same uppercase and lowercase letters as in the repository.

If you connect the provider later, register **at least one new folder** through the connection. From then on, the scans run by Conviso cover the older folders too. If every folder is already registered, the form has nothing to create: contact our support team.

### From the pipeline

You can also register folders with the scan itself, even as the first scan of the repository. At the root of the repository, name each folder with `--folder`:

```bash
conviso ast run --folder services/auth --folder services/payments
```

:::caution `--folder` is not only a filter
If the repository is not a monorepo yet, **this command declares it**, creates the two assets, and scans them. It does not ask for confirmation, and [there is no button to undo it](#2-know-what-cannot-be-undone).
:::

If the whole repository is already an asset, the command is refused, and nothing is declared or scanned.

### Declare without creating an asset

Some repositories already have assets in folders but were never declared as a monorepo. When you open the form for that repository and choose no new folder, the button changes to **Declare as a monorepo**.

<div style={{textAlign: 'center'}}>

![Button Declare as a monorepo, next to the note that no asset will be created and that it cannot be undone here](../../static/img/platform/monorepo-declare-button.png "No asset is created, and it cannot be undone here.")

</div>

- No asset is created, and no plan slot is used.
- The existing assets stay as they are.
- As with any monorepo, [there is no button to undo it](#2-know-what-cannot-be-undone).

With no connection, type at least one folder that already has an asset to see the button. This can only be done on the screen. In the pipeline, `--folder` needs at least one folder without an asset to declare the repository.

### Add more folders later

Register them in the same way. The folders that already have an asset appear as **Already registered** and do not change.

### Rules for folders

- A folder cannot be inside another registered folder. Choose `services/auth` or `services/auth/api`, not both.
- The root of the repository cannot be an asset.
- The folder of an asset cannot be changed. If a folder was renamed, register the new one and archive or delete the old one.
- You can register up to 100 folders at a time. For more, repeat the registration.

### When the plan has no room

Registration creates all the folders or none of them. If you choose four folders and the plan has three free slots, the form says so and keeps the button off:

> This would create 4 assets, and the plan has 3 free slots. Leave out 1 folder or ask your account manager for a higher limit.

<div style={{textAlign: 'center'}}>

![Four folders marked and the warning that the plan has three free slots](../../static/img/platform/monorepo-plan-limit.png "The Preview says how many folders to leave out.")

</div>

<div style={{textAlign: 'center'}}>

![Button Create 4 assets disabled, next to the text 1 folder over the 3 free slots in the plan](../../static/img/platform/monorepo-plan-limit-button.png "The button stays off while the plan has no room.")

</div>

When the repository has more services than free slots, no folder comes marked. Mark the most important ones first. [Archiving](#archive-or-delete-a-folder) an asset you no longer use also frees a slot.

## Scan in your pipeline

There are three ways to run the scan. All of them report each finding with its path from the root of the repository.

| Command | What it scans | Creates missing assets? |
| :--- | :--- | :--- |
| `conviso ast run` at the root | Every registered folder | No |
| `conviso ast run --folder <folder>` at the root | Only the folders you name | Yes |
| `conviso ast run` inside a folder | Only that folder | Yes |

Each asset created by a scan uses one slot of your plan.

### At the root: every registered folder

Use this when one pipeline covers the whole repository. Run the same command as always, at the root of the repository:

```bash
conviso ast run
```

On GitHub Actions:

```yaml
name: Conviso AST
on:
  push:
    branches: [main]

jobs:
  conviso-ast:
    runs-on: ubuntu-latest
    container:
      image: convisoappsec/convisoast:latest
      env:
        CONVISO_API_KEY: ${{ secrets.CONVISO_API_KEY }}
    steps:
      - uses: actions/checkout@v6
      - name: Run AST
        run: conviso ast run
      - name: Security Gate
        run: conviso vulnerability assert-security-rules
```

The last step is optional. It fails the pipeline when the [Security Gate](#security-gate) of a folder fails.

The log shows the folders at the start and the result of each one at the end:

```text
INFO - MONOREPO - Root of https://github.com/acme/shop: scanning 2 folder(s), each on its own asset: services/auth, services/payments
INFO - MONOREPO - Folder services/auth (1/2)
...
INFO - MONOREPO - Folder services/payments (2/2)
...
INFO - MONOREPO - services/auth: ok (asset 3268)
INFO - MONOREPO - services/payments: ok (asset 3269)
WARNING - MONOREPO - Not scanned on any asset, as no registered folder covers them: .github/, .gitignore, README.md, infra/, package-lock.json, package.json
INFO - SARIF - report saved to /tmp/output.sarif
INFO - JSON - report saved to /tmp/conviso-findings.json
INFO - AST - exitcode = 0
```

Each line starts with the date and the time, left out here.

What to expect:

- The warning lists the files and folders that are in no registered folder. Dependency files are an exception: the services below `package-lock.json` still read it. See [Dependencies](#dependencies-sca-and-sbom).
- The folders are scanned one after the other, so the time grows with the number of folders.
- If one folder fails, the others are still scanned, and the command fails at the end.
- If a registered folder no longer exists in the repository, the others are scanned, and the command fails at the end. Archive or delete the asset of that folder.
- If the **Compliance Policy** of a folder blocks a license or a package, the others are still scanned, and the command fails at the end. Each folder follows the policy of its own asset.
- Archived folders are left out, and they do not make the command fail.
- The scan writes one SARIF report (`/tmp/output.sarif`) and one JSON report of the findings (`/tmp/conviso-findings.json`) with the findings of every folder, each with its path from the root of the repository. No field names the folder: read it from the path. Neither report is written when a folder fails or is no longer in the repository.
- Do not set `CONVISO_ASSET_ID` or `--asset-id` here. With the id of a folder's asset, only that folder is scanned. With any other id, the scan is refused.

The exit code says why the command failed. When there is more than one reason, 10 comes first, then 11, then 1:

| Exit code | Meaning |
| :--- | :--- |
| `0` | Every folder was scanned, or left out because it is archived. |
| `1` | A folder failed, or is no longer in the repository. |
| `10` | The license policy or the package policy blocked at least one folder. |
| `11` | The licenses of at least one folder could not be checked, and its policy is set to fail in that case. |

### At the root: only some folders

Use `--folder` once for each folder:

```bash
conviso ast run --folder services/auth --folder services/payments
```

A named folder that has no asset gets one. If the repository is not a monorepo yet, this command [declares it](#from-the-pipeline).

### Inside one folder

Use this when each service has its own pipeline, in a repository that **is already a monorepo**. In any other repository, a scan inside a folder reports to an asset of that folder alone, without the URL and the branch of the repository. When monorepo support is on for your company, the log of that scan says so and gives the way out: run `conviso ast run --folder services/auth` at the root, which [declares the repository](#from-the-pipeline).

Check out the whole repository, and run the scan from the folder:

```bash
cd services/auth
conviso ast run
```

Or, from the root, give the folder to scan with `-r`:

```bash
conviso ast run -r services/auth
```

The first lines of that log say `Not a git repository` and `Branch: None`. This is expected: right after them, the scan finds the repository, the folder, and the branch.

On GitHub Actions, you can run it only when that service changes:

```yaml
name: Conviso AST - auth
on:
  push:
    branches: [main]
    paths: ["services/auth/**"]

jobs:
  conviso-ast:
    runs-on: ubuntu-latest
    container:
      image: convisoappsec/convisoast:latest
      env:
        CONVISO_API_KEY: ${{ secrets.CONVISO_API_KEY }}
    steps:
      - uses: actions/checkout@v6
      - name: Run AST
        working-directory: services/auth
        run: conviso ast run
```

Where you run the scan matters:

| Where | What happens |
| :--- | :--- |
| In a registered folder, such as `services/auth` | Scans that folder |
| Deeper than a registered folder, such as `services/auth/src` | Scans the whole of `services/auth` |
| Above registered folders, such as `services` | Scans every registered folder below it, each on its own asset, as a scan at the root does. `--folder` is refused there |
| In a folder that is not registered, nor inside one that is | Creates an asset for **that exact folder** |

### Container images

A container image belongs to one asset. At the root, name exactly one folder:

```bash
conviso container run acme/auth:1.0 --folder services/auth
```

### Dry run

With `--dry-run`, nothing is declared, created, or sent. All the code is scanned together, and `--folder` is ignored.

The ids in the JSON report of a dry run do not all match the findings of a folder's asset. Inside a folder, the SAST, IaC, and secret ids do not match. At the root, the SAST and IaC ids do not match. The dependency (SCA) ids always match. To compare findings with those of a folder's asset, use the JSON report of a scan without `--dry-run`, inside the folder or at the root.

## Security Gate

The [Security Gate](../security-scans/security-gate.md) compares the findings of an asset with the limits you set, and fails the pipeline when they are exceeded. Run it after the scan, from the same directory:

```bash
conviso vulnerability assert-security-rules
```

At the root, you get one result for each folder. In a folder that holds registered folders, such as `services`, you get one for each registered folder below it:

```text
💬 Security gate by folder:
   services/auth: FAIL
   services/payments: PASS
```

- `NOT_APPLIED` means that the gate gave no verdict for that folder. When no rule applies to it, or when it has no asset yet, the command does not fail for that reason. When the Platform could not be reached, it does.
- If any folder fails, the command ends with exit code 1.
- Use `--folder services/auth` to evaluate only that folder.
- With `-o gate.json`, the file holds the overall status and a `folders` list with the result of each one.
- Archived folders, and folders that are not in the repository any more, are skipped. They do not fail the gate.
- The gate never creates assets and never declares a monorepo. Scan first.
- The command prints a deprecation banner. It still works. See [Running Security Gate in CI/CD with AST](../security-scans/security-gate.md#running-security-gate-in-cicd-with-ast).

## Scans on merge and Run AST

Conviso can also start the scans, with the orchestrator. If your own pipeline already scans the repository after each merge, you do not need both.

This requires a [Scan Setup](../security-scans/scan-setup.md), and:

- At least one folder registered **through a connection**. From then on, every registered folder is scanned, including the ones registered by URL or from the pipeline. Until then, nothing is scanned on merge, and **Run AST** is off.
- Conviso AST 4.2.0 or newer in the orchestrator pipeline. If you changed the orchestrator to set an asset id, remove it.

| Action | What is scanned |
| :--- | :--- |
| Merge into a branch covered by the setup | Every registered folder, in one run |
| **Run AST** on the asset of a folder | Only that folder |

The code outside the registered folders is not scanned here either.

Whether **Run AST** is available on the asset of a folder depends on the connection and on the setup. When it is off, the tooltip of the button shows the reason:

| Situation | **Run AST** |
| :--- | :--- |
| No folder of the repository was registered through a connection | Off: "On-demand scans of a declared monorepo run on a folder, once monorepo scanning is enabled and the repository is linked to a GitHub, GitLab, Azure DevOps or Bitbucket integration." |
| At least one folder was registered through a connection, but the Scan Setup has no orchestrator yet | Off: "The AST orchestrator is not configured for this integration" |
| At least one folder was registered through a connection, and the Scan Setup is ready | Scans only that folder |

For the other reasons, see [Why a run is refused](../security-scans/scan-configs/running-scans.md#why-a-run-is-refused).

## Pull request scans

{/* monorepo-pr-scans, both states: when pull request scans of monorepos are on for every company, remove this paragraph and the block marked "off". While they are off for every company, remove the block marked "on". The other pages use the same mark. */}

Pull request scans of monorepos are turned on separately. Ask your account manager if they are on for your company.

{/* monorepo-pr-scans off: start */}

**While they are off**, the pull request is not scanned. The check says so and does not block the merge:

> Not scanned: the pull request scan does not cover monorepos yet

{/* monorepo-pr-scans off: end */}

{/* monorepo-pr-scans on: start */}

**When they are on**, each pull request gets one scan and one check:

- The folders that the pull request changes are evaluated, each with the Security Gate of its own asset.
- The check shows the worst result among them: failed, then warning, then not evaluated, then passed.
- The summary, on the check or in a comment on the pull request, lists each folder under **Affected assets**, with its result and a link to the details of its scan.
- A new finding outside every registered folder, such as in `infra/`, counts for **every** registered folder, because no asset would answer for it otherwise. It shows on the pull request, and is not added to any asset.
- If no registered folder was changed and there is no new finding outside them, the check passes with **No asset affected**.

At least one folder must be registered **through a connection**. From then on, every registered folder is covered, including the ones registered by URL or from the pipeline. See [Pull Request Scanning](../security-scans/pull-requests/pull-requests.md).

{/* monorepo-pr-scans on: end */}

## Dependencies (SCA and SBOM)

The scan of a folder reads the dependency files of that folder **and the ones above it**, never the ones of another folder.

In the example, `package-lock.json` is at the root and is shared by both services. Its packages are on both assets, so the same vulnerability appears on `services/auth` and on `services/payments`. This is expected: fix it once, in the shared file, and both close on their next scan.

If each service has its own lock file and there is none at the root, each asset shows only its own packages.

## Third-party scanners

A project of another scanner can also point to a folder. This is available for Checkmarx, Dependency-Track, Fortify, Snyk, SonarCloud, SonarQube, and Veracode.

**On the Platform**, when you add the project in the integration page, fill in **Repository** and then **Folder**, such as `services/auth`.

<div style={{textAlign: 'center'}}>

![Add Project window of a scanner, with two projects that point to two folders of the same repository](../../static/img/platform/monorepo-scanner-folder.png "Each project points to a folder of the repository.")

</div>

**In the pipeline**, name the folder in the sync step. Use one step for each project:

| Provider | Field |
| :--- | :--- |
| GitHub Actions: `convisoappsec/github-sync-task@v1` | `subproject-path` |
| Azure Pipelines: `convisoAzureSyncTask@1` | `SUBPROJECT_PATH` |
| GitLab: `gitlab-sync-component/sync@1` | `subproject_path` |

```yaml
- uses: convisoappsec/github-sync-task@v1
  with:
    api-key: ${{ secrets.CONVISO_API_KEY }}
    company-id: 'your-company-id'
    integration: 'DEPENDENCY_TRACK'
    project-id: 'external-tool-project-id'
    subproject-path: 'services/auth'
```

In a monorepo, a project without a folder is refused.

GitHub security alerts are about the whole repository, so they are not synchronized into the assets of a monorepo.

## Archive or delete a folder

Open **Inventory > Assets**, find the asset, and use **Actions**.

| | Archive | Delete |
| :--- | :--- | :--- |
| Plan slot | Freed | Freed |
| Findings | Kept, frozen | **Deleted** |
| Scans at the root | Leave the folder out | No longer know the folder |
| Can it be undone? | Yes, if the plan has a free slot | No |
| Last folder of the repository | The repository is still a monorepo | The repository is no longer a monorepo |

Prefer **Archive** when the service is gone but its history matters. The other folders are not affected, and their scans go on.

Only the scan at the root, or in a folder that holds registered folders, leaves an archived folder out. A scan that names it with `--folder`, or that runs inside it, still runs, although its asset accepts no new findings. Remove those scans from your pipelines.

Deleting takes some time to finish, because the findings are deleted first.

## Current limits

- A repository that is already one asset cannot be converted into a monorepo.
- There is no button to undo the declaration.
- A folder cannot be inside another registered folder, and the folder of an asset cannot be changed.
- Up to 100 folders can be registered at a time.
- Code outside the registered folders is on no asset.
- Two assets of a monorepo cannot be merged into one.
- GitHub security alerts are not synchronized into a monorepo.
- The folders marked in the Preview are a guess. Always check them.
- In the JSON report of a scan of several folders, no field names the folder or the asset of a finding: read the folder from the path. A dependency finding of a shared file at the root, such as `package-lock.json`, is listed once for each folder.
- The ids in the JSON report of a dry run do not all match those of a folder's asset. See [Dry run](#dry-run).

## Error messages

### In the pipeline

| Message | What to do |
| :--- | :--- |
| `this company has a repository declared as a monorepo, which requires Conviso AST 4.2.0 or newer: update the Conviso AST this pipeline runs` | Update Conviso AST in this pipeline. This appears in **any** repository of the company, even one that is not a monorepo. See [Update Conviso AST](#1-update-conviso-ast). |
| `this asset is a folder of a repository declared as a monorepo, and scanning a folder alone requires Conviso AST 4.2.0 or newer: update the Conviso AST this pipeline runs` | Same as above. |
| `validation failed: this asset is a folder of a repository declared as a monorepo, and scanning a folder alone requires Conviso AST 4.2.0 or newer: replace the Conviso CLI this pipeline runs with it` | This pipeline runs the old CLI (`convisocli`). Replace it with Conviso AST 4.2.0 or newer. Look for this message **in green pipelines too**: some commands of the old CLI show it and end with success. |
| `Multiple assets found matching the URL ...` | Same cause: the old CLI found more than one folder and cannot choose. Replace it. Do not set an asset id instead, because the scan is refused then too. |
| `... is declared as a monorepo and has no folder registered, and its root is never an asset.` | Usually, the API key has no access to the assets of the folders: check its access first. If the assets do not exist, register the folders. |
| `MONOREPO - services/old: failed, not in this checkout (asset 3270)` | The folder was removed or renamed. Register the new folder, if there is one, and archive or delete the old asset. |
| `--folder names services/nothing, which is not a folder of this checkout` | Fix the name of the folder. Nothing was scanned. |
| `--folder names folders from the root of the repository, and ... is not one` | Run the command at the root of the repository. |
| `... It was imported as one asset: drop --folder to scan it whole, on that asset.` | The whole repository is already an asset, so it cannot be a monorepo. Remove `--folder`. |
| `... cannot declare ... as one: Company does not have access to monorepo support.` | Monorepo support is not on for your company. Ask your account manager. |
| `the asset id given (...) is of no folder of ...` | Remove `CONVISO_ASSET_ID` or `--asset-id` from the pipeline. If the id is right, check that the API key has access to that asset. |
| `the asset id given (...) is that of the folder ..., which is not below ...` | The scan runs in a folder that holds registered folders, such as `services`, with the asset id of a folder outside it. Run it at the root, or remove the id. |
| `this sparse checkout leaves versioned files of ... out` | Check out the whole folder: `git sparse-checkout add <folder>`. |
| `this api key may not write AST results to company ...` | Ask a company Admin for the **Write results to the platform** permission. |
| `the platform refused to create its asset: ...` | Read the reason at the end of the message. It is usually the plan limit (`Asset limit reached`), the access of the API key, or a folder inside another one. |
| `MONOREPO - Out of open files: scanned ... of ... folder(s), stopped before ...` | The runner ran out of open files. Raise its limit (`ulimit -n`) and run again. |

### On the Platform

| Message | What to do |
| :--- | :--- |
| This repository is already an asset. Converting it into a monorepo is not available yet, so its folders cannot be registered.<br />This repository is already an archived asset. Converting it into a monorepo is not available yet, so its folders cannot be registered.<br />This repository already has an asset at its root, active or archived, so it cannot be declared a monorepo. | Keep scanning it as one asset. Deleting that asset makes room for the folders, but **also deletes its findings**. Archiving it is not enough. |
| This repository already has assets in folders that sit one inside another. Delete one of them before declaring it a monorepo. | Delete the inner or the outer one. |
| This folder is inside, or holds, a folder that already has an asset. | Choose another folder. |
| This would create 4 assets, and the plan has 3 free slots. | Leave out some folders, archive assets you do not use, or ask your account manager for a higher limit. |
| No connection you manage reaches this repository, so its folders cannot be listed. | Type the folders, or connect the provider first. |
| We could not find this repository through your GitHub connection. | Check the URL, and whether the connection has access to the repository. |
| This repository could not be read, so its folders cannot be listed. | Click **Try again**, or type the folders. |
| The provider refused this connection's access to the repository. | Reconnect the connection or review its permissions. Then register again. |
| Another monorepo registration of this company is running. | Wait a moment and try again with the same folders. |
| Another change to your company's monorepos is running, so no asset was archived. | Wait a moment and try again. |
| On-demand scans of a declared monorepo run on a folder, once monorepo scanning is enabled and the repository is linked to a GitHub, GitLab, Azure DevOps or Bitbucket integration. | **Run AST** is off, usually because no folder was registered through a connection. Register one new folder [through a connection](#through-a-connection). |
| The AST orchestrator is not configured for this integration | **Run AST** is off because the Scan Setup of the connection has no orchestrator yet. Fill in the orchestrator fields. See [Scan Setup](../security-scans/scan-setup.md). |
| this repository is declared as a monorepo: inform the folder of the asset (subprojectPath) | You are adding a scanner project without a folder. Fill in **Folder**, or the folder field of the sync step. |
| this repository is declared as a monorepo: merging assets into a monorepo is not supported | Keep the assets separate. |
| At least one asset was not unarchived: it would be at the root of a monorepo, where only folders have assets. | That asset is of the whole repository. Keep it archived. |

### On the pull request

| Message | What to do |
| :--- | :--- |
| Not scanned: the pull request scan does not cover monorepos yet | {/* monorepo-pr-scans off */}Pull request scans of monorepos are not on for your company. See [Pull request scans](#pull-request-scans). |
| Not scanned: no folder of this monorepo has an asset yet | {/* monorepo-pr-scans on */}Register the folders, or unarchive the ones you still use. |

## Related guides

- [Conviso AST](../security-scans/conviso-ast/conviso-ast.md)
- [Security Gate](../security-scans/security-gate.md)
- [Scan Setup](../security-scans/scan-setup.md)
- [Pull Request Scanning](../security-scans/pull-requests/pull-requests.md)
- [Asset Management](./asset-management.md)
- [Repositories and Branches](./repositories-and-branches.md)

## Support

If you need help to set up a monorepo, please contact our support team.
