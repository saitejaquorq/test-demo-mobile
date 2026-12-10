import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, setSessionToken } from "@/lib/api";

import Screen from "./TranslationDetail";

const navigateSpy = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateSpy,
}));

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), DELETE: vi.fn() },
}));

const RECORD = {
  id: "11111111-1111-1111-1111-111111111111",
  sourceLanguage: "Spanish",
  targetLanguage: "English",
  sourceText: "CERTIFICADO ANALITICO\nAlumno: Tomas",
  translatedText: "ACADEMIC RECORD\nStudent: Tomas",
  createdAt: "2026-11-28T09:47:00Z",
};

function renderScreen(id = RECORD.id) {
  return render(
    <MemoryRouter initialEntries={["/translation-detail/" + id]}>
      <Routes>
        <Route path="/translation-detail/:id" element={<Screen />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  setSessionToken(crypto.randomUUID());
});

afterEach(() => {
  clearSessionToken();
  vi.clearAllMocks();
});

describe("Saved translation screen", () => {
  it("[AC-030] prompts an already signed-out visitor to log in instead of showing the translation", () => {
    clearSessionToken();

    renderScreen();

    expect(screen.getByText("Your session has ended")).toBeInTheDocument();
    expect(api.GET).not.toHaveBeenCalled();
  });

  it("[AC-029][AC-030] navigates to the log in screen from the locked state", () => {
    clearSessionToken();

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(navigateSpy).toHaveBeenCalledWith("login");
  });

  it("[AC-026] shows a loading state while the translation is fetched", () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));

    renderScreen();

    expect(screen.getByText("Opening your saved translation.")).toBeInTheDocument();
  });

  it("[AC-026] shows the source text and the translated result once loaded", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: RECORD,
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();

    expect(api.GET).toHaveBeenCalledWith(
      "/translations/{translation_id}",
      expect.objectContaining({ params: { path: { translation_id: RECORD.id } } }),
    );
    await waitFor(() => expect(screen.getByText(/CERTIFICADO ANALITICO/)).toBeInTheDocument());
    expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument();
  });

  it("[AC-026] shows a not-found message when the translation does not belong to the signed-in student", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "Translation not found." },
      response: { status: 404 },
    });

    renderScreen();

    await waitFor(() => expect(screen.getByText("Translation not found.")).toBeInTheDocument());
  });

  it("[AC-026] shows a retryable error when the translation cannot be loaded", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("network down"));

    renderScreen();

    await waitFor(() =>
      expect(screen.getByText("We could not open this translation")).toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("[AC-026] copying the translation places it on the clipboard and confirms it", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: RECORD,
      error: undefined,
      response: { status: 200 },
    });
    const writeText = vi.fn();
    Object.assign(navigator, { clipboard: { writeText } });

    renderScreen();
    await waitFor(() => expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Copy translation" }));

    expect(writeText).toHaveBeenCalledWith(RECORD.translatedText);
    await waitFor(() =>
      expect(screen.getByText("Translation copied to your clipboard.")).toBeInTheDocument(),
    );
  });

  it("[AC-026] downloading the translation fetches the document and saves it to the device", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce({ data: RECORD, error: undefined, response: { status: 200 } })
      .mockResolvedValueOnce({
        data: "ACADEMIC RECORD\nStudent: Tomas",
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
    await waitFor(() => expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Download plain text" }));

    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith(
        "/translations/{translation_id}/document",
        expect.objectContaining({ params: { path: { translation_id: RECORD.id } } }),
      ),
    );
    await waitFor(() => expect(clickSpy).toHaveBeenCalled());
    expect(createObjectURL).toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByText("Downloaded translation-" + RECORD.id + ".txt.")).toBeInTheDocument(),
    );
  });

  it("[AC-027] deleting a saved translation asks for confirmation first", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: RECORD,
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete translation" }));

    expect(screen.getByText("Delete this translation?")).toBeInTheDocument();
    expect(api.DELETE).not.toHaveBeenCalled();
  });

  it("[AC-027] cancelling the deletion keeps the translation open", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: RECORD,
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete translation" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByText("Delete this translation?")).not.toBeInTheDocument();
    expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument();
    expect(api.DELETE).not.toHaveBeenCalled();
  });

  it("[AC-027][AC-028] confirming the deletion removes the translation and returns to history", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: RECORD,
      error: undefined,
      response: { status: 200 },
    });
    (api.DELETE as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: undefined,
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete translation" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm deletion" }));

    await waitFor(() =>
      expect(api.DELETE).toHaveBeenCalledWith(
        "/translations/{translation_id}",
        expect.objectContaining({ params: { path: { translation_id: RECORD.id } } }),
      ),
    );
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith("history"));
  });

  it("[AC-027] shows an error and keeps the translation when the deletion fails", async () => {
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: RECORD,
      error: undefined,
      response: { status: 200 },
    });
    (api.DELETE as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "server error" },
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText(/ACADEMIC RECORD/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete translation" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm deletion" }));

    await waitFor(() =>
      expect(
        screen.getByText("This translation could not be deleted. Try again."),
      ).toBeInTheDocument(),
    );
    expect(navigateSpy).not.toHaveBeenCalledWith("history");
  });
});
