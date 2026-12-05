import { NetworkIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "../assets/not-available-network.svg";
import type { Network } from "../types/trade";
import type React from "react";

export interface NetworkOption {
  id: string;
  name: string;
}

export type NetworkItem = NetworkOption | Network;

interface NetworkSelectorProps {
  query: string;
  networks: NetworkItem[];
  selectRef: React.RefObject<string | null>
}

function getNetworkName(network: NetworkItem): string {
  return "name" in network ? network.name : network.attributes.name;
}

export function NetworkSelector({ query, networks, selectRef }: NetworkSelectorProps) {
  const normalizedQuery = query.toLowerCase().trim();

  const filteredNetworks = networks.filter((network) => {
    const name = getNetworkName(network).toLowerCase();
    return (
      name.includes(normalizedQuery) ||
      network.id.toLowerCase().includes(normalizedQuery)
    );
  });

  function handleNetworkSelect(event: React.ChangeEvent<HTMLInputElement>) {
    selectRef.current = event.target.value
  }

  return (
    <div className="h-35 overflow-hidden py-1 flex flex-col gap-1.5">
      {filteredNetworks.map((network) => {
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
              <span className="truncate text-sm font-semibold text-white/90">
                {name}
              </span>
            </div>

            <input
              type="radio"
              name="network-selector"
              value={network.id}
              onChange={handleNetworkSelect}
              className="h-4 w-4 shrink-0 cursor-pointer accent-accent"
            />
          </label>
        );
      })}
    </div>
  );
}

export default NetworkSelector;
