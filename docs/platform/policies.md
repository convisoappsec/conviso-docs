---
id: policies
title: Policies
sidebar_label: Policies
description: Manage policies to tailor your experience on the Conviso Platform, enabling features that enhance usability according to your needs.
keywords: [Policies, Conviso Platform, customization, application security, sast, sca, proactive risk management]
image: '/static/img/securityfeedseo.png'

---
## Introduction

Manage policies to tailor your experience on the Conviso Platform, enabling features that enhance usability according to your needs.

## Usage
To manage your policies, in the main left menu, click on **Policies**:

<div style={{textAlign: 'center'}}>

![img](../../static/img/platform/policies-img1.png "Policies.")

</div>

The **Transform vulnerabilities into issues in defect trackers** policy allows you to automatically create issues in Defect Tracking Tools based on your vulnerabilities. You can configure this policy to apply only to **specific vulnerability severities** or all severities, selecting the **All vuln** checkbox:

<div style={{textAlign: 'center'}}>

![img](../../static/img/platform/policies-img2.png "Policies.")

</div>

The **Transform scans findings in vulnerabilities** policy allows you to automatically change the  status of vulnerabilities generated from scans to **Identified** instead of the default **Created** status. You can configure this policy to apply only to specific vulnerability severities or all severities, selecting the **All vuln** checkbox. To understand how these statuses behave in the platform, see [Workflow Status](../vulnerability-management/workflow-status.md):

<div style={{textAlign: 'center'}}>

![img](../../static/img/platform/policies-img3.png "Policies.")

</div>

The **Transform SCA findings states** policy lets you adjust the initial status of SCA findings. By default, the initial status is **Created**. However, by selecting this checkbox, the initial status will be set to **Identified**. For status definitions, see [Workflow Status](../vulnerability-management/workflow-status.md).

<div style={{textAlign: 'center'}}>

![img](../../static/img/platform/policies-img4.png "Policies.")

</div>

The **Transform Container vulnerabilities states** policy lets you adjust the initial status of Container findings. By default, the initial status is **Created**. However, by selecting this checkbox, the initial status will be set to **Identified**. For status definitions, see [Workflow Status](../vulnerability-management/workflow-status.md).

<div style={{textAlign: 'center'}}>

![img](../../static/img/platform/policies-img5.png "Policies.")

</div>

The **False Positive Analysis Agent Policies** policy allows you to enable **False Positive Analysis** to analyze vulnerabilities with our AI agent, giving you the possibility to analyze issues with **Created** and/or **Identified** status. Learn more in [False Positive Analysis](../ai-capabilities/false-positive-analysis.md) and review the related status behavior in [Workflow Status](../vulnerability-management/workflow-status.md).

<div style={{textAlign: 'center'}}>

![img](../../static/img/platform/policies-img6.png "Policies.")

</div>

The **Risk acceptance expiry** policy lets you choose what happens to a vulnerability when its risk acceptance expires: it can leave **Risk Accepted** automatically and go to **Identified**, **In Progress** or **Awaiting Validation**, keeping its SLA deadline or starting it over. It is off by default. See [When a Risk Acceptance Expires](../vulnerability-management/workflow-status.md#when-a-risk-acceptance-expires).

**Enhance your development lifecycle's security with the Conviso Platform. Join us today and foster a security-first culture!**

## Support

Should you have any questions or require assistance while using the Conviso Platform, feel free to reach out to our dedicated support team.
