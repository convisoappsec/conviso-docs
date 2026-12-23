---
id: sonarcloud
title: SonarQube Cloud
sidebar_label: SonarQube Cloud
description: Integrate SonarQube Cloud with Conviso Platform to consolidate code-quality and security findings.
---

<div style={{textAlign: 'center'}}>

![img](../../static/img/integration-sonarcloud.png)

</div>


:::note
First time using SonarQube Cloud? Please refer to the [following documentation](https://docs.sonarsource.com/sonarcloud/).
:::

## Introduction

This integration consolidates scan results of applications in SonarQube Cloud with Conviso Platform, keeping both solutions synced in real time.

It supports a two-way integration regarding new vulnerabilities and status mapping, so every update in SonarQube Cloud will also update Conviso Platform, as well as updates in the triage of vulnerabilities within Conviso Platform vulnerability management.

Aggregating SonarQube Cloud results and other security tools with Conviso Platform will let you have a centralized view for a more efficient prioritization and security risk management of your applications. 

## Requirements

To integrate SonarQube Cloud with the Conviso Platform, you will need the following data:

- A user with the System Administrator permission in SonarQube Cloud
- User Token of the user with the permission
- Organization ID in SonarQube Cloud

## Conviso Platform Setup

To perform the integration between the two platforms, follow these steps after logging into the platform:

1. Click on the Integrations option in the side menu.
2. Click on Scanners category
3. Look for the SonarQube Cloud icon and then click on Integrate button.

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-1.png)

</div>

A form similar to the image below will appear.

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-2.png)

</div>

If you're not sure where to get the information below, follow our tutorial [here](#how-to-get-the-necessary-information-for-the-integration).

1. Fill the organization ID.
2. Enter your user token from SonarQube Cloud.
3. Click on "Save."

After completing the steps, the following screen will appear:

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-3.png)

</div>

On this screen, you can manage your integration, view and import projects, and test if your SonarQube Cloud connection is active.

1. Check if the communication with your SonarQube Cloud is active.
2. View this documentation.
3. Table containing all the assets in the Conviso Platform that you imported from SonarQube Cloud.
4. Add a new SonarQube Cloud project to the Conviso Platform.
5. Button to return to the integration credentials configuration.


## Importing Assets

To import a new project to the Conviso Platform, follow the steps below:
1. Click on Integration in the side menu.
2. Look for the SonarQube Cloud icon and then click on the Configure button.

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-5.png)

</div>

This will take you to the integration configuration page.

Click on the Add Project button.

The Selection Form showing the projects registered in SonarQube Cloud will appear as shown in the image below.

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-4.png)

</div>

1. You can use the search bar to filter by project name.
2. Select which projects to import.
3. Select which branch from project you want to import
4. Click on the Add button at the top of the form.

In **Repository**, enter the repository of each project, such as `github.com/acme/shop`. In **Branches**, choose the branch to import, or type its name if the project has none. The vulnerabilities go to that repository, under that branch. See [Branches](../platform/asset-management.md#branches).

:::info Monorepos
When several projects of SonarQube Cloud share one repository, fill in **Repository** and then **Folder** for each one, such as `services/auth`. Each project then reports to the asset of its folder. In a repository declared as a monorepo, the folder is required. See [Set up a monorepo](../platform/monorepo.md#third-party-scanners).
:::

## General Information on Operation

In this section, we will address crucial information about the integration's operation. This includes details about the synchronization process, as well as the status mapping between the involved platforms.

### Status Mapping

When moving Vulnerabilities from one status to another, the Conviso platform will communicate and mark the Vulnerabilities in SonarQube Cloud according to the following mapping:

For the official Conviso status definitions used in this mapping, see [Workflow Status](../vulnerability-management/workflow-status.md).

<div style={{display: 'ruby-text'}}>

| Conviso Platform     | SonarQube Cloud          |
|----------------------|--------------------------|
| Identified           | TO REVIEW                |
| False positive       | SAFE                     |
| Fix accepted         | FIXED                    |

</div>

The modifications are bidirectional, meaning that when changes are made in the Conviso Platform, these changes will be replicated to SonarQube Cloud, and the same applies in reverse.

When changing the status in the Conviso Platform, these changes will be replicated immediately to SonarQube Cloud. However, if a change is first made in SonarQube Cloud, it will only be replicated to the Conviso Platform after a synchronization between the platforms is performed.

**Note: When changing the vulnerability to an unmapped status, it will revert to the last mapped status when a synchronization occurs.**



### Synchronization

The synchronization of assets is automatically initiated every time a scan is successfully completed in SonarQube Cloud. You can also start a manual synchronization.

To check the status or start a manual synchronization, follow the steps below:

1. Go to the Assets Management page.
2. Click on the name of the asset that was imported.

<div style={{textAlign: 'center'}}>

![img](../../static/img/checkmarx-img11.png)

</div>


On the asset's detail page, click on View All next to Integration, as shown in the image below:

<div style={{textAlign: 'center'}}>

![img](../../static/img/checkmarx-img5.png)

</div>

A modal will appear as shown in the photo below:

<div style={{textAlign: 'center'}}>

![img](../../static/img/checkmarx-img6.png)

</div>

In this modal, you will have the following information:
1. Time when the last synchronization was initiated.
2. Progress bar showing the progress of the synchronization if it is in progress.
3. Button to start a synchronization. A synchronization can only be initiated if the previous one has already finished.

## How to get the necessary information for the integration.

To get this information, you will need to log in to SonarQube Cloud and follow the steps below:

1. Click on your profile picture.
2. Click on My Account.

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-6.png)

</div>

1. Upon entering the profile, click on the Security tab  
2. Choose a name to identify the Token and then click on Generate

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-7.png)

</div>

Now you have your User Token. To get the Organization ID, follow the steps below:

1. Click on the Organization tab  
2. Click on the Organization you want to integrate

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-8.png)

</div>

1. The Organization ID can be found on the right side of the page as shown below:

<div style={{textAlign: 'center'}}>

![img](../../static/img/sonarcloud-9.png)

</div>

With this information, you can now create the integration in the Conviso Platform by following the steps mentioned above.

[![Discover Conviso Platform!](https://no-cache.hubspot.com/cta/default/5613826/interactive-125788977029.png)](https://cta-service-cms2.hubspot.com/web-interactives/public/v1/track/redirect?encryptedPayload=AVxigLKtcWzoFbzpyImNNQsXC9S54LjJuklwM39zNd7hvSoR%2FVTX%2FXjNdqdcIIDaZwGiNwYii5hXwRR06puch8xINMyL3EXxTMuSG8Le9if9juV3u%2F%2BX%2FCKsCZN1tLpW39gGnNpiLedq%2BrrfmYxgh8G%2BTcRBEWaKasQ%3D&webInteractiveContentId=125788977029&portalId=5613826)
