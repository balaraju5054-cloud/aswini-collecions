import os
import re

css_to_inject = """
/* MOBILE MENU OVERRIDE */
.hamburger {
display: none;
flex-direction: column;
gap: 5px;
cursor: pointer;
z-index: 2000;
}
.hamburger .bar {
width: 25px;
height: 3px;
background: #8d2045;
transition: 0.3s;
}
@media(max-width: 1100px) {
  header {
    justify-content: space-between !important;
    padding: 15px 5% !important;
    flex-direction: row !important;
    height: auto !important;
  }
  header .logo {
    flex-direction: row !important;
    text-align: left !important;
  }
  .hamburger {
    display: flex !important;
  }
  header > nav {
    position: fixed !important;
    top: 0 !important;
    right: -100% !important;
    width: 250px !important;
    height: 100vh !important;
    background: white !important;
    flex-direction: column !important;
    justify-content: flex-start !important;
    align-items: center !important;
    padding-top: 100px !important;
    box-shadow: -5px 0 15px rgba(0,0,0,0.1) !important;
    transition: 0.4s !important;
    z-index: 1500 !important;
    display: flex !important;
    gap: 20px !important;
  }
  header > nav.active {
    right: 0 !important;
  }
  header nav a {
    font-size: 18px !important;
    margin-bottom: 10px !important;
  }
  .header-right {
    flex-direction: column !important;
    gap: 15px !important;
    margin-top: 20px !important;
  }
}
"""

js_to_inject = """
<!-- MOBILE MENU SCRIPT -->
<script>
function toggleMobileMenu() {
  const nav = document.querySelector('header > nav');
  if(nav) {
    nav.classList.toggle('active');
  }
}
</script>
"""

html_to_inject = """
<div class="hamburger" onclick="toggleMobileMenu()">
<div class="bar"></div>
<div class="bar"></div>
<div class="bar"></div>
</div>
"""

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip if already injected
    if 'toggleMobileMenu()' in content:
        print(f"Skipping {filepath}, already has mobile menu")
        return

    # Inject CSS
    content = content.replace('</style>', css_to_inject + '\n</style>')

    # Inject HTML Hamburger
    # Replace the last occurrence of </header> or similar logic. 
    # Usually it's just </header>
    content = content.replace('</header>', html_to_inject + '\n</header>')

    # Inject JS
    content = content.replace('</body>', js_to_inject + '\n</body>')

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Updated {filepath}")

for filename in os.listdir('.'):
    if filename.endswith('.html'):
        process_file(filename)
