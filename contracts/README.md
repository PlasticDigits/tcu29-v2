### Official Deployments

Access Manager: `0x57c2AC2d2D65AFEa8789e7381b26676d3BE0b282`
Tcu29 Swap: `0x1164aE278D59ec514024A03730fA2E0d54229422`

### Deploy Tcu29Swap

Set the required environment variables (can be provided via `.env`):

```shell
export USDT_ADDRESS=<usdt_token_address>
export TCU29_ADDRESS=<tcu29_token_address>
export TREASURY_ADDRESS=<treasury_address>
export ORACLE_ADDRESS=<price_oracle_address>
export MANAGER_ADDRESS=<manager_address>

export RPC_URL=<rpc_url>
export ETHERSCAN_API_KEY=<etherscan_api_key>
export DEPLOYER_ADDRESS=<deployer_address>

# Optional if you already have an AccessManager deployed
export ACCESS_MANAGER=<access_manager_address>
```

Then run the deployment script:

```shell
forge script script/DeployTcu29Swap.s.sol:DeployTcu29Swap --broadcast --verify --verifier etherscan -vvv --rpc-url $RPC_URL --etherscan-api-key $ETHERSCAN_API_KEY -i 1 --sender $DEPLOYER_ADDRESS
```

The script deploys `AccessManager` if `ACCESS_MANAGER` is not provided, deploys `Tcu29Swap`, and configures roles for the treasury and manager addresses.
```

### Example settings for BSC
```shell
export USDT_ADDRESS=0x55d398326f99059fF775485246999027B3197955
export TCU29_ADDRESS=0x5b0B5c848a843c83c20dcfa25CDe6E122898a614
export TREASURY_ADDRESS=0x745A676C5c472b50B50e18D4b59e9AeEEc597046
export ORACLE_ADDRESS=0x0F7b4081E023d5962A7CeA0C3530D5deb016779e
export MANAGER_ADDRESS=0xcd4eb82cfc16d5785b4f7e3bfc255e735e79f39c
export RPC_URL=https://bsc-dataseed.bnbchain.org
export DEPLOYER_ADDRESS=0x1e8c3c005ef1374e422cd659c46d427f6b9f5b8f
```