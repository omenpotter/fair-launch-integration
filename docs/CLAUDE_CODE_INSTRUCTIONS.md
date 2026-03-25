# Claude Code Integration Instructions

**Automated integration of Fair Launch Anchor program into Base44 token launchpad**

---

## 🎯 **OBJECTIVE**

Integrate the deployed Fair Launch Anchor program (on X1 Mainnet) with the existing Base44 token launchpad frontend.

**Program ID:** `2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye`

---

## 📋 **FILE OPERATIONS**

### **1. Copy New Files**

```bash
# Create directories if they don't exist
mkdir -p src/integrations
mkdir -p src/config
mkdir -p src/idl

# Copy integration files
cp fair-launch-integration/src/integrations/fairLaunchAnchor.js src/integrations/
cp fair-launch-integration/src/config/fairLaunchProgram.js src/config/

# Copy cloud functions
cp fair-launch-integration/functions/fairLaunchCreateToken.ts functions/
cp fair-launch-integration/functions/fairLaunchRecordMint.ts functions/
cp fair-launch-integration/functions/fairLaunchSyncStatus.ts functions/
```

### **2. Get IDL File**

The IDL file must be copied from the Fair Launch program build:

```bash
# From Fair Launch program repository
cp ~/solana-projects/fair_launch_program/target/idl/fair_launch_program.json src/idl/
```

**Alternative:** If not available locally, user needs to provide it.

---

## 🔧 **CODE UPDATES**

### **1. Update FairLaunchConfig.jsx**

**File:** `src/components/token/FairLaunchConfig.jsx`

**Change:**
```javascript
// BEFORE:
export const FAIR_LAUNCH_CONFIG = {
  // ... config
  XNT_MINT: 'XNTMntkzNPNAKDdmgntgSsyFJkKNgETB2aYkfMkjKPU',
}

// AFTER:
// Import from new centralized config
import { FAIR_LAUNCH_PROGRAM_CONFIG } from '../../config/fairLaunchProgram';
export const FAIR_LAUNCH_CONFIG = FAIR_LAUNCH_PROGRAM_CONFIG;
```

**OR** simply replace entire file with import from new config.

### **2. Update Web3FairLaunch.jsx**

**File:** `src/components/token/Web3FairLaunch.jsx`

**Replace entire file** with Anchor integration:

```javascript
/**
 * Web3FairLaunch - Anchor Program Integration
 * 
 * This replaces the old off-chain minting with on-chain Anchor calls
 */

import { PublicKey, Keypair } from '@solana/web3.js';
import { FairLaunchAnchor } from '../../integrations/fairLaunchAnchor';
import { base44 } from '../../api/base44Client';

export class Web3FairLaunch {
  constructor(wallet, connection) {
    this.wallet = wallet;
    this.connection = connection;
    this.anchorClient = new FairLaunchAnchor(wallet, connection);
  }

  /**
   * Create token via Anchor program
   */
  async createToken(tokenData, mintKeypair) {
    if (!this.wallet || !this.wallet.publicKey) {
      throw new Error('Wallet not connected');
    }

    console.log('[Web3FairLaunch] Creating token via Anchor program...');

    // Call Anchor program
    const anchorResult = await this.anchorClient.createToken({
      name: tokenData.name,
      symbol: tokenData.symbol,
      uri: tokenData.uri || '',
      tokenMint: mintKeypair.publicKey,
    });

    console.log('[Web3FairLaunch] Anchor result:', anchorResult);

    // Record in database
    const dbResult = await base44.functions.call('fairLaunchCreateToken', {
      name: tokenData.name,
      symbol: tokenData.symbol,
      mint: anchorResult.tokenMint,
      fairLaunchPDA: anchorResult.fairLaunchPDA,
      creator: this.wallet.publicKey.toString(),
      signature: anchorResult.signature,
      uri: tokenData.uri || '',
      description: tokenData.description || '',
      logo: tokenData.logo || '',
      website: tokenData.website || '',
      telegram: tokenData.telegram || '',
      twitter: tokenData.twitter || '',
    });

    console.log('[Web3FairLaunch] Database result:', dbResult);

    return {
      success: true,
      mint: anchorResult.tokenMint,
      tokenId: dbResult.tokenId,
      token: dbResult.token,
      signature: anchorResult.signature,
    };
  }

  /**
   * Mint tokens via Anchor program
   */
  async mintTokens(tokenId, tokenMintAddress, amount) {
    if (!this.wallet || !this.wallet.publicKey) {
      throw new Error('Wallet not connected');
    }

    console.log('[Web3FairLaunch] Minting via Anchor program...', { tokenId, amount });

    const tokenMint = new PublicKey(tokenMintAddress);

    // Calculate cost
    const tokenData = await this.anchorClient.fetchFairLaunchData(tokenMint);
    const xntCost = this.anchorClient.calculateMintCost(tokenData.totalMinted, amount);

    // Call Anchor program
    const mintResult = await this.anchorClient.mintTokens(tokenMint, amount);

    console.log('[Web3FairLaunch] Mint result:', mintResult);

    // Record in database
    await base44.functions.call('fairLaunchRecordMint', {
      tokenId,
      amount,
      xntCost,
      buyer: this.wallet.publicKey.toString(),
      signature: mintResult.signature,
    });

    console.log('[Web3FairLaunch] Mint recorded in database');

    return mintResult;
  }
}

export default Web3FairLaunch;
```

### **3. Update FairLaunchCreateForm.jsx**

**File:** `src/components/token/FairLaunchCreateForm.jsx`

**Key changes:**

```javascript
// Add at top
import { Keypair } from '@solana/web3.js';
import { validateTokenParams } from '../../config/fairLaunchProgram';

// In handleSubmit:
// BEFORE:
const mintAddress = 'GENERATED_ADDRESS'; // Old way

// AFTER:
const mintKeypair = Keypair.generate(); // Generate keypair
const mintAddress = mintKeypair.publicKey.toString();

// Then pass mintKeypair to createToken:
const result = await web3FairLaunch.createToken(tokenData, mintKeypair);
```

---

## 🔍 **VERIFICATION**

After integration, verify:

1. **Files copied:**
   ```bash
   ls -la src/integrations/fairLaunchAnchor.js
   ls -la src/config/fairLaunchProgram.js
   ls -la src/idl/fair_launch_program.json
   ls -la functions/fairLaunchCreateToken.ts
   ls -la functions/fairLaunchRecordMint.ts
   ```

2. **Config updated:**
   - XNT_MINT has real address (not placeholder)
   - PROGRAM_ID matches deployed program
   - PLATFORM_CONFIG_PDA is correct

3. **Imports work:**
   - No import errors in console
   - IDL file loads successfully

---

## 🧪 **TESTING STEPS**

1. **Build project:**
   ```bash
   npm run build
   ```

2. **Start dev server:**
   ```bash
   npm run dev
   ```

3. **Test wallet connection:**
   - Connect wallet to X1 network
   - Verify balance shows

4. **Test token creation:**
   - Fill form with test data
   - Create token (costs 1 XNT)
   - Verify transaction confirms
   - Check database record created

5. **Test minting:**
   - Enter amount to mint
   - Verify cost calculation
   - Mint tokens
   - Check balance updated

---

## ⚠️ **CRITICAL UPDATES NEEDED**

Before production:

1. **Update XNT Mint:**
   ```javascript
   // In src/config/fairLaunchProgram.js
   XNT_MINT: 'REPLACE_WITH_REAL_XNT_MINT_ADDRESS'
   ```

2. **Deploy Cloud Functions:**
   ```bash
   # Deploy to Base44
   base44 deploy functions/fairLaunchCreateToken.ts
   base44 deploy functions/fairLaunchRecordMint.ts
   base44 deploy functions/fairLaunchSyncStatus.ts
   ```

3. **Update Database Schema:**
   - Add new fields to Token entity
   - Create MintRecord entity if needed

---

## 📝 **MIGRATION NOTES**

### **What's Changing:**

**BEFORE (Off-chain):**
- Minting happened client-side
- No on-chain program
- Escrow wallet held XNT
- Manual liquidity management

**AFTER (On-chain Anchor):**
- Minting via Anchor program instructions
- On-chain Fair Launch PDA
- Automatic distribution (creator/liquidity/platform)
- Automatic pool creation on graduation

### **Backwards Compatibility:**

Existing tokens created with old system will continue to work.
New tokens use Anchor program.

Track with `fairLaunchVersion` field in database.

---

## ✅ **INTEGRATION CHECKLIST**

Claude Code should complete:

- [ ] Copy integration files to correct locations
- [ ] Copy IDL file (or prompt user if missing)
- [ ] Update FairLaunchConfig to import from new config
- [ ] Replace Web3FairLaunch with Anchor version
- [ ] Update FairLaunchCreateForm to use Keypair
- [ ] Update cloud functions
- [ ] Verify all imports work
- [ ] Build project successfully
- [ ] Test token creation flow
- [ ] Test minting flow

---

## 🎯 **SUCCESS CRITERIA**

Integration is complete when:

1. ✅ Project builds without errors
2. ✅ Can create token on X1 mainnet
3. ✅ Can mint tokens on X1 mainnet
4. ✅ Database records created correctly
5. ✅ On-chain data matches database
6. ✅ Progress bar updates correctly
7. ✅ Graduation detected automatically

---

## 🔗 **RESOURCES**

- **Program ID:** `2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye`
- **Platform Config:** `FLPTXGZkfcYzdLSFdxtjx1XKatvxbAx4VxnnLTdwc2jX`
- **X1 RPC:** `https://rpc.mainnet.x1.xyz`
- **Backend:** Server running event listener 24/7

---

**Ready for Claude Code!** 🚀

All files are prepared and ready to be integrated into the Base44 project.
