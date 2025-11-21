const { SetupMode, SigningMode } = require('avn-api');
const helper = require('../helper.js');
const accounts = helper.ACCOUNTS;
const BN = helper.BN;
const bnEquals = helper.bnEquals;

describe('SendTx api calls:', async () => {
  let api;
  let token, avt;
  let relayer, user, recipient, t1Recipient;
  let relayerFee, relayerLowerFee;

  before(async () => {
    const signer = {
      sign: async (data, signerAddress) => {
        return await helper.remoteSigner(data, signerAddress);
      }
    };

    const options = {
      signer: signer,
      setupMode: SetupMode.MultiUser,
      signingMode: SigningMode.RemoteSigner
    };

    token = helper.token;
    relayer = accounts.relayer.address;
    user = accounts.user.address;
    recipient = accounts.otherUser.address;
    recipientPubKey = accounts.otherUser.publicKey;

    avnGateway = await helper.avnApi(options);
    api = await avnGateway.apis(user);
    bankApi = await avnGateway.apis(accounts.bank.address);
    avt = await api.query.getAvtContractAddress();

    relayerFee = new BN((await api.query.getRelayerFees(relayer, avt, user)).proxyAvtTransfer);
    relayerLowerFee = new BN((await api.query.getRelayerFees(relayer, avt, user)).proxyTokenLower);
    t1Recipient = '0xFad45995bc1ceE164E7565e301F5736F3eed3Bb1'; // a dummy recipient as we are not checking the full lower path
  });

  describe('lowerToken', async () => {
    let userAvtBalanceBefore, userTokenBalanceBefore, relayerAvtBalanceBefore, userNonceBefore;

    beforeEach(async () => {
      avnApi = await helper.avnApi({
        suri: accounts.user.seed
      });
      api = await avnApi.apis();

      userAvtBalanceBefore = new BN(await api.query.getAvtBalance(user));
      userTokenBalanceBefore = new BN(await api.query.getTokenBalance(user, token));
      relayerAvtBalanceBefore = new BN(await api.query.getAvtBalance(relayer));
      userNonceBefore = new BN(await api.query.getUserNonce(user, 'token'));
    });

    it('can lower tokens', async () => {
      const amount = new BN(1);
      const requestId = await api.send.lowerToken(t1Recipient, token, amount);
      await helper.confirmStatus(api.poll, requestId, 'Processed');

      // balance should remain the same since lower is not ready to claim at this point
      bnEquals(userTokenBalanceBefore, new BN(await api.query.getTokenBalance(user, token)));
      bnEquals(userNonceBefore.add(new BN(1)), new BN(await api.query.getUserNonce(user, 'token')));
      bnEquals(userAvtBalanceBefore.sub(relayerLowerFee), new BN(await api.query.getAvtBalance(user)));
      bnEquals(new BN(await api.query.getAvtBalance(relayer)).gte(relayerAvtBalanceBefore.add(relayerLowerFee)));
    });

    it('can lower AVT', async () => {
      const avtAddress = await api.query.getAvtContractAddress();
      const amount = new BN(1);
      const requestId = await api.send.lowerToken(t1Recipient, avtAddress, amount);
      await helper.confirmStatus(api.poll, requestId, 'Processed');

      bnEquals(userAvtBalanceBefore.sub(relayerLowerFee), new BN(await api.query.getAvtBalance(user)));
      bnEquals(userNonceBefore.add(new BN(1)), new BN(await api.query.getUserNonce(user, 'token')));
      bnEquals(new BN(await api.query.getAvtBalance(relayer)).gte(relayerAvtBalanceBefore.add(relayerLowerFee)));
    });
  });
});
