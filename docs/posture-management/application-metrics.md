---
id: application-metrics
title: Application Metrics
sidebar_label: Application Metrics
description: Understand the Application Metrics dashboard and compare risk, remediation, and scan coverage across your applications.
keywords: [Dashboard, applications, risk score, SLA, MTTR, scan coverage, Conviso Platform]
image: '/static/img/securityfeedseo.png'
---

## Overview

The **Application Metrics** dashboard compares your applications side by side. An application groups assets such as repositories, cloud accounts, APIs, and domains, and the dashboard adds up each application's assets.

It helps teams answer questions such as:

* which applications carry the most risk, and which ones got worse in the period;
* which applications have the most overdue vulnerabilities;
* how long each application takes to fix its vulnerabilities;
* which applications are not being scanned.

## Access

In the left menu, go to **Dashboard** > **Application Metrics**. Anyone who can see assets in the company can open this dashboard.

## Main Metrics

The dashboard includes the following views:

1. **Portfolio**: the number of applications, how many have a critical or high risk score, how many have open critical vulnerabilities, and how many have an asset without a successful scan in the last 30 days.
2. **Riskiest applications**: the eight applications with the highest risk score, with the score's change over the selected period, open vulnerabilities by severity, overdue vulnerabilities, mean time to remediate (MTTR), and the scanners configured on their assets. Click an application to open its page.
3. **Applications by risk band**: how many applications fall in each risk band (critical above 85, high above 60, medium above 30, low) and how many have no score yet.
4. **Risk score over time**: the risk score of the five riskiest applications across the selected period.
5. **SLA status by application**: the eight applications with the most overdue vulnerabilities, with their open vulnerabilities split into within SLA, at risk (past 75% of the time to the deadline), and overdue.
6. **Open vulnerability age**: for the eight riskiest applications, how long their open vulnerabilities have been open (0–6, 7–29, 30–89, and 90+ days).
7. **Mean time to remediate**: the average number of days from identification to fix, per application, for the fixes accepted in the selected period.
8. **Scan coverage by application**: for the eight riskiest applications, the share of assets with SAST, SCA, and DAST configured, and with a successful scan in the last 30 days.
9. **Risk by business impact**: applications by risk band and by the highest business impact among their assets.
10. **Security gate block rate**: the share of security gate runs in the selected period that blocked, per application.

## How the numbers are counted

* An asset that belongs to two applications counts in each of them, as it does on each application's page. The portfolio totals count it once.
* An application shows on the dashboard only when it has at least one asset that the filters keep.
* **Open vulnerabilities** are the pending ones (Identified, In Progress, and Awaiting Validation) on the repository's default branch, the same count the application's page shows.
* An application's **risk score** is the average of its assets' current risk scores.
* **Scan coverage** counts every asset of the application, so an asset without DAST shows as not covered for DAST. A **successful scan** is a successful SAST or SCA synchronization in the last 30 days.
* An application's **business impact** is the highest business impact set on its assets. When none is set, it shows as **Not classified**.
* The selected period changes the risk score change, the risk score over time, the MTTR, and the security gate block rate. Every other view shows the current state.

## Filters

Use the dashboard filters to refine the analysis by:

* date range;
* applications;
* assets;
* asset tags;
* asset teams;
* archived assets.

The **Applications** filter appears only on this dashboard. For the other filters, see [Dashboard](../platform/dashboard.md#filters).

## Example

<div style={{textAlign: 'center'}}>

![Application Metrics Dashboard](../../static/img/platform/dashboard-application-metrics.png "Application Metrics Dashboard.")

</div>
