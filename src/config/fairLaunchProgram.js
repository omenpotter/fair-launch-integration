/**
 * Fair Launch Anchor Program Configuration
 * 
 * On-chain program deployed on X1 Mainnet
 */

export const FAIR_LAUNCH_PROGRAM_CONFIG = {
  // ========== PROGRAM ADDRESSES ==========
  
  /**
   * Fair Launch Program ID (deployed on X1 Mainnet)
   */
  PROGRAM_ID: '2NWX2Tn5ywkAEUiHxPm5Y28vQAghrDzHcMe78fv2NYye',
  
  /**
   * Platform Config PDA
   * This is the initialized platform configuration account
   */
  PLATFORM_CONFIG_PDA: 'FLPTXGZkfcYzdLSFdxtjx1XKatvxbAx4VxnnLTdwc2jX',
  
  /**
   * Platform Authority (admin wallet public key)
   * This is safe to publish - it's already on-chain
   */
  PLATFORM_AUTHORITY: 'C5V1AaFcE8WSEWaC6gb1w3mcXd3JbdgJ7yXYBuoxphGZ',
  
  /**
   * XNT Token Mint Address (X1 Native Token)
   * This is the wrapped SOL address used as XNT on X1
   */
  XNT_MINT: 'So11111111111111111111111111111111111111112', // ✅ CONFIRMED - Wrapped SOL (XNT)
  
  // ========== TOKEN DISTRIBUTION ==========
  
  /**
   * Total token supply (fixed for all tokens)
   */
  TOTAL_SUPPLY: 1_000_000_000, // 1 billion
  
  /**
   * Public sale supply (80%)
   */
  PUBLIC_SUPPLY: 800_000_000, // 800 million
  
  /**
   * Liquidity supply (15%)
   */
  LIQUIDITY_SUPPLY: 150_000_000, // 150 million
  
  /**
   * Platform supply (5%)
   */
  PLATFORM_SUPPLY: 50_000_000, // 50 million
  
  // ========== PRICING ==========
  
  /**
   * Base mint price (XNT per token)
   */
  MINT_PRICE: 0.00001404,
  
  /**
   * Target XNT to raise (graduation threshold)
   */
  TARGET_XNT: 11_232,
  
  /**
   * Creator XNT percentage on graduation
   */
  CREATOR_XNT_PERCENT: 5, // 5%
  
  /**
   * Liquidity XNT percentage on graduation
   */
  LIQUIDITY_XNT_PERCENT: 95, // 95%
  
  /**
   * Token creation fee (XNT)
   */
  CREATION_FEE: 1,
  
  // ========== TOKEN PARAMETERS ==========
  
  /**
   * Token decimals (Token-2022 standard)
   */
  DECIMALS: 9,
  
  /**
   * Max string lengths (from program)
   */
  MAX_NAME_LENGTH: 32,
  MAX_SYMBOL_LENGTH: 10,
  MAX_URI_LENGTH: 200,
  
  // ========== SAFETY LIMITS ==========
  
  /**
   * Platform safety limits (configured on-chain)
   * These prevent malicious config updates
   */
  SAFETY_LIMITS: {
    MIN_MINT_PRICE: 0.000001404, // 10x lower
    MAX_MINT_PRICE: 0.0001404,   // 10x higher
    MIN_TARGET_XNT: 1123.2,      // 10x lower
    MAX_TARGET_XNT: 112320,      // 10x higher
  },
  
  // ========== NETWORK ==========
  
  /**
   * X1 Mainnet RPC endpoint
   */
  RPC_ENDPOINT: 'https://rpc.mainnet.x1.xyz',
  
  /**
   * X1 Mainnet WebSocket endpoint
   */
  WS_ENDPOINT: 'wss://rpc.mainnet.x1.xyz',
  
  /**
   * Network name
   */
  NETWORK: 'x1-mainnet',
  
  // ========== MARKET METRICS ==========
  
  /**
   * Launch price multiplier
   * (graduation price vs mint price ratio)
   */
  LAUNCH_PRICE_MULTIPLIER: 5.07,
  
  /**
   * Estimated market cap at launch (XNT)
   */
  LAUNCH_MARKET_CAP: 71_130,
  
  // ========== XDEX INTEGRATION ==========
  
  /**
   * xDEX Pool Creation
   * Will be auto-created by backend when token graduates
   */
  XDEX_AUTO_POOL: true,
  
  /**
   * LP tokens burned (liquidity locked forever)
   */
  XDEX_LP_BURN: true,
  
  /**
   * Incinerator address for burning LP tokens
   */
  INCINERATOR: '1nc1nerator11111111111111111111111111111111',
};

/**
 * Helper function to validate token creation params
 */
export function validateTokenParams(name, symbol, uri) {
  const errors = [];
  
  if (!name || name.length === 0) {
    errors.push('Name is required');
  }
  if (name.length > FAIR_LAUNCH_PROGRAM_CONFIG.MAX_NAME_LENGTH) {
    errors.push(`Name must be ${FAIR_LAUNCH_PROGRAM_CONFIG.MAX_NAME_LENGTH} characters or less`);
  }
  
  if (!symbol || symbol.length === 0) {
    errors.push('Symbol is required');
  }
  if (symbol.length > FAIR_LAUNCH_PROGRAM_CONFIG.MAX_SYMBOL_LENGTH) {
    errors.push(`Symbol must be ${FAIR_LAUNCH_PROGRAM_CONFIG.MAX_SYMBOL_LENGTH} characters or less`);
  }
  
  if (!uri || uri.length === 0) {
    errors.push('Metadata URI is required');
  }
  if (uri.length > FAIR_LAUNCH_PROGRAM_CONFIG.MAX_URI_LENGTH) {
    errors.push(`URI must be ${FAIR_LAUNCH_PROGRAM_CONFIG.MAX_URI_LENGTH} characters or less`);
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Helper function to format XNT amount
 */
export function formatXNT(lamports) {
  return (lamports / 1e9).toFixed(6);
}

/**
 * Helper function to format token amount
 */
export function formatTokens(amount, decimals = 9) {
  return (amount / Math.pow(10, decimals)).toFixed(2);
}

export default FAIR_LAUNCH_PROGRAM_CONFIG;
