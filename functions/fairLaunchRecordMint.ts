/**
 * Fair Launch Record Mint (Updated for Anchor Program)
 * 
 * Records a mint transaction AFTER the on-chain Anchor program
 * has successfully executed mint_tokens instruction.
 * 
 * Updates token stats and user mint records.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const params = await req.json();

    // Validate required fields
    if (!params.tokenId || !params.amount || !params.xntCost || !params.signature) {
      return Response.json({ 
        error: 'Missing required fields: tokenId, amount, xntCost, signature' 
      }, { status: 400 });
    }

    const tokenId = params.tokenId;
    const amount = Number(params.amount);
    const xntCost = Number(params.xntCost);
    const buyerWallet = params.buyer || user.email;

    console.log('[fairLaunchRecordMint] Recording mint:', {
      tokenId,
      amount,
      xntCost,
      buyer: buyerWallet,
      signature: params.signature,
    });

    // Get current token data
    const token = await base44.entities.Token.get(tokenId);
    if (!token) {
      return Response.json({ error: 'Token not found' }, { status: 404 });
    }

    // Calculate new totals
    const newTotalMinted = (token.totalMinted || 0) + amount;
    const newXntCollected = (token.xntCollected || 0) + xntCost;
    const mintProgress = (newTotalMinted / 800_000_000) * 100;
    
    // Check if graduated (800M tokens minted = 100%)
    const graduated = newTotalMinted >= 800_000_000;

    // Update token stats
    await base44.entities.Token.update(tokenId, {
      totalMinted: newTotalMinted,
      xntCollected: newXntCollected,
      mintProgress: mintProgress,
      graduated: graduated,
      lastMintDate: new Date(),
      graduationDate: graduated && !token.graduated ? new Date() : token.graduationDate,
      totalTransactions: (token.totalTransactions || 0) + 1,
    });

    // Record individual mint transaction
    const mintRecord = await base44.entities.MintRecord.create({
      tokenId: tokenId,
      tokenMint: token.mint,
      buyer: buyerWallet,
      amount: amount,
      xntCost: xntCost,
      pricePerToken: xntCost / amount,
      signature: params.signature,
      mintedAt: new Date(),
      graduated: graduated,
    });

    // Update user's minted amount for this token
    const existingUserMint = await base44.entities.UserTokenMint.find({
      where: {
        tokenId: tokenId,
        wallet: buyerWallet,
      }
    });

    if (existingUserMint && existingUserMint.length > 0) {
      // Update existing record
      const userMint = existingUserMint[0];
      await base44.entities.UserTokenMint.update(userMint.id, {
        totalMinted: (userMint.totalMinted || 0) + amount,
        totalSpent: (userMint.totalSpent || 0) + xntCost,
        lastMintDate: new Date(),
        mintCount: (userMint.mintCount || 0) + 1,
      });
    } else {
      // Create new record
      await base44.entities.UserTokenMint.create({
        tokenId: tokenId,
        tokenMint: token.mint,
        wallet: buyerWallet,
        totalMinted: amount,
        totalSpent: xntCost,
        lastMintDate: new Date(),
        mintCount: 1,
      });
    }

    // If graduated, trigger notification (optional)
    if (graduated && !token.graduated) {
      console.log('[fairLaunchRecordMint] Token graduated!', tokenId);
      
      // Create notification for token creator
      await base44.entities.Notification.create({
        userId: token.creator,
        type: 'token_graduated',
        title: `${token.name} has graduated!`,
        message: `Your token has reached 100% mint and is ready for xDEX pool creation.`,
        tokenId: tokenId,
        read: false,
        createdAt: new Date(),
      });
    }

    console.log('[fairLaunchRecordMint] Mint recorded successfully');

    return Response.json({ 
      success: true,
      mintRecordId: mintRecord.id,
      newTotalMinted: newTotalMinted,
      newXntCollected: newXntCollected,
      mintProgress: mintProgress,
      graduated: graduated,
    });

  } catch (error) {
    console.error('[fairLaunchRecordMint] Error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});
