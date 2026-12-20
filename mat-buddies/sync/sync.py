"""Back up the live Mat Buddies schedule from the save service into state.json (run by GitHub Actions)."""
import json, re, urllib.request
SRC = open("mat-buddies/index.html").read()
api = re.search(r'const API = "([^"]+)"', SRC).group(1)
if "__CF_SUBDOMAIN__" in api:
    print("save service not set up yet; nothing to back up"); raise SystemExit
req = urllib.request.Request(api + "/state", headers={"User-Agent": "mat-buddies-backup"})
st = json.loads(urllib.request.urlopen(req, timeout=30).read().decode())
assert isinstance(st.get("roster"), list) and isinstance(st.get("weeks"), dict), "unexpected data"
json.dump(st, open("mat-buddies/state.json", "w"), indent=1)
print("backed up", len(st["weeks"]), "weeks")
