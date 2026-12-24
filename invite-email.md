# Invitation email (Gmail mail merge)

Merge tags come from the **Guests** tab of the guest-list Sheet: `{{household}}` and `{{code}}`. Everyone gets the same site, avantishubh.com, and unlocks their events with their code.

## Subject

You're invited! Avanti & Shubh, April 2–4, 2027

## Body

¡Hola {{household}}s!

We're getting married in Riviera Maya, April 2–4, 2027, and we'd love for you to be there!

Website: avantishubh.com
Your code: {{code}}

This code is just for you, so please don't share it.

RSVP by February 14.

Love,
Avanti & Shubh

---

## How to send it

1. Open the guest Sheet, **Guests** tab. Make sure every row has `household`, `email` and `code` filled. The site does not publish the guest list, so don't put names or `guest-links.csv` in the site repo.
2. Gmail → **Compose** → click the **mail merge** icon (people with a "+" at the right of the To field) → **Add from a spreadsheet** → pick the Sheet and the Guests tab → map `email` as the recipient.
3. Paste the subject and body above. Type `@` to insert merge tags: `@household`, `@code` (Gmail shows them as `{{household}}` / `{{code}}`).
4. **Send preview** to yourself first, then **Continue → Send all**.

If your Gmail doesn't show the mail-merge icon (it needs Google Workspace or Google One Premium), install the free **Yet Another Mail Merge** add-on from the Sheet (Extensions → Add-ons) and point it at the same Guests tab and a Gmail draft with the same `{{household}}` / `{{code}}` tags.
