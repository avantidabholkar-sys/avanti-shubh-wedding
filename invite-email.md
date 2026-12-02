# Invitation email (Gmail mail merge)

Merge tags come from the **Guests** tab of the guest-list Sheet: `{{household}}` and `{{link}}`.

## Subject

{{household}}, you're invited — Avanti & Shubh, April 2–3, 2027

## Body

Dear {{household}},

We're getting married at The St. Regis Kanai Resort, Riviera Maya, on April 2 and 3, 2027, and the weekend wouldn't be the same without you.

We made you your own corner of our wedding website, with the events you're invited to and everything you need to plan the trip. It's yours alone, so please don't forward the link:

{{link}}

Kindly reply by [[February 1, 2027]] (the RSVP is on the site).

With love,
Avanti & Shubh

---

## How to send it

1. Open the guest Sheet, **Guests** tab. Make sure every row has `household`, `email` and `link` filled (run `python3 build_guests.py guests.csv` after exporting the tab as CSV; paste the `link` column from `guest-links.csv`, or use the formula below). Links point at the live site (`https://avantidabholkar-sys.github.io/avanti-shubh-wedding`).
2. Gmail → **Compose** → click the **mail merge** icon (people with a "+" at the right of the To field) → **Add from a spreadsheet** → pick the Sheet and the Guests tab → map `email` as the recipient.
3. Paste the subject and body above. Type `@` to insert merge tags: `@household`, `@link` (Gmail shows them as `{{household}}` / `{{link}}`).
4. **Send preview** to yourself first, then **Continue → Send all**.

If your Gmail doesn't show the mail-merge icon (it needs Google Workspace or Google One Premium), install the free **Yet Another Mail Merge** add-on from the Sheet (Extensions → Add-ons) and point it at the same Guests tab and a Gmail draft with the same `{{household}}` / `{{link}}` tags.

## Link column formula

Column header `link`, in the first data row (code is column G):

```
=IF(G2="","","https://avantidabholkar-sys.github.io/avanti-shubh-wedding/?g="&G2)
```
