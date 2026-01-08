"use client";

import { Center } from "@chakra-ui/react";
import ConnectWallet from "./ConnectWallet/ConnectWallet";
import SessionManager from "./SessionManagement";
import { useStoreWallet } from "./ConnectWallet/walletContext";

export function DisplayConnected() {
    const {
        isConnected
    } = useStoreWallet();

    return (
        <>
            <Center>
                <ConnectWallet></ConnectWallet>
            </Center>
            {isConnected && (
                <SessionManager></SessionManager>
            )
            }
        </>
    )
}