// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IERC3156FlashBorrower {
    function onFlashLoan(
        address initiator,
        address token,
        uint256 amount,
        uint256 fee,
        bytes calldata data
    ) external returns (bytes32);
}

/**
 * FlashPool — ERC3156 Flash Loan Pool with LP share accounting
 *
 * LP mechanics (simplified ERC4626-style):
 *   First deposit: shares = amount (1:1)
 *   Subsequent:   shares = amount * totalShares / totalAssets
 *   Withdraw:     assets = shares * totalAssets / totalShares
 *
 * Flash fee: 0.09% (9 bps) = amount * 9 / 10000
 * Fee goes entirely to the pool → increases share price for LPs
 */
contract FlashPool is ERC20, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable asset;         // USDA
    uint256 public constant FEE_BPS = 9;   // 0.09%
    bytes32 public constant CALLBACK_SUCCESS = keccak256("ERC3156FlashBorrower.onFlashLoan");

    uint256 public totalLoans;
    uint256 public totalVolume;
    uint256 public totalFeesEarned;

    event Deposited(address indexed provider, uint256 assets, uint256 shares);
    event Withdrawn(address indexed provider, uint256 assets, uint256 shares);
    event FlashLoan(address indexed borrower, uint256 amount, uint256 fee);

    constructor(address _asset) ERC20("FlashX LP", "fxLP") {
        asset = IERC20(_asset);
    }

    // ── LP: Deposit ───────────────────────────────────────────────────────────

    function deposit(uint256 amount) external nonReentrant returns (uint256 shares) {
        require(amount > 0, "Zero amount");
        uint256 supply = totalSupply();
        uint256 poolBalance = asset.balanceOf(address(this));

        shares = (supply == 0 || poolBalance == 0)
            ? amount
            : (amount * supply) / poolBalance;

        require(shares > 0, "Zero shares");
        asset.safeTransferFrom(msg.sender, address(this), amount);
        _mint(msg.sender, shares);

        emit Deposited(msg.sender, amount, shares);
    }

    // ── LP: Withdraw ──────────────────────────────────────────────────────────

    function withdraw(uint256 shares) external nonReentrant returns (uint256 amount) {
        require(shares > 0, "Zero shares");
        require(balanceOf(msg.sender) >= shares, "Insufficient shares");

        amount = (shares * asset.balanceOf(address(this))) / totalSupply();
        require(amount > 0, "Zero assets");

        _burn(msg.sender, shares);
        asset.safeTransfer(msg.sender, amount);

        emit Withdrawn(msg.sender, amount, shares);
    }

    // ── ERC3156: Flash Loan ───────────────────────────────────────────────────

    function maxFlashLoan(address token) external view returns (uint256) {
        return token == address(asset) ? asset.balanceOf(address(this)) : 0;
    }

    function flashFee(address token, uint256 amount) public view returns (uint256) {
        require(token == address(asset), "Unsupported token");
        return (amount * FEE_BPS) / 10000;
    }

    function flashLoan(
        IERC3156FlashBorrower receiver,
        address token,
        uint256 amount,
        bytes calldata data
    ) external nonReentrant returns (bool) {
        require(token == address(asset), "Unsupported token");
        uint256 poolBalance = asset.balanceOf(address(this));
        require(amount > 0 && amount <= poolBalance, "Exceeds pool balance");

        uint256 fee = flashFee(token, amount);
        uint256 repayment = amount + fee;

        // Send tokens to borrower
        asset.safeTransfer(address(receiver), amount);

        // Invoke callback — borrower must use funds and approve repayment
        bytes32 result = receiver.onFlashLoan(msg.sender, token, amount, fee, data);
        require(result == CALLBACK_SUCCESS, "Invalid callback return");

        // Pull repayment back
        asset.safeTransferFrom(address(receiver), address(this), repayment);

        // Update stats (fee stays in pool, raising share price)
        totalLoans++;
        totalVolume += amount;
        totalFeesEarned += fee;

        emit FlashLoan(address(receiver), amount, fee);
        return true;
    }

    // ── Views ─────────────────────────────────────────────────────────────────

    function sharePrice() external view returns (uint256) {
        uint256 supply = totalSupply();
        if (supply == 0) return 1e18;
        return (asset.balanceOf(address(this)) * 1e18) / supply;
    }

    function getPoolStats() external view returns (
        uint256 tvl,
        uint256 _totalLoans,
        uint256 _totalVolume,
        uint256 _totalFeesEarned,
        uint256 _sharePrice,
        uint256 lpSupply
    ) {
        tvl = asset.balanceOf(address(this));
        _totalLoans = totalLoans;
        _totalVolume = totalVolume;
        _totalFeesEarned = totalFeesEarned;
        uint256 supply = totalSupply();
        _sharePrice = supply == 0 ? 1e18 : (tvl * 1e18) / supply;
        lpSupply = supply;
    }

    function getLPInfo(address user) external view returns (
        uint256 shares,
        uint256 usdaValue,
        uint256 poolShareBps
    ) {
        shares = balanceOf(user);
        uint256 supply = totalSupply();
        if (supply > 0 && shares > 0) {
            usdaValue = (shares * asset.balanceOf(address(this))) / supply;
            poolShareBps = (shares * 10000) / supply;
        }
    }
}
