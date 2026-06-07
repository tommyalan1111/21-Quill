const { ethers } = require("ethers");
require("dotenv").config(); // optional: load private key from .env file

// === CONFIG ===
const CONTRACT_ADDRESS = "0xf9645F0f3F71639da90d579D3beCaeCAa65c18C7";
const TOKEN_ID = 2;
const AMOUNT = 1; // number of tokens to burn
const PRIVATE_KEY = process.env.PRIVATE_KEY || "YOUR_PRIVATE_KEY_HERE"; // ⚠️ use .env!

// === ERC-1155 ABI ===
const ABI = [
  "function burn(address account, uint256 id, uint256 value)",
  "function balanceOf(address account, uint256 id) view returns (uint256)"
];

async function burnNFT() {
  // Connect to Polygon Amoy testnet
  const provider = new ethers.JsonRpcProvider("https://rpc-amoy.polygon.technology");
  const signer = new ethers.Wallet(PRIVATE_KEY, provider);
  const walletAddress = await signer.getAddress();

  console.log("🔑 Wallet address:", walletAddress);
  console.log("📄 Contract:      ", CONTRACT_ADDRESS);
  console.log("🪙  Token ID:      ", TOKEN_ID);

  // Connect to the NFT contract
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

  // Check token balance before burning
  const balance = await contract.balanceOf(walletAddress, TOKEN_ID);
  console.log(`\n💰 Balance of token ID ${TOKEN_ID}:`, balance.toString());

  if (balance === 0n) {
    console.error("❌ You don't own this token. Aborting.");
    process.exit(1);
  }

  // Burn the token
  console.log(`\n🔥 Burning ${AMOUNT} of token ID ${TOKEN_ID}...`);
  const tx = await contract.burn(walletAddress, TOKEN_ID, AMOUNT);
  console.log("📡 Transaction sent:", tx.hash);
  console.log("⏳ Waiting for confirmation...");

  const receipt = await tx.wait();

  console.log("\n✅ NFT successfully burned!");
  console.log("📦 Block number:", receipt.blockNumber);
  console.log(`🔗 Explorer: https://amoy.polygonscan.com/tx/${tx.hash}`);
}

burnNFT().catch((err) => {
  console.error("❌ Error:", err.message || err);
  process.exit(1);
});