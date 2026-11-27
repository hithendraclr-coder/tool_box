# ToolBox — GitHub Pages Ready

A static, browser-based everyday toolkit. **No Flask, Python, SQLite, Render, or build step is required.**

## Features
- Age, percentage, BMI, GST, tip, discount and date calculators
- Word counter and text case converter
- Length and temperature converters
- Password and random number generators
- QR code and Code 128 barcode generators
- Image compressor (browser Canvas)
- Quick notes saved in browser local storage
- Search, category filters, responsive layout and dark/light mode
- Demo profile page (not secure authentication)

## Publish on GitHub Pages
1. Extract this ZIP.
2. Upload **all files and folders inside this extracted project** to your GitHub repository. `index.html` must be in the repository root, not inside another folder.
3. Commit the changes.
4. Open **Settings → Pages**.
5. Under Build and deployment, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
6. Wait for deployment and open the URL shown there.

## Run on Windows
Double-click `Open-ToolBox.html` or `Start-ToolBox.bat`. No Python installation is needed.

## Important
- QR and barcode tools load JavaScript libraries from public CDNs, so those two features need an internet connection.
- Image compression, calculators, notes, password generation and other tools run in your browser.
- The sign-in page is only a local demo. Real secure accounts, shared user data, and server-side usage analytics require a backend; GitHub Pages is static hosting and cannot run Flask or SQLite.
- No Render deployment is required.
