#!/bin/bash

# Fair Launch Anchor Integration - Quick Start Script
# For Claude Code to run automated integration

set -e

echo "🚀 FAIR LAUNCH ANCHOR INTEGRATION"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Configuration
PROJECT_ROOT="$(pwd)"
INTEGRATION_PACKAGE="fair-launch-integration"

# Check if in correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Must run from project root (where package.json is)"
    exit 1
fi

echo "✅ Project root: $PROJECT_ROOT"
echo ""

# Create directories
echo "📁 Creating directories..."
mkdir -p src/integrations
mkdir -p src/config
mkdir -p src/idl
echo "✅ Directories created"
echo ""

# Copy integration files
echo "📋 Copying integration files..."

if [ -d "$INTEGRATION_PACKAGE" ]; then
    cp "$INTEGRATION_PACKAGE/src/integrations/fairLaunchAnchor.js" src/integrations/
    cp "$INTEGRATION_PACKAGE/src/config/fairLaunchProgram.js" src/config/
    
    # Copy cloud functions
    cp "$INTEGRATION_PACKAGE/functions/fairLaunchCreateToken.ts" functions/
    cp "$INTEGRATION_PACKAGE/functions/fairLaunchRecordMint.ts" functions/
    cp "$INTEGRATION_PACKAGE/functions/fairLaunchSyncStatus.ts" functions/
    
    echo "✅ Files copied successfully"
else
    echo "⚠️  Integration package not found"
    echo "Please extract fair-launch-integration.tar.gz first"
    exit 1
fi
echo ""

# Check for IDL file
echo "📄 Checking for IDL file..."
IDL_SOURCE="$HOME/solana-projects/fair_launch_program/target/idl/fair_launch_program.json"
IDL_DEST="src/idl/fair_launch_program.json"

if [ -f "$IDL_SOURCE" ]; then
    cp "$IDL_SOURCE" "$IDL_DEST"
    echo "✅ IDL file copied from Fair Launch program"
elif [ -f "$IDL_DEST" ]; then
    echo "✅ IDL file already exists"
else
    echo "⚠️  IDL file not found!"
    echo ""
    echo "Please copy it manually:"
    echo "  cp ~/solana-projects/fair_launch_program/target/idl/fair_launch_program.json $IDL_DEST"
    echo ""
fi

# Check dependencies
echo "📦 Checking dependencies..."
if ! grep -q "@coral-xyz/anchor" package.json; then
    echo "⚠️  Missing dependency: @coral-xyz/anchor"
    echo "Run: npm install @coral-xyz/anchor@^0.30.1"
fi

if ! grep -q "@solana/web3.js" package.json; then
    echo "⚠️  Missing dependency: @solana/web3.js"
    echo "Run: npm install @solana/web3.js@^1.95.0"
fi
echo ""

# Configuration check
echo "⚙️  Configuration check..."
XNT_PLACEHOLDER="So11111111111111111111111111111111111111112"
if grep -q "$XNT_PLACEHOLDER" src/config/fairLaunchProgram.js; then
    echo "⚠️  CRITICAL: XNT_MINT still has placeholder value!"
    echo ""
    echo "Please update in src/config/fairLaunchProgram.js:"
    echo "  XNT_MINT: '$XNT_PLACEHOLDER' → 'REAL_XNT_MINT_ADDRESS'"
    echo ""
fi

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 INTEGRATION SUMMARY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Files installed:"
echo "  ✅ src/integrations/fairLaunchAnchor.js"
echo "  ✅ src/config/fairLaunchProgram.js"
echo "  ✅ functions/fairLaunchCreateToken.ts"
echo "  ✅ functions/fairLaunchRecordMint.ts"
echo "  ✅ functions/fairLaunchSyncStatus.ts"
echo ""

if [ -f "$IDL_DEST" ]; then
    echo "  ✅ src/idl/fair_launch_program.json"
else
    echo "  ⚠️  src/idl/fair_launch_program.json (MISSING)"
fi
echo ""

echo "Next steps:"
echo "  1. Update XNT_MINT in src/config/fairLaunchProgram.js"
echo "  2. Update components to use FairLaunchAnchor"
echo "  3. Deploy cloud functions to Base44"
echo "  4. Test token creation on mainnet"
echo "  5. Test minting on mainnet"
echo ""
echo "See docs/INTEGRATION_GUIDE.md for detailed instructions"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Quick start complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
