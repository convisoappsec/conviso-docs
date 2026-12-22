---
id: signing-in
title: Signing In
sidebar_label: Signing In
description: The ways to sign in to the Conviso Platform. Email and password, your company's SSO, and Google or Microsoft accounts, with the first sign-in confirmation, two-factor authentication and what your company's settings change.
keywords: [sign in, login, Google, Microsoft, social login, SSO, password, two-factor authentication]
---

## Ways to sign in

Open the [login page](https://app.conviso.io/spa/auth/login) and choose how to sign in:

| Option | Use it when | On the login page |
| --- | --- | --- |
| **Email and password** | Your account has a password. | **Email**, **Password** and **Log in** |
| **Company SSO** | Your company connected its identity provider to the platform. | **SSO access** |
| **Google or Microsoft** | Your account's email is also your Google account or your Microsoft work account. | **Continue with Google** or **Continue with Microsoft** |

![Login page](../../static/img/signing-in/login-page.png "The login page, with email and password, SSO access, and the Google and Microsoft buttons.")

All of them open the same account, with the same access profile and the same data. Using one does not turn off the others.

## Email and password

Enter your email and password and click **Log in**. If you do not remember the password, click **Forgot my password**.

## Company SSO {#company-sso}

1. Click **SSO access**.
2. Enter your **Business email** and click **Log in with SSO**.
3. Sign in at your company's identity provider.

An administrator sets it up in **Integrations > Authentication**. See [Google](../integrations/google.md), [Microsoft Entra ID](../integrations/microsoft-entra-id.md) or [SAML 2.0](../integrations/saml.md).

## Google or Microsoft {#google-or-microsoft}

**Continue with Google** and **Continue with Microsoft** need no setup by your company. Before using them:

- **You need an account in the Conviso Platform.** The buttons do not create one. If you do not have an account, ask an administrator of your company for an invitation. See [Users and Access](./users-and-access.mdx).
- **The email has to be the same.** The Google or Microsoft account must use the email of your Conviso Platform account.
- **Microsoft accepts work accounts only.** Personal accounts, such as `outlook.com` and `hotmail.com`, are not accepted.

### The first time {#first-time}

The first time you use each button, you confirm that the account is yours:

1. Click **Continue with Google** or **Continue with Microsoft** and sign in there.
2. The platform sends a link to the email of your Conviso Platform account. Open it to link the two accounts.
3. You are signed in. From then on, the button takes you straight to the platform.

![Confirm your Google account](../../static/img/signing-in/login-confirm-google.png "The confirmation page shown on the first sign-in with Google.")

After the accounts are linked, you receive a message saying that the Google or Microsoft account can now be used to sign in.

:::caution Did not start this?
If you receive the confirmation link without having asked for it, ignore the email: nothing is linked. If you are told that an account you do not recognize was linked, change your password and contact [Conviso Support](mailto:support@conviso.io) right away to remove it.
:::

### Two-factor authentication {#two-factor-authentication}

If your account has two-factor authentication, you still enter the code from your authentication app after signing in with Google or Microsoft. The sign-in at Google or Microsoft does not replace it, not even when that account has its own second step.

This also applies to the actions that require two-factor authentication, such as [creating ACME server credentials](../platform/ssl-certificates/acme.md#connect-a-server): signing in with Google or Microsoft alone is not enough.

### What your company's settings change {#company-settings}

| Your company | Google and Microsoft buttons |
| --- | --- |
| Does not use SSO | Work. |
| Uses SSO, but does not require it | Work, along with SSO. |
| Requires SSO | Do not sign you in. The platform opens **Log in with SSO** with your email filled in. |
| Turned off password sign-in | Do not sign you in. Use your company's SSO. |

### This is not the Google or Microsoft Entra ID integration {#not-the-sso-integration}

The names are similar, but they are different things:

| | Google and Microsoft buttons | SSO integration |
| --- | --- | --- |
| Set up by | Nobody: they are ready to use | An administrator, in **Integrations > Authentication** |
| Who controls access | The invitation and access given in the Conviso Platform | Your company's identity provider |
| Creates the account on the first login | No | Yes |
| Teams and access profiles from the identity provider | No | Yes, with group and role mapping |
| Two-factor authentication | The Conviso Platform code, when enabled | Your identity provider's |

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| "We could not sign you in. Use your password or ask your company for an invite." | There is no account ready for that email. Check that the Google or Microsoft account uses the same email as your Conviso Platform account. If you have an account and have not used your password for a long time, sign in with the password once and try the button again. |
| The confirmation email did not arrive | Check the spam folder, then use the link on the confirmation page to send it again. |
| The confirmation link expired | Go back to the login page and click the button again to receive a new link. |
| "The sign in with Google was not completed." or "The sign in with Microsoft was not completed." | The sign-in was cancelled at the provider. Click **Back to sign in** and try again. |
| "This account requires Single Sign-On login." | Your company requires SSO. Continue on the **Log in with SSO** page. |
| Microsoft refuses the account | Personal accounts are not accepted. If it is a work account, your organization may require an administrator to approve the application. |

## Related Areas

- [Users and Access](./users-and-access.mdx)
- [Contact Email for SSO Users](../integrations/sso-contact-email.md)
- [SCIM Provisioning](../integrations/scim-provisioning.md)
