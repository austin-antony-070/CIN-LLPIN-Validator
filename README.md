# CIN & LLPIN Validator

A static, browser-based checker for Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). Paste one identifier per line and select **Validate IDs**. The validator detects the format, preserves input order, and gives a reason for each invalid entry.

## Run locally

Open `index.html` in a browser. Keep `style.css`, `app.js`, and the `vendor` folder alongside it. The PDF libraries are bundled, so validation and downloads work offline. Pasted identifiers are processed in the browser.

## Publish with GitHub Pages

1. Extract the ZIP and upload its contents to the root of your GitHub repository. Ensure `index.html` is at the top level.
2. In **Settings → Pages**, choose **Deploy from a branch**.
3. Select the branch containing the files and the **/ (root)** folder, then save.
4. When deployment finishes, open the published URL shown in Pages settings.

## Validation and reports

CIN checks cover the 21-character structure, uppercase format, listing flag, five-digit activity code, supported state and ownership codes, incorporation year (1900 through the current year), and six-digit registration code. The configured rules allow a listed flag only with PLC and reject all-zero activity and registration codes.

LLPINs require three uppercase letters, a hyphen, and four digits from 0001 through 9999. Blank lines are skipped. Failure messages refer to the original pasted line numbers.

CSV and PDF downloads use six columns: identifiers, type, status, ownership/company type, industry code, and registration code. CIN ownership details include listing status, state code, and year. For LLPINs, the registration column shows the four-digit suffix. When importing a CSV into a spreadsheet, set code columns to text to preserve leading zeros.

A valid result means the entry passes the configured rules. To confirm registration or find official entity details, use the master data service on the [Ministry of Corporate Affairs website](https://www.mca.gov.in/).
