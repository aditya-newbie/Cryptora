import { TokenIcon } from "@web3icons/react/dynamic";
import { fetchPools } from "../../services/gecko-terminal";
import { useQuery } from "@tanstack/react-query";
import notAvailableIcon from "../../assets/not-available-network.svg"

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
  const { data: pools } = useQuery({
    queryKey: ["pools", networkId],
    queryFn: () => fetchPools(networkId),
    enabled: Boolean(networkId),
  });
  const tokenIncluded = pools?.included?.filter(value => value.type === "token")

  const pool = pools?.data?.find((pool) => pool.id === poolId);
  const baseTokenId = pool?.relationships.base_token.data.id ?? "";
  const quoteTokenId = pool?.relationships.quote_token.data.id ?? "";
  const baseToken = tokenIncluded?.find((token) => token.id === baseTokenId);
  const quoteToken = tokenIncluded?.find((token) => token.id === quoteTokenId);
  const baseTokenSymbol = baseToken?.attributes.symbol ?? "";
  const quoteTokenSymbol = quoteToken?.attributes.symbol ?? "";
  const iconSize = Math.round((size * 2) / 3);

  return (
    <div className={`${className} flex shrink-0 items-center -space-x-2.5`}>
      <div
        className="relative z-10 flex items-center justify-center overflow-hidden rounded-full border-2 border-card bg-canvas"
        style={{ width: size, height: size }}
      >
        <PoolTokenIcon
          symbol={baseTokenSymbol}
          imageUrl={baseToken?.attributes.image_url ?? null}
          size={iconSize}
        />
      </div>

      <div
        className="relative z-0 flex items-center justify-center overflow-hidden rounded-full border-2 border-card bg-canvas"
        style={{ width: size, height: size }}
      >
        <PoolTokenIcon
          symbol={quoteTokenSymbol}
          imageUrl={quoteToken?.attributes.image_url ?? null}
          size={iconSize}
        />
      </div>
    </div>
  );
}