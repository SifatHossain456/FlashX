// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IFlashLender {
    function flashLoan(address receiver, address token, uint256 amount, bytes calldata data) external returns (bool);
    function flashFee(address token, uint256 amount) external view returns (uint256);
}

/**
 * @title MockBorrower
 * @notice Example ERC3156 flash borrower — borrows and immediately approves repayment.
 *         Useful for demo/testing. In production, arbitrage/liquidation logic would go
 *         inside onFlashLoan before approving repayment.
 */
contract MockBorrower {
    bytes32 public constant CALLBACK_SUCCESS = keccak256("ERC3156FlashBorrower.onFlashLoan");
    address public pool;

    constructor(address _pool) {
        pool = _pool;
    }

    /**
     * @notice Initiate a flash loan from the pool.
     */
    function executeFlashLoan(address token, uint256 amount) external {
        IFlashLender(pool).flashLoan(address(this), token, amount, "");
    }

    /**
     * @notice ERC3156 callback — called by the pool during flashLoan.
     *         In a real borrower: do arbitrage/liquidation here.
     *         For demo: just approve repayment.
     */
    function onFlashLoan(
        address,
        address token,
        uint256 amount,
        uint256 fee,
        bytes calldata
    ) external returns (bytes32) {
        // Real strategy would execute here
        // Approve the pool to pull back principal + fee
        IERC20(token).approve(pool, amount + fee);
        return CALLBACK_SUCCESS;
    }
}
