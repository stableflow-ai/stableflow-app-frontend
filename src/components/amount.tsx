import clsx from "clsx";
import { useMemo } from "react";
import { formatNumber } from "@/utils/format/number";
import Big from "big.js";

// Keep dust visible as "< 0.01" instead of rounding down to "0.00".
const DUST_THRESHOLD = "0.01";
const DUST_LABEL = "< 0.01";

function isDustAmount(amount: unknown): boolean {
  try {
    if (amount === undefined || amount === null || amount === "") return false;
    const value = Big(amount as string | number | Big);
    return value.gt(0) && value.lt(DUST_THRESHOLD);
  } catch {
    return false;
  }
}

export default function Amount({
  amount,
  className,
  integerClassName,
  decimalClassName
}: {
  amount?: any;
  className?: string;
  integerClassName?: string;
  decimalClassName?: string;
}) {
  const isDust = useMemo(() => isDustAmount(amount), [amount]);
  const [int, float] = useMemo(() => {
    const _amount = formatNumber(amount, 2, false, {
      isZeroPrecision: true,
      round: Big.roundDown,
      isLessPrecision: false,
    });
    return [_amount.integer, _amount.decimal];
  }, [amount]);

  if (isDust) {
    return (
      <span
        className={clsx(
          "font-[500] text-[#444C59]",
          className
        )}
      >
        <span className={clsx("text-[16px]", integerClassName)}>{DUST_LABEL}</span>
      </span>
    );
  }

  return (
    <span
      className={clsx(
        "font-[500] text-[#444C59]",
        className,
        int === "0" && float === ".00" && "text-black/30"
      )}
    >
      <span className={clsx("text-[16px]", integerClassName)}>{int}</span>
      <span className={clsx("text-[10px]", decimalClassName)}>{float}</span>
    </span>
  );
}
