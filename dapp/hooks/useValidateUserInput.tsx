import { useState, useEffect } from "react";
import { readContractRaw } from "./useBlockchain";
import { isWalletAddress } from "@/lib/utils";
import { useDebounce } from "./useDebounce";

export function useValidateFriendInput(input: string) {
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const debouncedInput = useDebounce(input, 500);

  useEffect(() => {
    if (!debouncedInput) {
      setIsValid(null);
      return;
    }

    const validate = async () => {
      try {
        if (isWalletAddress(input)) {
          // Validate by address → fetch username
          const username = await readContractRaw("get_username_by_address", [
            debouncedInput,
          ]);
          setIsValid(!!username);
        } else {
          // Validate by username → fetch address
          const address = await readContractRaw("get_address_by_username", [
            debouncedInput,
          ]);
          setIsValid(!!address && address !== "0x0");
        }
      } catch (err) {
        console.error("Validation failed:", err);
        setIsValid(false);
      }
    };

    validate();
  }, [debouncedInput]);

  return isValid;
}
