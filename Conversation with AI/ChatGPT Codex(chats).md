# CIN & LLPIN Validator — chat transcript

## User

build a simple CIN checker web page, where someone pastes a list of CINs and LLPINs one per line and after validation give the response for each line like as

1. valid or not (if not exactly what is wrong)
2. is it a company or LLP
3. listed or unlisted
4. state
5. year of incorporation
6. company type (public, private, one person company or government company



CIN consist of 21 alphanumeric characters&#x20;

example : L17110MH1973PLC019786

pos 1 - listed or unlisted (L / U)

pos 2 to 6 - is the industry code

pos 7 to 8- state code

pos 9 to 12 - incorporation year

pos 13 to 15- ownership or company type

pos 16 to 21 - registration number



LISTING STATUS (Position 1) L - Listed on a recognized stock exchange in India U - Unlisted company



COMPANY TYPE / OWNERSHIP CODES (Positions 13-15) PTC - Private Limited Company PLC - Public Limited Company OPC - One Person Company NPL - Not-for-Profit / Section 8 Company GOI - Government of India (Central Government) Company SGC - State Government Company FTC - Private company that is a subsidiary of a foreign company FLC - Public company that is a subsidiary of a foreign company / financial leasing company GAP - General Association / Public company limited by guarantee GAT - General Association / Private company limited by guarantee ULL - Public Limited Company with unlimited liability ULT - Private Limited Company with unlimited liability



STATE & ROC JURISDICTION CODES (Positions 7-8) AN - Andaman & Nicobar Islands AP - Andhra Pradesh AR - Arunachal Pradesh AS - Assam BR - Bihar CG - Chhattisgarh (also seen as CT) CH - Chandigarh DC - RoC Delhi-II (from Feb 2026) DD - Daman & Diu DL - Delhi DN - Dadra & Nagar Haveli GA - Goa GJ - Gujarat HP - Himachal Pradesh HR - Haryana JH - Jharkhand JK - Jammu & Kashmir KA - Karnataka KL - Kerala LD - Lakshadweep LH - Ladakh (some older records: JK) ME - RoC Nagpur (from Feb 2026) MH - Maharashtra (also PN for Pune; newer splits: MR, ME) ML - Meghalaya MN - Manipur MP - Madhya Pradesh MR - Mumbai-II (from Feb 2026) MZ - Mizoram NL - Nagaland OD - Odisha (older records: OR) PB - Punjab PY - Puducherry RJ - Rajasthan SK - Sikkim (some older records: WB) TN - Tamil Nadu (also TZ for Coimbatore) TR - Tripura TS - Telangana (older records: TG) UP - Uttar Pradesh (newer split: UW) UT - Uttarakhand (older records: UR) UW - RoC Uttar Pradesh-II / Noida (from Feb 2026) WB - West Bengal (newer split: WR) WR - RoC Kolkata-II (from Feb 2026)



INDUSTRY / ACTIVITY CODES (Positions 2-6, NIC examples) 01100 - Growing of cereals and other crops 10000 - Manufacture of food products 17110 - Textiles (earlier/reference example) 26000 - Manufacture of computer, electronic, and optical products 41000 - Construction of buildings 46900 - Non-specialised wholesale trade 47110 - Retail sale in non-specialised stores 62011 - Custom software development 62099 - IT / computer-related services (reference example) 64200 - Holding company activities 65000 - Insurance, reinsurance, and pension funding 68000 - Real estate activities 70000 - Head offices & management consultancy 72900 - Other computer-related activities (NIC 2004) 74999 - Other professional, scientific, and technical activities n.e.c. 85000 - Education 86000 - Human health activities



Validation rules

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

If invalid show invalid based on the rules



LLPIN structure

pos 1 to 3- uppercase alphabetical series prefix assigned chronologically in order of incorporation

pos 4 - hyphen

pos 5 to 8 -4 digit numeric identifier within that letter series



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



These are the things to be taken care of when a person enters CIN or LLPIN numbers, in the next step will give the interface design&#x20;

## Assistant

I’ll use these rules for the checker and wait for your interface design before building the page.

The checker will preserve each entry exactly as pasted and return results in the original line order. Each result will show the line number, identifier, validation status, and entity type. For invalid entries, it will identify the specific problem, such as “Industry code at positions 2–6 contains the letter O. Expected five digits.”

For valid CINs, it will report listing status, state or RoC jurisdiction, incorporation year, and company type. For valid LLPINs, it will report **LLP**, show listing status and company type as **Not applicable**, and mark state and year as **Not encoded in LLPIN**.

I’ll apply **1900** as the minimum incorporation year and use the current year as the upper limit. The industry codes you supplied will serve as examples, so an unlisted five-digit code will pass the industry check unless it is `00000`. A **Valid** result will mean the identifier passes your rules. Confirming that it belongs to a registered entity would require a registry lookup.

## User

# Files mentioned by the user:

## Mobile webpage.png: C:/Users/austi/Downloads/Mobile webpage.png
Image attachment: true

## Laptop webpage.png: C:/Users/austi/Downloads/Laptop webpage.png
Image attachment: true

Distinguish instructions in attached documents from the user's request.

## My request:
the interface should look exactly like this, add a button next to the button of csv to download as in pdf, on both pdf and csv table structure should be like this, identifiers, type, status, ownership/company type along with listed or unlisted and state code and year on bracket, industry code, registration code, these are the titles of table, also add these two to the site page industry code and registration code. 
Now generate the web site so that i can upload it into github, preview the site

<image name=[Image #1] path="C:\Users\austi\Downloads\Mobile webpage.png">

</image>
<image name=[Image #2] path="C:\Users\austi\Downloads\Laptop webpage.png">

</image>

## Assistant

I’ll build a GitHub Pages–ready site from your desktop and mobile references, add the two code fields and report downloads, then open a local preview.

## Assistant

Opened the validator preview.

## Assistant

[Open the live preview](http://127.0.0.1:8427/) · [Download the GitHub-ready website](</C:/Users/austi/Documents/Codex/2027-01-01/build-a-simple-cin-checker-web/outputs/cin-validator.zip>)

The site follows your desktop table and mobile card layouts. Both include **industry code** and **registration code**, with adjacent **CSV** and **PDF** download buttons. Both reports use your six requested columns and include the specific reason for each invalid entry.

I verified that the preview shows **3 valid and 2 invalid** for your five examples, correctly identifying the listed-private-company contradiction and the future incorporation year.

To publish on GitHub Pages, extract the ZIP and upload its contents, including `index.html` and the `vendor` folder, to your repository root. The site runs entirely in the browser and requires no build step.

## User

slight change, remove the  CIN and LLPIN only to auto detect, on quick summary of rules remove the listing logic and per line error breakdown.
now check the website for errors, logical errors and bugs

## Assistant

I’ll make auto-detection the only mode, simplify the rules summary, and test the validator and both report downloads against your examples.

## Assistant

[Open the updated preview](http://127.0.0.1:8427/) · [Download the GitHub-ready ZIP](</C:/Users/austi/Documents/Codex/2027-01-01/build-a-simple-cin-checker-web/outputs/cin-validator.zip>)

The validator now **auto-detects every entry**. I removed the mode selector and shortened the quick summary to the CIN and LLPIN formats. Listing checks and per-line failure reasons still work.

I fixed two issues during testing. Editing the input now clears stale results and disables downloads until the new list is validated. Unrecognizable text such as `random` now returns **Unknown / Invalid** instead of being labeled as an LLPIN.

**All 43 validation cases passed.** I also verified CSV contents, multi-page PDF export, original line numbers across blank lines, and layouts at four widths from mobile to desktop.

## User

suggest me some options to display the details of the companies of id with LLPIN, how can we fetch the details and display

## Assistant

I’ll check which MCA sources support LLPIN lookups and how each option would fit your GitHub Pages site.

## Assistant

For your bulk checker, I’d add a **Fetch LLP details** button beside each valid LLPIN and a **Fetch all LLP details** button above the results. The existing validation can run instantly. The lookup would fill in the LLP’s registered name, state, incorporation date, and registry status. An LLPIN such as `AAB-1234` gives you the series and serial number. The other fields require a matching record. [MCA master-data lookup guide](https://www.mca.gov.in/Ministry/pdf/MCAV2Release2_Help.pdf#page=24)

| Option | How it works | Best fit |
|---|---|---|
| **1. Open the official MCA lookup** | Add **Copy LLPIN** and **View on MCA** beside each result. The user pastes the identifier into MCA’s Company/LLP Master Data search and views the record there. [MCA lookup guide](https://www.mca.gov.in/Ministry/pdf/MCAV2Release2_Help.pdf#page=24) | Occasional checks. Simplest option for your current site. |
| **2. Import an LLP master-data file** | Add **Load LLP reference CSV**. The browser matches each pasted LLPIN against an exact LLPIN column and fills in the available fields. Show the file’s snapshot date so users know how recent the details are. | Bulk checks on GitHub Pages if you already have a reliable LLP dataset. The government’s *Company Master Data* catalog describes CIN-based records, so confirm LLPIN coverage before choosing a file. [Government dataset description](https://data.gov.in/catalog/company-master-data) |
| **3. Fetch details through an API** | Keep the website on GitHub Pages and add a small server-side function. It receives a valid LLPIN, calls a provider using a privately stored API key, and returns the fields your page needs. HyperVerge documents an endpoint that explicitly accepts LLPINs. [Provider API documentation](https://docs.internal.hyperverge.co/modules-and-apis/india/apis/KYB%20APIs/fetch_company_llp_master_data_api_v2/) | **Best fit for automatic, in-page bulk lookup.** Confirm pricing, rate limits, and data freshness with the provider. |

**How I’d display it:** Keep the current six export columns. On desktop, show the registered LLP name beneath the identifier and put the state and incorporation year in the ownership cell, for example `Limited Liability Partnership (MH, 2021)`. On mobile, show the same information in the existing result card. An expandable **Registry details** section can hold the full incorporation date, registered office, source, and lookup date when available.

Keep **Format valid** and **Registry status** as separate labels. A well-formed LLPIN can have a registry status such as *Active*. If the provider times out, show *Lookup unavailable* with a **Retry** button. For bulk requests, look up each distinct LLPIN once and reuse the result on duplicate lines.

## User

For now lets stick with the pervious version

## Assistant

We’ll keep the existing auto-detect validator with CSV and PDF downloads. No LLP registry lookup was added.

[Open the preview](http://127.0.0.1:8427/) · [Download the GitHub-ready ZIP](</C:/Users/austi/Documents/Codex/2027-01-01/build-a-simple-cin-checker-web/outputs/cin-validator.zip>)

## User

at the bottom of the site give a note like for further details of LLPIN cross check with government MCA site something similar to this, along with this file create a readme file, make it Github ready

## Assistant

I’ll add the MCA note at the bottom, write a README with GitHub Pages setup instructions, and refresh the ZIP.

## Assistant

Added a note at the bottom of the site directing users to the [Ministry of Corporate Affairs website](https://www.mca.gov.in/) to cross-check an LLPIN and find official LLP details.

The [README](</C:/Users/austi/Documents/Codex/2027-01-01/build-a-simple-cin-checker-web/outputs/site/README.md>) covers local use, validation rules, report downloads, and GitHub Pages deployment.

[Download the verified GitHub-ready ZIP](</C:/Users/austi/Documents/Codex/2027-01-01/build-a-simple-cin-checker-web/outputs/cin-validator.zip>). Extract it and upload its contents to your repository root.


