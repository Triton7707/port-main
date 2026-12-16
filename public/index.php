<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Kurt's portfolio: skills, projects and education.">
  <title>My Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css?v=<?= filemtime(__DIR__ . '/css/style.css') ?>">
</head>
<body>
  <div class="site-shell">
    <header class="site-header">
      <div class="container header-inner">
        <a href="#profile-section" class="brand">
          <span class="brand-mark">KS</span>
          <span class="brand-name">Kurt's Portfolio</span>
        </a>
        <nav class="site-nav">
          <a href="#profile-section">Profile</a>
          <a href="#skills-section" hidden>Skills</a>
          <a href="#education-section" hidden>Education</a>
          <a href="#hobbies-section" hidden>Hobbies</a>
          <a href="#projects-section" hidden>Projects</a>
          <a href="admin.php">Admin</a>
        </nav>
      </div>
    </header>

    <main class="container site-main">
      <!-- HERO / PROFILE -->
      <section id="profile-section" class="hero-section">
        <div class="hero-copy">
          <h1 id="profile-name" class="hero-name"></h1>
          <p id="profile-title" class="hero-title"></p>
          <p id="profile-bio" class="hero-bio"></p>
          <noscript><p>Please enable JavaScript to see this portfolio.</p></noscript>

          <div class="contact-list">
            <div id="email-row" class="contact-item" hidden>
              <span>Email:</span>
              <a id="profile-email"></a>
            </div>
            <div id="phone-row" class="contact-item" hidden>
              <span>Phone:</span>
              <a id="profile-phone"></a>
            </div>
          </div>

          <div class="hero-actions">
            <a id="contact-button" class="button button-primary" hidden>Get In Touch</a>
            <?php if (is_file(__DIR__ . '/assets/cv.pdf')): // the button appears once you add this file ?>
              <a href="assets/cv.pdf" target="_blank" rel="noopener" class="button button-secondary">View CV</a>
            <?php endif; ?>
          </div>
        </div>

        <div class="hero-image-wrap">
          <img id="profile-image" src="placeholder-user.jpg" alt="Profile picture" class="hero-image">
        </div>
      </section>

      <!-- Sections appear once they have content -->
      <section id="skills-section" class="content-section" hidden>
        <h2 class="section-heading">Skills &amp; Expertise</h2>
        <div id="skills-list" class="skills-grid"></div>
      </section>

      <section id="education-section" class="content-section" hidden>
        <h2 class="section-heading">Education</h2>
        <div id="education-list" class="education-grid"></div>
      </section>

      <section id="hobbies-section" class="content-section" hidden>
        <h2 class="section-heading">Hobbies &amp; Interests</h2>
        <ul id="hobbies-list" class="hobbies-list"></ul>
      </section>

      <section id="projects-section" class="content-section" hidden>
        <h2 class="section-heading">Featured Projects</h2>
        <div id="projects-container" class="projects-grid"></div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">My Portfolio <?= date('Y') ?></div>
    </footer>
  </div>

  <script type="module" src="js/main.js?v=<?= filemtime(__DIR__ . '/js/main.js') ?>"></script>
</body>
</html>
