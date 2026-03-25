# Fair Launch Integration - Testing Checklist

Complete testing checklist before production deployment.

---

## ✅ **PRE-DEPLOYMENT TESTING**

### **1. Configuration Verification**

- [ ] **Program ID correct:** `2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye`
- [ ] **Platform Config PDA correct:** `FLPTXGZkfcYzdLSFdxtjx1XKatvxbAx4VxnnLTdwc2jX`
- [ ] **XNT mint address updated** (not placeholder)
- [ ] **RPC endpoint working:** `https://rpc.mainnet.x1.xyz`
- [ ] **IDL file present** in `src/idl/fair_launch_program.json`

### **2. Build & Dependencies**

- [ ] Project builds without errors: `npm run build`
- [ ] No TypeScript errors
- [ ] All imports resolve correctly
- [ ] Anchor SDK installed: `@coral-xyz/anchor@^0.30.1`
- [ ] Solana web3 installed: `@solana/web3.js@^1.95.0`
- [ ] SPL Token installed: `@solana/spl-token@^0.4.0`

### **3. Wallet Connection**

- [ ] Wallet adapter configured for X1
- [ ] Can connect wallet successfully
- [ ] Wallet shows XNT balance
- [ ] Network selector shows X1 mainnet
- [ ] Disconnection works properly

---

## 🧪 **TOKEN CREATION TESTING**

### **Test 1: Basic Token Creation**

**Setup:**
- Have at least 2 XNT in wallet (1 for fee + buffer)
- Use test values for token name/symbol

**Steps:**
1. [ ] Fill token creation form
2. [ ] Upload or enter metadata URI
3. [ ] Click "Create Token"
4. [ ] Approve transaction in wallet

**Expected Results:**
- [ ] Transaction confirms on-chain
- [ ] Fair Launch PDA created
- [ ] 3 ATAs created (creator/liquidity/platform)
- [ ] 1 XNT creation fee deducted
- [ ] Database record created
- [ ] Redirected to token page
- [ ] Token visible in discovery

**Verify On-Chain:**
```bash
solana account <FAIR_LAUNCH_PDA>
# Should show account exists with data

solana program show 2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye
# Should show program deployed
```

### **Test 2: Validation**

**Test invalid inputs:**
- [ ] Name too long (>32 chars) → Shows error
- [ ] Symbol too long (>10 chars) → Shows error
- [ ] URI too long (>200 chars) → Shows error
- [ ] Empty fields → Shows error
- [ ] Insufficient balance → Shows error

---

## 💰 **MINTING TESTING**

### **Test 3: Small Mint**

**Setup:**
- Use token from Test 1
- Have XNT for minting

**Steps:**
1. [ ] Navigate to token page
2. [ ] Enter amount: 1000 tokens
3. [ ] Check calculated cost
4. [ ] Click "Mint"
5. [ ] Approve transaction

**Expected Results:**
- [ ] Transaction confirms
- [ ] XNT transferred from buyer
- [ ] Tokens minted to buyer's ATA
- [ ] Progress bar updates
- [ ] Total minted increases
- [ ] XNT raised increases
- [ ] Database updated
- [ ] User balance shows tokens

**Verify On-Chain:**
```bash
# Check Fair Launch data updated
solana account <FAIR_LAUNCH_PDA>

# Check buyer's token account
spl-token accounts <TOKEN_MINT>
```

### **Test 4: Multiple Mints**

- [ ] Mint again with different amount
- [ ] Progress bar continues from previous
- [ ] Cost calculation changes (bonding curve)
- [ ] Total stats accumulate correctly

### **Test 5: Large Mint**

- [ ] Mint 100,000+ tokens in one transaction
- [ ] Transaction size acceptable
- [ ] Cost calculation correct for large amounts
- [ ] No overflow errors

---

## 🎓 **GRADUATION TESTING**

### **Test 6: Manual Graduation**

**Setup:**
- Create test token
- Mint to ~99.9% completion

**Steps:**
1. [ ] Mint final amount to reach 800M total
2. [ ] Wait for transaction confirmation
3. [ ] Check on-chain graduated flag

**Expected Results:**
- [ ] `isGraduated` flag set to true
- [ ] `PoolReadyEvent` emitted
- [ ] Backend event listener detects event
- [ ] Database marked as graduated
- [ ] UI shows "Graduated" status
- [ ] Minting disabled in UI

**Backend Verification:**
```bash
# On server
pm2 logs fair-launch-backend

# Should show:
# "🎓 Token graduated!"
# "Creating xDEX pool..."
```

### **Test 7: Pool Creation** (After xDEX SDK integration)

**Expected Results:**
- [ ] xDEX pool created automatically
- [ ] Liquidity deposited (150M tokens + XNT)
- [ ] LP tokens received
- [ ] LP tokens burned to incinerator
- [ ] Pool address marked on-chain
- [ ] `poolCreated` flag set to true
- [ ] Database updated with pool address
- [ ] UI shows "Trade on xDEX" button

---

## 🔄 **INTEGRATION TESTING**

### **Test 8: Database Sync**

- [ ] On-chain data matches database
- [ ] Mint counts accurate
- [ ] XNT raised accurate
- [ ] Graduated status synced
- [ ] Pool address synced

**Run sync function:**
```bash
curl -X POST https://your-base44.app/fairLaunchSyncStatus \
  -d '{"tokenId": "TOKEN_ID"}'
```

### **Test 9: Cloud Functions**

**fairLaunchCreateToken:**
- [ ] Creates database record
- [ ] All fields populated correctly
- [ ] Creator attribution correct
- [ ] Timestamps accurate

**fairLaunchRecordMint:**
- [ ] Records mint transaction
- [ ] Updates token stats
- [ ] Creates user mint record
- [ ] Handles duplicate calls gracefully

**fairLaunchSyncStatus:**
- [ ] Fetches on-chain data
- [ ] Updates database
- [ ] Handles missing tokens
- [ ] Error handling works

---

## 🎨 **UI/UX TESTING**

### **Test 10: User Experience**

**Token Creation Flow:**
- [ ] Form is intuitive
- [ ] Validation messages clear
- [ ] Loading states visible
- [ ] Success feedback obvious
- [ ] Error messages helpful
- [ ] Transaction links work

**Minting Flow:**
- [ ] Cost calculation visible
- [ ] Progress bar updates smoothly
- [ ] Real-time data refresh
- [ ] Loading states during tx
- [ ] Success notifications
- [ ] Balance updates immediately

**General:**
- [ ] Mobile responsive
- [ ] No layout shifts
- [ ] Fast page loads
- [ ] Smooth animations
- [ ] Accessible (keyboard nav, screen readers)

---

## ⚠️ **ERROR HANDLING TESTING**

### **Test 11: Network Errors**

- [ ] RPC timeout → Shows retry option
- [ ] Network disconnection → Clear error message
- [ ] Transaction fails → Shows reason
- [ ] Insufficient funds → Helpful message

### **Test 12: Edge Cases**

- [ ] Create with minimum values
- [ ] Create with maximum length strings
- [ ] Mint 1 token (minimum)
- [ ] Mint maximum in one tx
- [ ] Rapid successive mints
- [ ] Simultaneous mints from multiple users
- [ ] Mint exactly to 100%
- [ ] Attempt mint after graduation

---

## 🔒 **SECURITY TESTING**

### **Test 13: Access Control**

- [ ] Only creator can't bypass platform fee
- [ ] Can't mint more than supply
- [ ] Can't manipulate bonding curve
- [ ] Proper PDA derivation
- [ ] Wallet signatures required

### **Test 14: Data Validation**

- [ ] String length limits enforced
- [ ] Numeric overflows prevented
- [ ] Invalid addresses rejected
- [ ] Malicious input sanitized

---

## 📊 **PERFORMANCE TESTING**

### **Test 15: Load Testing**

- [ ] Multiple concurrent token creations
- [ ] High frequency minting
- [ ] Large batch operations
- [ ] Database query performance
- [ ] RPC rate limit handling

### **Test 16: Optimization**

- [ ] Page load times < 3s
- [ ] Transaction confirmation < 30s
- [ ] Data fetching optimized
- [ ] No unnecessary re-renders
- [ ] Efficient state management

---

## 🚀 **PRODUCTION READINESS**

### **Final Checklist**

**Configuration:**
- [ ] All placeholder values replaced
- [ ] Production RPC endpoints
- [ ] Correct program IDs
- [ ] Real XNT mint address
- [ ] Backend event listener running

**Deployment:**
- [ ] Cloud functions deployed
- [ ] Database schema updated
- [ ] Frontend deployed
- [ ] SSL certificate valid
- [ ] DNS configured

**Monitoring:**
- [ ] Error tracking enabled
- [ ] Analytics configured
- [ ] Backend logs accessible
- [ ] Alerts setup for failures

**Documentation:**
- [ ] User guide published
- [ ] FAQ updated
- [ ] Support channels ready
- [ ] Team trained

**Backup Plan:**
- [ ] Rollback procedure documented
- [ ] Emergency contacts listed
- [ ] Incident response plan
- [ ] Database backups enabled

---

## ✅ **SIGN-OFF**

Before going live, all team members must verify:

- [ ] **Developer:** All tests pass, code reviewed
- [ ] **QA:** User flows tested, edge cases covered
- [ ] **Product:** UX approved, ready for users
- [ ] **DevOps:** Infrastructure stable, monitoring active
- [ ] **Security:** Audit complete, vulnerabilities addressed

**Signed off by:**
- Developer: _______________ Date: ___________
- QA: _______________________ Date: ___________
- Product: __________________ Date: ___________

---

## 📞 **SUPPORT RESOURCES**

**If issues arise:**
1. Check PM2 logs: `pm2 logs fair-launch-backend`
2. Check on-chain: `solana logs <PROGRAM_ID>`
3. Check Base44 function logs
4. Review browser console errors
5. Verify RPC endpoint status

**Emergency Contacts:**
- Backend Server: SSH into validator
- On-Chain Program: Check with Solana CLI
- Database: Base44 dashboard
- Frontend: Vercel/hosting logs

---

**Testing Complete!** ✅

All tests passing = Ready for production launch! 🚀
