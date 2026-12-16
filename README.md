# Portfolio

A portfolio site with an admin dashboard. Plain PHP, MySQL, HTML, CSS and JavaScript: no frameworks, no build step, nothing to install.

Needs PHP 7.4 or newer with the `pdo_mysql` extension, and MySQL or MariaDB.

## Run it on XAMPP

1. Put the project folder in `C:\xampp\htdocs`.
2. Start Apache and MySQL, then import `sql/portfolio.sql` in phpMyAdmin.
3. Open `http://localhost/port-main/`. The dashboard is at `http://localhost/port-main/public/admin.php`.

## Put it online

1. In your hosting panel, create a MySQL database and user.
2. In phpMyAdmin, open that database and import `sql/hosting.sql`. To bring your local content along, export your local tables and import those instead.
3. Copy `config/config.example.php` to `config/config.php` and fill in the host, database name, user and password from your hosting panel. The host is often **not** `localhost`.
4. Upload the project, including `config/config.php` and the `.htaccess` files. Either layout works:
   - **Recommended:** set the site's web root (document root) to the `public` folder.
   - Or upload everything into `public_html` / `htdocs`. The included `.htaccess` files keep the private folders private. These only work on Apache and LiteSpeed, so on Nginx use the first option.
5. Log in right away and set your own password (see below).
6. Turn on HTTPS in your hosting panel.

If picture uploads fail, make `public/assets/img` writable (permission 755, or 775 on some hosts).

## Admin login

The first login is `admin` / `admin123`. The dashboard stays locked until you replace that password, and you can change it again later under **Account**.

Forgot your password? Empty the `admin_users` table in phpMyAdmin. The first login then works again, so log in and set a new password immediately.

## Your CV

Save your CV as `public/assets/cv.pdf` and a **View CV** button appears on the home page.
