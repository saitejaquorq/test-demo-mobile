import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import Screen from "./TranslationDetail";

const navigateSpy = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateSpy,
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
});
