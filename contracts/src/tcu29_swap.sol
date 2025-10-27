// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AccessManaged} from "@openzeppelin/contracts/access/manager/AccessManaged.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IPriceOracle {
    function getPrice() external view returns (uint256 price, uint256 decimals);
    function getLastUpdateTime() external view returns (uint256 timestamp);
    function isPriceValid(uint256 maxAge) external view returns (bool);
}

/// @title TCU29 Swap Contract
/// @notice Facilitates USDT <-> TCU29 swaps with role-based controls and oracle-driven pricing.
contract Tcu29Swap is AccessManaged, ReentrancyGuard {
    using SafeERC20 for IERC20;

    error SwapLimitExceeded(uint256 requested, uint256 maxAllowed);
    error InvalidFee(uint16 feeBps);
    error StaleOracle(uint256 lastUpdate, uint256 maxAge);
    error ZeroAmount();
    error InsufficientBalance(uint256 required, uint256 available);
    error InvalidPrice();
    error InvalidOracleDecimals(uint256 decimals);

    event Swap(address indexed user, bool isBuy, uint256 inputAmount, uint256 outputAmount, uint256 fee);
    event FeeUpdated(uint16 previousFee, uint16 newFee);
    event Rescued(address indexed token, uint256 amount);
    event Withdrawn(address indexed manager, address indexed token, uint256 amount);

    uint16 public constant MAX_FEE_BPS = 500;
    uint16 public constant DEFAULT_FEE_BPS = 98;
    uint256 public constant MAX_ORACLE_AGE = 1 hours;
    uint64 public constant GUARDIAN_ROLE = 1;
    uint64 public constant MANAGER_ROLE = 2;
    uint256 private constant WAD = 1e18;

    IERC20 public immutable usdt;
    IERC20 public immutable tcu29;
    address public treasury;
    IPriceOracle public immutable oracle;

    uint16 public feeBps = DEFAULT_FEE_BPS;
    uint256 public lastPrice;
    uint256 public lastPriceTimestamp;


    constructor(
        address accessManager,
        IERC20 usdt_,
        IERC20 tcu29_,
        address treasury_,
        IPriceOracle oracle_
    ) AccessManaged(accessManager) {
        require(address(usdt_) != address(0), "Invalid USDT");
        require(address(tcu29_) != address(0), "Invalid TCU29");
        require(treasury_ != address(0), "Invalid treasury");
        require(address(oracle_) != address(0), "Invalid oracle");

        usdt = usdt_;
        tcu29 = tcu29_;
        treasury = treasury_;
        oracle = oracle_;
    }

    function buyTcu29(uint256 usdtAmount) external nonReentrant {
        if (usdtAmount == 0) revert ZeroAmount();

        uint256 price = _validatedPrice();

        uint256 fee = _calculateFee(usdtAmount);
        uint256 netInput = usdtAmount - fee;
        uint256 tcuOut = _calculateTcuOut(netInput, price);

        uint256 maxSwap = _maxSwap(tcu29);
        if (tcuOut > maxSwap) revert SwapLimitExceeded(tcuOut, maxSwap);

        usdt.safeTransferFrom(msg.sender, address(this), usdtAmount);
        _collectFee(usdt, fee);

        uint256 contractBalance = tcu29.balanceOf(address(this));
        if (contractBalance < tcuOut) revert InsufficientBalance(tcuOut, contractBalance);

        tcu29.safeTransfer(msg.sender, tcuOut);

        emit Swap(msg.sender, true, usdtAmount, tcuOut, fee);
    }

    function sellTcu29(uint256 tcuAmount) external nonReentrant {
        if (tcuAmount == 0) revert ZeroAmount();

        uint256 price = _validatedPrice();

        uint256 usdtOutGross = _calculateUsdtOut(tcuAmount, price);
        uint256 fee = _calculateFee(usdtOutGross);
        uint256 usdtOut = usdtOutGross - fee;

        uint256 maxSwap = _maxSwap(usdt);
        if (usdtOutGross > maxSwap) revert SwapLimitExceeded(usdtOutGross, maxSwap);

        tcu29.safeTransferFrom(msg.sender, address(this), tcuAmount);

        uint256 contractBalance = usdt.balanceOf(address(this));
        uint256 totalRequired = usdtOut + fee;
        if (contractBalance < totalRequired) revert InsufficientBalance(totalRequired, contractBalance);

        _collectFee(usdt, fee);
        usdt.safeTransfer(msg.sender, usdtOut);

        emit Swap(msg.sender, false, tcuAmount, usdtOut, fee);
    }

    function withdrawUSDT(uint256 amount) external restricted {
        _withdrawToken(usdt, amount);
    }

    function withdrawTcu29(uint256 amount) external restricted {
        _withdrawToken(tcu29, amount);
    }

    function rescueERC20(address token) external restricted {
        IERC20 erc20 = IERC20(token);
        uint256 amount = erc20.balanceOf(address(this));
        require(amount > 0, "No balance");
        erc20.safeTransfer(treasury, amount);
        emit Rescued(token, amount);
    }

    function setFee(uint16 newFeeBps) external restricted {
        if (newFeeBps > MAX_FEE_BPS) revert InvalidFee(newFeeBps);
        uint16 previousFee = feeBps;
        feeBps = newFeeBps;
        emit FeeUpdated(previousFee, newFeeBps);
    }

    function setTreasury(address newTreasury) external restricted {
        require(newTreasury != address(0), "Invalid treasury");
        treasury = newTreasury;
    }

    function _withdrawToken(IERC20 token, uint256 amount) internal {
        require(amount > 0, "Zero amount");
        uint256 balance = token.balanceOf(address(this));
        if (balance < amount) revert InsufficientBalance(amount, balance);
        token.safeTransfer(_msgSender(), amount);
        emit Withdrawn(_msgSender(), address(token), amount);
    }

    function _calculateFee(uint256 amount) internal view returns (uint256) {
        return (amount * feeBps) / 10_000;
    }

    function _calculateTcuOut(uint256 usdtAmount, uint256 price) internal pure returns (uint256) {
        return Math.mulDiv(usdtAmount, WAD, price);
    }

    function _calculateUsdtOut(uint256 tcuAmount, uint256 price) internal pure returns (uint256) {
        return Math.mulDiv(tcuAmount, price, WAD);
    }

    function _maxSwap(IERC20 token) internal view returns (uint256) {
        uint256 balance = token.balanceOf(address(this));
        if (balance == 0) {
            return 0;
        }
        uint256 tenPercent = balance / 10;
        if (tenPercent == 0) {
            return balance;
        }
        return tenPercent;
    }

    function _collectFee(IERC20 token, uint256 feeAmount) internal {
        if (feeAmount > 0) {
            token.safeTransfer(treasury, feeAmount);
        }
    }

    function _validatedPrice() internal returns (uint256) {
        bool isValid = oracle.isPriceValid(MAX_ORACLE_AGE);
        uint256 lastUpdate = oracle.getLastUpdateTime();
        if (!isValid) {
            revert StaleOracle(lastUpdate, MAX_ORACLE_AGE);
        }

        (uint256 price, uint256 decimals) = oracle.getPrice();
        if (price == 0) revert InvalidPrice();
        if (decimals != 18) revert InvalidOracleDecimals(decimals);

        lastPrice = price;
        lastPriceTimestamp = lastUpdate;

        return price;
    }
}

