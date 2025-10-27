import { tcuSwapAddress, accessManagerAddress, priceOracleAddress } from '../lib/contracts'

export function useContractAddress() {
  return {
    swap: tcuSwapAddress,
    accessManager: accessManagerAddress,
    oracle: priceOracleAddress,
  }
}

