// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title FlashAsset
 * @notice ERC20 "Flash Asset USD" (USDA) — the token used by the FlashX protocol.
 *         Deployer receives 10,000,000 USDA on construction.
 *         Any address may call faucet() once to receive 50,000 USDA.
 */
contract FlashAsset is ERC20 {
    uint256 public constant FAUCET_AMOUNT = 50_000 * 1e18;
    uint256 public constant INITIAL_SUPPLY = 10_000_000 * 1e18;

    mapping(address => bool) public hasUsedFaucet;

    event FaucetClaimed(address indexed user, uint256 amount);

    constructor() ERC20("Flash Asset USD", "USDA") {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    /**
     * @notice One-time faucet — mints 50,000 USDA to the caller.
     */
    function faucet() external {
        require(!hasUsedFaucet[msg.sender], "Faucet already used");
        hasUsedFaucet[msg.sender] = true;
        _mint(msg.sender, FAUCET_AMOUNT);
        emit FaucetClaimed(msg.sender, FAUCET_AMOUNT);
    }
}
