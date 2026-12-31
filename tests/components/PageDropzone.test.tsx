import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PageDropzone from "../../src/components/files/PageDropzone";
import { MOVE_NODE_DATA_TYPE } from "../../src/hooks/useMoveNode";

const runUploads = vi.fn();

vi.mock("../../src/uploads/UploadQueueContext", () => ({
  useUploadQueue: () => ({ runUploads }),
}));

const dataTransfer = (types: string[]) => ({ types, files: [new File(["x"], "photo.jpg")] });

function drop(types: string[]) {
  render(<PageDropzone folderId="root">content</PageDropzone>);
  const target = screen.getByText("content");
  fireEvent.dragEnter(target, { dataTransfer: dataTransfer(types) });
  const overlay = screen.queryByText("Soltá los archivos acá para subirlos");
  fireEvent.drop(target, { dataTransfer: dataTransfer(types) });
  return overlay;
}

describe("PageDropzone", () => {
  beforeEach(() => vi.clearAllMocks());

  it("uploads files dropped from outside the app", () => {
    drop(["Files"]);

    expect(runUploads).toHaveBeenCalledTimes(1);
  });

  it("ignores a node being moved, even when the browser also offers its thumbnail as a file", () => {
    const overlay = drop(["Files", MOVE_NODE_DATA_TYPE]);

    expect(overlay).toBeNull();
    expect(runUploads).not.toHaveBeenCalled();
  });
});
