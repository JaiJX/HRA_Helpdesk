// Adds sample help-desk articles to the database. Safe to re-run: articles whose slug already exists are skipped.
// Usage: npm run seed
import "dotenv/config"; // must load before db.ts reads DATABASE_URL
import { initDb, createArticle, getArticleBySlug, type ArticleInput } from "../server/db.ts";

const articles: ArticleInput[] = [
    {
        title: "Reset your password",
        slug: "reset-your-password",
        category: "Accounts",
        summary: "Forgot your password or it expired? Reset it yourself in a few minutes.",
        body: `# Reset your password

1. Go to the sign-in page and click **Forgot password?**
2. Enter your work email address.
3. Open the reset email (check your junk folder if it hasn't arrived after 5 minutes).
4. Click the link and choose a new password.

## Password rules
- At least 12 characters
- Not one of your last 5 passwords
- Avoid your name or the word "password"

Still locked out? Open a ticket and choose **Account access**.`,
    },
    {
        title: "Unlock a locked account",
        slug: "unlock-a-locked-account",
        category: "Accounts",
        summary: "Too many wrong passwords locks your account for 15 minutes.",
        body: `# Unlock a locked account

After 5 failed sign-in attempts your account locks for **15 minutes**. Wait, then try again.

If you don't remember the password, [reset it](/articles/reset-your-password) instead of guessing — each wrong guess restarts the timer.

If you're still locked out after 15 minutes, open a ticket.`,
    },
    {
        title: "Set up multi-factor authentication",
        slug: "set-up-multi-factor-authentication",
        category: "Accounts",
        summary: "Add an authenticator app to protect your account.",
        body: `# Set up multi-factor authentication

1. Install an authenticator app (Microsoft Authenticator or Google Authenticator).
2. Sign in to your account settings and open **Security**.
3. Click **Add method → Authenticator app** and scan the QR code.
4. Enter the 6-digit code to confirm.

**Got a new phone?** Set up the app on the new phone *before* wiping the old one.`,
    },
    {
        title: "Connect to the office Wi-Fi",
        slug: "connect-to-the-office-wi-fi",
        category: "Network",
        summary: "Which network to join and how to sign in to it.",
        body: `# Connect to the office Wi-Fi

- **Staff:** join \`HRA-Staff\` and sign in with your work email and password.
- **Guests:** join \`HRA-Guest\`; the password is on the reception desk.

## Not connecting?
- Forget the network and join it again.
- Make sure your password hasn't just changed — devices keep the old one.
- Restart Wi-Fi on your device.`,
    },
    {
        title: "Connect to the VPN from home",
        slug: "connect-to-the-vpn-from-home",
        category: "Network",
        summary: "Use the VPN to reach shared drives and internal sites remotely.",
        body: `# Connect to the VPN from home

1. Open the VPN client from the Start menu.
2. Choose the **HRA Remote** profile and click **Connect**.
3. Approve the sign-in on your authenticator app.

## Troubleshooting
- Check your home internet works first.
- Disconnect and reconnect if internal sites stop loading.
- Hotel and café Wi-Fi sometimes block VPNs; try a phone hotspot.`,
    },
    {
        title: "Add a printer",
        slug: "add-a-printer",
        category: "Hardware",
        summary: "Find and install an office printer on Windows or Mac.",
        body: `# Add a printer

**Windows:** Settings → Bluetooth & devices → Printers & scanners → **Add device**.

**Mac:** System Settings → Printers & Scanners → **Add Printer**.

Printers are named by floor and room, for example \`FL2-Copy-Room\`.

## Jobs stuck in the queue?
Cancel all jobs, turn the printer off and on, then print again.`,
    },
    {
        title: "Laptop running slowly",
        slug: "laptop-running-slowly",
        category: "Hardware",
        summary: "Quick fixes to try before opening a ticket.",
        body: `# Laptop running slowly

1. **Restart it.** Many problems clear up after a restart — especially if it's been days.
2. Install pending updates, then restart again.
3. Close browser tabs you aren't using.
4. Check free disk space; keep at least 10% free.

If it's still slow, open a ticket and include roughly when it started.`,
    },
    {
        title: "Set up email on your phone",
        slug: "set-up-email-on-your-phone",
        category: "Email",
        summary: "Get work email, calendar and contacts on iPhone or Android.",
        body: `# Set up email on your phone

1. Install the **Outlook** app from the App Store or Google Play.
2. Open it and sign in with your work email.
3. Approve the sign-in on your authenticator app.

Your calendar and contacts sync automatically.`,
    },
    {
        title: "Report a phishing email",
        slug: "report-a-phishing-email",
        category: "Security",
        summary: "Spotted a suspicious email? Report it — don't click.",
        body: `# Report a phishing email

Warning signs: urgent requests, unexpected attachments, links that don't match the sender, requests for passwords or payments.

1. **Don't** click links or open attachments.
2. Use the **Report phishing** button in Outlook.
3. Delete the email.

**Already clicked or entered your password?** [Reset your password](/articles/reset-your-password) right away and open an urgent ticket.`,
    },
    {
        title: "Request new software",
        slug: "request-new-software",
        category: "Software",
        summary: "How to ask for an app that isn't installed on your computer.",
        body: `# Request new software

Open a ticket with:
- The software name and version
- What you need it for
- Whether it needs a paid licence

Approved software is usually installed within 2 working days.`,
    },
];

async function main() {
    await initDb();
    let added = 0;
    for (const a of articles) {
        if (await getArticleBySlug(a.slug)) {
            console.log(`skip  ${a.slug} (already exists)`);
            continue;
        }
        await createArticle(a);
        console.log(`added ${a.slug}`);
        added++;
    }
    console.log(`\n${added} added, ${articles.length - added} skipped`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
