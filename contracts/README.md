

### Deploy Tcu29Swap

Set the required environment variables (can be provided via `.env`):

```shell
export USDT_ADDRESS=<usdt_token_address>
export TCU29_ADDRESS=<tcu29_token_address>
export TREASURY_ADDRESS=<treasury_address>
export ORACLE_ADDRESS=<price_oracle_address>
export MANAGER_ADDRESS=<manager_address>
# Optional if you already have an AccessManager deployed
export ACCESS_MANAGER=<access_manager_address>
```

Then run the deployment script:

```shell
forge script script/DeployTcu29Swap.s.sol:DeployTcu29Swap \
  --rpc-url $RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast
```

The script deploys `AccessManager` if `ACCESS_MANAGER` is not provided, deploys `Tcu29Swap`, and configures roles for the treasury and manager addresses.
```

### Cast

```shell
$ cast <subcommand>
```

### Help

```shell
$ forge --help
$ anvil --help
$ cast --help
```
