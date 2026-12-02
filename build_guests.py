#!/usr/bin/env python3
"""Turn the Guests tab of the guest-list Sheet into per-household JSON for the site.

    python3 build_guests.py guests.csv      # File > Download > CSV from the "Guests" tab
    python3 build_guests.py --check         # self-test on a built-in sample

Reads columns: household, guests, email, side, memory, photo (optional: events, note — blank means all four events, no callout).
Writes guests/<code>.json (one per household), guests/index.json (public list of
{code, household, names} the Welcome screen matches names against) and guest-links.csv (household, email, code, link) to paste
back into the Sheet for the mail merge.
"""
import csv, hashlib, io, json, os, sys

# ponytail: the code is a hash of the email so re-running never changes links already sent.
# Change SECRET once, before the first send, then never again.
SECRET = "rosewood-2027-change-me"
SITE_URL = "https://avantidabholkar-sys.github.io/avanti-shubh-wedding"  # live GitHub Pages site
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "guests")
EVENTS = ("welcome", "ceremony", "reception", "afterparty")

def code_for(email):
    return hashlib.sha256((SECRET + email.strip().lower()).encode()).hexdigest()[:8]

def build(rows):
    """rows: iterable of dicts (csv.DictReader). Returns (guests, index, links)."""
    guests, index, links = {}, [], []
    for r in rows:
        # "Guests (full names)" -> "guests": the sheet headers carry hints, the keys are the first word
        r = {k.strip().lower().split()[0]: (v or "").strip() for k, v in r.items() if k and k.strip()}
        if not (r.get("email") or r.get("household")):
            continue
        # ponytail: households without an email key off their name; adding an email later changes that code
        code = code_for(r.get("email") or "household:" + r["household"])
        events = [e.strip().lower() for e in r.get("events", "").split(",") if e.strip()] or list(EVENTS)
        bad = [e for e in events if e not in EVENTS]
        if bad:
            sys.exit(f"{r['household']}: unknown events {bad}; use {', '.join(EVENTS)}")
        guests[code] = {
            "household": r.get("household") or r.get("guests") or r["email"],
            "guests": [g.strip() for g in r.get("guests", "").split(",") if g.strip()],
            "memory": r.get("memory", ""),
            "photo": r.get("photo", ""),
            "events": events,
            "note": r.get("note", ""),
        }
        index.append({"code": code, "household": guests[code]["household"], "names": guests[code]["guests"]})
        links.append((guests[code]["household"], r.get("email", ""), code, f"{SITE_URL}/?g={code}"))
    return guests, index, links

def write(guests, index, links):
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):  # drop households removed from the sheet
        if f.endswith(".json") and f[:-5] not in guests and f != "index.json":
            os.remove(os.path.join(OUT, f))
    for code, g in guests.items():
        with open(os.path.join(OUT, code + ".json"), "w") as fh:
            json.dump(g, fh, ensure_ascii=False, indent=2)
    with open(os.path.join(OUT, "index.json"), "w") as fh:
        json.dump(index, fh, indent=2)
    with open(os.path.join(os.path.dirname(OUT), "guest-links.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["household", "email", "code", "link"])
        w.writerows(links)
    print(f"wrote {len(guests)} households to {OUT}/ and guest-links.csv")

SAMPLE = '''household,guests,email,side,memory,photo,events,note
Priya & Raj,"Priya Mehta, Raj Mehta",priya@example.com,Avanti,"Priya, you were there for the ACL saga, the ice packs and the ""is he texting back"" debriefs.",priya-raj.jpg,"welcome, ceremony, reception",You're in the baraat — bring sunglasses.
Test Household,Test Guest,test@example.com,Shubh,Test memory.,,,
Matt Li,Matt Li,mattli@example.com,Shubh,Matt memory.,,,
Kulkarni,"Vrinda Aunty, Sudhir Uncle",,Avanti,,,,
'''

def check():
    guests, index, links = build(csv.DictReader(io.StringIO(SAMPLE)))
    assert len(guests) == 4 and len(links) == 4
    assert guests[code_for("household:Kulkarni")]["guests"] == ["Vrinda Aunty", "Sudhir Uncle"]  # no email still gets in
    code = code_for("Priya@Example.com ")           # case/space-insensitive
    assert code in guests and len(code) == 8
    g = guests[code]
    assert g["guests"] == ["Priya Mehta", "Raj Mehta"]
    assert g["events"] == ["welcome", "ceremony", "reception"]
    assert '"is he texting back"' in g["memory"]     # quoted CSV survives
    assert guests[code_for("test@example.com")]["events"] == list(EVENTS)  # blank = all four
    assert "email" not in g                           # index + page data stay email-free
    assert {"code": code, "household": "Priya & Raj", "names": ["Priya Mehta", "Raj Mehta"]} in index
    assert links[0][3].endswith("?g=" + code)
    print("ok")

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] == "--check":
        check()
    else:
        with open(sys.argv[1], newline="", encoding="utf-8-sig") as fh:
            write(*build(csv.DictReader(fh)))
