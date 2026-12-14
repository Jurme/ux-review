# Supabase Invitation Email

In Supabase, open **Authentication → Email Templates → Invite user**. Set the subject and HTML body below. The link opens the password creation form directly. The one-time token is in the query string, not after `#`, because Outlook drops fragments and the form then stays disabled. The token is verified only when the invitee submits their password, so email link scanners cannot consume it.

Subject:

```text
You’re invited to UX Review
```

HTML body:

```html
<div style="margin:0;padding:32px 12px;background:#f4f1ef;font-family:Arial,Helvetica,sans-serif;color:#1c2434;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e8e5e3;border-radius:12px;">
    <tr>
      <td style="padding:32px 36px 12px;">
        <p style="margin:0;color:#ff385c;font-size:13px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">UX Review</p>
        <h1 style="margin:20px 0 12px;font-size:26px;line-height:1.25;color:#1b2437;">You’re invited to join</h1>
        <p style="margin:0;font-size:15px;line-height:1.7;color:#555b66;">An administrator has invited you to UX Review, a private workspace for sharing design reviews and feedback.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 36px 8px;">
        <p style="margin:0;font-size:15px;line-height:1.7;color:#555b66;">Accept the invitation to create your password. You’ll enter it twice for confirmation, then you’ll be signed in and taken to the workspace.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 36px;">
        <a href="{{ .SiteURL }}/setup-password?flow=invite&amp;token_hash={{ .TokenHash }}&amp;type=invite" style="display:inline-block;padding:14px 22px;border-radius:8px;background:#ff385c;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">Accept invitation</a>
      </td>
    </tr>
    <tr>
      <td style="padding:0 36px 30px;">
        <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#777d86;">If the button doesn’t work, copy this link into your browser:</p>
        <p style="margin:0;overflow-wrap:anywhere;font-size:12px;line-height:1.6;color:#777d86;">{{ .SiteURL }}/setup-password?flow=invite&amp;token_hash={{ .TokenHash }}&amp;type=invite</p>
        <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:#777d86;">This invitation link is single-use and expires. If you weren’t expecting this invitation, you can ignore this email.</p>
      </td>
    </tr>
  </table>
</div>
```

The app's invitation access record expires after seven days. Configure Supabase's invite link expiry to seven days or less so the email link and portal invitation expire together. Add the deployed `APP_URL/setup-password` route to Supabase's allowed redirect URLs.