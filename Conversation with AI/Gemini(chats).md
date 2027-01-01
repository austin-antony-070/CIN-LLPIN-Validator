# CIN & LLPIN Validation System — Full Conversation Export

**Date:** January 1, 2027  
**Topics Covered:** Indian Corporate Identifiers (CIN & LLPIN), Validation Rules & Regex, MCA Code Mappings, UI Design (Desktop & Mobile), `data.gov.in` Lookup, Database Schema, and Automated Sync Architecture.

---

## Turn 1: Naming the Rule & Instructing the AI

### User
> What can I call this? Is this a validation rule? How can I tell the AI to keep track of this, check the correct one, and tell the user if this is invalid?

### Assistant
Yes—in software and AI systems, what you're describing is called a **validation rule** (more specifically, a **format/business-rule check** or **input guardrail**).

Because LLMs are probabilistic and can still miscount characters or miss edge cases on their own, the most reliable way to "keep track" of it is to **separate deterministic checking from AI messaging**:

#### 1. Best Architecture (Code Checks, AI Explains)
1. **Deterministic validator (first):** Run a regex/rule function in Python or JavaScript before the AI ever answers.
2. **Structured result:** Return a small JSON object (`valid`, `errors`, `normalized_cin`).
3. **AI response layer:** Pass that result to the AI so it tells the user clearly whether the CIN is valid or invalid—and *which* rule failed.

```python
import re

CIN_REGEX = re.compile(r"^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$")
DISALLOWED_LISTED_TYPES = {"PTC", "OPC", "NPL"}

def validate_cin(raw_cin: str, current_year: int = 2027) -> dict:
    cin = raw_cin.strip()
    errors = []

    if cin != cin.upper():
        errors.append("CIN must be uppercase.")
    if len(cin) != 21:
        errors.append(f"Expected 21 characters, got {len(cin)}.")
    if not CIN_REGEX.match(cin):
        errors.append("Does not match L/U + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits.")

    if len(cin) == 21:
        listing, industry, state, year_str, entity_type, reg_no = (
            cin[0], cin[1:6], cin[6:8], cin[8:12], cin[12:15], cin[15:21]
        )
        if industry == "00000":
            errors.append("Industry code cannot be 00000.")
        if reg_no == "000000":
            errors.append("Registration number cannot be 000000.")
        if year_str.isdigit():
            year = int(year_str)
            if not (1900 <= year <= current_year):
                errors.append(f"Incorporation year {year} is outside 1900-{current_year}.")
        if listing == "L" and entity_type in DISALLOWED_LISTED_TYPES:
            errors.append(f"Listed (L) cannot be paired with {entity_type}.")

    return {"cin": cin, "valid": len(errors) == 0, "errors": errors}
```

#### 2. How to Instruct the AI (System Prompt / Policy)
* **Pin the rule set in system instructions:** Store the 21-character spec, disallowed `L` + type pairs, and current year in your system prompt or a referenced policy doc/tool.
* **Never let the AI guess validity silently:** Instruct it to rely on the validator output (or a tool call) when one exists.
* **Force a user-facing rejection template:**
  * If `valid == false`: state clearly that the CIN is invalid, list the exact failed checks in plain language, and ask for a corrected 21-character CIN (and note if they entered an LLPIN instead).
  * If `valid == true`: confirm format validity while adding a brief caveat that format checks don't guarantee live MCA registry status.

#### 3. Example Prompt Snippet
> You enforce the **CIN Validation Rule** for Indian companies. When a CIN is provided, check it against the validator result (or rules: 21 uppercase chars, `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`, non-zero industry/reg blocks, valid state code, year `1900–2027`, and `L` cannot pair with `PTC`, `OPC`, or `NPL`). If any check fails, tell the user directly: **"This CIN is invalid."** followed by concise bullet points of why it failed and how to fix it. Do not invent MCA registration confirmation.

---

## Turn 2: CIN Codes and Their Meanings

### User
> Give me the codes used in and what they mean.

### Assistant
Here are the codes used in an Indian **CIN** (positions 1, 2–6, 7–8, and 13–15) and what each one means.

#### 1. Listing Status Codes (Position 1)
* **`L`** — Listed on a recognized stock exchange in India
* **`U`** — Unlisted company

#### 2. Company Type / Ownership Codes (Positions 13–15)
* **`PTC`** — Private Limited Company
* **`PLC`** — Public Limited Company
* **`OPC`** — One Person Company
* **`NPL`** — Not-for-Profit / Section 8 Company
* **`GOI`** — Government of India (Central Government) Company
* **`SGC`** — State Government Company
* **`FTC`** — Private company that is a subsidiary of a foreign company
* **`FLC`** — Public company that is a subsidiary of a foreign company / financial leasing company
* **`GAP`** — General Association / Public company limited by guarantee
* **`GAT`** — General Association / Private company limited by guarantee
* **`ULL`** — Public Limited Company with unlimited liability
* **`ULT`** — Private Limited Company with unlimited liability

#### 3. State & RoC Jurisdiction Codes (Positions 7–8)

| Code | State / UT / RoC Jurisdiction | Code | State / UT / RoC Jurisdiction |
| :--- | :--- | :--- | :--- |
| **`AN`** | Andaman & Nicobar Islands | **`LD`** | Lakshadweep |
| **`AP`** | Andhra Pradesh | **`LH`** | Ladakh *(some older records: `JK`)* |
| **`AR`** | Arunachal Pradesh | **`ME`** | RoC Nagpur *(from Feb 2026)* |
| **`AS`** | Assam | **`MH`** | Maharashtra *(also `PN` for Pune; newer splits: `MR`, `ME`)* |
| **`BR`** | Bihar | **`ML`** | Meghalaya |
| **`CG`** | Chhattisgarh *(also seen as `CT`)* | **`MN`** | Manipur |
| **`CH`** | Chandigarh | **`MP`** | Madhya Pradesh |
| **`DC`** | RoC Delhi-II *(from Feb 2026)* | **`MR`** | Mumbai-II *(from Feb 2026)* |
| **`DD`** | Daman & Diu | **`MZ`** | Mizoram |
| **`DL`** | Delhi | **`NL`** | Nagaland |
| **`DN`** | Dadra & Nagar Haveli | **`OD`** | Odisha *(older records: `OR`)* |
| **`GA`** | Goa | **`PB`** | Punjab |
| **`GJ`** | Gujarat | **`PY`** | Puducherry |
| **`HP`** | Himachal Pradesh | **`RJ`** | Rajasthan |
| **`HR`** | Haryana | **`SK`** | Sikkim *(some older records: `WB`)* |
| **`JH`** | Jharkhand | **`TN`** | Tamil Nadu *(also `TZ` for Coimbatore)* |
| **`JK`** | Jammu & Kashmir | **`TR`** | Tripura |
| **`KA`** | Karnataka | **`TS`** | Telangana *(older records: `TG`)* |
| **`KL`** | Kerala | **`UP`** | Uttar Pradesh *(newer split: `UW`)* |
| **`UT`** | Uttarakhand *(older records: `UR`)* | **`UW`** | RoC Uttar Pradesh-II / Noida *(from Feb 2026)* |
| **`WB`** | West Bengal *(newer split: `WR`)* | **`WR`** | RoC Kolkata-II *(from Feb 2026)* |

#### 4. Industry / Activity Codes (Positions 2–6, NIC examples)
* **`01100`** — Growing of cereals and other crops
* **`10000`** — Manufacture of food products
* **`17110`** — Textiles (earlier/reference example)
* **`26000`** — Manufacture of computer, electronic, and optical products
* **`41000`** — Construction of buildings
* **`46900`** — Non-specialised wholesale trade
* **`47110`** — Retail sale in non-specialised stores
* **`62011`** — Custom software development
* **`62099`** — IT / computer-related services (reference example)
* **`64200`** — Holding company activities
* **`65000`** — Insurance, reinsurance, and pension funding
* **`68000`** — Real estate activities
* **`70000`** — Head offices & management consultancy
* **`72900`** — Other computer-related activities (NIC 2004)
* **`74999`** — Other professional, scientific, and technical activities n.e.c.
* **`85000`** — Education
* **`86000`** — Human health activities

---

## Turn 3: CIN Codes in Plain Text Form

### User
> Give me it in text form.

### Assistant
```text
LISTING STATUS (Position 1)
L - Listed on a recognized stock exchange in India
U - Unlisted company

COMPANY TYPE / OWNERSHIP CODES (Positions 13-15)
PTC - Private Limited Company
PLC - Public Limited Company
OPC - One Person Company
NPL - Not-for-Profit / Section 8 Company
GOI - Government of India (Central Government) Company
SGC - State Government Company
FTC - Private company that is a subsidiary of a foreign company
FLC - Public company that is a subsidiary of a foreign company / financial leasing company
GAP - General Association / Public company limited by guarantee
GAT - General Association / Private company limited by guarantee
ULL - Public Limited Company with unlimited liability
ULT - Private Limited Company with unlimited liability

STATE & ROC JURISDICTION CODES (Positions 7-8)
AN - Andaman & Nicobar Islands
AP - Andhra Pradesh
AR - Arunachal Pradesh
AS - Assam
BR - Bihar
CG - Chhattisgarh (also seen as CT)
CH - Chandigarh
DC - RoC Delhi-II (from Feb 2026)
DD - Daman & Diu
DL - Delhi
DN - Dadra & Nagar Haveli
GA - Goa
GJ - Gujarat
HP - Himachal Pradesh
HR - Haryana
JH - Jharkhand
JK - Jammu & Kashmir
KA - Karnataka
KL - Kerala
LD - Lakshadweep
LH - Ladakh (some older records: JK)
ME - RoC Nagpur (from Feb 2026)
MH - Maharashtra (also PN for Pune; newer splits: MR, ME)
ML - Meghalaya
MN - Manipur
MP - Madhya Pradesh
MR - Mumbai-II (from Feb 2026)
MZ - Mizoram
NL - Nagaland
OD - Odisha (older records: OR)
PB - Punjab
PY - Puducherry
RJ - Rajasthan
SK - Sikkim (some older records: WB)
TN - Tamil Nadu (also TZ for Coimbatore)
TR - Tripura
TS - Telangana (older records: TG)
UP - Uttar Pradesh (newer split: UW)
UT - Uttarakhand (older records: UR)
UW - RoC Uttar Pradesh-II / Noida (from Feb 2026)
WB - West Bengal (newer split: WR)
WR - RoC Kolkata-II (from Feb 2026)

INDUSTRY / ACTIVITY CODES (Positions 2-6, NIC examples)
01100 - Growing of cereals and other crops
10000 - Manufacture of food products
17110 - Textiles (earlier/reference example)
26000 - Manufacture of computer, electronic, and optical products
41000 - Construction of buildings
46900 - Non-specialised wholesale trade
47110 - Retail sale in non-specialised stores
62011 - Custom software development
62099 - IT / computer-related services (reference example)
64200 - Holding company activities
65000 - Insurance, reinsurance, and pension funding
68000 - Real estate activities
70000 - Head offices & management consultancy
72900 - Other computer-related activities (NIC 2004)
74999 - Other professional, scientific, and technical activities n.e.c.
85000 - Education
86000 - Human health activities
```

---

## Turn 4: Validation Rules as a Formatted List

### User
> Convert the validation rule error examples (Structural & Formatting, Segment Data-Type Mismatches, Business Logic & Cross-Field Contradictions, Entity Type Confusion) into a list.

### Assistant
1. **Structural & Formatting Errors**
   * `u72900kl2022ptc074512` — Lowercase characters; valid CINs must be strictly uppercase (`A–Z`, `0–9`).
   * `U72900 KL 2022 PTC 074512` — Contains spaces/whitespace; must be a continuous 21-character string with no spaces, hyphens, or slashes.
   * `U72900-KL-2022-PTC-074512` — Contains hyphens; unlike LLPINs (`AAB-1234`), CINs never use delimiters.
   * `U72900KL2022PTC0745120` — Too long (22 characters); exceeds the 21-character limit due to an extra digit at the end.
   * `U72900KL2022PTC74512` — Too short (20 characters); missing a leading zero in the 6-digit registration number.

2. **Segment Data-Type Mismatches**
   * `U729OOKL2022PTC074512` — Lookalike character error (OCR/typo); uses letter `O` instead of digit `0` in the 5-digit industry code (positions 2–6 must be `0–9`).
   * `U72900K12022PTC074512` — Digit in state code; uses `1` instead of `L` (positions 7–8 must be `A–Z`).
   * `U72900KL2O22PTC074512` — Letter in incorporation year; uses letter `O` instead of digit `0` (positions 9–12 must be `0–9`).
   * `U72900KL2022P1C074512` — Digit in company type code; uses `1` instead of `T` (positions 13–15 must be `A–Z`).
   * `U72900KL2022PTC07451A` — Letter in registration number; positions 16–21 must be `0–9`.

3. **Business Logic & Cross-Field Contradictions**
   * `L72900KL2022PTC074512` — Listed Private Company contradiction; starts with `L` (Listed) paired with `PTC` (Private Limited), which cannot be publicly listed (only `PLC` can use `L`).
   * `L74999KA2023OPC168432` — Listed One Person Company contradiction; `OPC` entities are a subset of private companies and cannot be listed (`L`).
   * `L85300TN2020NPL134567` — Listed Section 8 (Non-Profit) contradiction; non-profits (`NPL`) cannot raise equity via public stock exchange listings (`L`).
   * `U72900KL2029PTC074512` — Future incorporation year; as of 2027, `2029` is in the future.
   * `U72900KL1850PTC074512` — Out-of-range historical year; precedes the modern Indian Companies Act registry era (typically validated as `>= 1900` or `>= 1956`, with `1800s` usually flagged for manual review).
   * `U72900KL2022XYZ074512` — Unknown company type code; `XYZ` is not a valid MCA ownership code (must be `PTC`, `PLC`, `GOI`, `SGC`, `FLC`, `NPL`, `OPC`, `GAP`, `GAT`, `FTC`, `ULT`, etc.).
   * `U00000KL2022PTC074512` — Invalid industry code; all-zero NIC code (`00000`) is invalid.
   * `U72900KL2022PTC000000` — Invalid registration number; all-zero sequential number (`000000`) is not assigned.

4. **Entity Type Confusion**
   * `AAB-1234` — Valid LLPIN, invalid CIN; must be rejected if the field specifically requires a company CIN.
   * `U72900KL2022LLP074512` — Fake LLP CIN; LLPs do not get a CIN or an `LLP` code inside a CIN structure.
   * `AA-1234` or `AAB-12345` — Invalid LLPIN; wrong letter count (2 instead of 3) or wrong digit count (5 instead of 4).

---

## Turn 5: Validation Rules in Simple Text Form

### User
> Just in simple text form.

### Assistant
```text
1. Structural & Formatting Errors
- u72900kl2022ptc074512 - Lowercase characters. Valid CINs must be strictly uppercase (A-Z, 0-9).
- U72900 KL 2022 PTC 074512 - Contains spaces/whitespace. A CIN must be a continuous 21-character string with no spaces, hyphens, or slashes.
- U72900-KL-2022-PTC-074512 - Contains hyphens. Unlike LLPINs (AAB-1234), CINs never use delimiters.
- U72900KL2022PTC0745120 - Too long (22 characters). Exceeds the strict 21-character limit (extra digit at the end).
- U72900KL2022PTC74512 - Too short (20 characters). Missing leading zero in the 6-digit registration number.

2. Segment Data-Type Mismatches
- U729OOKL2022PTC074512 - Lookalike character error (OCR/typo). Uses letter O instead of digit 0 in the 5-digit industry code (positions 2-6 must be strictly numeric 0-9).
- U72900K12022PTC074512 - Digit in state code. Uses 1 instead of L (positions 7-8 must be strictly alphabetic A-Z).
- U72900KL2O22PTC074512 - Letter in incorporation year. Uses letter O instead of digit 0 (positions 9-12 must be strictly numeric 0-9).
- U72900KL2022P1C074512 - Digit in company type code. Uses 1 instead of T (positions 13-15 must be strictly alphabetic A-Z).
- U72900KL2022PTC07451A - Letter in registration number. Positions 16-21 must be strictly numeric 0-9.

3. Business Logic & Cross-Field Contradictions
- L72900KL2022PTC074512 - Listed Private Company contradiction. Starts with L (Listed) paired with PTC (Private Limited). Private companies cannot be listed on a stock exchange; only PLC can have L.
- L74999KA2023OPC168432 - Listed One Person Company contradiction. OPC entities are a subset of private companies and cannot be publicly listed (L).
- L85300TN2020NPL134567 - Listed Section 8 (Non-Profit) contradiction. Non-profits (NPL) cannot raise equity via public stock exchange listings (L).
- U72900KL2029PTC074512 - Future incorporation year. As of 2027, 2029 is in the future.
- U72900KL1850PTC074512 - Out-of-range historical year. Precedes the modern Indian Companies Act registry era (typically validated as >= 1900 or >= 1956 depending on strictness, though a few 19th-century firms exist, 1800s is usually flagged for manual review).
- U72900KL2022XYZ074512 - Unknown company type code. XYZ is not a valid MCA ownership code (must be PTC, PLC, GOI, SGC, FLC, NPL, OPC, GAP, GAT, FTC, ULT, etc.).
- U00000KL2022PTC074512 - Invalid industry code. All-zero NIC code (00000) is invalid.
- U72900KL2022PTC000000 - Invalid registration number. All-zero sequential number (000000) is not assigned.

4. Entity Type Confusion
- AAB-1234 - Valid LLPIN, invalid CIN. Must be rejected if the field specifically requires a company CIN.
- U72900KL2022LLP074512 - Fake LLP CIN. LLPs do not get a CIN or an LLP code inside a CIN structure.
- AA-1234 or AAB-12345 - Invalid LLPIN. Wrong letter count (2 instead of 3) or wrong digit count (5 instead of 4).
```

---

## Turn 6: LLPIN Structure & Validation Rules

### User
> Now give what are LLPIN and their structure and the validation rules.

### Assistant
```text
WHAT IS AN LLPIN
LLPIN (Limited Liability Partnership Identification Number) is a unique identifier assigned by the Ministry of Corporate Affairs (MCA) in India to every registered Limited Liability Partnership (LLP). It is used instead of a CIN (Corporate Identification Number) because LLPs are not companies. Foreign LLPs registering in India receive an FLLPIN instead.

LLPIN STRUCTURE
Format: [AAA]-[0000] (7 alphanumeric characters; 8 characters including the hyphen)
- First 3 characters (Positions 1-3): Uppercase alphabetical series prefix (e.g., AAA, AAB, AAC), assigned chronologically in order of incorporation.
- Separator (Position 4): Hyphen (-) used in standard display format (some databases store it without the hyphen as AAA0000).
- Last 4 characters (Positions 5-8): Sequential 4-digit numeric identifier (0001-9999) within that letter series.
Note: Unlike a 21-character CIN, an LLPIN does NOT contain a state code, industry/NIC code, listing status, or incorporation year.

VALID LLPIN EXAMPLES
- AAA-0001
- AAB-1234
- CDE-5678

VALIDATION RULES (AND INVALID EXAMPLES)

1. Structural & Formatting Errors
- aab-1234 - Lowercase letters. Must be strictly uppercase (A-Z).
- AAB 1234 - Contains a space instead of a hyphen (or no delimiter if your system strips hyphens).
- AAB/1234 or AAB_1234 - Invalid delimiter. Only a hyphen (-) is used in display format.
- AA-1234 - Too few letters (2 instead of 3 in the prefix).
- AABC-1234 - Too many letters (4 instead of 3 in the prefix).
- AAB-123 - Too few digits (3 instead of 4 in the numeric block).
- AAB-12345 - Too many digits (5 instead of 4 in the numeric block).

2. Segment Data-Type Mismatches
- A1B-1234 - Digit in the letter prefix (positions 1-3 must be strictly A-Z).
- AAB-12O4 - Lookalike letter error (OCR/typo). Uses letter O instead of digit 0 in the 4-digit numeric block.
- AAB-123A - Letter in the numeric block (last 4 characters must be strictly 0-9).

3. Business Logic Errors
- AAB-0000 - All-zero numeric block (0000) is invalid.

4. Entity Type Confusion
- U72900KL2022PTC074512 - Valid CIN, invalid LLPIN. Reject if the field specifically requires an LLP.
- U72900KL2022LLP074512 - Fake LLP CIN. LLPs do not use the 21-character CIN format or an LLP type code inside a CIN.

REGEX FOR VALIDATION
- With hyphen (standard 8-char display): ^[A-Z]{3}-[0-9]{4}$
- Optional hyphen (accepts both AAB-1234 and AAB1234): ^[A-Z]{3}-?[0-9]{4}$
- Additional check: Numeric part cannot be 0000.
```

---

## Turn 7: Simple Web Page UI Suggestions

### User
> Suggest me some simple web page UI.

### Assistant
For the CIN/LLPIN validation tool you've been building, a clean **single-screen checker UI** works best—focused on instant feedback, clear error reasons, and zero clutter.

1. **Single-Input Validator Card (Best Default):** Top bar with title and sample dropdown, uppercase monospace input row with `Validate` button, 6-segment CIN breakdown strip, and color-coded result banner.
2. **Split Inspector Layout (Best for QA / AI Testing):** Left column with multi-line textarea, mode toggle (`Auto`, `CIN Only`, `LLPIN Only`), and `Run Checks`; right column with summary counters and filterable results table.
3. **Inline Form Field (Best for Onboarding / ERP Forms):** Compact field with helper text and live debounced validation status.

#### Starter Layout Skeleton (HTML/CSS)
```html
<main class="wrap">
  <header class="head">
    <h1>CIN / LLPIN Validator</h1>
    <span class="tag">Format &amp; Rule Check</span>
  </header>

  <form class="card" id="validator-form">
    <div class="mode-row">
      <button type="button" class="pill active">Auto-Detect</button>
      <button type="button" class="pill">CIN (21)</button>
      <button type="button" class="pill">LLPIN (8)</button>
    </div>

    <div class="input-row">
      <input id="id-input" type="text" placeholder="e.g. L17110MH1973PLC019786 or AAB-1234" autocomplete="off" spellcheck="false" />
      <button type="submit">Validate</button>
    </div>

    <div class="segments" aria-label="CIN segments" hidden>
      <span><b>L</b><small>Listing</small></span>
      <span><b>17110</b><small>NIC</small></span>
      <span><b>MH</b><small>State</small></span>
      <span><b>1973</b><small>Year</small></span>
      <span><b>PLC</b><small>Type</small></span>
      <span><b>019786</b><small>Reg</small></span>
    </div>

    <section class="result invalid" role="status">
      <strong>This CIN is invalid.</strong>
      <ul>
        <li>Listing flag L cannot be paired with PTC.</li>
      </ul>
    </section>
  </form>
</main>
```

---

## Turn 8–10: Generated UI Mockups (Warm Palette → Mobile → Navy/Teal/Beige/Sky-Blue Palette)

* **Turn 8:** Generated a **warm-toned desktop bulk validator UI** (cream background, terracotta, soft peach, amber accents) with a left input panel (`Auto-Detect`, `CIN Only`, `LLPIN Only`, multi-line textarea, `Validate IDs` / `Clear`) and a right results panel (`Total`, `Valid`, `Invalid` counters + results table with status pills and failure reasons).
* **Turn 9:** Generated the matching **mobile responsive layout** stacking controls vertically, displaying a 3-tile KPI strip, and replacing the horizontal table with stacked result cards + full-width CSV export button.
* **Turn 10:** Restyled both desktop and mobile mockups using the selected **Serene Light Blue Color Palette**:
  * **Deep Navy (`#2F4156`)** — Primary headers, active controls, and primary action buttons
  * **Muted Teal (`#567C8D`)** — `CIN` badges and secondary accents
  * **Sky Blue (`#C8D9E6`)** — `LLPIN` badges and soft highlights
  * **Soft Beige (`#F5EFE8`)** — Subtle background surfaces and headers
  * **Crisp White (`#FFFFFF`)** — Cards, inputs, tables, and result cards

---

## Turn 11: Last 4 Digits of LLPIN

### User
> On LLPIN, the last four digits is the registration code.

### Assistant
Yes, in practical terms, those last 4 digits act as the **sequential registration number**—with a few key nuances compared to a CIN:
* **What they are:** Sequential number allotted by the MCA system upon incorporation (paired with the 3-letter series prefix).
* **Not a code with meaning:** Does not decode into state, year, or industry on its own.
* **Validator takeaway:** Reject `0000`, enforce `^[A-Z]{3}-[0-9]{4}$`, and don't label the 4 digits as state/type/year codes in UI tooltips.

---

## Turn 12: Industry Code on LLPIN

### User
> So what is the industry code on LLPIN?

### Assistant
There is **no industry code** in an LLPIN. An LLPIN (`AAA-1234`) only has 3 uppercase letters, a hyphen, and 4 digits. To get an LLP's industry classification, you must look it up in MCA filing/registry data.

---

## Turn 13: Identifying Which Company/LLP an LLPIN Belongs To

### User
> So how will I classify or how will I know the LLPIN belongs to which company?

### Assistant
* **Manual Lookup (Free):** Visit `mca.gov.in` → **MCA Services** → **View Company/LLP Master Data** or use the **Find CIN / LLPIN** tool.
* **Automated (for Bulk Validator):**
  * **MCA Data API:** Call a lookup API after regex validation to fetch **LLP Name**, **Status**, **State / RoC & Incorporation Date**, and **Principal Business Activity (NIC-2008 code)**.
  * **Local CSV / Database:** Download bulk datasets from `data.gov.in`, import into a local database indexed by `LLPIN`, and perform instant offline lookups.

---

## Turn 14: Searching on `data.gov.in`

### User
> So I am on data.gov.in. In the search bar, what should I search?

### Assistant
* Search **`Company Master Data`** for state-wise MCA CSV datasets indexed by **CIN**.
* Search **`LLP Master Data`** (or **`Limited Liability Partnership`**) for LLP datasets indexed by **LLPIN**.
* Filter by **Ministry of Corporate Affairs** in the left sidebar and look for **CSV** downloads.
* Note: Bulk LLP files on `data.gov.in` can be sparser or older than Company Master Data; fall back to `mca.gov.in` for specific missing LLPINs.

---

## Turn 15: Database Table Columns for LLPIN

### User
> In order to create a table for LLPIN, what should be the titles according to the code of LLPIN?

### Assistant

#### 1. Columns Derived Directly from the LLPIN Code
| Column Name | Example Value | What It Stores |
| :--- | :--- | :--- |
| **`llpin`** *(Primary Key)* | `AAB-1234` | Full normalized 8-character LLPIN |
| **`series_prefix`** | `AAB` | First 3 uppercase letters |
| **`registration_number`** | `1234` | Last 4 digits (cannot be `0000`) |

#### 2. Columns from MCA / `data.gov.in` Lookup
| Column Name | Example Value | What It Stores |
| :--- | :--- | :--- |
| **`llp_name`** | `ABC Consulting LLP` | Registered legal name |
| **`status`** | `Active` | Current MCA status |
| **`roc_code`** | `RoC-Ernakulam` | Registrar of Companies office |
| **`state`** | `Kerala` | State/UT of registered office |
| **`date_of_incorporation`** | `2022-05-14` | Official registration date |
| **`principal_business_activity`** | `Business Services` | Main industry/activity description |

#### SQL Schema Starter
```sql
CREATE TABLE llpin_registry (
    llpin VARCHAR(8) PRIMARY KEY,          -- e.g., AAB-1234
    series_prefix CHAR(3) NOT NULL,        -- e.g., AAB
    registration_number CHAR(4) NOT NULL,  -- e.g., 1234
    llp_name VARCHAR(255),
    status VARCHAR(100),
    roc_code VARCHAR(100),
    state VARCHAR(100),
    date_of_incorporation DATE,
    principal_business_activity VARCHAR(255),
    is_valid_format BOOLEAN DEFAULT TRUE,
    validation_error TEXT
);
```

---

## Turn 16: Auto-Fetching MCA CSV Every 12 Hours

### User
> Is it possible to fetch the website automatically from the MCA site CSV file every 12 hours and update if new companies register so that the website can show LLPIN details?

### Assistant
**Technically, yes—you can run a 12-hour automated job—but practically, directly auto-fetching a fresh CSV from the MCA portal every 12 hours is unreliable** due to lack of a permanent public CSV feed, bot defenses (CAPTCHAs/rate limits/IP blocks), and dataset publication lag.

#### Practical Architectures
1. **API / Data Provider Sync:** Use an MCA/registry API on a scheduled worker, keep your local regex validator first, cache with `last_synced_at`, and only re-query stale/requested records every 12 hours.
2. **Staged CSV Ingestion:** Load CSV snapshots into a staging table, diff/upsert by `llpin` or `cin`, and offer an on-demand live refresh for brand-new LLPs.
3. **Hybrid UI Messaging:** Show a **"Last synced"** badge in the UI.

```python
from datetime import datetime, timezone

def should_refresh(last_synced_at: datetime | None, max_age_hours: int = 12) -> bool:
    if last_synced_at is None:
        return True
    age_hours = (datetime.now(timezone.utc) - last_synced_at).total_seconds() / 3600
    return age_hours >= max_age_hours
```
