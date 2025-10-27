// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IAccessManager} from "@openzeppelin/contracts/access/manager/IAccessManager.sol";
import {AccessManager} from "@openzeppelin/contracts/access/manager/AccessManager.sol";
import {Tcu29Swap, IPriceOracle} from "../src/tcu29_swap.sol";

contract DeployTcu29Swap is Script {
    // Role IDs matching Tcu29Swap contract
    uint64 public constant GUARDIAN_ROLE = 1;
    uint64 public constant MANAGER_ROLE = 2;
    uint64 public constant ADMIN_ROLE = type(uint64).min; // 0

    function run() external {
        address usdt = vm.envAddress("USDT_ADDRESS");
        address tcu29 = vm.envAddress("TCU29_ADDRESS");
        address treasury = vm.envAddress("TREASURY_ADDRESS");
        address oracle = vm.envAddress("ORACLE_ADDRESS");
        address managerAddress = vm.envAddress("MANAGER_ADDRESS");

        // Check if ACCESS_MANAGER exists in env, otherwise deploy new one
        address accessManager;
        try vm.envAddress("ACCESS_MANAGER") returns (address envAccessManager) {
            accessManager = envAccessManager;
        } catch {
            // ACCESS_MANAGER not provided, will deploy below
            accessManager = address(0);
        }

        vm.startBroadcast();

        // Deploy AccessManager if not provided
        if (accessManager == address(0)) {
            accessManager = address(new AccessManager(msg.sender));
            console.log("Deployed new AccessManager at:", accessManager);
        }

        // Deploy Tcu29Swap contract
        Tcu29Swap swap = new Tcu29Swap(
            accessManager,
            IERC20(usdt),
            IERC20(tcu29),
            treasury,
            IPriceOracle(oracle)
        );

        console.log("Deployed Tcu29Swap at:", address(swap));

        IAccessManager accessMgr = IAccessManager(accessManager);

        // Grant GUARDIAN_ROLE to TREASURY_ADDRESS
        accessMgr.grantRole(GUARDIAN_ROLE, treasury, 0);
        console.log("Granted GUARDIAN_ROLE to treasury:", treasury);

        // Grant MANAGER_ROLE to MANAGER_ADDRESS
        accessMgr.grantRole(MANAGER_ROLE, managerAddress, 0);
        console.log("Granted MANAGER_ROLE to manager:", managerAddress);

        // Set function roles for withdraw functions (manager role)
        bytes4[] memory managerSelectors = new bytes4[](2);
        managerSelectors[0] = Tcu29Swap.withdrawUSDT.selector;
        managerSelectors[1] = Tcu29Swap.withdrawTcu29.selector;
        accessMgr.setTargetFunctionRole(address(swap), managerSelectors, MANAGER_ROLE);
        console.log("Configured withdraw functions for MANAGER_ROLE");

        // Set function roles for guardian functions (guardian role)
        bytes4[] memory guardianSelectors = new bytes4[](3);
        guardianSelectors[0] = Tcu29Swap.setFee.selector;
        guardianSelectors[1] = Tcu29Swap.setTreasury.selector;
        guardianSelectors[2] = Tcu29Swap.rescueERC20.selector;
        accessMgr.setTargetFunctionRole(address(swap), guardianSelectors, GUARDIAN_ROLE);
        console.log("Configured guardian functions for GUARDIAN_ROLE");

        // Grant ADMIN_ROLE to TREASURY_ADDRESS
        accessMgr.grantRole(ADMIN_ROLE, treasury, 0);
        console.log("Granted ADMIN_ROLE to treasury:", treasury);

        // Renounce ADMIN_ROLE from deployer
        accessMgr.renounceRole(ADMIN_ROLE, msg.sender);
        console.log("Renounced ADMIN_ROLE from deployer");

        vm.stopBroadcast();
    }
}

