# Tiemer & Co 2025 Tax Checklist (Frontend POC)

Frontend-only proof of concept that converts the 2025 tax checklist into a web form.

## Features

- Responsive web form based on `2025_Tax_Checklist.pdf`
- Client-side PDF generation with jsPDF
- Opens prefilled email draft to client with `rena@tiemercpa.com` in CC

## Local run

```bash
python3 -m http.server 8417
```

Open <http://localhost:8417>.

## Deployment

Deploy directly to Vercel as a static project (no build command needed).

## Note

This frontend-only version cannot auto-attach files to email due to browser limitations. It downloads the PDF and opens a draft so the user can attach it manually.
