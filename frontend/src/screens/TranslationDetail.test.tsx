import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";

import Screen from "./TranslationDetail";

const navigateSpy = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateSpy,
}));

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("Saved translation screen", () => {
  it("[AC-019] shows the translated text on screen in a readable, selectable form", () => {
    renderScreen();

    const pane = screen.getByText(/ACADEMIC TRANSCRIPT/, { exact: false });
    expect(pane).toBeInTheDocument();
    expect(pane.tabIndex).toBe(0);
  });

  it("[AC-020] copying the translation places the full text on the clipboard and confirms it", async () => {
    const writeText = vi.fn();
    Object.assign(navigator, { clipboard: { writeText } });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Copy translation" }));

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("ACADEMIC TRANSCRIPT"));
    await waitFor(() =>
      expect(
        screen.getByText("Translation copied. 642 characters are on your clipboard."),
      ).toBeInTheDocument(),
    );
  });

  it("[AC-021] makes clear the result is a machine translation, not a certified or notarised one", () => {
    renderScreen();

    expect(
      screen.getByText(
        "Machine translation. It is not certified, notarised or stamped, and grades are left exactly as your institution wrote them. Only you can open this translation, and the text was sent to the translation service for this translation only.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-022] downloading the translation fetches the plain document and saves it to the device", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: "ACADEMIC TRANSCRIPT\n\nMachine translation, not certified.",
      error: undefined,
      response: { status: 200 },
    });
    const createObjectURL = vi.fn(() => "blob:mock-url");
    const revokeObjectURL = vi.fn();
    Object.assign(window.URL, { createObjectURL, revokeObjectURL });
    const clickSpy = vi.fn();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      const el = originalCreateElement(tag);
      if (tag === "a") el.click = clickSpy;
      return el;
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Download plain text" }));

    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith(
        "/translations/{translation_id}/document",
        expect.objectContaining({ params: { path: { translation_id: "tr_9f21" } } }),
      ),
    );
    await waitFor(() => expect(clickSpy).toHaveBeenCalled());
    expect(createObjectURL).toHaveBeenCalled();
  });

  it("[AC-023] confirms the downloaded document is an uncertified plain machine translation with no stamp or notarisation", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: "ACADEMIC TRANSCRIPT\n\nMachine translation, not certified.",
      error: undefined,
      response: { status: 200 },
    });
    Object.assign(window.URL, {
      createObjectURL: vi.fn(() => "blob:mock-url"),
      revokeObjectURL: vi.fn(),
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Download plain text" }));

    await waitFor(() =>
      expect(
        screen.getByText(
          "Downloaded translation-tr_9f21.txt: a plain machine translation with no certification, stamp or notarisation.",
        ),
      ).toBeInTheDocument(),
    );
  });
});
