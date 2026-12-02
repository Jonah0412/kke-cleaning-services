# Back end for the exhibition: PHP form saved to an Excel file

## What happens when someone sends the form

1. The visitor fills in the quotation form on the Contact page (`assets/app.js`, front end).
2. The page checks the fields, then sends them to `backend/submit.php`.
3. `submit.php` checks every field again on the server, blocks spam, and adds one row to `backend/data/enquiries.csv`.
4. The visitor sees "Your quotation request has been received" with a reference number.
5. Staff open `backend/admin.php`, sign in, view the table and press **Download for Excel**.

| File | What to show the lecturer |
|---|---|
| `backend/submit.php` | Validation, spam trap, same-site check, file locking, saving |
| `backend/common.php` | Field list, text cleaning, protection against Excel formulas |
| `backend/admin.php` | Password sign-in, session, safe output, Excel download |
| `backend/config.sample.php` | Settings; the real `config.php` stays off GitHub |
| `backend/data/.htaccess` | Stops anyone downloading the saved data directly |

## Important
GitHub Pages cannot run PHP. On the GitHub link the form still works through WhatsApp and email only.
PHP runs on your laptop (below) or on your bought hosting (cPanel hosting includes PHP).

## Run it on a Mac for the exhibition
This Mac does not have PHP yet. Install one of these yourself:
- XAMPP (https://www.apachefriends.org), or
- Homebrew (https://brew.sh), then `brew install php`.

Then, in Terminal:

```sh
cd ~/Documents/GitHub/kke-cleaning-services
cp backend/config.sample.php backend/config.php
```

Open `backend/config.php`, set your own password, then start the server:

```sh
php -S localhost:8000
```

- Website: http://localhost:8000/contact/
- Records page: http://localhost:8000/backend/admin.php

With XAMPP, use `/Applications/XAMPP/bin/php -S localhost:8000` instead of `php -S localhost:8000`.

Note: PHP's own test server ignores `.htaccess`, so use it only on your laptop. On real Apache hosting the data folder is protected.

## Test before the exhibition
1. Send one enquiry from the Contact page. It should show a reference number.
2. Sign in to the records page. The row should be there.
3. Download for Excel and open the file.
4. Delete test rows by deleting `backend/data/enquiries.csv`.

## On the real hosting
1. `python3 tools/build_site.py your-domain.com`
2. Upload `dist/site`, create `backend/config.php` there with a strong password.
3. Make sure the `backend/data` folder is writable, and check that `https://your-domain/backend/data/enquiries.csv` is refused.
4. Update the privacy notice if KKE keeps records longer or shares them.
