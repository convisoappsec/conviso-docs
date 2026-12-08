---
id: freshservice
title: Freshservice
sidebar_label: Freshservice
description: Connect Freshservice to Conviso Platform to send vulnerabilities as incidents and receive status changes back.
keywords: [Freshservice, Defect Tracker, Incident, Webhook, Workflow Automator]
---

:::note
First time using Freshservice? See the [Freshservice documentation](https://support.freshservice.com/).
:::

## Introduction

The Freshservice integration turns Conviso Platform vulnerabilities into Freshservice incidents:

- Each vulnerability becomes an incident, with its severity carried into the incident's priority.
- Changing the vulnerability's status in Conviso Platform changes the incident's status.
- Comments on the vulnerability are added to the incident as **private notes**, so the requester does not see them.
- Changing the incident's status in Freshservice changes the vulnerability's status, once the workflow described below is in place.

The integration sends vulnerabilities only. Project requirements are not sent to Freshservice.

:::caution Freshservice needs one manual step
Conviso Platform cannot create the Freshservice workflow that reports status changes back. Incidents are created and updated as soon as you connect, but to receive status changes **from** Freshservice you must create a workflow in the Workflow Automator. Until you do, synchronization works in one direction only, and nothing on either screen will say so.

See [Receiving status changes from Freshservice](#receiving-status-changes-from-freshservice).
:::

## Prerequisites

1. A Freshservice account, and administrator access to it, to create the integration user and the workflow.
2. An email address to be the requester of the incidents Conviso Platform opens, such as an internal automation mailbox. See [Requester](#requester-required).

## Create an integration user

Conviso Platform connects with an API key. Use the key of a Freshservice **integration user**: an API-only account that does not sign in, does not use an agent license, and keeps working when people leave the team.

1. In Freshservice, go to **Admin → User Management → Integration Users** and click **Create integration user**.
2. Give it a name, such as `Conviso Platform`, and click **Create**.
3. On the **Permissions** tab, click **Edit**, then **Add role**, and choose an **agent** role that can view, create and edit tickets in the workspace the incidents go to, for example **IT Agent**.
4. On the **API key** card, click the copy icon.

:::caution An admin role is not enough
Admin roles, such as **Account Admin**, manage the service desk's settings but give no access to tickets. With only an admin role, Freshservice refuses the connection test and Conviso Platform reports the credentials as invalid. The user needs an agent role.
:::

:::warning Treat the API key as a secret
The key can do everything its user can. Do not paste it into tickets, chats or terminals. If it is exposed, reset it on the same card (**⋯ → Reset API key**) and reconnect with the new one.
:::

## Connect Freshservice

1. In the left menu, click **Integrations**.
2. Open the **Defect Tracking** tab and click **Connect** on the **Freshservice** card.
3. Fill in:
   - **Freshservice domain**: the part before `.freshservice.com` in your service desk address. For `acme.freshservice.com`, enter `acme`.
   - **API key**: the integration user's key.
4. Click **Connect Freshservice**.

The key is held by the connection service and is never stored by Conviso Platform; the platform keeps only a reference to the connection.

## Requester (required)

Freshservice refuses to create a ticket with no requester. Because of this, the requester email is part of the configuration.

Use an internal address, such as an automation mailbox like `automations@yourcompany.com`. Every incident is opened on behalf of that contact, and Freshservice may notify it about the incident, which carries the full vulnerability description. If no contact with that address exists, Freshservice may create one.

## Configure vulnerabilities

On the integration screen, add a configuration:

| Field | Meaning |
|---|---|
| Default configuration | Catches every asset without a configuration of its own. One per integration. |
| Assets | Which assets this configuration covers, when it is not the default. |
| Requester e-mail | The contact that owns the incidents. Required. See [Requester](#requester-required). |
| Workspace | Shown only when your account has workspaces. Leave empty to use the primary workspace. Groups, statuses and required fields follow the workspace you choose. |
| Group | Optional. Leave empty to use the default queue. |
| Required fields | Shown only when your account requires custom fields on every ticket. Each one needs a value, or Freshservice refuses the incident. |
| Status Mapping | Which Freshservice status each Conviso Platform vulnerability status corresponds to. |
| Urgency and impact | Optional, per severity. See [Priority](#priority). |

Only the **Identified** status is required in the mapping. A vulnerability is born `identified`, so without that row no incident is ever created. A Freshservice status can be mapped to only one Conviso Platform status, because a status coming back from Freshservice has to mean one thing.

:::note
Only **custom** required fields are listed, and only **text**, **dropdown** and **date** fields are supported. Conviso Platform sends every value as text, so Freshservice refuses a required field of any other type, such as **number** or **checkbox**, and no incident is created. If your account requires one, make it optional for agents in Freshservice before using the integration.

If your account also makes a default field required, such as **Category** or **Department**, Freshservice refuses the incident too. In both cases, **Recent deliveries** names the field Freshservice refused.
:::

## Priority

Each incident's priority follows the vulnerability's severity: Critical is **Urgent**, High is **High**, Medium is **Medium**, and Low and Notification are **Low**.

Freshservice's **Priority Matrix**, enabled by default, calculates the priority from **urgency** and **impact** and replaces the priority Conviso Platform sends. So Conviso Platform also sends urgency and impact, matched to the severity:

| Severity | Urgency | Impact | Priority under the default matrix |
|---|---|---|---|
| Critical | High | High | Urgent |
| High | High | Medium | High |
| Medium | Medium | Medium | Medium |
| Low | Low | Low | Low |
| Notification | Low | Low | Low |

To send different levels for a severity, set them under **Urgency and impact** in the configuration. If you changed the Priority Matrix in **Admin → Priority Matrix**, the resulting priority follows your matrix.

## Receiving status changes from Freshservice

This is the manual step. Without it, incidents are created and updated in Freshservice, but moving an incident between statuses changes nothing in Conviso Platform.

### Where to find the webhook address

Open the Freshservice integration in Conviso Platform. The webhook URL is shown in the **Webhook URL** card at the end of the integration screen and has this shape:

```
https://<your-conviso-platform-address>/api/v3/integrations/freshservice/webhook?company_id=<id>&webhook_token=<token>
```

:::danger Treat this URL as a secret
Freshservice does not sign its webhook calls. **The token in the URL is the only thing authenticating them.** Anyone holding this URL can post status changes into your account. Do not share it, and do not paste it into tickets or chats.
:::

### Create the workflow

1. In Freshservice, go to **Admin → Automation & Productivity → Workflow Automator**.
2. Under **Tickets → Event Based Workflows**, click **Create → Workflow**.
3. Set the event to run when a ticket is **updated** and its **status changes**.
4. Add a condition that limits the workflow to the incidents Conviso Platform opens, for example on the requester you configured. Without it, every ticket update in your service desk is sent to Conviso Platform. Conviso Platform ignores tickets it did not create, but their data still leaves Freshservice.
5. Add an action and choose **Trigger Webhook**, configured as:

| Setting | Value |
|---|---|
| Request Type | `POST` |
| Callback URL | the webhook address above, including `company_id` and `webhook_token` |
| Requires Authentication | Off. The token in the URL authenticates the call. |
| Encoding | `JSON` |
| Content | **Advanced**, with the body below |

```json
{"ticket_id": "{{ticket.id_numeric}}"}
```

6. Save the workflow and **activate** it.

:::note Why the body matters
Conviso Platform reads the ticket id from the `ticket_id` field at the top level of the body and then reads the current status from the Freshservice API, so the status itself does not need to be sent. Use the **Advanced** content option with the body above: a call without `ticket_id` at the top level is ignored.

**Test Webhook** in Freshservice does not fill in placeholders, so a test call only confirms that the address is reachable.
:::

### Verify it works

1. Move an incident Conviso Platform created to another status.
2. Open the vulnerability in Conviso Platform and confirm its status changed.
3. If it did not, open **Recent deliveries** on the integration screen. The calls Conviso Platform processed for its own incidents are recorded there, with the outcome and the reason. Calls with a wrong address or token, calls without `ticket_id` and calls about tickets Conviso Platform did not create are not recorded: if nothing shows up, check the workflow's callback URL and body.

## Support

If you have questions or need help configuring this integration, contact the Conviso support team.
