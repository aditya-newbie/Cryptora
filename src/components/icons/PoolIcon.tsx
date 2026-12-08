import { TokenIcon } from "@web3icons/react/dynamic";
import { useQuery } from "@tanstack/react-query";
import notAvailableIcon from "../../assets/not-available-network.svg"
import { poolQuery } from "../../queries/gecko-terminal";

interface PoolIconProp {
  className?: string;
  networkId: string;
  poolId: string;
  size?: number;
}

interface PoolTokenIconProps {
  symbol: string;
  imageUrl: string | null;
  size: number;
}

function getIconSymbol(symbol: string) {
  return symbol.toUpperCase() === "WETH" ? "ETH" : symbol;
}

function PoolTokenIcon({ symbol, imageUrl, size }: PoolTokenIconProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={symbol || "Unknown token"}
        className="object-contain"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <TokenIcon
      key={symbol || "unknown"}
      symbol={getIconSymbol(symbol)}
      size={size}
      variant="branded"
      fallback={
        <img
          src={notAvailableIcon}
          alt={symbol || "Unknown token"}
          className="object-contain"
          style={{ width: size, height: size }}
        />
      }
    />
  );
}

export default function PoolIcon({ className = "", networkId, poolId, size = 36 }: PoolIconProp) {
  const { data: tokens } = useQuery(poolQuery.included(networkId,poolId));


  const baseTokenSymbol = tokens?.baseToken?.attributes.symbol ?? "";
  const quoteTokenSymbol = tokens?.quoteToken?.attributes.symbol ?? "";
  const iconSize = Math.round((size * 2) / 3);

  return (
    <div className={`${className} flex shrink-0 items-center -space-x-2.5`}>
      <div
        className="relative z-10 flex items-center justify-center overflow-hidden rounded-full border-2 border-card bg-canvas"
        style={{ width: size, height: size }}
      >
        <PoolTokenIcon
          symbol={baseTokenSymbol}
          imageUrl={tokens?.baseToken?.attributes.image_url ?? null}
          size={iconSize}
        />
      </div>

      <div
        className="relative z-0 flex items-center justify-center overflow-hidden rounded-full border-2 border-card bg-canvas"
        style={{ width: size, height: size }}
      >
        <PoolTokenIcon
          symbol={quoteTokenSymbol}
          imageUrl={tokens?.quoteToken?.attributes.image_url ?? null}
          size={iconSize}
        />
      </div>
    </div>
  );
}