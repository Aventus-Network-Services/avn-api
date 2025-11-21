# Send API Test Suite

**Location:** `tests/sendApiTest/`  
**Purpose:** Validate transaction-sending endpoints of the AVN Gateway SDK (AVT transfers, token/AVT lowers, NFT minting & fiat-NFT lifecycle).

## Test Files

| File | Focus |
|------|-------|
| `transferAndLower.js` | AVT transfer (`transferAvt`), token lower (`lowerToken`), AVT lower|
| `nft.js`    | NFT minting (`mintSingleNft`), fiat listing, transfer after offline sale, listing cancellation   |

---

## Test Summary 

### `lower.js`

| Test | Arrange (Setup) | Act (Call) | Assert (Expected Output) |
|------|------------------|------------|---------------------------|
| `lowerToken` – ERC-20 token | User has token balance ≥ 1 | `api.send.lowerToken(t1Recipient, token, amount)` | Token balance unchanged (lower pending) | Token nonce +1 | User AVT - (relayerLowerFee) | Relayer AVT + fee |
| `lowerToken` – AVT as token | User has AVT balance ≥ 1 | `api.send.lowerToken(t1Recipient, avtAddress, amount)` | AVT balance unchanged (lower pending) | Token nonce +1 | User AVT -(relayerLowerFee) | Relayer AVT + fee |

### `nft.js`

| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `mintSingleNft` – no royalties | Unique `externalRef` | `api.send.mintSingleNft(externalRef, [], dummyT1Authority)` | NFT minted | `getNftId(externalRef)` returns valid `nftId` | `getNftOwner(nftId)` === minter address |
| `mintSingleNft` – single royalty | Royalty object with recipient & rate | `api.send.mintSingleNft(externalRef, [royalty1], dummyT1Authority)` | Transaction processed successfully |
| `mintSingleNft` – multiple royalties | Two royalty objects (different recipients & rates) | `api.send.mintSingleNft(externalRef, [royalty1, royalty2], dummyT1Authority)` | Transaction processed successfully |
| `listFiatNftForSale` | Freshly minted NFT | `api.send.listFiatNftForSale(nftId)` | Transaction processed – NFT marked as open for fiat sale |
| `transferFiatNft` – after offline fiat sale | NFT minted → listed NFT for sale | `api.send.transferFiatNft(recipient, nftId)` | Owner changes to `recipient` |
| `cancelFiatNftListing` | NFT minted → listed for sale | `api.send.cancelFiatNftListing(nftId)` | Listing cancelled successfully |

### `transfer.js`

| Test | Arrange | Act | Assert |
|------|---------|-----|--------|
| `transferAvt` – address recipient | User & recipient funded, relayer fee known | `api.send.transferAvt(recipient, amount)` | Recipient balance + amount | User balance -(amount + relayerFee) | Relayer balance ≥ User balance + relayerFee |
| `transferAvt` – publicKey recipient | Same as above |  `api.send.transferAvt(recipientPubKey, amount)` | Same balances as above (resolved via publicKey) |
| `transferAvt` – split-fee (payer) user | SDK instantiated with payer & relayer options | `newApi.send.transferAvt(recipient, amount)` | Recipient receives amount (payer covers fees) |



```bash
# Install dependencies
npm install 

# Run all send tests
npm run test:send