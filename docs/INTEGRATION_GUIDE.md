# Fair Launch Anchor Program - Complete Integration Package

**For Claude Code: Complete integration of deployed Anchor program with Base44 frontend**

---

## 📦 **PACKAGE CONTENTS**

This integration package contains everything needed to connect your Base44 token launchpad to the deployed Fair Launch Anchor program.

### **Files Included:**

```
fair-launch-integration/
├── src/
│   ├── config/
│   │   └── fairLaunchProgram.js       # Program configuration
│   ├── integrations/
│   │   └── fairLaunchAnchor.js        # Anchor program client
│   └── idl/
│       └── README.md                   # Instructions to copy IDL
├── functions/
│   ├── fairLaunchCreateToken.ts       # Updated cloud function
│   ├── fairLaunchRecordMint.ts        # Record mints
│   └── fairLaunchSyncStatus.ts        # Sync on-chain state
└── docs/
    ├── INTEGRATION_GUIDE.md            # This file
    └── CLAUDE_CODE_INSTRUCTIONS.md     # For Claude Code
```

---

## 🚀 **FOR CLAUDE CODE**

### **Automated Integration Steps:**

1. **Copy integration files to project:**
   ```
   src/integrations/fairLaunchAnchor.js → /src/integrations/
   src/config/fairLaunchProgram.js → /src/config/
   functions/*.ts → /functions/
   ```

2. **Get IDL file:**
   - From: `~/solana-projects/fair_launch_program/target/idl/fair_launch_program.json`
   - To: `/src/idl/fair_launch_program.json`

3. **Update XNT mint address:**
   - File: `src/config/fairLaunchProgram.js`
   - Line: `XNT_MINT: 'So11111111111111111111111111111111111111112'`
   - Change to real XNT mint (get from X1 team)

4. **Update existing components:**
   - Replace `Web3FairLaunch.jsx` with Anchor integration
   - Update `FairLaunchCreateForm.jsx` to use new client
   - Update `MintingTab.jsx` to use new client

5. **Deploy cloud functions:**
   - Deploy all functions in `/functions/` to Base44

---

## 🔧 **INTEGRATION ARCHITECTURE**

```
┌─────────────────────────────────────────────────────────┐
│                    USER WALLET                          │
└───────────────┬─────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────┐
│              FRONTEND (React + Base44)                  │
│  ┌─────────────────────────────────────────────────┐   │
│  │  FairLaunchAnchor.js                            │   │
│  │  - createToken()                                │   │
│  │  - mintTokens()                                 │   │
│  │  - fetchFairLaunchData()                        │   │
│  └─────────────────────────────────────────────────┘   │
└───────────────┬─────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────┐
│        ANCHOR PROGRAM (On-Chain X1 Mainnet)            │
│  Program ID: 2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Instructions:                                   │   │
│  │  - initialize (create token)                    │   │
│  │  - mint_tokens (buy tokens)                     │   │
│  │  - graduate (auto on 100%)                      │   │
│  │  - mark_pool_created (backend only)             │   │
│  └─────────────────────────────────────────────────┘   │
└───────────────┬─────────────────────────────────────────┘
                │
                ├──────────────────┬──────────────────────┐
                ▼                  ▼                      ▼
┌────────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  BASE44 FUNCTIONS  │  │  EVENT LISTENER  │  │  XDEX POOL       │
│  - Record mints    │  │  (Backend 24/7)  │  │  (Auto-created)  │
│  - Track stats     │  │  - Detect grads  │  │  - Burn LP       │
│  - Sync status     │  │  - Create pools  │  │  - Mark created  │
└────────────────────┘  └──────────────────┘  └──────────────────┘
```

---

## 📝 **QUICK REFERENCE**

### **Program IDs:**
```
Fair Launch: 2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye
Platform Config: FLPTXGZkfcYzdLSFdxtjx1XKatvxbAx4VxnnLTdwc2jX
Admin Authority: C5V1AaFcE8WSEWaC6gb1w3mcXd3JbdgJ7yXYBuoxphGZ
```

### **Key Constants:**
```javascript
TOTAL_SUPPLY: 1_000_000_000 (1B tokens)
PUBLIC_SUPPLY: 800_000_000 (80%)
LIQUIDITY_SUPPLY: 150_000_000 (15%)
PLATFORM_SUPPLY: 50_000_000 (5%)
MINT_PRICE: 0.00001404 XNT
TARGET_XNT: 11_232 XNT
CREATION_FEE: 1 XNT
```

### **Network:**
```
RPC: https://rpc.mainnet.x1.xyz
WebSocket: wss://rpc.mainnet.x1.xyz
Network: x1-mainnet
```

---

## ⚙️ **CONFIGURATION**

### **1. Update XNT Mint Address**

**CRITICAL:** Update this in `src/config/fairLaunchProgram.js`:

```javascript
// BEFORE:
XNT_MINT: 'So11111111111111111111111111111111111111112', // PLACEHOLDER

// AFTER (get real address from X1 team):
XNT_MINT: 'XNTMntkzNPNAKDdmgntgSsyFJkKNgETB2aYkfMkjKPU', // Example
```

### **2. Add IDL File**

Copy from your program build:

```bash
cp ~/solana-projects/fair_launch_program/target/idl/fair_launch_program.json \
   your-frontend/src/idl/
```

---

## 🔄 **WORKFLOW**

### **Create Token:**

1. User fills form (name, symbol, URI)
2. Frontend generates mint keypair
3. Frontend calls `FairLaunchAnchor.createToken()`
4. On-chain:
   - Fair Launch PDA created
   - 3 ATAs created (creator, liquidity, platform)
   - 1 XNT creation fee transferred
5. Frontend calls `fairLaunchCreateToken` cloud function
6. Database record created with metadata

### **Mint Tokens:**

1. User enters amount to buy
2. Frontend calculates XNT cost
3. Frontend calls `FairLaunchAnchor.mintTokens()`
4. On-chain:
   - XNT transferred from buyer to platform
   - Tokens minted to buyer's ATA
   - Stats updated
5. Frontend calls `fairLaunchRecordMint` cloud function
6. Database updated with mint record

### **Graduation (Automatic):**

1. When 800M tokens minted (100%)
2. On-chain: `graduate` instruction auto-called
3. Backend: Event listener detects `PoolReadyEvent`
4. Backend: Calls xDEX SDK to create pool
5. Backend: Burns LP tokens to incinerator
6. Backend: Calls `mark_pool_created` instruction
7. Database: Updated via cloud function

---

## 🧪 **TESTING CHECKLIST**

Before production:

- [ ] Test token creation on mainnet (small XNT amount)
- [ ] Verify Fair Launch PDA created on-chain
- [ ] Test minting small amount
- [ ] Verify XNT transfer works
- [ ] Check database records created
- [ ] Test bonding curve pricing
- [ ] Verify progress calculation
- [ ] Test with multiple users
- [ ] Check graduation detection
- [ ] Verify backend event listener running
- [ ] Test xDEX pool creation (after xDEX SDK)

---

## 🐛 **COMMON ISSUES**

### **1. "Wallet not connected"**
- Check wallet adapter configuration
- Ensure X1 network added to wallet
- Verify RPC endpoint accessible

### **2. "Program error"**
- Check string lengths (name max 32, symbol max 10, URI max 200)
- Verify sufficient XNT balance
- Check platform config PDA is correct

### **3. "Transaction failed"**
- Increase priority fee if needed
- Check buyer has XNT token account
- Verify all accounts passed correctly

### **4. "Database not updating"**
- Check cloud functions deployed
- Verify Base44 auth working
- Check function logs for errors

---

## 📚 **API REFERENCE**

### **FairLaunchAnchor Class**

```javascript
import { FairLaunchAnchor } from './integrations/fairLaunchAnchor';

const fairLaunch = new FairLaunchAnchor(wallet, connection);

// Create token
await fairLaunch.createToken({
  name: 'My Token',
  symbol: 'MTK',
  uri: 'https://...',
  tokenMint: mintKeypair.publicKey,
});

// Mint tokens
await fairLaunch.mintTokens(tokenMint, amount);

// Fetch data
const data = await fairLaunch.fetchFairLaunchData(tokenMint);

// Calculations
const price = fairLaunch.calculatePrice(totalMinted);
const cost = fairLaunch.calculateMintCost(currentSupply, amount);
const progress = fairLaunch.getMintProgress(totalMinted);
const graduated = fairLaunch.isGraduated(totalMinted);
```

---

## 🎉 **READY TO INTEGRATE**

All files are ready for Claude Code to integrate into your project!

**Next Steps:**
1. Let Claude Code copy files to correct locations
2. Update XNT mint address
3. Deploy cloud functions
4. Test on mainnet
5. Launch! 🚀

---

**Questions?** Check the backend event listener logs or on-chain program logs for debugging.
