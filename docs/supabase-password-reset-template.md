# Supabase Password Reset Email

In Supabase, open **Authentication → Email Templates → Reset password**. Set the subject and HTML body below. The link opens the reset-password form directly. The one-time token is in the query string, not after `#`, because Outlook drops fragments and the form then stays disabled. The token is verified only when the user submits a new password, so email link scanners cannot consume it.

Subject:

```text
Reset your UX Review password
```

HTML body:

```html
<div style="margin:0;padding:32px 12px;background:#f4f1ef;font-family:Arial,Helvetica,sans-serif;color:#1c2434;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e8e5e3;border-radius:12px;">
    <tr>
      <td style="padding:32px 36px 12px;">
        <p style="margin:0;color:#ff385c;font-size:13px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">UX Review</p>
        <h1 style="margin:20px 0 12px;font-size:26px;line-height:1.25;color:#1b2437;">Reset your password</h1>
        <p style="margin:0;font-size:15px;line-height:1.7;color:#555b66;">We received a request to reset the password for your UX Review account.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 36px 8px;">
        <p style="margin:0;font-size:15px;line-height:1.7;color:#555b66;">Follow the secure link below to choose and confirm a new password. After it’s saved, you’ll be signed in to your workspace.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 36px;">
        <a href="{{ .SiteURL }}/setup-password?flow=recovery&amp;token_hash={{ .TokenHash }}&amp;type=recovery" style="display:inline-block;padding:14px 22px;border-radius:8px;background:#ff385c;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">Reset password</a>
      </td>
    </tr>
    <tr>
      <td style="padding:0 36px 30px;">
        <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#777d86;">If the button doesn’t work, copy this link into your browser:</p>
        <p style="margin:0;overflow-wrap:anywhere;font-size:12px;line-height:1.6;color:#777d86;">{{ .SiteURL }}/setup-password?flow=recovery&amp;token_hash={{ .TokenHash }}&amp;type=recovery</p>
        <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:#777d86;">This link is single-use and expires. If you didn’t request a password reset, you can safely ignore this email; your password won’t change.</p>
      </td>
    </tr>
  </table>
</div>
```

In **Authentication → URL Configuration → Redirect URLs**, allow the exact deployed recovery URL, for example `https://portal.example.com/setup-password?flow=recovery` (replace the hostname with `APP_URL`). Also allow the invite URL `https://portal.example.com/setup-password?flow=invite`. Supabase validates `redirectTo` against this list before sending email.