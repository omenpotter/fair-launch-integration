# Fair Launch Anchor Program - Complete Integration Package

**Production-ready integration for Base44 token launchpad**

---

## 🎯 **WHAT IS THIS?**

This package contains everything needed to integrate your deployed Fair Launch Anchor program (on X1 Mainnet) with your Base44 frontend.

**Program ID:** `2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye`  
**Platform:** X1 Blockchain Mainnet  
**Status:** ✅ Deployed & Operational

---

## 📦 **PACKAGE CONTENTS**

```
fair-launch-integration/
├── src/
│   ├── config/
│   │   └── fairLaunchProgram.js       # All program configuration
│   ├── integrations/
│   │   └── fairLaunchAnchor.js        # Complete Anchor client
│   └── idl/
│       └── README.md                   # IDL instructions
├── functions/
│   ├── fairLaunchCreateToken.ts       # Cloud function (updated)
│   ├── fairLaunchRecordMint.ts        # Record mints to DB
│   └── fairLaunchSyncStatus.ts        # Sync on-chain state
├── examples/
│   └── CreateTokenExample.jsx         # Complete React example
├── docs/
│   ├── INTEGRATION_GUIDE.md            # Full integration guide
│   └── CLAUDE_CODE_INSTRUCTIONS.md     # For automation
├── quick-start.sh                      # Automated setup script
├── TESTING_CHECKLIST.md                # Production testing
└── README.md                           # This file
```

---

## 🚀 **QUICK START**

### **Option 1: Automated (Claude Code)**

1. Extract package in your project root:
   ```bash
   tar -xzf fair-launch-integration.tar.gz
   cd your-project
   ```

2. Run quick-start script:
   ```bash
   bash fair-launch-integration/quick-start.sh
   ```

3. Follow prompts to complete integration

### **Option 2: Manual Integration**

See `docs/INTEGRATION_GUIDE.md` for step-by-step instructions.

---

## 📋 **PREREQUISITES**

### **Required:**
- Node.js v18+ installed
- Base44 project setup
- Wallet with X1 network configured
- XNT tokens (for testing)

### **Dependencies to Install:**
```bash
npm install @solana/web3.js@^1.95.0 \
            @solana/spl-token@^0.4.0 \
            @coral-xyz/anchor@^0.30.1 \
            @solana/wallet-adapter-react@^0.15.35
```

### **Additional Files Needed:**
- Fair Launch Program IDL (`fair_launch_program.json`)
- Real XNT mint address (from X1 team)

---

## ⚙️ **CONFIGURATION**

### **CRITICAL: Update XNT Mint**

Before deploying to production, update `src/config/fairLaunchProgram.js`:

```javascript
// Line ~27
XNT_MINT: 'So11111111111111111111111111111111111111112', // PLACEHOLDER

// Change to real XNT mint address (get from X1 team)
XNT_MINT: 'REAL_XNT_MINT_ADDRESS_HERE',
```

### **Verify Program IDs**

These should be correct by default:

```javascript
PROGRAM_ID: '2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye' ✅
PLATFORM_CONFIG_PDA: 'FLPTXGZkfcYzdLSFdxtjx1XKatvxbAx4VxnnLTdwc2jX' ✅
PLATFORM_AUTHORITY: 'C5V1AaFcE8WSEWaC6gb1w3mcXd3JbdgJ7yXYBuoxphGZ' ✅
```

---

## 🔧 **WHAT'S INCLUDED**

### **1. Anchor Program Client (`fairLaunchAnchor.js`)**

Complete TypeScript/JavaScript client for the Fair Launch Anchor program:

- ✅ `createToken()` - Initialize new fair launch token
- ✅ `mintTokens()` - Buy/mint tokens (bonding curve)
- ✅ `fetchFairLaunchData()` - Get on-chain state
- ✅ `calculatePrice()` - Bonding curve pricing
- ✅ `calculateMintCost()` - Total cost calculator
- ✅ PDA derivation helpers
- ✅ Full error handling

### **2. Configuration File (`fairLaunchProgram.js`)**

Centralized configuration:

- Program IDs and PDAs
- Token distribution (80/15/5)
- Pricing parameters
- Safety limits
- Network endpoints
- Helper functions

### **3. Cloud Functions (Base44)**

Updated functions for database integration:

- `fairLaunchCreateToken` - Record on-chain creation
- `fairLaunchRecordMint` - Track mints and stats
- `fairLaunchSyncStatus` - Sync on-chain ↔ database

### **4. Documentation**

- **Integration Guide** - Step-by-step setup
- **Claude Code Instructions** - Automated integration
- **Testing Checklist** - Pre-production testing
- **Example Components** - Drop-in React code

---

## 🎓 **HOW IT WORKS**

### **Architecture:**

```
User Wallet
    ↓
Frontend (React + Base44)
    ↓
FairLaunchAnchor.js
    ↓
Anchor Program (On-Chain)
    ↓
    ├→ Base44 Functions (Database)
    └→ Backend Event Listener (xDEX Pool)
```

### **Token Creation Flow:**

1. User fills form (name, symbol, metadata)
2. Frontend generates mint keypair
3. Calls `FairLaunchAnchor.createToken()`
4. Anchor program creates Fair Launch PDA
5. Creates 3 ATAs (creator/liquidity/platform)
6. Transfers 1 XNT creation fee
7. Records in database via cloud function
8. Token ready for minting!

### **Minting Flow:**

1. User enters amount to buy
2. Frontend calculates XNT cost (bonding curve)
3. Calls `FairLaunchAnchor.mintTokens()`
4. XNT transferred from buyer
5. Tokens minted to buyer's ATA
6. Stats updated on-chain
7. Database updated via cloud function
8. UI refreshes with new balances

### **Graduation (Automatic):**

1. When 800M tokens minted (100%)
2. Anchor program sets `isGraduated = true`
3. Emits `PoolReadyEvent`
4. Backend listener detects event
5. Creates xDEX pool (150M tokens + XNT)
6. Burns LP tokens (locks liquidity forever)
7. Marks pool created on-chain
8. Token now tradeable on xDEX!

---

## 📚 **DOCUMENTATION**

### **For Developers:**
- `docs/INTEGRATION_GUIDE.md` - Complete integration walkthrough
- `examples/CreateTokenExample.jsx` - Full React component example
- Inline code comments throughout

### **For Claude Code:**
- `docs/CLAUDE_CODE_INSTRUCTIONS.md` - Automation instructions
- `quick-start.sh` - Automated setup script

### **For QA/Testing:**
- `TESTING_CHECKLIST.md` - Pre-production testing checklist
- Test scenarios and expected results
- Performance and security testing

---

## ✅ **DEPLOYMENT CHECKLIST**

Before going live:

- [ ] Copy all files to project
- [ ] Install dependencies
- [ ] Copy IDL file
- [ ] Update XNT mint address
- [ ] Deploy cloud functions
- [ ] Test token creation (mainnet)
- [ ] Test minting (mainnet)
- [ ] Verify backend listener running
- [ ] Complete testing checklist
- [ ] Deploy frontend

---

## 🐛 **TROUBLESHOOTING**

### **Common Issues:**

**1. "Program error"**
- Check string lengths (name ≤32, symbol ≤10, uri ≤200)
- Verify sufficient XNT balance
- Ensure platform config PDA is correct

**2. "Transaction failed"**
- Increase priority fee
- Check buyer has XNT token account
- Verify all accounts passed correctly

**3. "Database not updating"**
- Check cloud functions deployed
- Verify Base44 auth
- Check function logs

**4. "Graduation not detected"**
- Verify backend event listener running
- Check PM2 logs: `pm2 logs fair-launch-backend`
- Ensure program ID correct in backend config

### **Debug Commands:**

```bash
# Check on-chain state
solana account <FAIR_LAUNCH_PDA>

# View program logs
solana logs 2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye

# Check backend logs
pm2 logs fair-launch-backend

# Sync database
curl -X POST https://your-app/fairLaunchSyncStatus \
  -d '{"tokenId": "TOKEN_ID"}'
```

---

## 📞 **SUPPORT**

### **Resources:**
- **On-Chain Program:** Solana CLI
- **Backend Listener:** PM2 logs on server
- **Database:** Base44 dashboard
- **Frontend:** Browser console + Base44 logs

### **Key Information:**
- Program ID: `2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye`
- Platform Config: `FLPTXGZkfcYzdLSFdxtjx1XKatvxbAx4VxnnLTdwc2jX`
- Network: X1 Mainnet
- RPC: `https://rpc.mainnet.x1.xyz`

---

## 🎉 **YOU'RE READY!**

This integration package contains everything needed to go live with Fair Launch on X1.

**Next Steps:**
1. Run quick-start script or follow integration guide
2. Update XNT mint address
3. Complete testing checklist
4. Deploy to production
5. Launch! 🚀

---

## 📄 **LICENSE**

This integration package is provided as-is for use with the Fair Launch program.

---

## 🙏 **CREDITS**

- **Fair Launch Program:** Deployed on X1 Mainnet
- **Backend Event Listener:** Running 24/7 on validator server
- **xDEX Integration:** Pending SDK documentation

---

**Version:** 1.0.0  
**Last Updated:** 2026-03-25  
**Status:** Production Ready ✅

---

**Questions?** Check the documentation in `/docs/` or review the example components in `/examples/`.

**Happy Launching!** 🚀
