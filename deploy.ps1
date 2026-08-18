# ============================================================
# FutureMe — Full Deployment Script (PowerShell)
# Supports: Firebase Hosting | Vercel | Netlify
# Run with: .\deploy.ps1 [firebase|vercel|netlify]
# ============================================================

param(
    [Parameter(Position=0)]
    [ValidateSet("firebase", "vercel", "netlify", "build-only")]
    [string]$Target = "build-only"
)

$ErrorActionPreference = "Stop"
$ProjectDir = $PSScriptRoot

# ── Colours ──────────────────────────────────────────────────
function Write-Step   { Write-Host "`n🔹 $args" -ForegroundColor Cyan }
function Write-Ok     { Write-Host "  ✅ $args" -ForegroundColor Green }
function Write-Warn   { Write-Host "  ⚠️  $args" -ForegroundColor Yellow }
function Write-Fail   { Write-Host "  ❌ $args" -ForegroundColor Red; exit 1 }

Write-Host "`n🌱 FutureMe Deployment Script" -ForegroundColor Magenta
Write-Host "   Target: $Target`n" -ForegroundColor DarkGray

# ── 1. Pre-flight checks ─────────────────────────────────────
Write-Step "Pre-flight checks"

# Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Fail "Node.js not found. Install from https://nodejs.org"
}
$nodeVersion = node --version
Write-Ok "Node.js $nodeVersion"

# npm
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Fail "npm not found."
}
Write-Ok "npm $(npm --version)"

# .env file
$envFile = Join-Path $ProjectDir ".env"
if (-not (Test-Path $envFile)) {
    Write-Warn ".env file not found — copying from .env.example"
    Copy-Item (Join-Path $ProjectDir ".env.example") $envFile
    Write-Warn "Fill in your Firebase credentials in .env before continuing!"
    Write-Warn "Then re-run this script."
    exit 0
}
Write-Ok ".env file found"

# Check VITE_FIREBASE_API_KEY is not placeholder
$envContent = Get-Content $envFile -Raw
if ($envContent -match "your_api_key_here") {
    Write-Warn ".env still has placeholder values."
    Write-Warn "Edit .env with your real Firebase credentials first."
    Write-Host "`n  Required values:" -ForegroundColor DarkGray
    Write-Host "    VITE_FIREBASE_API_KEY" -ForegroundColor DarkGray
    Write-Host "    VITE_FIREBASE_AUTH_DOMAIN" -ForegroundColor DarkGray
    Write-Host "    VITE_FIREBASE_PROJECT_ID" -ForegroundColor DarkGray
    Write-Host "    VITE_FIREBASE_STORAGE_BUCKET" -ForegroundColor DarkGray
    Write-Host "    VITE_FIREBASE_MESSAGING_SENDER_ID" -ForegroundColor DarkGray
    Write-Host "    VITE_FIREBASE_APP_ID`n" -ForegroundColor DarkGray
    exit 0
}
Write-Ok ".env has real Firebase credentials"

# ── 2. Install dependencies ───────────────────────────────────
Write-Step "Installing dependencies"
Set-Location $ProjectDir
npm install --silent
if ($LASTEXITCODE -ne 0) { Write-Fail "npm install failed" }
Write-Ok "Dependencies installed"

# ── 3. Production build ───────────────────────────────────────
Write-Step "Building production bundle"
npm run build
if ($LASTEXITCODE -ne 0) { Write-Fail "Build failed. Fix errors above and retry." }
Write-Ok "Build successful → dist/"

if ($Target -eq "build-only") {
    Write-Host "`n✨ Build complete!" -ForegroundColor Green
    Write-Host "   Output: $ProjectDir\dist\" -ForegroundColor DarkGray
    Write-Host "   Run 'npm run preview' to preview locally`n" -ForegroundColor DarkGray
    exit 0
}

# ── 4a. Firebase Hosting ──────────────────────────────────────
if ($Target -eq "firebase") {
    Write-Step "Deploying to Firebase Hosting"

    # Check Firebase CLI
    if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
        Write-Warn "Firebase CLI not found. Installing globally..."
        npm install -g firebase-tools
        if ($LASTEXITCODE -ne 0) { Write-Fail "Failed to install firebase-tools" }
    }
    Write-Ok "Firebase CLI $(firebase --version)"

    # Check firebase.json exists
    $fbConfig = Join-Path $ProjectDir "firebase.json"
    if (-not (Test-Path $fbConfig)) {
        Write-Warn "firebase.json not found — creating..."
        $json = @'
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [{ "key": "Cache-Control", "value": "max-age=31536000" }]
      },
      {
        "source": "**",
        "headers": [
          { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
          { "key": "X-Content-Type-Options", "value": "nosniff" }
        ]
      }
    ]
  }
}
'@
        $json | Out-File $fbConfig -Encoding UTF8
        Write-Ok "Created firebase.json"
    }

    # Login check
    Write-Step "Checking Firebase login"
    $loginStatus = firebase login:list 2>&1
    if ($loginStatus -match "No authorized") {
        Write-Warn "Not logged in to Firebase. Opening browser..."
        firebase login
    } else {
        Write-Ok "Already logged in to Firebase"
    }

    # Deploy
    Write-Step "Deploying..."
    firebase deploy --only hosting
    if ($LASTEXITCODE -ne 0) { Write-Fail "Firebase deploy failed" }

    Write-Host "`n🚀 Deployed to Firebase Hosting!" -ForegroundColor Green
    Write-Host "   Your app is live at the URL shown above" -ForegroundColor DarkGray
    exit 0
}

# ── 4b. Vercel ────────────────────────────────────────────────
if ($Target -eq "vercel") {
    Write-Step "Deploying to Vercel"

    # Check Vercel CLI
    if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
        Write-Warn "Vercel CLI not found. Installing globally..."
        npm install -g vercel
        if ($LASTEXITCODE -ne 0) { Write-Fail "Failed to install vercel CLI" }
    }
    Write-Ok "Vercel CLI found"

    # Check vercel.json
    $vercelConfig = Join-Path $ProjectDir "vercel.json"
    if (-not (Test-Path $vercelConfig)) {
        $json = @'
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
'@
        $json | Out-File $vercelConfig -Encoding UTF8
        Write-Ok "Created vercel.json"
    }

    # Set env vars prompt
    Write-Warn "Make sure your Firebase env vars are set in Vercel dashboard"
    Write-Warn "vercel.com → Project → Settings → Environment Variables"

    # Deploy
    vercel --prod --yes
    if ($LASTEXITCODE -ne 0) { Write-Fail "Vercel deploy failed" }

    Write-Host "`n🚀 Deployed to Vercel!" -ForegroundColor Green
    exit 0
}

# ── 4c. Netlify ───────────────────────────────────────────────
if ($Target -eq "netlify") {
    Write-Step "Deploying to Netlify"

    # Check Netlify CLI
    if (-not (Get-Command netlify -ErrorAction SilentlyContinue)) {
        Write-Warn "Netlify CLI not found. Installing globally..."
        npm install -g netlify-cli
        if ($LASTEXITCODE -ne 0) { Write-Fail "Failed to install netlify-cli" }
    }
    Write-Ok "Netlify CLI found"

    # Check _redirects for SPA routing
    $redirects = Join-Path $ProjectDir "public\_redirects"
    if (-not (Test-Path $redirects)) {
        "/* /index.html 200" | Out-File $redirects -Encoding ASCII
        Write-Ok "Created public\_redirects for SPA routing"
        # Rebuild with the new file
        Write-Step "Rebuilding with _redirects..."
        npm run build
    }

    # Deploy
    netlify deploy --prod --dir=dist
    if ($LASTEXITCODE -ne 0) { Write-Fail "Netlify deploy failed" }

    Write-Host "`n🚀 Deployed to Netlify!" -ForegroundColor Green
    exit 0
}
