import { formatAmount } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import Copy from "./Copy";
import type { BankingAccount } from "@/lib/banking";

const BankCard = ({
  account,
  userName,
  showBalance = true,
}: { account: BankingAccount; userName: string; showBalance?: boolean }) => {
  return (
    <article className="bank-account-item">
      <Link
        href={`/transaction-history/?id=${account.id}`}
        className="bank-card"
        aria-label={`View activity for ${account.name}, ending in ${account.mask}`}
      >
        <div className="bank-card_content">
          <div>
            <h3 className="truncate text-16 font-semibold text-white">{account.name}</h3>
            <p className="mt-1 text-xs capitalize text-white/80">{account.subtype} account</p>
            <p className="font-ibm-plex-serif font-black text-white">
              {formatAmount(account.currentBalance)}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="truncate text-12 font-semibold text-white">{userName}</span>
              <span className="text-12 font-semibold text-white">SIMULATED</span>
            </div>
            <p className="text-14 font-semibold tracking-[1.1px] text-white">
              Account ending in <span className="text-16">{account.mask}</span>
            </p>
          </div>
        </div>

        <div className="bank-card_icon">
          <Image src="/icons/Paypass.svg" width={20} height={24} alt="" aria-hidden="true" />
          <Image
            src="/icons/mastercard.svg"
            width={45}
            height={32}
            alt="Simulated payment card"
            className="ml-5"
          />
        </div>

        <Image
          src="/icons/lines.png"
          width={316}
          height={190}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0"
        />
      </Link>

      {showBalance && <Copy title={account.shareableId} />}
    </article>
  );
};

export default BankCard;
