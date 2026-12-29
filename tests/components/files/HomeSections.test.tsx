import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../../src/hooks/useRecentFiles", () => ({ useRecentFiles: vi.fn(), RECENT_FILES_QUERY_KEY: ["recent-files"] }));
vi.mock("../../../src/hooks/useExpiry", () => ({ useExpiringFiles: () => ({ data: [] }) }));
vi.mock("../../../src/hooks/useThumbnail", () => ({ useThumbnail: () => null }));
vi.mock("../../../src/hooks/useFolderContentActions", () => ({
  useFolderContentActions: () => ({ fileTypeIcon: null, handleActivate: vi.fn(), previewing: false, setPreviewing: vi.fn() }),
}));
vi.mock("../../../src/components/files/FilePreviewModal", () => ({ default: () => null }));

import { useRecentFiles } from "../../../src/hooks/useRecentFiles";
import HomeSections from "../../../src/components/files/HomeSections";

const node = (name: string, type: string, contentType: string | null) => ({ id: name, name, metadata: { type, contentType } });

const renderWith = (data: unknown) => {
  vi.mocked(useRecentFiles).mockReturnValue({ data } as ReturnType<typeof useRecentFiles>);
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <HomeSections />
    </QueryClientProvider>,
  );
};

describe("HomeSections", () => {
  it("lists only previewable files", () => {
    renderWith([node("dni.pdf", "FILE", "application/pdf"), node("Casa", "FOLDER", null), node("a.zip", "FILE", "application/zip")]);

    expect(screen.getByText("dni.pdf")).toBeInTheDocument();
    expect(screen.queryByText("Casa")).not.toBeInTheDocument();
    expect(screen.queryByText("a.zip")).not.toBeInTheDocument();
  });

  it("renders nothing without recent files", () => {
    const { container } = renderWith([]);

    expect(container).toBeEmptyDOMElement();
  });
});
