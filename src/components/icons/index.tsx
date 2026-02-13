// "use client";
import Image from 'next/image';

import GermanFlag from "../../../public/german_flag.svg";

export const GermanFlagIcon = ({ active }: { active: boolean }) => <Image
    src={GermanFlag}
    alt="German Flag"
    width={35}
    height={30}
    className={`${
      active ? 'grayscale-0 scale-110' : 'grayscale opacity-50 hover:grayscale-0'
    }`}
  />;