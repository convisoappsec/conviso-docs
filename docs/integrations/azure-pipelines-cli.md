---
id: azure-pipelines-cli
title:  Azure Pipelines Integration
description:  Integrate the Conviso Platform seamlessly into your Azure DevOps Pipelines to automate and streamline your security processes. Discover!
keywords:  [Azure Pipelines Integration]
image: '/static/img/azurepipelinesseo.png'
---

<div style={{textAlign: 'center'}}>

![img](../../static/img/azure-pipelines.png 'Azure Pipelines')

</div>


## Introduction

Integrate the Conviso Platform seamlessly into your [Azure DevOps Pipelines](https://dev.azure.com/) to automate and streamline your security processes. This integration ensures thorough security assessments for your applications throughout the development lifecycle.

You can run the Conviso Platform AST (Application Security Testing), which offers Static Application Security Testing (SAST), Software Composition Analysis (SCA), Infrastructure as Code (IaC) analysis, SBOM generation and secret detection directly on your Azure Pipelines.

This integration provides the **CLI as a Docker** image for executing tasks and establishing connections with the Conviso Platform.

[Explore our Integration page to learn more and supercharge your Application Security Program with Conviso Platform.](https://cta-service-cms2.hubspot.com/web-interactives/public/v1/track/redirect?encryptedPayload=AVxigLKtcWzoFbzpyImNNQsXC9S54LjJuklwM39zNd7hvSoR%2FVTX%2FXjNdqdcIIDaZwGiNwYii5hXwRR06puch8xINMyL3EXxTMuSG8Le9if9juV3u%2F%2BX%2FCKsCZN1tLpW39gGnNpiLedq%2BrrfmYxgh8G%2BTcRBEWaKasQ%3D&webInteractiveContentId=125788977029&portalId=5613826)

## Prerequisites

Before using Conviso Platform with Azure Pipelines, you must ensure that:

1. You have your Conviso API Key, a code that identifies you to Conviso Platform. Find yours [using this tutorial](../api/api-overview.md#generate-api-key). To send results to the Platform, the key's profile needs **Write results to the platform**; **Run** is enough for `--dry-run`. See [Required permissions](../security-scans/conviso-ast/conviso-ast.md#required-permissions).

2. A [new pipeline is created to run the automation](https://learn.microsoft.com/en-us/azure/devops/pipelines/create-first-pipeline?view=azure-devops#:~:text=Go%20to%20the%20Pipelines%20tab,start%20with%20an%20Empty%20job.). Follow these steps:
* Click on "**Pipelines**" in the left-hand menu.
* Click "**New Pipeline**" and configure it based on your project type.
* You will arrive at your pipeline's ```YAML document```.

<div style={{textAlign: 'center'}}>

![img](../../static/img/azure-pipelines1.png "Azure Pipelines page for create a new pipeline")

</div>

3. Set two environment variables for the runner: ```CONVISO_API_KEY```.
To set a variable for a build pipeline:
* Go to the **Pipelines** page, select the relevant pipeline, and click "**Edit**."
* Locate the **Variables** section for that pipeline.
* Add or update the variable, optionally marking it as secret.
* **Save** the pipeline changes.

<div style={{textAlign: 'center'}}>

![img](../../static/img/azure-pipelines2.png "Azure Pipelines page for review your yaml pipeline")

</div>

## Perform a Conviso AST scan to analyze your application's security
Empower your security analysis with Application Security Testing (AST) by directly incorporating the Conviso AST scan into your pipeline. A single `conviso ast run` covers SAST, SCA, IaC, SBOM and secret analysis, all integrated within your pipeline.

Follow the script below to integrate it seamlessly into your pipeline, creating a comprehensive solution within your ```azure-pipelines.yml``` file:

```yml
trigger:
  - master  
jobs:
- job: Conviso_Appsec_AST
  pool:
    vmImage: ubuntu-latest
  container:
    image: 'convisoappsec/convisoast'

  steps:
    - checkout: self
      persistCredentials: true
    - bash: |
          conviso ast run
      displayName: 'Running Conviso AST'
      env:
         CONVISO_API_KEY: $(CONVISO_API_KEY)
```

The identified vulnerabilities will be automatically sent the new Asset created on Conviso Platform. 

## Running Conviso AST with the Azure DevOps task

Instead of running the CLI inside a container job, you can add the **Conviso AST** task from the Azure DevOps Marketplace. A single task covers Static Application Security Testing (SAST), Software Composition Analysis (SCA), Infrastructure as Code (IaC), Software Bill of Materials (SBOM), secret and container scanning, and it resolves the branch, the sources directory and the output location from the pipeline itself. To configure it, follow these steps:

1. Access the Azure DevOps Marketplace.
2. Search for **Conviso AST** or directly visit [this link](https://marketplace.visualstudio.com/items?itemName=Conviso.convisoAstTask).
3. Click on **Get it free**.
4. Edit Your Azure DevOps Pipeline.
5. Configure the Pipeline with the Following Code:
```yaml
trigger:
  batch: true
  branches:
    include:
      - staging
      - main

pr: none

pool:
  vmImage: ubuntu-latest

variables:
  - name: CONVISO_COMPANY_ID
    value: '<<FILL_IT_HERE>>'

steps:
  - checkout: self
    fetchDepth: 0

  - task: ConvisoAST@1
    displayName: Conviso AST
    inputs:
      apiKey: $(CONVISO_API_KEY)
      companyId: $(CONVISO_COMPANY_ID)
```
6. Replace `<<FILL_IT_HERE>>` with your company ID, and adjust the pipeline settings below to your workflow.
7. Save it and run the pipeline.

**Pipeline Settings**: the task itself needs only the two inputs above — everything around it is a starting point you should adapt:
- `trigger.branches.include`: The branches worth scanning. `staging` and `main` are an example, so use your own.
- `batch: true`: Runs one scan at a time per branch and collapses the commits queued behind it. Remove it to scan every push.
- `pr: none`: No scan on pull request builds. Remove it to scan pull requests as well.
- `fetchDepth: 0`: Full history, required only when you use `baselineRef`. Without it, the default shallow clone is enough.

**Field Descriptions**:
- apiKey: Your [Conviso API Key](../api/api-overview.md#generate-api-key), referenced as `$(CONVISO_API_KEY)` in the pipeline variables. Always store it as a secret variable.
- companyId: Your company ID in the Conviso Platform, referenced above as the `CONVISO_COMPANY_ID` pipeline variable.
- scanTypes: Which scan types to run — `sast`, `sca`, `iac`, `sbom`, `secret`, `container`. Optional; leave it empty to run all of them.
- imageName: The image analyzed by the `container` scan (e.g. `myorg/app:$(Build.BuildId)`). Optional, and the `container` scan is skipped without it.
- baselineRef: Branch to compare against so only what changed is scanned, such as `main` or `$(System.PullRequest.TargetBranch)`. Optional, and it requires `fetchDepth: 0` on the checkout step.
- assetId: Pins the scan to a specific asset, skipping the automatic lookup by repository URL. Optional; use it if a scan stops with an asset ambiguity error.

**Expected Behaviors**:
- **Branch association**: The scan is recorded against the branch the build is for. In a **Pull Request** build, this is the branch the PR is coming **from**, so its findings are not filed under the target branch.
- **Findings never fail the build**: The task fails only when a scan or an upload fails. Add `continueOnError: true` to the step if you do not want even that to stop the pipeline.
- **Session archive**: Every run writes a zip with the raw output of each scan and the debug log to `$(Agent.TempDirectory)`. It is not published automatically — add a `PublishBuildArtifacts@1` step if you want to keep it, as it is the first artifact Conviso support asks for.

:::note
The task requires a **Linux x64** agent with Docker, such as `vmImage: ubuntu-latest`. If the agent already has the `conviso-ast` CLI and its scanner binaries installed, the task uses them directly and no Docker is required.
:::

## Running the Conviso Containers

To perform the [Conviso Containers](../security-scans/conviso-containers/conviso-containers.md), you can use the example configuration below:

```yml
trigger: none
  - master  
jobs:
- job: Conviso_Containers
  pool:
    vmImage: ubuntu-latest
  container:
    image: 'convisoappsec/convisoast'

  steps:
    - checkout: self
      persistCredentials: true
    - bash: |
          export DOCKER_BUILDKIT=1
          export IMAGE_NAME='vulnerables/web-dvwa'
          export IMAGE_TAG='latest'
          docker build -t $IMAGE_NAME:$IMAGE_TAG .
          conviso container run "$IMAGE_NAME:$IMAGE_TAG"
      displayName: 'Running Conviso AST'
      env:
         CONVISO_API_KEY: $(CONVISO_API_KEY)
```

If you'd like to scan a public image available on DockerHub, modify the configuration as shown below:

```yml
trigger: none
  - master  
jobs:
- job: Conviso_Containers
  pool:
    vmImage: ubuntu-latest
  container:
    image: 'convisoappsec/convisoast'

  steps:
    - checkout: self
      persistCredentials: true
    - bash: |
          export IMAGE_NAME='vulnerables/web-dvwa'
          export IMAGE_TAG='latest'
          docker pull $IMAGE_NAME:$IMAGE_TAG
          conviso container run "$IMAGE_NAME:$IMAGE_TAG"
      displayName: 'Running Conviso AST'
      env:
         CONVISO_API_KEY: $(CONVISO_API_KEY)

```

:::note
These are only examples. You are required to provide the image for scanning, and you can use alternative methods based on your environment.

The `IMAGE_NAME` and `IMAGE_TAG` are variables that should be adjusted based on your project. For example, you may want to name the image after your project or version it differently.
:::

## Importing and Synchronizing Assets from External Scanners

Integrating the Conviso Platform with external scanners such as Checkmarx, Fortify, or Dependency-Track allows for automated asset import and synchronization. This ensures that your Conviso Platform remains up-to-date with the latest scan results. To configure this behavior, follow these steps:

1. Access the Azure DevOps Marketplace.
2. Search for **Sync External Scans with Conviso** or directly visit [this link](https://marketplace.visualstudio.com/items?itemName=Conviso.convisoAzureSyncTask).
3. Click on **Get it free**.
4. Edit Your Azure DevOps Pipeline.
5. Configure the Pipeline with the Following Code:
```yaml
steps:
  - task: convisoAzureSyncTask@1
    inputs:
      API_KEY: $(CONVISO_API_KEY)
      PROJECT_ID: 'external-tool-project-id'
      INTEGRATION: 'FORTIFY' # or 'DEPENDENCY_TRACK' or 'CHECKMARX'
      COMPANY_ID: 'your-company-id'
```
6. Save it and run the pipeline.

**Field Descriptions**:
- API_KEY: Your [Conviso API Key](../api/api-overview.md#generate-api-key), referenced as `$(CONVISO_API_KEY)` in the pipeline variables.
- PROJECT_ID: The project ID from the external scanner (e.g., Fortify, Checkmarx, Dependency-Track).
- INTEGRATION: The name of the integration as specified in Conviso's GraphQL schema (e.g., 'FORTIFY', 'CHECKMARX', 'DEPENDENCY_TRACK').
- COMPANY_ID: Your company ID in the Conviso Platform.
- REPOSITORY_URL: The repository this scan belongs to. Optional; it defaults to the repository the pipeline checked out — see [Repository and branch](#repository-and-branch) below.
- BRANCH: The branch this scan covers. Optional; it defaults to the branch the build is for.
- SUBPROJECT_PATH: The folder of the repository this scanner project covers, such as `services/auth`. Optional; use it in a [monorepo](../platform/monorepo.md#third-party-scanners), with one task for each project. Only sent together with a repository. Write it without a leading `./` or a slash at either end.

**Expected Behaviors**:
- **Importing a New Project**: If the external scanner's project does not exist in the Conviso Platform, it will be imported as a new asset.
- **Synchronizing an Existing Project**: If the project already exists in the Conviso Platform, it will be synchronized to update its data.

In both scenarios, the process is triggered by the pipeline and executed asynchronously. You can monitor the progress directly within the respective asset on the Conviso Platform.

### Repository and branch

The task also reports **which repository and which branch** the build is for. Both are optional
inputs, and both are filled in from the pipeline when you leave them empty, so the usual setup
needs no extra YAML:

| Input | Where it comes from when left empty |
| --- | --- |
| `REPOSITORY_URL` | The repository the pipeline checked out (`Build.Repository.Uri`) |
| `BRANCH` | The branch the build is for. In a **Pull Request** build, this is the branch the PR is **merging into**, not the source branch |

Filling either input in overrides what the pipeline reports — use that only when the build does not
run on the repository you are tracking. For a repository in Azure Repos, write the address in the
same format the pipeline reports, `https://dev.azure.com/<organization>/<project>/_git/<repository>`,
with spaces in the project name encoded as `%20`:

```yaml
      REPOSITORY_URL: 'https://dev.azure.com/my-org/My%20Project/_git/my-repo'
      BRANCH: 'main'
```

:::caution
In a Pull Request build the reported branch is the PR's **target** branch, so findings from that
build are recorded against the branch you are merging into. If your target is the repository's
default branch, those findings **count towards its risk score** before the code is merged.

This is the opposite of the [Conviso AST task](#running-conviso-ast-with-the-azure-devops-task),
which records a Pull Request scan under the **source** branch: the AST task scans the PR's code,
while this task imports results another scanner produced.

Set the `BRANCH` input explicitly if you want a PR build recorded somewhere else.
:::

:::note
A Branch without a Repository URL is discarded — the platform only records branches for
repositories. The task warns you in the pipeline log when that happens, and the run still succeeds.
:::

The asset this task reports to becomes — or joins — the repository at that address, and the
findings appear under the branch above. See
[How your assets become repositories](../platform/asset-management.md#how-your-assets-become-repositories).

## Troubleshooting
If you encounter authentication issues after loading the ```CONVISO_API_KEY``` variable, please ensure it has been properly loaded within the environment session of all tasks utilizing the CLI.

## Support
If you have any questions or need help using our product, please don't hesitate to contact our support team.
