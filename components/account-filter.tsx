"use client";

import { getUserAccounts } from "@/features/accounts/api/use-get-acounts";

import qs from "query-string";
import { Wallet } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const AccountFilter = () => {
  const router = useRouter();
  const pathname = usePathname();

  const params = useSearchParams();
  const accountId = params.get("accountId") || "all";
  const from = params.get("from") || "";
  const to = params.get("to") || "";

  const { data: accounts, isLoading: isLoadingAccounts } = getUserAccounts();

  const onChange = (newValue: string) => {
    const query = {
      accountId: newValue,
      from,
      to,
    };

    if (newValue === "all") {
      query.accountId = "";
    }

    const url = qs.stringifyUrl(
      {
        url: pathname,
        query,
      },
      { skipNull: true, skipEmptyString: true }
    );

    router.push(url, { scroll: false });
  };

  return (
    <Select
      value={accountId}
      onValueChange={onChange}
      disabled={isLoadingAccounts}
    >
      <SelectTrigger aria-label="Filter by account" className="h-10 min-w-0 w-full max-w-full gap-3 rounded-xl border-border bg-white px-3.5 text-xs font-medium shadow-sm shadow-black/[0.02] sm:w-auto sm:min-w-[154px] sm:max-w-[260px] [&>span]:min-w-0 [&>span]:flex-1 [&>span]:truncate [&>span]:text-left">
        <Wallet className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <SelectValue placeholder="Select account" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="all">All accounts</SelectItem>
        {accounts?.map((account) => (
          <SelectItem key={account.id} value={account.id}>
            {account.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
