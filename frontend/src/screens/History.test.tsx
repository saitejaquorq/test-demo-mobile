import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, setSessionToken } from "@/lib/api";

import Screen from "./History";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), DELETE: vi.fn() },
}));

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
  clearSessionToken();
  vi.clearAllMocks();
});

describe("My translations screen", () => {
  it("[AC-025] prompts an already signed-out student to log in instead of showing saved translations", () => {
    clearSessionToken();

    renderScreen();

    expect(screen.getByText("Your session has ended")).toBeInTheDocument();
    expect(api.GET).not.toHaveBeenCalled();
  });

  it("[AC-025] shows a loading state while the saved translations are being fetched", async () => {
    setSessionToken(crypto.randomUUID());
    let resolveFetch: (value: unknown) => void = () => {};
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }),
    );

    renderScreen();

    expect(screen.getByText("Loading your saved translations")).toBeInTheDocument();

    resolveFetch({ data: [], error: undefined });
    await waitFor(() => expect(screen.getByText("Nothing saved yet")).toBeInTheDocument());
  });

  it("[AC-025] shows an empty state when the student has no saved translations yet", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [],
      error: undefined,
    });

    renderScreen();

    await waitFor(() => expect(screen.getByText("Nothing saved yet")).toBeInTheDocument());
  });

  it("[AC-025] lists each saved translation with its languages and date, enough to identify it", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-1",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Expediente académico",
          translatedText: "Academic record",
          createdAt: "2026-12-06T10:00:00Z",
        },
        {
          id: "tr-2",
          sourceLanguage: "French",
          targetLanguage: "German",
          sourceText: "Relevé de notes",
          translatedText: "Transcript of records",
          createdAt: "2026-12-01T09:00:00Z",
        },
      ],
      error: undefined,
    });

    renderScreen();

    await waitFor(() => expect(screen.getByText("Spanish to English")).toBeInTheDocument());
    expect(screen.getByText("French to German")).toBeInTheDocument();
    expect(screen.getByText("Saved 6 Dec 2026", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Saved 1 Dec 2026", { exact: false })).toBeInTheDocument();
  });

  it("[AC-025] shows a retryable error when the saved translations fail to load", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "server error" },
    });

    renderScreen();

    await waitFor(() =>
      expect(screen.getByText("We could not load your history")).toBeInTheDocument(),
    );

    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-3",
          sourceLanguage: "Ukrainian",
          targetLanguage: "Polish",
          sourceText: "Академічна довідка",
          translatedText: "Academic record",
          createdAt: "2026-11-22T13:40:00Z",
        },
      ],
      error: undefined,
    });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => expect(screen.getByText("Ukrainian to Polish")).toBeInTheDocument());
  });

  it("[AC-025] opens a saved translation when it is selected from the list", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-1",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Expediente académico",
          translatedText: "Academic record",
          createdAt: "2026-12-06T10:00:00Z",
        },
      ],
      error: undefined,
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText("Spanish to English")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Spanish to English"));

    expect(navigateSpy).toHaveBeenCalledWith("translation-detail/tr-1");
  });

  it("[AC-027] deleting a saved translation asks for confirmation before it is removed", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-1",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Expediente académico",
          translatedText: "Academic record",
          createdAt: "2026-12-06T10:00:00Z",
        },
      ],
      error: undefined,
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText("Spanish to English")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete Spanish to English" }));

    expect(screen.getByText("Delete this translation?")).toBeInTheDocument();
    expect(api.DELETE).not.toHaveBeenCalled();
  });

  it("[AC-027] confirming the deletion removes the translation from history", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-1",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Expediente académico",
          translatedText: "Academic record",
          createdAt: "2026-12-06T10:00:00Z",
        },
      ],
      error: undefined,
    });
    (api.DELETE as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: undefined,
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText("Spanish to English")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete Spanish to English" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm deletion" }));

    await waitFor(() =>
      expect(api.DELETE).toHaveBeenCalledWith(
        "/translations/{translation_id}",
        expect.objectContaining({ params: { path: { translation_id: "tr-1" } } }),
      ),
    );
    await waitFor(() => expect(screen.getByText("Nothing saved yet")).toBeInTheDocument());
    expect(screen.queryByText("Spanish to English")).not.toBeInTheDocument();
  });

  it("[AC-028] cancelling the deletion keeps the translation in history", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-1",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Expediente académico",
          translatedText: "Academic record",
          createdAt: "2026-12-06T10:00:00Z",
        },
      ],
      error: undefined,
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText("Spanish to English")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete Spanish to English" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByText("Delete this translation?")).not.toBeInTheDocument();
    expect(screen.getByText("Spanish to English")).toBeInTheDocument();
    expect(api.DELETE).not.toHaveBeenCalled();
  });

  it("[AC-027] shows an error and keeps the translation when the deletion fails", async () => {
    setSessionToken(crypto.randomUUID());
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [
        {
          id: "tr-1",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Expediente académico",
          translatedText: "Academic record",
          createdAt: "2026-12-06T10:00:00Z",
        },
      ],
      error: undefined,
    });
    (api.DELETE as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "server error" },
    });

    renderScreen();
    await waitFor(() => expect(screen.getByText("Spanish to English")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Delete Spanish to English" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm deletion" }));

    await waitFor(() =>
      expect(
        screen.getByText("This translation could not be deleted. Try again."),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText("Spanish to English")).toBeInTheDocument();
  });
});
