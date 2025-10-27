// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AccessManager} from "@openzeppelin/contracts/access/manager/AccessManager.sol";

contract MockAccessManager is AccessManager {
    constructor(address initialAdmin) AccessManager(initialAdmin) {}

    function grantRoleInstant(uint64 roleId, address account) external {
        grantRole(roleId, account, 0);
    }

    function setTargetFunctionRole(address target, bytes4 selector, uint64 roleId) external {
        _setTargetFunctionRole(target, selector, roleId);
    }
}

