"use server";

import { myFrontendProviders } from "@/utils/constants";
import { Account, type Call } from "starknet";

const currentFrontendProviderIndex = 2; // Testnet
const myProvider = myFrontendProviders[currentFrontendProviderIndex];

export async function sessionActionSponsoredTx(call: Call): Promise<{ transaction_hash: string }> {
    const account0 = new Account({
        provider: myProvider,
        address: process.env.NEXT_PUBLIC_SPONSOR_ACCOUNT_ADDRESS ?? "",
        signer: process.env.SPONSOR_ACCOUNT_PRIVATE ?? "",
    });
    const txRes = await account0.execute(call);
    console.log({ txRes });
    return txRes
}