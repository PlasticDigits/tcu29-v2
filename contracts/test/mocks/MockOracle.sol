// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IPriceOracle} from "../../src/tcu29_swap.sol";

contract MockOracle is IPriceOracle {
    uint256 private _price;
    uint8 private _decimals;
    uint256 private _lastUpdate;
    bool private _valid;

    constructor(uint256 price_, uint8 decimals_) {
        _price = price_;
        _decimals = decimals_;
        _lastUpdate = block.timestamp;
        _valid = true;
    }

    function setPrice(uint256 newPrice, bool valid) external {
        _price = newPrice;
        _valid = valid;
        _lastUpdate = block.timestamp;
    }

    function setValidity(bool valid) external {
        _valid = valid;
        _lastUpdate = block.timestamp;
    }

    function getPrice() external view override returns (uint256 price, uint256 decimals) {
        return (_price, _decimals);
    }

    function getLastUpdateTime() external view override returns (uint256 timestamp) {
        return _lastUpdate;
    }

    function isPriceValid(uint256) external view override returns (bool) {
        return _valid;
    }
}



