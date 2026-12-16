<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <title>Admin Dashboard</title>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css?v=<?= filemtime(__DIR__ . '/css/style.css') ?>">
</head>
<body class="admin-page">
  <noscript><p class="admin-noscript">Please enable JavaScript to use the admin dashboard.</p></noscript>
  <div id="app"></div>

  <!-- Login -->
  <template id="loginTemplate">
    <main class="login-screen">
      <form id="loginForm" class="panel login-panel" method="post">
        <div class="brand-mark">KS</div>
        <h1>Admin Login</h1>
        <label>Username
          <input type="text" name="username" autocomplete="username" autocapitalize="none" required autofocus>
        </label>
        <label>Password
          <input type="password" name="password" autocomplete="current-password" required>
        </label>
        <button type="submit" class="btn btn-primary">Log in</button>
        <p class="form-msg" role="status"></p>
        <a href="index.php" class="back-link">← Back to portfolio</a>
      </form>
    </main>
  </template>

  <!-- Dashboard -->
  <template id="dashboardTemplate">
    <header class="admin-header">
      <div class="admin-container">
        <div class="admin-title">
          <div class="brand-mark">KS</div>
          <h1>Admin Dashboard</h1>
        </div>
        <div class="admin-actions">
          <a href="index.php" class="btn">View site</a>
          <button type="button" id="logoutBtn" class="btn btn-danger">Log out</button>
        </div>
      </div>
    </header>
    <main class="admin-container admin-main">
      <nav class="admin-tabs" aria-label="Sections">
        <button type="button" class="tab-btn" data-tab="profile">Profile</button>
        <button type="button" class="tab-btn" data-tab="skills">Skills</button>
        <button type="button" class="tab-btn" data-tab="projects">Projects</button>
        <button type="button" class="tab-btn" data-tab="education">Education</button>
        <button type="button" class="tab-btn" data-tab="hobbies">Hobbies</button>
        <button type="button" class="tab-btn" data-tab="account">Account</button>
      </nav>
      <div id="tabContent"></div>
    </main>
  </template>

  <!-- Profile -->
  <template id="profileTemplate">
    <form id="profileForm" class="panel panel-wide" method="post">
      <h2>Edit profile</h2>
      <div class="image-field">
        <img id="imagePreview" src="placeholder-user.jpg" alt="Current profile picture">
        <div>
          <label>Upload a picture
            <input type="file" id="imageUpload" accept="image/jpeg,image/png,image/gif,image/webp">
          </label>
          <label>Or use an image address
            <input type="text" name="profile_image" placeholder="https://…">
          </label>
        </div>
      </div>
      <div class="field-row">
        <label>Full name <input type="text" name="full_name" maxlength="100" required></label>
        <label>Title <input type="text" name="title" maxlength="100" required></label>
      </div>
      <div class="field-row">
        <label>Email <input type="email" name="email" maxlength="100" required></label>
        <label>Phone <input type="text" name="phone" maxlength="20"></label>
      </div>
      <label>Bio <textarea name="bio" rows="5" maxlength="5000"></textarea></label>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Save changes</button>
        <button type="button" id="resetProfile" class="btn">Undo changes</button>
      </div>
      <p class="form-msg" role="status"></p>
    </form>
  </template>

  <!-- Skills, projects, education and hobbies all use this. Their fields are listed in js/admin.js -->
  <template id="listTemplate">
    <div class="split">
      <form id="itemForm" class="panel" method="post">
        <h2 id="formTitle"></h2>
        <div id="formFields"></div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary"></button>
          <button type="button" id="cancelEdit" class="btn" hidden>Cancel</button>
        </div>
        <p class="form-msg" role="status"></p>
      </form>
      <section class="panel">
        <h2><span id="listTitle"></span> <span id="itemCount" class="count"></span></h2>
        <div id="itemList" class="item-list"></div>
      </section>
    </div>
  </template>

  <!-- Account -->
  <template id="accountTemplate">
    <form id="accountForm" class="panel panel-narrow" method="post">
      <h2>Login details</h2>
      <p id="accountNotice" class="notice" hidden>You are using the default password, which anyone could guess. Choose your own to unlock the dashboard.</p>
      <label>Username <input type="text" name="username" autocomplete="username" autocapitalize="none" maxlength="50" required></label>
      <label>Current password <input type="password" name="current_password" autocomplete="current-password" required></label>
      <label>New password (at least 8 characters) <input type="password" name="new_password" autocomplete="new-password" minlength="8" maxlength="72" required></label>
      <label>Repeat new password <input type="password" name="repeat_password" autocomplete="new-password" required></label>
      <button type="submit" class="btn btn-primary">Save login details</button>
      <p class="form-msg" role="status"></p>
    </form>
  </template>

  <script type="module" src="js/admin.js?v=<?= filemtime(__DIR__ . '/js/admin.js') ?>"></script>
</body>
</html>
