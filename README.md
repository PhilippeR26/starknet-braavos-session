# Starknet-session

> [!IMPORTANT]
> Stars are appreciated!

## Presentation

This small project demonstrates how to create a DAPP that uses the sessions of Braavos wallet.
It can be used only with Braavos smart accounts.
![](./Images/braavos-session.png)

Analyze the code to see how to create a such DAPP (start [here](src/app/page.tsx))  

The DAPP is made in the Next.js framework. Coded in Typescript. Using React, Zustand context & Chaka-ui components.

## Getting Started 🚀

Run the development server:

```bash
pnpm install # or yarn install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.  

## How it works?

> [!NOTE]
> Normally, this DAPP should use the Braavos `starknet-sessions` npm library, but the v0.0.2 is too old and the v0.0.3 is not deployed.....🥴  
> So, the source code has been copied in this [directory](./src/braavos-session/), and has been adapted to the last Starknet libraries versions.

### Non gas sponsored session  

After an authorization in the Braavos wallet, you can execute some transactions without any approbation in the wallet, simplifying the user experience.   

```ts
const sessionRequest: SessionAccountRequest = {
    executeAfter: new Date(0),
    executeBefore: beforeDate, // Date type
    strkGasLimit: maxFee.toString(),
    requestedMethods: [
        {
            contractAddress: CounterContractAddress,
            entrypoint: "increase"
        },
        {
            contractAddress: CounterContractAddress,
            entrypoint: "decrease",
        }
    ],
    spendingLimits: [],
};
const sessionAccount = await requestSessionAccount(
    myProvider,
    myWalletAccount,
    sessionRequest
);
```

![](./Images/approveSession.png)

`sessionAccount` is a special `Account` class instance, that uses the Braavos session feature. To use as a normal account:

```ts
const res = await sessionAccount.execute(myCall);
```

> [!WARNING]
> - Seems that the timestamp limit is not working very accurately.
> - Seems also that some transactions (when the max fee limit
is close) can be rejected.

## Deploy on Vercel 🎊

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

> You can test this DAPP ; it's already deployed at [https://starknet-session.vercel.app/](https://starknet-session.vercel.app/).
