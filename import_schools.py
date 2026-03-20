"""
GradParty — US School Importer
================================
Run this once to load all ~27,000 US public high schools into your Supabase database.

Requirements:
  pip install requests supabase

Usage:
  python import_schools.py

It will take 2-5 minutes to run. When done you'll see "All schools imported!"
"""

import requests
import time
import re
import json

# ── Your Supabase credentials ──────────────────────────────────────────────────
SUPABASE_URL = "https://sezgzdhatsuuvezknmlq.supabase.co"
SUPABASE_KEY = "sb_publishable_v0YEqVjKvmg4JKce-hcj8g_w1H16rjN"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates"
}

# ── NCES school data URL (free public government data) ────────────────────────
# This is the NCES Common Core of Data — all US public schools
NCES_URL = "https://educationdata.urban.org/api/v1/schools/ccd/directory/2021/?level_of_study=high_school&per_page=100&page={page}"

def slugify(text):
    """Turn a school name into a clean ID"""
    text = text.lower().strip()
    text = re.sub(r'[^a-z0-9\s]', '', text)
    text = re.sub(r'\s+', '_', text)
    return text[:80]

def fetch_page(page):
    url = NCES_URL.format(page=page)
    r = requests.get(url, timeout=30)
    if r.status_code != 200:
        return None, 0
    data = r.json()
    return data.get('results', []), data.get('count', 0)

def insert_batch(schools):
    url = f"{SUPABASE_URL}/rest/v1/schools"
    r = requests.post(url, headers=headers, json=schools, timeout=30)
    if r.status_code not in (200, 201):
        print(f"  Insert error {r.status_code}: {r.text[:200]}")

def main():
    print("Fetching US high schools from NCES...")
    
    # Get first page to find total count
    results, total = fetch_page(1)
    if not results:
        print("Could not reach NCES API. Check your internet connection.")
        return

    total_pages = (total // 100) + 1
    print(f"Found {total:,} schools across {total_pages} pages. Importing...")

    all_schools = []
    
    for page in range(1, total_pages + 1):
        if page > 1:
            results, _ = fetch_page(page)
        
        for s in results:
            name = s.get('school_name', '').strip()
            city = s.get('city_location', '').strip()
            county = s.get('county_name', '').strip().replace(' County', '').replace(' county', '')
            state_abbr = s.get('state_location', '').strip()
            state_name = s.get('state_name', '').strip()
            zip_code = str(s.get('zip_mailing', '') or '').strip()
            nces_id = str(s.get('ncessch', '') or s.get('school_id', '')).strip()

            if not name or not state_abbr:
                continue

            # Create a unique ID from NCES id or name+state
            school_id = nces_id if nces_id else f"{slugify(name)}_{state_abbr.lower()}"

            all_schools.append({
                "id":         school_id,
                "name":       name,
                "city":       city or 'Unknown',
                "county":     county or 'Unknown',
                "state_abbr": state_abbr,
                "state_name": state_name,
                "zip":        zip_code,
            })

        # Insert in batches of 500
        if len(all_schools) >= 500:
            insert_batch(all_schools[:500])
            all_schools = all_schools[500:]
            print(f"  Page {page}/{total_pages} — imported so far...")
            time.sleep(0.3)  # Be nice to the API

    # Insert any remaining
    if all_schools:
        # Insert in chunks of 500
        for i in range(0, len(all_schools), 500):
            insert_batch(all_schools[i:i+500])

    print("\nAll schools imported! Your app can now find schools in all 50 states.")

if __name__ == "__main__":
    main()
