<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Portfolio</title>
  <link rel="stylesheet" href="css/style.css">
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
</head>
<body>
  <div class="site-shell">
    
    <header class="site-header">
      <div class="container header-inner">
        <div class="brand">
          <div class="brand-mark">
            <span>KS</span>
          </div>
          <span class="brand-name">Kurt's Portfolio</span>
        </div>
        <nav class="site-nav">
          <a href="#profile-section">Profile</a>
          <a href="#skills-section">Skills</a>
          <a href="#projects-section">Projects</a>
          <a href="#education-section">Education</a>
          <a href="#hobbies-section">Hobbies</a>
          <a href="admin.php">Admin</a>
        </nav>
      </div>
    </header>
    

    <main class="container site-main">
      <!-- HERO / PROFILE -->
      <section id="profile-section" class="hero-section">
        <div class="hero-copy">
          <h2 id="profile-name" class="hero-name">
            </h2>
            <p id="profile-title" class="hero-title"></p>
            <p id="profile-bio" class="hero-bio"></p>
            
            <div class="contact-list">
              <div class="contact-item">
                <span>Email:</span>
                <span id="profile-email"></span>
              </div>
              <div class="contact-item">
                <span>Phone:</span>
                <span id="profile-phone"></span>
              </div>
            </div>

            <div class="hero-actions">
              <a href="#" class="button button-primary">Get In Touch</a>
              <a href="#" class="button button-secondary">View CV</a>
            </div>
        </div>
          
        <div class="hero-image-wrap">
            <img id="profile-image" src="placeholder-user.jpg" alt="Profile Picture" class="hero-image">
          </div>
      </section>

      <div class="section-rule"></div>

      <!-- SKILLS -->
      <section id="skills-section" class="content-section">
        <div class="section-heading"><h3>Skills &amp; Expertise</h3></div>
        <ul id="skills-list" class="skills-grid"></ul>
      </section>

      <div class="section-rule"></div>

      <!-- EDUCATION -->
      <section id="education-section" class="content-section">
        <div class="section-heading"><h3>Education</h3></div>
        <div id="education-list" class="education-grid"></div>
      </section>

      <div class="section-rule"></div>

      <!-- HOBBIES -->
      <section id="hobbies-section" class="content-section hobbies-section">
        <div class="section-heading"><h3>Hobbies &amp; Interests</h3></div>
        <ul id="hobbies-list" class="hobbies-list"></ul>
      </section>

      <div class="section-rule"></div>

      <!-- PROJECTS -->
      <section id="projects-section" class="content-section projects-section">
        <div class="section-heading"><h3>Featured Projects</h3></div>
        <div id="projects-container" class="projects-grid"></div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        My Portfolio 2025
      </div>
    </footer>
  </div>

  <script type="module" src="js/main.js"></script>
</body>
</html>
