---
id: autofix
title: Autofix
sidebar_label: Autofix
description: Generate AI-assisted code fixes and pull requests for eligible vulnerabilities in Conviso Platform.
keywords: [AI Capabilities, Autofix, AppSec AI Agent, pull requests, vulnerabilities]
image: '/static/img/securityfeedseo.png'
---

## Overview

**Autofix** extends AI-assisted remediation by generating code changes for eligible vulnerabilities and opening them as pull requests in your repository.

This helps reduce manual effort and speeds up the remediation workflow while preserving the normal code review process.

## How Autofix Works

There are two ways to use **Autofix**:

1. **Manual trigger**: Click **Generate Fix** inside the vulnerability details view. The agent analyzes the vulnerability context, proposes a fix, and creates a pull request with the suggested changes.

![Generate Fix button](../../static/img/platform/vulnerabilities-img18.png)

2. **Automatic mode**: When the **Auto-fix** policy is on, the platform can automatically generate pull requests for eligible vulnerabilities without manual intervention. You choose the repositories and the severities in [Policies](../platform/policies.md#auto-fix).

![Auto-fix policy with the severities queued for each repository](../../static/img/screenshots/policies-auto-fix-20261222-144656.png "Auto-fix turned on for some repositories, each with its own severities.")

## Review Flow

All generated fixes are delivered as pull requests so your team can review, test, and approve the changes before merging them into the codebase.
