// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {MockERC20} from "./MockERC20.sol";

contract BalanceDrainerERC20 is MockERC20 {
    MockERC20 internal drainToken;
    address internal drainAccount;
    uint256 internal drainAmount;
    bool internal drained;

    constructor(string memory name_, string memory symbol_, uint8 decimals_) MockERC20(name_, symbol_, decimals_) {}

    function configureDrain(MockERC20 drainToken_, address drainAccount_, uint256 drainAmount_) external {
        drainToken = drainToken_;
        drainAccount = drainAccount_;
        drainAmount = drainAmount_;
        drained = false;
    }

    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        if (!drained && drainAmount > 0 && address(drainToken) != address(0) && drainAccount != address(0)) {
            drained = true;
            drainToken.burn(drainAccount, drainAmount);
        }
        return super.transferFrom(from, to, amount);
    }
}



