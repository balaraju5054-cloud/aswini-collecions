$cssToInject = @"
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
</style>
"@

$jsToInject = @"
<!-- MOBILE MENU SCRIPT -->
<script>
function toggleMobileMenu() {
  const nav = document.querySelector('header > nav');
  if(nav) {
    nav.classList.toggle('active');
  }
}
</script>
</body>
"@

$htmlToInject = @"
<div class="hamburger" onclick="toggleMobileMenu()">
<div class="bar"></div>
<div class="bar"></div>
<div class="bar"></div>
</div>
</header>
"@

$files = Get-ChildItem -Filter *.html
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    if ($content -match "toggleMobileMenu\(\)") {
        Write-Host "Skipping $($file.Name)"
        continue
    }

    $content = $content -replace '</style>', $cssToInject
    $content = $content -replace '</header>', $htmlToInject
    $content = $content -replace '</body>', $jsToInject

    Set-Content -Path $file.FullName -Value $content -Encoding UTF8
    Write-Host "Updated $($file.Name)"
}
