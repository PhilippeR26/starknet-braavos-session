"use client";
import { counterAbi } from "@/app/contracts/abis/counter-abi";
import styles from '@/app/page.module.css'
import { CounterContractAddress, myFrontendProviders } from "@/utils/constants";
import { formatBalance, minutesToTimeWithSeconds } from "@/utils/utils";
import { Box, Center, Text, VStack, Button } from "@chakra-ui/react";
import { SquareMinus, SquarePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { Contract, num, type Call, type EstimateFeeResponseOverhead, type SuccessfulTransactionReceiptResponse } from "starknet";
import { requestSessionAccount } from "@/braavos-session";
import { useStoreWallet } from "../ConnectWallet/walletContext";
import { useFrontendProvider } from "../provider/providerContext";
import type { SessionAccountRequest } from "@/braavos-session/types";
import type { SessionAccount } from "@/braavos-session/sessionAccount";
import { DisplayTxH } from "./DisplayTxH";


const maxFee: bigint = (2n * 10n ** 17n); // session fees in fri
const durationInMinutes: number = 5; // session duration in minutes

export default function SponsoredSession() {
    const {
        myWalletAccount,
    } = useStoreWallet();
    const {
        currentFrontendProviderIndex

    } = useFrontendProvider();
    const myProvider = myFrontendProviders[currentFrontendProviderIndex];

    const [isSessionSigned, setIsSessionSigned] = useState<boolean>(false);
    const [sessionAccount, setSessionAccount] = useState<SessionAccount | undefined>(undefined);
    const [dateEndSession, setDateEndSession] = useState<number | undefined>(undefined);
    const [counter, setCounter] = useState<bigint>(0n);
    const [remainingTime, setRemainingTime] = useState<number>(0);
    const [remainingFee, setRemainingFee] = useState<bigint>(maxFee);
    const [isNewTxAuthorized, setIsNewTxAuthorized] = useState<boolean>(true);
    const [txText, setTxText] = useState<string>("");


    const contract = new Contract({ abi: counterAbi, address: CounterContractAddress });

    async function increase() {
        if (contract !== undefined) {
            setIsNewTxAuthorized(false);
            const increaseCall: Call = contract?.populate("increase", []);
            try {
                console.log("try to increase...")
                if (sessionAccount) {
                    console.log("Increase...")
                    const estimationFees: EstimateFeeResponseOverhead = await sessionAccount.estimateInvokeFee(increaseCall);
                    console.log("estimationFees =", estimationFees);
                    const res = await sessionAccount.execute(increaseCall);
                    console.log("increase", { res });
                    setTxText("Inc " + counter + " " + num.toHex64(res.transaction_hash) + "\n" + txText);
                    const txR = await myProvider.waitForTransaction(res.transaction_hash, { retryInterval: 2000 });
                    setIsNewTxAuthorized(true);
                    if (txR.isSuccess()) {
                        setRemainingFee(remainingFee - BigInt((txR.value as SuccessfulTransactionReceiptResponse).actual_fee.amount));
                    }
                }
            } catch (err: any) {
                console.error((err as any).cause, err.message)
                setIsNewTxAuthorized(true);
                if (err.message.includes("INVALID_FEE")) {
                    setTxText("Inc " + counter + " INVALID FEE" + "\n" + txText);
                }
                if (err.message.includes("INVALID_TIMESTAMP")) {
                    setTxText("Inc " + counter + " INVALID TIMESTAMP" + "\n" + txText);
                }
                throw new Error(err);
            }
        }
    }

    async function decrease() {
        if (contract !== undefined) {
            setIsNewTxAuthorized(false);
            const decreaseCall: Call = contract.populate("decrease", []);
            try {
                console.log("try to decrease...")
                if (sessionAccount) {
                    console.log("Decrease...")
                    const estimationFees = await sessionAccount.estimateInvokeFee(decreaseCall);
                    console.log("estimationFees", estimationFees);
                    const res = await sessionAccount.execute(decreaseCall);
                    console.log("decrease", { res });
                    setTxText("Dec " + counter + " " + num.toHex64(res.transaction_hash) + "\n" + txText);
                    const txR = await myProvider.waitForTransaction(res.transaction_hash, { retryInterval: 2000 });
                    setIsNewTxAuthorized(true);
                    if (txR.isSuccess()) {
                        setRemainingFee(remainingFee - BigInt((txR.value as SuccessfulTransactionReceiptResponse).actual_fee.amount));
                    }
                }
            } catch (err: any) {
                setIsNewTxAuthorized(true);
                if (err.message.includes("INVALID_FEE")) {
                    setTxText("Inc " + counter + " INVALID FEE" + "\n" + txText);
                }
                if (err.message.includes("INVALID_TIMESTAMP")) {
                    setTxText("Inc " + counter + " INVALID TIMESTAMP" + "\n" + txText);
                }
                throw new Error(err);
            }
        }
    }

    // initialization of session
    useEffect(() => {
        async function sessionReq() {
            if ((myWalletAccount !== undefined)) {
                const resp = await myProvider.getBlock();
                console.log("Starknet time =", resp.timestamp);
                const beforeDate: Date = new Date(Date.now() + durationInMinutes * 60 * 1000);
                console.log("Before:", beforeDate);
                const endDate: number = beforeDate.getTime();
                console.log("endDate:", endDate);
                setDateEndSession(endDate);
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

                console.log({ sessionRequest });
                const sessionAccount = await requestSessionAccount(
                    myProvider,
                    myWalletAccount,
                    sessionRequest
                );
                setSessionAccount(sessionAccount);
                console.log("sessionAccount Created");
                setIsSessionSigned(true);
            }
        }
        sessionReq().catch(console.error);
        return () => { }
    },
        [myWalletAccount]
    );

    // timer for remaining time of session
    useEffect(() => {
        async function sessionTimer() {
            // console.log("sessionTimer");
            if (dateEndSession) {
                const now = Date.now();
                setRemainingTime((dateEndSession - now) / 60 / 1000);
            }
            const bal = await contract.get_counter();
            setCounter(bal);
        }
        sessionTimer()
        const tim = setInterval(() => {
            sessionTimer()
            console.log("remaining timerId=", tim);
        }
            , 5 * 1_000 //ms
        );
        console.log("remaining startTimer", tim);

        return () => {
            clearInterval(tim);
            console.log("remaining stopTimer", tim);
        }
    }
        , [dateEndSession]);


    return (
        <>
            {isSessionSigned ?
                (
                    <Center>
                        <VStack>
                            <Text textAlign={"center"}>
                                <br></br>
                                Session using fees from your own account.
                                <br></br>
                                Remaining fees in this session : {" "}
                                <span className={remainingFee < (10n ** 13n) ? styles.red : ""}>
                                    {formatBalance(remainingFee, 18) + " "}
                                    STRK
                                </span>
                                <br></br>
                                Remaining time :{" "}<span className={remainingTime < 2 ? styles.red : ""}>
                                    {remainingTime > 0 ? minutesToTimeWithSeconds(remainingTime) : "Ended"}
                                </span>
                            </Text>
                            <Box
                                bgColor={"beige"}
                                w={"250px"}
                                textAlign={"center"}
                                fontSize={"30px"}
                                fontWeight={"bold"}
                                color={"sienna"}
                                p={4}
                                borderWidth={4}
                                borderRadius={"xl"}
                                borderColor={"tan"}
                            >
                                Counter : {" "}
                                {counter.toString()}
                            </Box>
                            <Button
                                p={3}
                                colorPalette={"green"}
                                variant={"surface"}
                                disabled={
                                    (counter === 2n ** 128n)
                                    || (remainingFee < 10n ** 13n)
                                    || !isNewTxAuthorized
                                }
                                fontWeight={"bold"}
                                onClick={() => increase()}
                            >
                                <SquarePlus />
                                increase counter
                            </Button>
                            <Button
                                p={3}
                                colorPalette={"green"}
                                variant={"surface"}
                                disabled={
                                    (counter === 0n)
                                    || (remainingFee < 10n ** 13n)
                                    || !isNewTxAuthorized
                                }
                                fontWeight={"bold"}
                                onClick={() => decrease()}
                            >
                                <SquareMinus />
                                decrease counter
                            </Button>
                            {txText.length > 0 &&
                                <DisplayTxH txText={txText}></DisplayTxH>
                            }
                        </VStack>
                    </Center>
                )
                :
                (
                    <Center color={"red"}>
                        Approve amount in Braavos wallet...
                    </Center>
                )
            }
        </>
    )
}