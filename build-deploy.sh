#!/bin/bash
set -e

# Fast deployment script that bypasses complex builds
echo "🚀 Starting Fast BookBridge Deployment..."

# Guardrail: every sidebar entry must be a discoverable dashboard card
# (docs/TASKS.md §4). Fail the build if a new sidebar page has no card and
# is not explicitly allow-listed.
echo "🧭 Verifying sidebar/dashboard coverage..."
# The test harness imports and exercises scripts/check-sidebar-coverage.mjs,
# so this single command covers both the real-route audit and the
# regression checks (unmapped route detection, allow-list behaviour).
node tests/sidebar-coverage.test.mjs

# Set production environment
export NODE_ENV=production

# Create minimal dist directory structure
echo "📁 Creating minimal dist structure..."
mkdir -p dist

# Copy essential static files only
echo "📄 Copying essential files..."
cp -r client/public/* dist/ 2>/dev/null || true
cp client/index.html dist/ 2>/dev/null || true

# Create minimal index.html if it doesn't exist
if [ ! -f "dist/index.html" ]; then
    echo "🔧 Creating minimal index.html..."
    cat > dist/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BookBridge - Loading...</title>
    <style>
        body { 
            margin: 0; 
            padding: 20px; 
            font-family: Arial, sans-serif; 
            background: #f5f5f5; 
            color: #333;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .loading {
            text-align: center;
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>
    <div class="loading">
        <h1>BookBridge</h1>
        <p>Starting up...</p>
        <p>If this persists, the backend may still be initializing.</p>
    </div>
    <script>
        // Redirect to development server if available
        setTimeout(() => {
            window.location.reload();
        }, 3000);
    </script>
</body>
</html>
EOF
fi

echo "✅ Fast deployment setup complete!"
echo "🔄 Backend will start with tsx directly in production..."