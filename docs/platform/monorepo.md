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

Remember the pipelines that are easy to forget: scheduled ones, the ones of old branches, and the orchestrator. The orchestrator is a pipeline like the others: check the image tag in its file, and also [that it passes on the asset ids](#scans-on-merge-and-run-ast).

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

To find out, go to **Inventory > Assets**, set **Type** to **Repository**, and search for the name of the repository. An asset with a folder next to its URL is of that folder. An asset without one is of the whole repository. Archived assets count too, and the list hides them by default.

<div style={{textAlign: 'center'}}>

![List of assets, with the folder of each asset next to its URL](../../static/img/platform/monorepo-asset-list.png "Each asset of a monorepo shows its folder next to the URL.")

</div>

:::caution Register the folders before the first scan or import
Two things create an asset for the whole repository, and then it can no longer be declared:

- **A scan at the root.** In a repository that has no asset and is not a monorepo yet, `conviso ast run` creates one for the whole repository. Register the folders before you add the scan to the pipeline.
- **A connection that imports all repositories.** Register the folders before that import, or leave the repository out of it.
:::

### 4. Check access and plan

- Each folder uses **one asset slot** of your plan.
- The API key of the pipeline needs the **Write results to the platform** permission, and its Access has to include the asset of each folder. It does not need to create assets. The default profile **Service Account (CI/CD)** has the permission. See [Conviso AST permissions](./user-management.md#conviso-ast-permissions).
- To register the folders on the screen, you need permission to create assets. To do it through a connection, you also need permission to edit that integration.
- If the form to create a repository does not ask **What becomes an asset?**, monorepo support is not on for your company. Ask your account manager.

## What changes

| | One asset for the repository | Monorepo |
| :--- | :--- | :--- |
| Assets | One, for all the code | One for each folder you register |
| Findings | All together | Each finding is on the asset of its folder |
| Security Gate | One result | One result for each folder |
| Plan slots | One | One for each folder |
| Scan at the root | Scans everything into one asset | Scans the folders you name, each into its own asset |
| Code outside the folders | Scanned | Scanned into the asset of **every** folder |

The last line matters. In the example, a finding in `infra/` appears on `services/auth` and on `services/payments`, and counts in the Security Gate of both. See [Code outside the folders](#code-outside-the-folders).

## Register the folders

You register the folders on the Platform, before the first scan. A scan never registers a folder and never declares a monorepo.

There are two ways:

| | Through a connection | By URL |
| :--- | :--- | :--- |
| What you need | A connection that has access to the repository | Only the URL |
| How you choose the folders | From a list | You type them |
| Scans in your own pipeline | Yes | Yes |
| Scans run by Conviso (on merge, on pull requests, **Run AST**) | Yes, when they are set up | Not by itself |

If you want Conviso to run scans for you, connect the provider **before** you register the folders. One folder registered through the connection is enough: from then on, those scans cover **every** registered folder of the repository, including the ones registered by URL.

Both use the same form. It looks for a connection with access to the URL, and asks you to type the folders when there is none.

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

### Declare without creating an asset

Some repositories already have assets in folders but were never declared as a monorepo. When you open the form for that repository and choose no new folder, the button changes to **Declare as a monorepo**.

<div style={{textAlign: 'center'}}>

![Button Declare as a monorepo, next to the note that no asset will be created and that it cannot be undone here](../../static/img/platform/monorepo-declare-button.png "No asset is created, and it cannot be undone here.")

</div>

- No asset is created, and no plan slot is used.
- The existing assets stay as they are.
- As with any monorepo, [there is no button to undo it](#2-know-what-cannot-be-undone).

With no connection, type at least one folder that already has an asset to see the button.

### Add more folders later

Register them in the same way. The folders that already have an asset appear as **Already registered** and do not change.

Then update the pipeline of the repository:

- If it runs at the root, add the new folder to the scan and to the Security Gate. They cover only the folders you name.
- Check that the Access of the API key includes the new asset.

The scans that Conviso starts after a merge include the new folder on their own.

### Rules for folders

- A folder cannot be inside another registered folder. Choose `services/auth` or `services/auth/api`, not both.
- The root of the repository cannot be an asset.
- A folder that is a git submodule is not scanned as a folder of the monorepo, even when the checkout initializes it: the scan fails for that folder. A submodule is a repository of its own, so run `conviso ast run` inside it to scan it as one.
- A folder that is a symbolic link counts as missing from the repository. Register the folder that it points to.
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

There are three ways to run the scan. All of them report each finding with its path from the root of the repository, and all of them also cover the [code outside the folders](#code-outside-the-folders).

| Command | What it scans |
| :--- | :--- |
| `conviso ast run --folder <folder>` at the root | The folders you name |
| `conviso ast run --asset-id <id>` at the root | The folders of the assets you name |
| `conviso ast run` inside a folder | Only that folder |

At the root, the command has to say which folders it covers. `conviso ast run` alone is refused there, and the message lists the registered folders:

```text
ERROR - MONOREPO - https://github.com/acme/shop is a monorepo, and folders of it are registered as assets on the Conviso Platform (services/auth, services/payments). Say what to cover: --folder <folder>, once for each folder, or --asset-id <id>, once for the asset of each folder. Nothing was scanned.
```

### At the root, by folder

Use this when one pipeline covers the whole repository. Give `--folder` once for each folder:

```bash
conviso ast run --folder services/auth --folder services/payments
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
        run: conviso ast run --folder services/auth --folder services/payments
      - name: Security Gate
        run: conviso vulnerability assert-security-rules --folder services/auth --folder services/payments
```

The last step is optional. It fails the pipeline when the [Security Gate](#security-gate) of a folder fails.

The log shows the folders at the start and the result of each one at the end:

```text
INFO - MONOREPO - Root of https://github.com/acme/shop: scanning 2 folder(s), each on its own asset: services/auth, services/payments
INFO - MONOREPO - Outside every registered folder, scanned on the asset of each folder of this run: .github/, .gitignore, README.md, infra/, package-lock.json, package.json
INFO - MONOREPO - Folder services/auth (1/2)
...
INFO - MONOREPO - Folder services/payments (2/2)
...
INFO - MONOREPO - services/auth: ok (asset 3268)
INFO - MONOREPO - services/payments: ok (asset 3269)
INFO - SARIF - report saved to /tmp/output.sarif
INFO - JSON - report saved to /tmp/conviso-findings.json
INFO - AST - exitcode = 0
```

Each line starts with the date and the time, left out here.

What to expect:

- The folders are scanned one after the other, so the time grows with the number of folders.
- If one folder fails, the others are still scanned, and the command fails at the end.
- If the **Compliance Policy** of a folder blocks a license or a package, the others are still scanned, and the command fails at the end. Each folder follows the policy of its own asset.
- If a folder you name has no asset, or is no longer in the repository, **nothing is scanned**. Register the folder, or remove it from the command.
- An archived folder that you name is still scanned, although its asset accepts no new findings. Remove it from the command.
- The scan writes one SARIF report (`/tmp/output.sarif`) and one JSON report of the findings (`/tmp/conviso-findings.json`) with the findings of every folder, each with its path from the root of the repository. No field names the folder: read it from the path. Neither report is written when a folder fails.

The exit code says why the command failed. When there is more than one reason, 10 comes first, then 11, then 1:

| Exit code | Meaning |
| :--- | :--- |
| `0` | Every folder was scanned. |
| `1` | The command was refused, or a folder failed. |
| `10` | The license policy or the package policy blocked at least one folder. |
| `11` | The licenses of at least one folder could not be checked, and its policy is set to fail in that case. |

### At the root, by asset id

Instead of the folders, you can give the id of the asset of each one. The list of assets shows the ids:

```bash
conviso ast run --asset-id 3268 --asset-id 3269
```

Or use the variable, with the ids separated only by commas, without spaces:

```bash
export CONVISO_ASSET_ID=3268,3269
conviso ast run
```

The scans that Conviso starts work this way. The log, the reports, and the exit codes are the same as by folder, but a list of several ids does not stop at the first problem:

- A folder whose asset is archived is left out, and it does not make the command fail.
- If a folder is no longer in the repository, the others are still scanned. The same happens with a wrong id, or with the id of an asset that the API key cannot access. In these cases, the command fails at the end with exit code 1, and writes neither report.

`--asset-id` wins over the variable. Do not combine several ids with `--folder`: the command is refused.

### Inside one folder

Use this when each service has its own pipeline, in a repository that **is already a monorepo**. In any other repository, a scan inside a folder reports to an asset of that folder alone, without the URL and the branch of the repository. When monorepo support is on for your company, the log of that scan says so. For the folder to have its own asset in the repository, [register it](#register-the-folders).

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

:::caution Do not set an asset id inside a folder
Here, leave out `--asset-id` and `CONVISO_ASSET_ID`, even with the id of the asset of that folder. With an id, the scan covers only the path it runs in:

- The code outside the folders is not scanned.
- The secrets that other scans recorded on that asset are **closed**. The next scan without the id opens them again, but without the status they had, such as Risk Accepted.

If your pipeline sets `CONVISO_ASSET_ID` for every job, unset it in this one.
:::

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

With `paths`, a change only in `infra/` does not start this scan. The asset of the folder shows that change after its next scan.

In a monorepo, where you run the scan matters:

| Where | What happens |
| :--- | :--- |
| In a registered folder, such as `services/auth` | Scans that folder |
| Deeper than a registered folder, such as `services/auth/src` | Scans the whole of `services/auth` |
| Above registered folders, such as `services` | Refused, unless you give `--asset-id` for the asset of each folder below it. `--folder` is refused there |
| In a folder that is not registered, nor inside one that is | Refused. [Register the folder](#register-the-folders) first |

### Code outside the folders

Some code is in no registered folder: in the example, `infra/`, `.github/`, and the files at the root. Every scan covers it too, whichever folders you name:

- Its SAST, IaC, and secret findings are recorded on the asset of **each folder that the scan covers**.
- They count in the [Security Gate](#security-gate) of each of those folders, so one finding in `infra/` can fail them all.
- Fix it once. The finding closes on each asset at the next scan of that folder.
- Each asset follows its own rules and excluded paths.

The log lists this code in the line `Outside every registered folder`.

**A folder that looks like a project is the exception.** If nobody registered it, it is **not scanned on any asset**, and the log asks you to register it. For example, with a new `services/catalog` that has its own `package.json`:

```text
WARNING - MONOREPO - Not scanned on any asset: services/catalog/. Each has a dependency manifest or a Dockerfile of its own and is not registered. Register it as a folder of the monorepo on the Conviso Platform for it to be scanned on its own asset.
```

The findings that its files already have on other assets **stay open** until you register the folder, because no scan reads those files. While the repository has a folder like this, the findings of secrets in deleted files stay open too.

A folder looks like a project when it has one of these:

- A dependency file, such as `package.json`, `go.mod`, `pom.xml`, or `requirements.txt`. This includes shared libraries.
- A Dockerfile. One for development, such as `Dockerfile.dev`, does not count, nor does one in a folder of tools, such as `tools/` or `infra/`.

When you register a folder, the findings that its files had on the other assets close at the next scan of each one. An archived folder still counts as registered: its code is on no other asset.

Dependencies follow another rule. See [Dependencies](#dependencies-sca-and-sbom).

### Container images

A container image belongs to one asset. At the root, name exactly one folder:

```bash
conviso container run acme/auth:1.0 --folder services/auth
```

### Dry run

With `--dry-run`, nothing is created or sent. All the code is scanned together, so the command does not need to name the folders at the root. `--folder` and a list of asset ids are ignored.

The ids in the JSON report of a dry run do not all match the findings of a folder's asset. Inside a folder, the SAST, IaC, and secret ids do not match. At the root, the SAST and IaC ids do not match. The dependency (SCA) ids always match. To compare findings with those of a folder's asset, use the JSON report of a scan without `--dry-run`, inside the folder or at the root.

## Security Gate

The [Security Gate](../security-scans/security-gate.md) compares the findings of an asset with the limits you set, and fails the pipeline when they are exceeded. Run it after the scan, from the same directory. At the root, name the folders, as in the scan:

```bash
conviso vulnerability assert-security-rules --folder services/auth --folder services/payments
```

You get one result for each folder:

```text
💬 Security gate by folder:
   services/auth: FAIL
   services/payments: PASS
```

- At the root, the command that names no folder is refused, and ends with exit code 1. Inside a registered folder, it needs no option and evaluates that folder.
- `--asset-id` and `CONVISO_ASSET_ID` also work at the root. With several ids, archived folders are left out and do not fail the gate. A wrong id, or one that the API key cannot access, makes the command fail after the other folders are evaluated.
- The findings in the [code outside the folders](#code-outside-the-folders) count in the result of each folder.
- `NOT_APPLIED` means that the gate gave no verdict for that folder. When no rule applies to it, or when it has no asset yet, the command does not fail for that reason. When the Platform could not be reached, it does.
- If any folder fails, the command ends with exit code 1.
- With `-o gate.json`, the file holds the overall status and a `folders` list with the result of each one.
- The gate never creates assets. Register the folders and scan them first.
- The command prints a deprecation banner. It still works. See [Running Security Gate in CI/CD with AST](../security-scans/security-gate.md#running-security-gate-in-cicd-with-ast).

## Scans on merge and Run AST

Conviso can also start the scans, with the orchestrator. If your own pipeline already scans the repository after each merge, you do not need both.

This requires a [Scan Setup](../security-scans/scan-setup.md), and:

- At least one folder registered **through a connection**. From then on, every registered folder is scanned, including the ones registered by URL. Until then, nothing is scanned on merge, and **Run AST** is off.
- Conviso AST 4.2.0 or newer in the orchestrator pipeline.
- An orchestrator file that uses the `asset_id` input. Conviso sends in it the ids of the assets to scan, and the file has to pass them on in `CONVISO_ASSET_ID`.

The file in our orchestrator guides ([GitHub](../integrations/github-ast-orchestrator.md), [GitLab](../integrations/gitlab-ast-orchestrator.md), [Azure DevOps](../integrations/azure-devops-ast-orchestrator.md), and [Bitbucket](../integrations/bitbucket-ast-orchestrator.md)) already does this, so you have nothing to edit. If your file does not use `asset_id`, the scan names no folder and is refused: update the file. Do not write a fixed asset id in it.

| Action | What is scanned |
| :--- | :--- |
| Merge into a branch covered by the setup | Every registered folder that is not archived, in one run |
| **Run AST** on the asset of a folder | Only that folder |

Both also cover the [code outside the folders](#code-outside-the-folders).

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
- A new finding outside every registered folder, such as in `infra/`, counts for **every** registered folder. The pull request scan does not add it to any asset. The scan after the merge records it, as [Code outside the folders](#code-outside-the-folders) explains.
- The exception is a folder that looks like a project and is not registered, such as `libs/ui` with a `package.json`. No scan records its findings after the merge, so [register the folder](#register-the-folders) to give them an asset. In the pull request, they count for **no** folder, and the summary lists them under **New findings in folders that are not registered**. That holds only if the folder already looked like a project before the pull request. If the pull request creates or renames it, or adds its dependency file or Dockerfile, the findings count for **every** registered folder.
- If the pull request changes no registered folder and brings no new finding that counts for one, the check passes with **No asset affected**.

At least one folder must be registered **through a connection**. From then on, every registered folder is covered, including the ones registered by URL. See [Pull Request Scanning](../security-scans/pull-requests/pull-requests.md).

{/* monorepo-pr-scans on: end */}

## Dependencies (SCA and SBOM)

The scan of a folder reads the dependency files of that folder **and the ones above it**, never the ones of another folder.

In the example, `package-lock.json` is at the root and is shared by both services. Its packages are on both assets, so the same vulnerability appears on `services/auth` and on `services/payments`. This is expected: fix it once, in the shared file, and both close on their next scan.

If each service has its own lock file and there is none at the root, each asset shows only its own packages.

Some files that set dependency versions are not read, in a monorepo or in any other repository:

- **Gradle version catalog** (`gradle/libs.versions.toml`): a dependency declared through it, such as `libs.jackson.databind`, is not picked up from the build file. Dependencies written as `group:artifact:version` in the build file are.
- **`go.work`**: the versions listed are the ones in each `go.mod`, so a `replace` written in `go.work` is not applied.
- **.NET `Directory.Packages.props`**: a package that takes its version from it is listed without a version and gets no vulnerability finding. To have it checked, commit the `packages.lock.json` of the project, which NuGet writes when `RestorePackagesWithLockFile` is `true`.
- **`uv.lock`**: the scan reads `pyproject.toml`, so a dependency declared there with a range, such as `requests>=2.0`, is listed without a version and gets no vulnerability finding. To have it checked, run `uv export -o requirements.txt` in the folder of the project before the scan.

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
| Scans that Conviso starts | Leave the folder out | Leave the folder out |
| Your scans with `--folder` | Still run, but the asset accepts no new findings | Are refused, and nothing is scanned |
| Your scans with several asset ids | Leave the folder out | Scan the other folders, and fail at the end |
| Your scans inside the folder | Still run, but the asset accepts no new findings | Are refused |
| Can it be undone? | Yes, if the plan has a free slot | No |
| Last folder of the repository | The repository is still a monorepo | The repository is no longer a monorepo |

Prefer **Archive** when the service is gone but its history matters. The assets of the other folders are not affected.

In both cases, update your pipelines: remove the folder from the commands that name it, and remove the scans that run inside it.

Deleting takes some time to finish, because the findings are deleted first.

## Current limits

- A repository that is already one asset cannot be converted into a monorepo.
- There is no button to undo the declaration.
- A folder cannot be inside another registered folder, and the folder of an asset cannot be changed.
- Up to 100 folders can be registered at a time.
- At the root, the scan and the Security Gate have to name the folders. No option covers all of them.
- A folder that looks like a project and is not registered is on no asset. See [Code outside the folders](#code-outside-the-folders).
- The scan of a folder is full by default, so the SAST and IaC findings of a file that was deleted or renamed stay open. Set them to **Fixed**, or run a scan with `BASELINE_COMMIT` set to a commit from before that change.
- Two assets of a monorepo cannot be merged into one.
- GitHub security alerts are not synchronized into a monorepo.
- The folders marked in the Preview are a guess. Always check them.
- In the JSON report of a scan of several folders, no field names the folder or the asset of a finding: read the folder from the path. A finding outside the folders, and a dependency finding of a shared file at the root, such as `package-lock.json`, are listed once for each folder.
- The ids in the JSON report of a dry run do not all match those of a folder's asset. See [Dry run](#dry-run).

## Error messages

### In the pipeline

| Message | What to do |
| :--- | :--- |
| `this company has a repository declared as a monorepo, which requires Conviso AST 4.2.0 or newer: update the Conviso AST this pipeline runs` | Update Conviso AST in this pipeline. This appears in **any** repository of the company, even one that is not a monorepo. See [Update Conviso AST](#1-update-conviso-ast). |
| `this asset is a folder of a repository declared as a monorepo, and scanning a folder alone requires Conviso AST 4.2.0 or newer: update the Conviso AST this pipeline runs` | Same as above. |
| `validation failed: this asset is a folder of a repository declared as a monorepo, and scanning a folder alone requires Conviso AST 4.2.0 or newer: replace the Conviso CLI this pipeline runs with it` | This pipeline runs the old CLI (`convisocli`). Replace it with Conviso AST 4.2.0 or newer. Look for this message **in green pipelines too**: some commands of the old CLI show it and end with success. |
| `Multiple assets found matching the URL ...` | Same cause: the old CLI found more than one folder and cannot choose. Replace it. Do not set an asset id instead, because the scan is refused then too. |
| `... is a monorepo, and folders of it are registered as assets on the Conviso Platform (...). Say what to cover: ...` | The command runs at the root and names no folder. Add `--folder` once for each folder, or give the asset ids. In the orchestrator, update the file, so that it uses `asset_id`. See [Scans on merge and Run AST](#scans-on-merge-and-run-ast). |
| `services/orders: no asset registered for this folder of ... on the Conviso Platform, or none that this API key's Access reaches.` | [Register the folder](#register-the-folders). If it already has an asset, give the API key access to it. |
| `... is declared as a monorepo and has no folder registered that this API key reads, and its root is never an asset.` | Usually, the API key has no access to the assets of the folders: check its access first. If the assets do not exist, register the folders. |
| `--folder names folders of a monorepo, and ... is not one on the Conviso Platform.` | Register the folders first. If the whole repository is already an asset, it cannot be a monorepo: remove `--folder`. |
| `--folder names folders of a monorepo, and the Conviso Platform cannot say whether ... is one: ...` | Read the reason at the end of the message. Usually, monorepo support is not on for your company: ask your account manager. |
| `--folder names services/nothing, which is not a folder of this checkout` | Fix the name of the folder, or remove it from the command if it no longer exists. Nothing was scanned. |
| `--folder names folders from the root of the repository, and ... is not one` | Run the command at the root of the repository. |
| `MONOREPO - services/old: failed, not in this checkout (asset 3270)` | The folder was removed or renamed, or it is a [symbolic link](#rules-for-folders). Register the new folder, or the one that the link points to. Archive or delete the old asset, and remove its id from the command. |
| `Registered on the Conviso Platform, but with no versioned file in this repository: services/old.` | The folder was removed or renamed. The scan continues. If it was renamed, register the new folder and archive the old asset. If it was removed, archive its asset. The message does not appear for archived assets. |
| `the asset id given (...) is of no folder of ...`<br />`none of the asset ids given (...) is of a folder of ...`<br />`Asset id ...: of no folder of ... that this API key reads` | Check the ids. If they are right, give the API key access to those assets. |
| `the asset id given (...) is that of the folder ..., which is not below ...` | The scan runs in a folder that holds registered folders, such as `services`, with the asset id of a folder outside it. Run it at the root, or remove the id. |
| `'...' is not a list of asset ids` | In `CONVISO_ASSET_ID`, separate the ids only by commas, without spaces: `3268,3269`. |
| `--folder names the folders to cover, and so do the asset ids given (...)` | Keep only one of them. If you use `--folder`, check that the pipeline does not set `CONVISO_ASSET_ID`. |
| `several asset ids were given (...), each of a folder of ..., and this run is inside one` | Run the command at the root, or remove the ids to scan only that folder. |
| `several asset ids were given (...), which only the folders of a monorepo take` | The repository is not a monorepo. Give one id, or none. |
| `Not scanned on any asset: services/catalog/.` | The folder looks like a project and is not registered. [Register it](#register-the-folders), and add it to the command. See [Code outside the folders](#code-outside-the-folders). |
| `The files outside the registered folders are scanned on no asset, ...: the Conviso Platform does not list every registered folder to this API key` | The folders were scanned, but the code outside them was not. Ask a company Admin to check the [Conviso AST permissions](./user-management.md#conviso-ast-permissions) of the API key. |
| `Outside every registered folder and not in this checkout, so not scanned` | The checkout does not have the whole repository. Check it out whole to scan the files that the message lists. Their findings stay as they are. |
| `this sparse checkout leaves versioned files of ... out` | Check out the whole folder: `git sparse-checkout add <folder>`. |
| `this api key may not write AST results to company ...` | Ask a company Admin for the **Write results to the platform** permission. |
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
