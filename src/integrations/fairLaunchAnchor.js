/**
 * Fair Launch Anchor Program Integration
 * 
 * Integrates with deployed Solana Anchor program for Fair Launch
 * Program ID: 2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye
 */

import { Connection, PublicKey, Transaction, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';
import { Program, AnchorProvider, BN } from '@coral-xyz/anchor';
import { 
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import fairLaunchIdl from '../idl/fair_launch_program.json';
import { FAIR_LAUNCH_PROGRAM_CONFIG } from '../config/fairLaunchProgram';

/**
 * Fair Launch Anchor Program Class
 */
export class FairLaunchAnchor {
  constructor(wallet, connection) {
    this.wallet = wallet;
    this.connection = connection;
    this.programId = new PublicKey(FAIR_LAUNCH_PROGRAM_CONFIG.PROGRAM_ID);
    this.platformConfigPDA = new PublicKey(FAIR_LAUNCH_PROGRAM_CONFIG.PLATFORM_CONFIG_PDA);
    this.program = null;
  }

  /**
   * Initialize Anchor Program
   */
  initializeProgram() {
    if (!this.wallet || !this.wallet.publicKey) {
      throw new Error('Wallet not connected');
    }

    const provider = new AnchorProvider(
      this.connection,
      this.wallet,
      { commitment: 'confirmed' }
    );

    this.program = new Program(fairLaunchIdl, provider);
    return this.program;
  }

  /**
   * Derive Fair Launch PDA for a token mint
   */
  deriveFairLaunchPDA(tokenMint) {
    const [fairLaunchPDA, bump] = PublicKey.findProgramAddressSync(
      [Buffer.from('fair_launch'), tokenMint.toBuffer()],
      this.programId
    );
    return { fairLaunchPDA, bump };
  }

  /**
   * Derive Creator ATA PDA
   */
  deriveCreatorAtaPDA(fairLaunchPDA, tokenMint) {
    const [creatorAtaPDA, bump] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('creator_ata'),
        fairLaunchPDA.toBuffer(),
        tokenMint.toBuffer(),
      ],
      this.programId
    );
    return { creatorAtaPDA, bump };
  }

  /**
   * Derive Liquidity ATA PDA
   */
  deriveLiquidityAtaPDA(fairLaunchPDA, tokenMint) {
    const [liquidityAtaPDA, bump] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('liquidity_ata'),
        fairLaunchPDA.toBuffer(),
        tokenMint.toBuffer(),
      ],
      this.programId
    );
    return { liquidityAtaPDA, bump };
  }

  /**
   * Derive Platform ATA PDA
   */
  derivePlatformAtaPDA(fairLaunchPDA, tokenMint) {
    const [platformAtaPDA, bump] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('platform_ata'),
        fairLaunchPDA.toBuffer(),
        tokenMint.toBuffer(),
      ],
      this.programId
    );
    return { platformAtaPDA, bump };
  }

  /**
   * Create Fair Launch Token (calls initialize instruction)
   * 
   * @param {Object} params
   * @param {string} params.name - Token name (max 32 chars)
   * @param {string} params.symbol - Token symbol (max 10 chars)
   * @param {string} params.uri - Metadata URI (max 200 chars)
   * @param {PublicKey} params.tokenMint - Token mint keypair public key
   * @returns {Promise<Object>} Transaction result
   */
  async createToken({ name, symbol, uri, tokenMint }) {
    if (!this.program) {
      this.initializeProgram();
    }

    console.log('[FairLaunchAnchor] Creating token...', { name, symbol });

    // Derive PDAs
    const { fairLaunchPDA } = this.deriveFairLaunchPDA(tokenMint);
    const { creatorAtaPDA } = this.deriveCreatorAtaPDA(fairLaunchPDA, tokenMint);
    const { liquidityAtaPDA } = this.deriveLiquidityAtaPDA(fairLaunchPDA, tokenMint);
    const { platformAtaPDA } = this.derivePlatformAtaPDA(fairLaunchPDA, tokenMint);

    // Get XNT token accounts
    const xntMint = new PublicKey(FAIR_LAUNCH_PROGRAM_CONFIG.XNT_MINT);
    const creatorXntAta = await getAssociatedTokenAddress(
      xntMint,
      this.wallet.publicKey
    );

    console.log('[FairLaunchAnchor] PDAs derived:', {
      fairLaunchPDA: fairLaunchPDA.toString(),
      creatorAtaPDA: creatorAtaPDA.toString(),
      liquidityAtaPDA: liquidityAtaPDA.toString(),
      platformAtaPDA: platformAtaPDA.toString(),
    });

    try {
      // Call initialize instruction
      const tx = await this.program.methods
        .initialize(name, symbol, uri)
        .accounts({
          fairLaunch: fairLaunchPDA,
          tokenMint: tokenMint,
          creator: this.wallet.publicKey,
          creatorAta: creatorAtaPDA,
          liquidityAta: liquidityAtaPDA,
          platformAta: platformAtaPDA,
          platformConfig: this.platformConfigPDA,
          xntMint: xntMint,
          creatorXntAta: creatorXntAta,
          tokenProgram: TOKEN_2022_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .rpc();

      console.log('[FairLaunchAnchor] Token created:', tx);

      return {
        success: true,
        signature: tx,
        tokenMint: tokenMint.toString(),
        fairLaunchPDA: fairLaunchPDA.toString(),
      };

    } catch (error) {
      console.error('[FairLaunchAnchor] Create token error:', error);
      throw error;
    }
  }

  /**
   * Mint Tokens (calls mint_tokens instruction)
   * 
   * @param {PublicKey} tokenMint - Token mint address
   * @param {number} amount - Amount to mint (in base units)
   * @returns {Promise<Object>} Transaction result
   */
  async mintTokens(tokenMint, amount) {
    if (!this.program) {
      this.initializeProgram();
    }

    console.log('[FairLaunchAnchor] Minting tokens...', { tokenMint: tokenMint.toString(), amount });

    // Derive PDAs
    const { fairLaunchPDA } = this.deriveFairLaunchPDA(tokenMint);
    const { creatorAtaPDA } = this.deriveCreatorAtaPDA(fairLaunchPDA, tokenMint);
    const { liquidityAtaPDA } = this.deriveLiquidityAtaPDA(fairLaunchPDA, tokenMint);
    const { platformAtaPDA } = this.derivePlatformAtaPDA(fairLaunchPDA, tokenMint);

    // Get buyer's token account
    const buyerAta = await getAssociatedTokenAddress(
      tokenMint,
      this.wallet.publicKey,
      false,
      TOKEN_2022_PROGRAM_ID
    );

    // Get XNT accounts
    const xntMint = new PublicKey(FAIR_LAUNCH_PROGRAM_CONFIG.XNT_MINT);
    const buyerXntAta = await getAssociatedTokenAddress(
      xntMint,
      this.wallet.publicKey
    );
    const platformXntAta = await getAssociatedTokenAddress(
      xntMint,
      new PublicKey(FAIR_LAUNCH_PROGRAM_CONFIG.PLATFORM_AUTHORITY)
    );

    try {
      // Check if buyer ATA exists, if not create it
      const transaction = new Transaction();
      
      try {
        await this.connection.getAccountInfo(buyerAta);
      } catch {
        // ATA doesn't exist, add instruction to create it
        transaction.add(
          createAssociatedTokenAccountInstruction(
            this.wallet.publicKey,
            buyerAta,
            this.wallet.publicKey,
            tokenMint,
            TOKEN_2022_PROGRAM_ID
          )
        );
      }

      // Call mint_tokens instruction
      const amountBN = new BN(amount);
      
      const tx = await this.program.methods
        .mintTokens(amountBN)
        .accounts({
          fairLaunch: fairLaunchPDA,
          tokenMint: tokenMint,
          buyer: this.wallet.publicKey,
          buyerAta: buyerAta,
          buyerXntAta: buyerXntAta,
          platformXntAta: platformXntAta,
          creatorAta: creatorAtaPDA,
          liquidityAta: liquidityAtaPDA,
          platformAta: platformAtaPDA,
          platformConfig: this.platformConfigPDA,
          xntMint: xntMint,
          tokenProgram: TOKEN_2022_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .preInstructions(transaction.instructions)
        .rpc();

      console.log('[FairLaunchAnchor] Tokens minted:', tx);

      return {
        success: true,
        signature: tx,
        amount,
      };

    } catch (error) {
      console.error('[FairLaunchAnchor] Mint tokens error:', error);
      throw error;
    }
  }

  /**
   * Fetch Fair Launch Account Data
   * 
   * @param {PublicKey} tokenMint - Token mint address
   * @returns {Promise<Object>} Fair launch account data
   */
  async fetchFairLaunchData(tokenMint) {
    if (!this.program) {
      this.initializeProgram();
    }

    const { fairLaunchPDA } = this.deriveFairLaunchPDA(tokenMint);

    try {
      const data = await this.program.account.fairLaunch.fetch(fairLaunchPDA);

      return {
        tokenMint: data.tokenMint.toString(),
        creator: data.creator.toString(),
        name: data.name,
        symbol: data.symbol,
        uri: data.uri,
        totalMinted: data.totalMinted.toNumber(),
        xntRaised: data.xntRaised.toNumber(),
        isGraduated: data.isGraduated,
        poolCreated: data.poolCreated,
        xdexPool: data.xdexPool?.toString() || null,
        createdAt: data.createdAt.toNumber(),
        graduatedAt: data.graduatedAt?.toNumber() || null,
        poolCreatedAt: data.poolCreatedAt?.toNumber() || null,
      };

    } catch (error) {
      console.error('[FairLaunchAnchor] Fetch data error:', error);
      return null;
    }
  }

  /**
   * Calculate bonding curve price
   * 
   * @param {number} totalMinted - Total tokens minted so far
   * @returns {number} Price per token in XNT
   */
  calculatePrice(totalMinted) {
    const config = FAIR_LAUNCH_PROGRAM_CONFIG;
    const maxSupply = config.PUBLIC_SUPPLY;
    const basePrice = config.MINT_PRICE;
    const targetXnt = config.TARGET_XNT;

    // Linear bonding curve
    const progress = totalMinted / maxSupply;
    const pricePerToken = basePrice + (progress * (targetXnt / maxSupply - basePrice));

    return pricePerToken;
  }

  /**
   * Calculate cost to mint amount of tokens
   * 
   * @param {number} currentSupply - Current total minted
   * @param {number} amount - Amount to mint
   * @returns {number} Total XNT cost
   */
  calculateMintCost(currentSupply, amount) {
    let totalCost = 0;

    for (let i = 0; i < amount; i++) {
      totalCost += this.calculatePrice(currentSupply + i);
    }

    return totalCost;
  }

  /**
   * Get mint progress percentage
   * 
   * @param {number} totalMinted - Total tokens minted
   * @returns {number} Progress percentage (0-100)
   */
  getMintProgress(totalMinted) {
    const config = FAIR_LAUNCH_PROGRAM_CONFIG;
    return (totalMinted / config.PUBLIC_SUPPLY) * 100;
  }

  /**
   * Check if token has graduated
   * 
   * @param {number} totalMinted - Total tokens minted
   * @returns {boolean} True if graduated
   */
  isGraduated(totalMinted) {
    const config = FAIR_LAUNCH_PROGRAM_CONFIG;
    return totalMinted >= config.PUBLIC_SUPPLY;
  }
}

export default FairLaunchAnchor;
