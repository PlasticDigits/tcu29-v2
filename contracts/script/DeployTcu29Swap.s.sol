// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IAccessManager} from "@openzeppelin/contracts/access/manager/IAccessManager.sol";
import {Tcu29Swap, IPriceOracle} from "../src/tcu29_swap.sol";

contract DeployTcu29Swap is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address accessManager = vm.envAddress("ACCESS_MANAGER");
        address usdt = vm.envAddress("USDT_ADDRESS");
        address tcu29 = vm.envAddress("TCU29_ADDRESS");
        address treasury = vm.envAddress("TREASURY_ADDRESS");
        address oracle = vm.envAddress("ORACLE_ADDRESS");

        vm.startBroadcast(deployerPrivateKey);

        new Tcu29Swap(accessManager, IERC20(usdt), IERC20(tcu29), treasury, IPriceOracle(oracle));

        vm.stopBroadcast();
    }
}

