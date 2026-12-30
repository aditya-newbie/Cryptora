import { render } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false }, // fail fast in tests instead of retrying
    },
  });

  const view = render(
    <QueryClientProvider client={client}> { ui } </QueryClientProvider>
  );

  return {
    ...view,
    rerenderWithQuery(nextUi: React.ReactElement) {
      return view.rerender(
        <QueryClientProvider client={ client } > { nextUi } </QueryClientProvider>
      );
    },
  };
}