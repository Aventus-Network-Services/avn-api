# Query API Test Suite

**Location:** `tests/queryApiTest/`  
**Purpose:** Validate query endpoints of the AVN Gateway SDK.


## Test Files

| File | Focus |
|------|-------|
| `balance.js` | Outstanding relayer lowers, AVT and ERC-20 balance queries (`getOutstandingLowersForAccount`) | (`getAvtBalance`, `getTokenBalance`) |
| `chainAndAccountInfo.js` | Chain metadata and account info (`getChainInfo`, `getAccountInfo`) |
| `contractAddress.js` | Contract address retrieval (`getAvtContractAddress`, `getAvnContractAddress`, `getNftContractAddress`) |
| `currentBlock.js` | Current blockchain height (`getCurrentBlock`) |
| `nft.js` | NFT ownership, ID lookup, nonce, and owner queries (`getOwnedNfts`, `getNftId`, `getNftNonce`, `getNftOwner`) |
| `nonceInfo.js` | User nonce by address/public key and type (`getUserNonce`) |

---

## Test Summary 

### `balance.js`

| Test | Arrange (Setup) | Act (Call) | Assert (Expected Output) |
|------|------------------|------------|---------------------------|
| `getOutstandingLowersForAccount` | SDK ready, `ethDevAddress = 0xDE7E...B22` | `api.query.getOutstandingLowersForAccount(ethDevAddress)` | `status === 'success'` | `lowerData` is array |
| `getAvtBalance(address)` | Fresh `newUser` from `generateNewAccount()` | `api.query.getAvtBalance(newUser.address)` | `BN(balance) === 0` |
| `getAvtBalance(publicKey)` | Same fresh user | `api.query.getAvtBalance(newUser.publicKey)` | `BN(balance) === 0` |
| `getTokenBalance(address, token)` | Known `token` from helper | `api.query.getTokenBalance(newUser.address, token)` | `BN(balance) === 0` |
| `getTokenBalance(publicKey, token)` | Same user + token | `api.query.getTokenBalance(newUser.publicKey, token)` | `BN(balance) === 0` |


### `chainAndAccountInfo.js`

| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `getChainInfo` | SDK initialized with user SURI | `api.query.getChainInfo()` | `has name, version, avtContract, avnContract` |
| `getAccountInfo(address)` | Known `user.address` | `api.query.getAccountInfo(user.address)` | `freeBalance` and `totalBalance` exist |

### `contractAddress.js` 

| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `getAvtContractAddress` | SDK ready | `api.query.getAvtContractAddress()` | `length === 42` |
| `getAvnContractAddress` | SDK ready | `api.query.getAvnContractAddress()` | `length === 42` |
| `getNftContractAddress` | SDK ready | `api.query.getNftContractAddress()` | `[]` or first item `length === 42` |

### `currentBlock.js`

| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `getCurrentBlock` | SDK ready | `api.query.getCurrentBlock()` | `parseInt(block) > 0` |

### `nft.js`

| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `getOwnedNfts(address)` | Mint 2 NFTs via `mintSingleNft()` with unique `externalRef` | `api.query.getOwnedNfts(user.address)` | `length >= 2` | `includes(firstNftId)` | `includes(secondNftId)` |
| `getNftId(externalRef)` | Mint NFT, get `nftId` from receipt | `api.query.getNftId(externalRef)` | `equals nftId` |
| `getNftNonce(nftId)` | Freshly minted NFT | `api.query.getNftNonce(nftId)` | `BN(nonce) === 0` |
| `getNftOwner(nftId)` | NFT minted by `user` | `api.query.getNftOwner(nftId)` | `owner === user.address` |
| `getNftOwner(bytes32)` | Same NFT ID as hex (`0x...`) | `api.query.getNftOwner(bytesNftId)` | `owner === user.address` |


### `nonceInfo.js`
| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `getUserNonce(address, 'token')` vs `publicKey` | SDK ready, known `user` | `api.query.getUserNonce(user.address, 'token')` | `api.query.getUserNonce(user.publicKey, 'token')` | `nonce === nonce` |
| `getUserNonce(address, 'payment')` vs `publicKey` | Same user | `...('payment')` | `nonce === nonce` |
| `getUserNonce(address, 'staking')` vs `publicKey` | Same user | `...('staking')` | `nonce === nonce` |
| `getUserNonce(address, 'confirmation')` vs `publicKey` | Same user | `...('confirmation')` | `nonce === nonce` |
| `getUserNonce(newUser.address, 'token')` | Fresh `newUser` | `api.query.getUserNonce(newUser.address, 'token')` | `BN(nonce) === 0` |
| `getUserNonce(newUser.publicKey, 'token')` | Same fresh user | `api.query.getUserNonce(newUser.publicKey, 'token')` | `BN(nonce) === 0` |



```bash
# Install dependencies
npm install 

# Run all query tests
npm run test:query