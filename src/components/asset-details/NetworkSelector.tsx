import { NetworkIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "@/assets/not-available-network.svg";
import type { Network, TokenNetwork } from "@/types/Trading";
import type React from "react";
import { ArrowRight } from "lucide-react";

export interface NetworkOption {
  id: string;
  name: string;
}

export type NetworkItem = NetworkOption | Network;

interface NetworkSelectorProps {
  query: string;
  networks: TokenNetwork[];
  setSelectedNetwork: React.Dispatch<React.SetStateAction<TokenNetwork>>;
  setIsSelecting: React.Dispatch<React.SetStateAction<"Network" | "Pool">>;
}

function getNetworkName(network: NetworkItem): string {
  return "name" in network ? network.name : network.attributes.name;
}

export function NetworkSelector({ query, networks, setSelectedNetwork, setIsSelecting }: NetworkSelectorProps) {
  const normalizedQuery = query.toLowerCase().trim();

  const filteredNetworks = networks.filter((network) => {
    const name = getNetworkName(network).toLowerCase();
    return (
      name.includes(normalizedQuery) ||
      network.id.toLowerCase().includes(normalizedQuery)
    );
  });

  function handleNetworkSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget)
    const networkId = formData.get("network-selector")
    if (typeof networkId === "string") {
      const network = networks.find(network => network.id === networkId)
      if (!network) return;
      setSelectedNetwork(network);
      setIsSelecting("Pool");
    }
  }

  return (
    <form onSubmit={handleNetworkSubmit} className="h-auto overflow-hidden py-1 flex flex-col gap-1.5">
      {filteredNetworks.slice(0, 4).map((network) => {
        const name = getNetworkName(network);

        return (
          <label
            key={network.id}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-card-border bg-card px-3  transition-colors hover:bg-card-hover has-checked:border-accent has-checked:bg-accent/15"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <NetworkIcon
                name={name}
                variant="branded"
                size={28}
                fallback={
                  <img
                    src={notAvailableIcon}
                    alt={name}
                    className="h-7 w-7 shrink-0 object-contain"
                  />
                }
                className="shrink-0"
              />
              <span className="truncate text-sm font-semibold text-foreground">
                {name}
              </span>
            </div>

            <input
              type="radio"
              name="network-selector"
              value={network.id}
              className="h-4 w-4 shrink-0 cursor-pointer accent-accent"
            />
          </label>
        );
      })}
      <button type="submit" className="py-1 bg-accent text-white flex items-center justify-center rounded-lg font-bold">
        Next
        <ArrowRight className="stroke-2.5 ml-2 size-4.5" />
      </button>
    </form>
  );
}

export default NetworkSelector;
