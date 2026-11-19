import type { ReactElement } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import type { AccountInterface } from "../types/account";
import { getInitials } from "../utils/initials";

interface AccountAvatarProps {
  account: AccountInterface;
  className?: string;
}

function AccountAvatar({
  account,
  className,
}: AccountAvatarProps): ReactElement {
  return (
    <Avatar className={className}>
      {account.avatarUrl === null ? null : (
        <AvatarImage
          src={account.avatarUrl}
          alt=""
          // Google's avatar host can refuse hotlinked requests that carry a referrer.
          referrerPolicy="no-referrer"
        />
      )}
      <AvatarFallback>
        {getInitials(account.displayName, account.email)}
      </AvatarFallback>
    </Avatar>
  );
}

export { AccountAvatar };
