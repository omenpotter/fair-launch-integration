/**
 * Fair Launch Create Token (Updated for Anchor Program)
 * 
 * This function records token creation in the database AFTER
 * the on-chain Anchor program has been called.
 * 
 * The frontend calls the Anchor program first, then calls this function
 * to save metadata to the database.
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
    if (!params.name || !params.symbol || !params.mint || !params.signature) {
      return Response.json({ 
        error: 'Missing required fields: name, symbol, mint, signature' 
      }, { status: 400 });
    }

    console.log('[fairLaunchCreateToken] Saving token to database:', {
      name: params.name,
      symbol: params.symbol,
      mint: params.mint,
      signature: params.signature,
    });

    // Create token record in database
    // This supplements the on-chain data with UI/metadata
    const token = await base44.entities.Token.create({
      // Basic info (matches on-chain)
      name: params.name,
      symbol: params.symbol,
      mint: params.mint,
      creator: params.creator || user.email,
      network: params.network || 'x1Mainnet',
      
      // Token standard
      type: 'TOKEN2022',
      decimals: 9,
      
      // Supply info (fixed for all fair launch tokens)
      supply: 1_000_000_000,
      initialSupply: 1_000_000_000,
      publicSupply: 800_000_000,
      liquiditySupply: 150_000_000,
      platformSupply: 50_000_000,
      
      // Fair launch parameters
      isFairLaunch: true,
      fairLaunchVersion: 'anchor-v1', // NEW: Track which version
      onChainProgram: '2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye', // NEW: Program ID
      fairLaunchPDA: params.fairLaunchPDA || null, // NEW: On-chain PDA
      
      // Pricing (from on-chain program config)
      mintPrice: 0.00001404,
      targetXNT: 11232,
      creatorXNTPercent: 5,
      liquidityXNTPercent: 95,
      
      // Status tracking
      totalMinted: 0,
      xntCollected: 0,
      mintProgress: 0,
      graduated: false,
      mintingOpen: true,
      
      // Graduation tracking
      graduationDate: null,
      xdexPoolAddress: null,
      poolCreatedAt: null,
      creatorPaid: 0,
      
      // Metadata (optional, UI-only)
      logo: params.logo || '',
      description: params.description || '',
      website: params.website || '',
      telegram: params.telegram || '',
      twitter: params.twitter || '',
      uri: params.uri || '', // Metadata URI from on-chain
      
      // Transaction tracking
      creationSignature: params.signature,
      createdAt: new Date(),
      lastMintDate: null,
      
      // Analytics
      views: 0,
      uniqueBuyers: 0,
      totalTransactions: 0,
    });

    console.log('[fairLaunchCreateToken] Token created:', token.id);

    return Response.json({ 
      success: true, 
      tokenId: token.id, 
      token 
    });

  } catch (error) {
    console.error('[fairLaunchCreateToken] Error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});
