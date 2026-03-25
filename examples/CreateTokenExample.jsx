/**
 * Example: Complete Token Creation Component
 * 
 * Drop-in replacement for existing FairLaunchCreateForm
 * Fully integrated with Anchor program
 */

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Keypair, PublicKey } from '@solana/web3.js';
import { FairLaunchAnchor } from '../../integrations/fairLaunchAnchor';
import { validateTokenParams, FAIR_LAUNCH_PROGRAM_CONFIG } from '../../config/fairLaunchProgram';
import { connection } from '../../lib/web3Provider';
import { base44 } from '../../api/base44Client';

export function CreateTokenExample() {
  const wallet = useWallet();
  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    description: '',
    logo: '',
    website: '',
    telegram: '',
    twitter: '',
  });
  const [metadataUri, setMetadataUri] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadingMetadata, setUploadingMetadata] = useState(false);
  const [result, setResult] = useState(null);

  /**
   * Upload metadata to IPFS (optional)
   */
  const handleUploadMetadata = async () => {
    setUploadingMetadata(true);
    try {
      // Call your metadata upload function
      const metadata = {
        name: formData.name,
        symbol: formData.symbol,
        description: formData.description,
        image: formData.logo,
        external_url: formData.website,
        attributes: [],
      };

      const result = await base44.functions.call('uploadMetadataToIPFS', { metadata });
      setMetadataUri(result.uri);
      
      alert('Metadata uploaded to IPFS!');
    } catch (error) {
      console.error('Metadata upload error:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setUploadingMetadata(false);
    }
  };

  /**
   * Create token on Anchor program
   */
  const handleCreateToken = async (e) => {
    e.preventDefault();
    
    if (!wallet.publicKey) {
      alert('Please connect your wallet');
      return;
    }

    if (!metadataUri) {
      alert('Please upload metadata first or enter a URI manually');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // 1. Validate inputs
      const validation = validateTokenParams(formData.name, formData.symbol, metadataUri);
      if (!validation.valid) {
        throw new Error(validation.errors.join(', '));
      }

      // 2. Generate token mint keypair
      const mintKeypair = Keypair.generate();
      console.log('Token mint:', mintKeypair.publicKey.toString());

      // 3. Initialize Fair Launch Anchor client
      const fairLaunch = new FairLaunchAnchor(wallet, connection);
      fairLaunch.initializeProgram();

      // 4. Call Anchor program initialize instruction
      console.log('Calling Anchor program...');
      const anchorResult = await fairLaunch.createToken({
        name: formData.name,
        symbol: formData.symbol,
        uri: metadataUri,
        tokenMint: mintKeypair.publicKey,
      });

      console.log('✅ Token created on-chain:', anchorResult);

      // 5. Record in database
      console.log('Recording in database...');
      const dbResult = await base44.functions.call('fairLaunchCreateToken', {
        name: formData.name,
        symbol: formData.symbol,
        mint: anchorResult.tokenMint,
        fairLaunchPDA: anchorResult.fairLaunchPDA,
        creator: wallet.publicKey.toString(),
        signature: anchorResult.signature,
        uri: metadataUri,
        description: formData.description,
        logo: formData.logo,
        website: formData.website,
        telegram: formData.telegram,
        twitter: formData.twitter,
        network: 'x1Mainnet',
      });

      console.log('✅ Database record created:', dbResult);

      // 6. Success!
      setResult({
        success: true,
        tokenId: dbResult.tokenId,
        mint: anchorResult.tokenMint,
        fairLaunchPDA: anchorResult.fairLaunchPDA,
        signature: anchorResult.signature,
      });

      // Reset form
      setFormData({
        name: '',
        symbol: '',
        description: '',
        logo: '',
        website: '',
        telegram: '',
        twitter: '',
      });
      setMetadataUri('');

    } catch (error) {
      console.error('❌ Create token error:', error);
      setResult({
        success: false,
        error: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Create Fair Launch Token</h1>

      <form onSubmit={handleCreateToken} className="space-y-6">
        
        {/* Token Info */}
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-xl font-semibold">Token Information</h2>
          
          <div>
            <label className="block text-sm font-medium mb-1">
              Token Name <span className="text-red-500">*</span>
              <span className="text-gray-500 text-xs ml-2">(max 32 characters)</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              maxLength={32}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="My Awesome Token"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Symbol <span className="text-red-500">*</span>
              <span className="text-gray-500 text-xs ml-2">(max 10 characters)</span>
            </label>
            <input
              type="text"
              value={formData.symbol}
              onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
              maxLength={10}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="TOKEN"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="Describe your token..."
            />
          </div>
        </div>

        {/* Media & Links */}
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-xl font-semibold">Media & Links</h2>
          
          <div>
            <label className="block text-sm font-medium mb-1">Logo URL</label>
            <input
              type="url"
              value={formData.logo}
              onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="https://example.com/logo.png"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Website</label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="https://mytoken.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Twitter</label>
            <input
              type="text"
              value={formData.twitter}
              onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="@mytoken"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Telegram</label>
            <input
              type="text"
              value={formData.telegram}
              onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="t.me/mytoken"
            />
          </div>
        </div>

        {/* Metadata URI */}
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-xl font-semibold">Metadata URI</h2>
          
          <div>
            <label className="block text-sm font-medium mb-1">
              Metadata URI <span className="text-red-500">*</span>
              <span className="text-gray-500 text-xs ml-2">(max 200 characters)</span>
            </label>
            <input
              type="url"
              value={metadataUri}
              onChange={(e) => setMetadataUri(e.target.value)}
              maxLength={200}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/metadata.json"
            />
          </div>

          <button
            type="button"
            onClick={handleUploadMetadata}
            disabled={uploadingMetadata || !formData.name || !formData.symbol}
            className="w-full bg-gray-600 text-white py-2 rounded hover:bg-gray-700 disabled:bg-gray-400"
          >
            {uploadingMetadata ? 'Uploading to IPFS...' : 'Upload Metadata to IPFS'}
          </button>

          <p className="text-xs text-gray-500">
            Or enter a metadata URI manually (must be publicly accessible)
          </p>
        </div>

        {/* Token Economics */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Token Economics (Fixed)</h2>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Total Supply:</p>
              <p className="font-bold">1,000,000,000 tokens</p>
            </div>
            <div>
              <p className="text-gray-600">Public Sale:</p>
              <p className="font-bold">800M tokens (80%)</p>
            </div>
            <div>
              <p className="text-gray-600">Liquidity:</p>
              <p className="font-bold">150M tokens (15%)</p>
            </div>
            <div>
              <p className="text-gray-600">Platform:</p>
              <p className="font-bold">50M tokens (5%)</p>
            </div>
            <div>
              <p className="text-gray-600">Mint Price:</p>
              <p className="font-bold">0.00001404 XNT</p>
            </div>
            <div>
              <p className="text-gray-600">Target Raise:</p>
              <p className="font-bold">11,232 XNT</p>
            </div>
          </div>
        </div>

        {/* Creation Fee */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm">
            <span className="font-semibold">Creation Fee:</span> {FAIR_LAUNCH_PROGRAM_CONFIG.CREATION_FEE} XNT
          </p>
          <p className="text-xs text-gray-600 mt-1">
            This fee covers on-chain account creation and initialization
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !wallet.connected || !metadataUri}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? (
            'Creating Token...'
          ) : !wallet.connected ? (
            'Connect Wallet First'
          ) : (
            `Create Token (${FAIR_LAUNCH_PROGRAM_CONFIG.CREATION_FEE} XNT)`
          )}
        </button>

        {/* Result */}
        {result && (
          <div className={`rounded-lg p-6 ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            {result.success ? (
              <div>
                <h3 className="text-xl font-bold text-green-800 mb-4">✅ Token Created Successfully!</h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Token Mint:</span>
                    <span className="font-mono">{result.mint.substring(0, 20)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fair Launch PDA:</span>
                    <span className="font-mono">{result.fairLaunchPDA.substring(0, 20)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction:</span>
                    <a
                      href={`https://explorer.x1.xyz/tx/${result.signature}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View on Explorer →
                    </a>
                  </div>
                </div>

                <a
                  href={`/token/${result.tokenId}`}
                  className="block mt-4 bg-green-600 text-white text-center py-2 rounded hover:bg-green-700"
                >
                  View Your Token →
                </a>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-red-800 mb-2">❌ Error Creating Token</h3>
                <p className="text-sm text-red-700">{result.error}</p>
                <p className="text-xs text-red-600 mt-2">
                  Please check your wallet balance and try again
                </p>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

export default CreateTokenExample;
