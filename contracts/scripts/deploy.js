const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  // 1. Deploy FlashAsset (USDA)
  console.log("Deploying FlashAsset (USDA)...");
  const FlashAsset = await hre.ethers.getContractFactory("FlashAsset");
  const flashAsset = await FlashAsset.deploy();
  await flashAsset.waitForDeployment();
  const assetAddress = await flashAsset.getAddress();
  console.log("FlashAsset (USDA) deployed to:", assetAddress);

  // 2. Deploy FlashPool
  console.log("\nDeploying FlashPool...");
  const FlashPool = await hre.ethers.getContractFactory("FlashPool");
  const flashPool = await FlashPool.deploy(assetAddress);
  await flashPool.waitForDeployment();
  const poolAddress = await flashPool.getAddress();
  console.log("FlashPool deployed to:", poolAddress);

  // 3. Deploy MockBorrower
  console.log("\nDeploying MockBorrower...");
  const MockBorrower = await hre.ethers.getContractFactory("MockBorrower");
  const mockBorrower = await MockBorrower.deploy(poolAddress);
  await mockBorrower.waitForDeployment();
  const borrowerAddress = await mockBorrower.getAddress();
  console.log("MockBorrower deployed to:", borrowerAddress);

  // 4. Seed the pool: approve + deposit 1,000,000 USDA
  console.log("\nSeeding pool with 1,000,000 USDA...");
  const seedAmount = hre.ethers.parseUnits("1000000", 18);

  const approveTx = await flashAsset.approve(poolAddress, seedAmount);
  await approveTx.wait();
  console.log("Approved 1,000,000 USDA to FlashPool");

  const depositTx = await flashPool.deposit(seedAmount);
  await depositTx.wait();
  console.log("Deposited 1,000,000 USDA into FlashPool");

  // 5. Print final stats
  const tvl = await flashAsset.balanceOf(poolAddress);
  const lpSupply = await flashPool.totalSupply();

  console.log("\n========== Deployment Summary ==========");
  console.log("FlashAsset (USDA):", assetAddress);
  console.log("FlashPool:        ", poolAddress);
  console.log("MockBorrower:     ", borrowerAddress);
  console.log("Pool TVL:         ", hre.ethers.formatUnits(tvl, 18), "USDA");
  console.log("LP Token Supply:  ", hre.ethers.formatUnits(lpSupply, 18), "fxLP");
  console.log("=========================================\n");

  console.log("Update your .env.local with:");
  console.log(`NEXT_PUBLIC_FLASH_ASSET_ADDRESS=${assetAddress}`);
  console.log(`NEXT_PUBLIC_FLASH_POOL_ADDRESS=${poolAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
