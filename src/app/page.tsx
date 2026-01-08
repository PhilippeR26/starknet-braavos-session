"use server";

import Image from 'next/image'
import styles from './page.module.css'
import { Center, Text } from '@chakra-ui/react';
import starknetJsImg from "../public/Images/StarkNet-JS_logo.png";
import braavos from "../public/Images/Braavos.png";
import { DisplayConnected } from './components/client/DisplayConnected';
import LowerBanner from './components/client/LowerBanner';

export default async function Page() {
    return (
        <div>
            <p className={styles.bgText}>
                Test Starknet Braavos session
            </p>
            <Center>
                <Text px={4}></Text>
                <Image src={starknetJsImg} alt='starknet.js' height={100} />
            </Center>
            <Center pt="3">
                <Image src={braavos} alt='ArgentX' height={65} />
            </Center>
            <p className={styles.bgText}>
                Please connect a Braavos smart wallet,<br></br> created in Starknet Testnet network
            </p>
            <div>
                <DisplayConnected></DisplayConnected>
            </div>
            <LowerBanner></LowerBanner>
        </div >
    )
}

