// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Tcu29Swap, IPriceOracle} from "../src/tcu29_swap.sol";
import {MockERC20} from "./mocks/MockERC20.sol";
import {MockOracle} from "./mocks/MockOracle.sol";
import {MockAccessManager} from "./mocks/MockAccessManager.sol";
import {BalanceDrainerERC20} from "./mocks/BalanceDrainerERC20.sol";

contract Tcu29SwapTest is Test {
    MockAccessManager internal accessManager;
    MockERC20 internal usdt;
    MockERC20 internal tcu29;
    MockOracle internal oracle;
    Tcu29Swap internal swap;

    address internal guardian = address(0x1);
    address internal manager = address(0x2);
    address internal user = address(0x3);
    address internal treasury = address(0x4);

    uint256 internal constant ORACLE_DECIMALS = 18;
    uint256 internal constant INITIAL_PRICE = 40e18; // 40 USDT with 18 oracle decimals
    uint256 internal constant PRICE_FIVE_POINT_TWENTY_ONE = 5_210_0000000000000000; // $5.21 with 18 decimals
    uint256 internal constant CONTRACT_USDT_FLOAT = 1_000_000 ether;
    uint256 internal constant CONTRACT_TCU_FLOAT = 1_000_000 ether;
    uint256 internal constant USER_USDT_FLOAT = 100_000 ether;
    uint256 internal constant USER_TCU_FLOAT = 100_000 ether;

    function setUp() public {
        accessManager = new MockAccessManager(address(this));

        usdt = new MockERC20("USDT", "USDT", 18);
        tcu29 = new MockERC20("TCU29", "TCU", 18);
        oracle = new MockOracle(INITIAL_PRICE, uint8(ORACLE_DECIMALS));

        swap = new Tcu29Swap(address(accessManager), usdt, tcu29, treasury, IPriceOracle(address(oracle)));

        accessManager.grantRoleInstant(swap.GUARDIAN_ROLE(), guardian);
        accessManager.grantRoleInstant(swap.MANAGER_ROLE(), manager);

        // Configure role gating on restricted functions
        accessManager.setTargetFunctionRole(address(swap), swap.withdrawUSDT.selector, swap.MANAGER_ROLE());
        accessManager.setTargetFunctionRole(address(swap), swap.withdrawTcu29.selector, swap.MANAGER_ROLE());
        accessManager.setTargetFunctionRole(address(swap), swap.rescueERC20.selector, swap.GUARDIAN_ROLE());
        accessManager.setTargetFunctionRole(address(swap), swap.setFee.selector, swap.GUARDIAN_ROLE());

        // Pre-fund contract balances for swap operations
        usdt.mint(address(swap), CONTRACT_USDT_FLOAT);
        tcu29.mint(address(swap), CONTRACT_TCU_FLOAT);

        // Fund user and approve allowances
        vm.startPrank(user);
        usdt.mint(user, USER_USDT_FLOAT);
        tcu29.mint(user, USER_TCU_FLOAT);
        usdt.approve(address(swap), type(uint256).max);
        tcu29.approve(address(swap), type(uint256).max);
        vm.stopPrank();
    }

    function testBuyTcu29HappyPath() public {
        uint256 amountIn = 10_000 ether;
        uint256 initialUserTcu = tcu29.balanceOf(user);
        uint256 initialTreasuryUsdt = usdt.balanceOf(treasury);

        vm.prank(user);
        swap.buyTcu29(amountIn);

        uint256 fee = (amountIn * swap.feeBps()) / 10_000;
        uint256 net = amountIn - fee;
        uint256 expectedTcuOut = Math.mulDiv(net, 1e18, INITIAL_PRICE);

        assertEq(tcu29.balanceOf(user) - initialUserTcu, expectedTcuOut);
        assertEq(usdt.balanceOf(treasury) - initialTreasuryUsdt, fee);
        assertEq(swap.lastPrice(), INITIAL_PRICE);
    }

    function testBuyRevertsWhenAmountZero() public {
        vm.expectRevert(Tcu29Swap.ZeroAmount.selector);
        vm.prank(user);
        swap.buyTcu29(0);
    }

    function testBuyRevertsWhenExceedingMaxSwap() public {
        uint256 contractTcuMaxSwap = CONTRACT_TCU_FLOAT / 10;
        uint256 excessiveUsdt = Math.mulDiv(contractTcuMaxSwap + 1 ether, INITIAL_PRICE, 1e18);
        excessiveUsdt = excessiveUsdt + (excessiveUsdt * swap.feeBps()) / 10_000; // account for fee

        vm.expectRevert();
        vm.prank(user);
        swap.buyTcu29(excessiveUsdt);
    }

    function testBuyRevertsWhenNoContractLiquidity() public {
        uint256 contractBalance = tcu29.balanceOf(address(swap));
        tcu29.burn(address(swap), contractBalance);

        uint256 amountIn = 1 ether;
        uint256 fee = (amountIn * swap.feeBps()) / 10_000;
        uint256 expectedTcuOut = Math.mulDiv(amountIn - fee, 1e18, INITIAL_PRICE);

        vm.expectRevert(abi.encodeWithSelector(Tcu29Swap.SwapLimitExceeded.selector, expectedTcuOut, 0));
        vm.prank(user);
        swap.buyTcu29(amountIn);
    }

    function testBuyRevertsWhenContractInventoryTiny() public {
        uint256 contractBalance = tcu29.balanceOf(address(swap));
        tcu29.burn(address(swap), contractBalance - 9);

        uint256 desiredTcuOut = 10;
        uint256 netRequired = Math.mulDiv(desiredTcuOut, INITIAL_PRICE, 1e18);
        uint256 amountIn = Math.mulDiv(netRequired, 10_000, 10_000 - swap.feeBps(), Math.Rounding.Ceil);
        uint256 fee = (amountIn * swap.feeBps()) / 10_000;
        uint256 net = amountIn - fee;
        uint256 expectedTcuOut = Math.mulDiv(net, 1e18, INITIAL_PRICE);

        vm.expectRevert(abi.encodeWithSelector(Tcu29Swap.SwapLimitExceeded.selector, expectedTcuOut, 9));
        vm.prank(user);
        swap.buyTcu29(amountIn);
    }

    function testSellTcu29HappyPath() public {
        uint256 amountIn = 1_000 ether;
        uint256 initialUserUsdt = usdt.balanceOf(user);
        uint256 initialTreasuryUsdt = usdt.balanceOf(treasury);

        vm.prank(user);
        swap.sellTcu29(amountIn);

        uint256 usdtOutGross = Math.mulDiv(amountIn, INITIAL_PRICE, 1e18);
        uint256 fee = (usdtOutGross * swap.feeBps()) / 10_000;
        uint256 expectedUsdtOut = usdtOutGross - fee;

        assertEq(usdt.balanceOf(user) - initialUserUsdt, expectedUsdtOut);
        assertEq(usdt.balanceOf(treasury) - initialTreasuryUsdt, fee);
    }

    function testSellRevertsWhenExceedingMaxSwap() public {
        uint256 contractUsdtCap = CONTRACT_USDT_FLOAT / 10;
        uint256 excessiveTcu = Math.mulDiv(contractUsdtCap + 1 ether, 1e18, INITIAL_PRICE);

        vm.expectRevert();
        vm.prank(user);
        swap.sellTcu29(excessiveTcu);
    }

    function testSellRevertsWhenContractUsdtInsufficient() public {
        uint256 contractBalance = usdt.balanceOf(address(swap));
        usdt.burn(address(swap), contractBalance - 9);

        uint256 tcuAmount = 1 ether;
        uint256 usdtOutGross = Math.mulDiv(tcuAmount, INITIAL_PRICE, 1e18);

        vm.expectRevert(abi.encodeWithSelector(Tcu29Swap.SwapLimitExceeded.selector, usdtOutGross, 9));
        vm.prank(user);
        swap.sellTcu29(tcuAmount);
    }

    function testSellOneTcuAtPriceFivePointTwentyOne() public {
        oracle.setPrice(PRICE_FIVE_POINT_TWENTY_ONE, true);

        uint256 initialUserUsdt = usdt.balanceOf(user);
        uint256 initialTreasuryUsdt = usdt.balanceOf(treasury);

        vm.prank(user);
        swap.sellTcu29(1 ether);

        uint256 usdtOutGross = PRICE_FIVE_POINT_TWENTY_ONE;
        uint256 fee = (usdtOutGross * swap.feeBps()) / 10_000;
        uint256 expectedNet = usdtOutGross - fee;

        assertEq(usdt.balanceOf(user) - initialUserUsdt, expectedNet);
        assertEq(usdt.balanceOf(treasury) - initialTreasuryUsdt, fee);
        assertEq(swap.lastPrice(), PRICE_FIVE_POINT_TWENTY_ONE);
    }

    function testSellRevertsWhenAmountZero() public {
        vm.expectRevert(Tcu29Swap.ZeroAmount.selector);
        vm.prank(user);
        swap.sellTcu29(0);
    }

    function testBuyRevertsWhenContractLiquidityDrainedMidExecution() public {
        MockAccessManager accessLocal = new MockAccessManager(address(this));
        BalanceDrainerERC20 drainingUsdt = new BalanceDrainerERC20("DrainUSDT", "dUSDT", 18);
        MockERC20 tcuLocal = new MockERC20("TCU", "TCU", 18);
        MockOracle oracleLocal = new MockOracle(INITIAL_PRICE, uint8(ORACLE_DECIMALS));
        Tcu29Swap swapLocal =
            new Tcu29Swap(address(accessLocal), drainingUsdt, tcuLocal, treasury, IPriceOracle(address(oracleLocal)));

        uint256 initialTcuBalance = 100 ether;
        uint256 drainedAmount = 95 ether;
        tcuLocal.mint(address(swapLocal), initialTcuBalance);
        drainingUsdt.configureDrain(tcuLocal, address(swapLocal), drainedAmount);

        uint256 desiredTcuOut = 8 ether;
        uint256 netInput = Math.mulDiv(desiredTcuOut, INITIAL_PRICE, 1e18);
        uint256 feeBps = swapLocal.feeBps();
        uint256 amountIn = Math.mulDiv(netInput, 10_000, 10_000 - feeBps, Math.Rounding.Ceil);
        uint256 fee = (amountIn * feeBps) / 10_000;
        uint256 expectedTcuOut = Math.mulDiv(amountIn - fee, 1e18, INITIAL_PRICE);
        uint256 expectedAvailable = initialTcuBalance - drainedAmount;

        drainingUsdt.mint(user, amountIn);
        vm.prank(user);
        drainingUsdt.approve(address(swapLocal), type(uint256).max);

        vm.expectRevert(
            abi.encodeWithSelector(Tcu29Swap.InsufficientBalance.selector, expectedTcuOut, expectedAvailable)
        );
        vm.prank(user);
        swapLocal.buyTcu29(amountIn);
    }

    function testSellRevertsWhenContractUsdtDrainedMidExecution() public {
        MockAccessManager accessLocal = new MockAccessManager(address(this));
        MockERC20 usdtLocal = new MockERC20("USDT", "USDT", 18);
        BalanceDrainerERC20 drainingTcu = new BalanceDrainerERC20("TCU", "dTCU", 18);
        MockOracle oracleLocal = new MockOracle(INITIAL_PRICE, uint8(ORACLE_DECIMALS));
        Tcu29Swap swapLocal =
            new Tcu29Swap(address(accessLocal), usdtLocal, drainingTcu, treasury, IPriceOracle(address(oracleLocal)));

        uint256 initialUsdtBalance = 10 ether;
        uint256 drainedUsdt = 9.5 ether;
        usdtLocal.mint(address(swapLocal), initialUsdtBalance);
        drainingTcu.configureDrain(usdtLocal, address(swapLocal), drainedUsdt);

        uint256 usdtOutGross = 1 ether;
        uint256 tcuAmount = Math.mulDiv(usdtOutGross, 1e18, INITIAL_PRICE);
        uint256 feeBps = swapLocal.feeBps();
        uint256 fee = (usdtOutGross * feeBps) / 10_000;
        uint256 usdtOut = usdtOutGross - fee;
        uint256 totalRequired = usdtOut + fee;
        uint256 expectedAvailable = initialUsdtBalance - drainedUsdt;

        drainingTcu.mint(user, tcuAmount);
        vm.prank(user);
        drainingTcu.approve(address(swapLocal), type(uint256).max);

        vm.expectRevert(
            abi.encodeWithSelector(Tcu29Swap.InsufficientBalance.selector, totalRequired, expectedAvailable)
        );
        vm.prank(user);
        swapLocal.sellTcu29(tcuAmount);
    }

    function testBuyAmountFivePointTwentyOneReturnsOneTcuMinusFee() public {
        oracle.setPrice(PRICE_FIVE_POINT_TWENTY_ONE, true);

        uint256 amountIn = PRICE_FIVE_POINT_TWENTY_ONE;
        uint256 initialUserTcu = tcu29.balanceOf(user);
        uint256 initialTreasuryUsdt = usdt.balanceOf(treasury);

        vm.prank(user);
        swap.buyTcu29(amountIn);

        uint256 fee = (amountIn * swap.feeBps()) / 10_000;
        uint256 expectedTcuOut = Math.mulDiv(amountIn - fee, 1e18, PRICE_FIVE_POINT_TWENTY_ONE);

        assertEq(tcu29.balanceOf(user) - initialUserTcu, expectedTcuOut);
        assertEq(usdt.balanceOf(treasury) - initialTreasuryUsdt, fee);
        assertEq(swap.lastPrice(), PRICE_FIVE_POINT_TWENTY_ONE);
    }

    function testWithdrawUSDTRestrictedToManager() public {
        uint256 initialBalance = usdt.balanceOf(address(swap));

        vm.prank(manager);
        swap.withdrawUSDT(10_000 ether);

        assertEq(usdt.balanceOf(manager), 10_000 ether);
        assertEq(usdt.balanceOf(address(swap)), initialBalance - 10_000 ether);
    }

    function testWithdrawUSDTRevertsWhenAmountZero() public {
        vm.prank(manager);
        vm.expectRevert("Zero amount");
        swap.withdrawUSDT(0);
    }

    function testWithdrawUSDTRevertsWhenInsufficientBalance() public {
        vm.prank(manager);
        vm.expectRevert(
            abi.encodeWithSelector(Tcu29Swap.InsufficientBalance.selector, CONTRACT_USDT_FLOAT + 1, CONTRACT_USDT_FLOAT)
        );
        swap.withdrawUSDT(CONTRACT_USDT_FLOAT + 1);
    }

    function testWithdrawTcu29RestrictedToManager() public {
        uint256 initialBalance = tcu29.balanceOf(address(swap));

        vm.prank(manager);
        swap.withdrawTcu29(10_000 ether);

        assertEq(tcu29.balanceOf(manager), 10_000 ether);
        assertEq(tcu29.balanceOf(address(swap)), initialBalance - 10_000 ether);
    }

    function testWithdrawTcu29RevertsWhenAmountZero() public {
        vm.prank(manager);
        vm.expectRevert("Zero amount");
        swap.withdrawTcu29(0);
    }

    function testWithdrawUSDTRejectsUnauthorized() public {
        vm.expectRevert();
        vm.prank(user);
        swap.withdrawUSDT(1);
    }

    function testConstructorRevertsWhenUsdtZero() public {
        vm.expectRevert("Invalid USDT");
        new Tcu29Swap(address(accessManager), IERC20(address(0)), tcu29, treasury, IPriceOracle(address(oracle)));
    }

    function testConstructorRevertsWhenTcuZero() public {
        vm.expectRevert("Invalid TCU29");
        new Tcu29Swap(address(accessManager), usdt, IERC20(address(0)), treasury, IPriceOracle(address(oracle)));
    }

    function testConstructorRevertsWhenTreasuryZero() public {
        vm.expectRevert("Invalid treasury");
        new Tcu29Swap(address(accessManager), usdt, tcu29, address(0), IPriceOracle(address(oracle)));
    }

    function testConstructorRevertsWhenOracleZero() public {
        vm.expectRevert("Invalid oracle");
        new Tcu29Swap(address(accessManager), usdt, tcu29, treasury, IPriceOracle(address(0)));
    }

    function testRescueRestrictedToGuardian() public {
        vm.prank(guardian);
        swap.rescueERC20(address(usdt));
        assertEq(usdt.balanceOf(treasury), CONTRACT_USDT_FLOAT);
    }

    function testRescueRevertsWhenNoBalance() public {
        MockERC20 emptyToken = new MockERC20("Empty", "EMP", 18);

        vm.prank(guardian);
        vm.expectRevert(bytes("No balance"));
        swap.rescueERC20(address(emptyToken));
    }

    function testRescueTransfersBalanceToTreasury() public {
        MockERC20 extra = new MockERC20("Extra", "EXT", 18);
        extra.mint(address(swap), 100 ether);

        vm.prank(guardian);
        swap.rescueERC20(address(extra));

        assertEq(extra.balanceOf(treasury), 100 ether);
        assertEq(extra.balanceOf(address(swap)), 0);
    }

    function testSetFee() public {
        vm.prank(guardian);
        swap.setFee(150);
        assertEq(swap.feeBps(), 150);
    }

    function testSetFeeRevertsWhenAboveMax() public {
        vm.prank(guardian);
        vm.expectRevert();
        swap.setFee(600);
    }

    function testSetFeeZeroRemovesFees() public {
        vm.prank(guardian);
        swap.setFee(0);

        uint256 initialTreasury = usdt.balanceOf(treasury);

        uint256 amountIn = 1_000 ether;
        vm.prank(user);
        swap.buyTcu29(amountIn);

        assertEq(usdt.balanceOf(treasury), initialTreasury);
    }

    function testStaleOracleReverts() public {
        oracle.setValidity(false);

        vm.expectRevert();
        vm.prank(user);
        swap.buyTcu29(1_000 ether);
    }

    function testOraclePriceZeroReverts() public {
        oracle.setPrice(0, true);

        vm.prank(user);
        vm.expectRevert(Tcu29Swap.InvalidPrice.selector);
        swap.buyTcu29(1 ether);
    }

    function testOracleDecimalsMismatchReverts() public {
        MockOracle oracleAlt = new MockOracle(INITIAL_PRICE, 8);
        MockAccessManager otherAccess = new MockAccessManager(address(this));

        Tcu29Swap swapAlt = new Tcu29Swap(address(otherAccess), usdt, tcu29, treasury, IPriceOracle(address(oracleAlt)));
        otherAccess.grantRoleInstant(swapAlt.GUARDIAN_ROLE(), guardian);
        otherAccess.grantRoleInstant(swapAlt.MANAGER_ROLE(), manager);
        otherAccess.setTargetFunctionRole(address(swapAlt), swapAlt.withdrawUSDT.selector, swapAlt.MANAGER_ROLE());
        otherAccess.setTargetFunctionRole(address(swapAlt), swapAlt.withdrawTcu29.selector, swapAlt.MANAGER_ROLE());
        otherAccess.setTargetFunctionRole(address(swapAlt), swapAlt.rescueERC20.selector, swapAlt.GUARDIAN_ROLE());
        otherAccess.setTargetFunctionRole(address(swapAlt), swapAlt.setFee.selector, swapAlt.GUARDIAN_ROLE());

        vm.expectRevert(abi.encodeWithSelector(Tcu29Swap.InvalidOracleDecimals.selector, uint256(8)));
        vm.prank(user);
        swapAlt.buyTcu29(1 ether);
    }
}

