import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import { clearSessionToken, getSessionToken, setSessionToken } from "@/lib/api";

import Screen from "./Translate";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn() },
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

describe("Translate transcript screen", () => {
  it("[AC-018] translates the transcript with no payment, card or subscription step blocking it", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { id: "tr-1", translatedText: "Hello", createdAt: "2026-12-09T00:00:00Z" },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    expect(screen.queryByLabelText(/card number/i)).toBeNull();
    expect(screen.queryByText(/enter your card/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /pay|subscribe|upgrade|checkout/i })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    await waitFor(() => expect(api.POST).toHaveBeenCalledWith("/translations", expect.anything()));
    expect(screen.queryByLabelText(/card number/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /pay|subscribe|upgrade|checkout/i })).toBeNull();
  });

  it("[AC-006] signing out calls the logout endpoint, ends the local session, and returns to login", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    const dialog = screen.getByRole("group", { name: "Confirm sign out" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(api.POST).toHaveBeenCalledWith("/auth/logout"));
    await waitFor(() => expect(getSessionToken()).toBeNull());
    expect(navigateSpy).toHaveBeenCalledWith("login");
  });

  it("[AC-006] ends the local session and returns to login even when the logout request fails", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("network down"));

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    const dialog = screen.getByRole("group", { name: "Confirm sign out" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(getSessionToken()).toBeNull());
    expect(navigateSpy).toHaveBeenCalledWith("login");
  });

  it("[AC-007] prompts an already signed-out student to log in again instead of opening the workspace", () => {
    clearSessionToken();

    renderScreen();

    expect(screen.getByText("Your session has expired")).toBeInTheDocument();
    expect(
      screen.getByText(
        "You were signed out after a period without activity, so your saved translations are locked. Log in again to open them and to start a new translation.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Your transcript" })).toBeNull();
  });

  it("[AC-007] the expired-session screen sends the student back to log in", () => {
    clearSessionToken();

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Log in again" }));

    expect(navigateSpy).toHaveBeenCalledWith("login");
  });

  it("[AC-008] typed or pasted transcript text is accepted and retained in the input field", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const textarea = screen.getByLabelText("Your transcript") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: "Pasted transcript text" } });

    expect(textarea.value).toBe("Pasted transcript text");
  });

  it("[AC-009] offers no upload or OCR option and makes clear that only typed or pasted text is accepted", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();

    expect(
      screen.getByText(
        "Type or paste the text. There is no file upload here: scanned PDFs and photos are not read.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/upload/i)).toBeNull();
    expect(screen.queryByText(/OCR/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /upload/i })).toBeNull();
  });

  it("[AC-010] starting a translation with an empty field does not start it and prompts for transcript text", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const textarea = screen.getByLabelText("Your transcript") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    expect(
      screen.getByText("Enter or paste your transcript text before translating."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("[AC-011] offers a wide range of languages for both the source and the target selector", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const source = screen.getByLabelText("Transcript is written in") as HTMLSelectElement;
    const target = screen.getByLabelText("Translate into") as HTMLSelectElement;

    const sourceLabels = Array.from(source.options).map((o) => o.label);
    const targetLabels = Array.from(target.options).map((o) => o.label);

    expect(sourceLabels).toEqual(targetLabels);
    expect(sourceLabels).toEqual(
      expect.arrayContaining([
        "Arabic",
        "Chinese (Simplified)",
        "French",
        "German",
        "Hindi",
        "Japanese",
        "Russian",
        "Spanish",
      ]),
    );
    expect(sourceLabels.length).toBeGreaterThan(10);
  });

  it("[AC-012] does not start the translation and prompts to choose both languages when one is missing", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const source = screen.getByLabelText("Transcript is written in") as HTMLSelectElement;
    fireEvent.change(source, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    expect(screen.getByText("Choose both a source and a target language.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("[AC-013] warns that source and target are the same before proceeding", () => {
    setSessionToken(crypto.randomUUID());

    renderScreen();
    const target = screen.getByLabelText("Translate into") as HTMLSelectElement;
    fireEvent.change(target, { target: { value: "Spanish" } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    expect(
      screen.getByText(
        "Source and target are both Spanish. The text would come back in the same language.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("[AC-013] proceeds with the translation when the student confirms the same-language warning", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-same",
        sourceLanguage: "Spanish",
        targetLanguage: "Spanish",
        sourceText: "texto",
        translatedText: "El mismo texto traducido.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    const target = screen.getByLabelText("Translate into") as HTMLSelectElement;
    fireEvent.change(target, { target: { value: "Spanish" } });
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    fireEvent.click(screen.getByRole("button", { name: "Translate anyway" }));

    await waitFor(() => expect(screen.getByText("El mismo texto traducido.")).toBeInTheDocument());
  });

  it("[AC-014] sends the transcript text and both languages to the translation service and shows the returned translated text", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-900",
        sourceLanguage: "Spanish",
        targetLanguage: "English",
        sourceText: "Hola transcripcion",
        translatedText: "Hello, this is the translated transcript text.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    await waitFor(() =>
      expect(
        screen.getByText("Hello, this is the translated transcript text."),
      ).toBeInTheDocument(),
    );
    expect(api.POST).toHaveBeenCalledWith(
      "/translations",
      expect.objectContaining({
        body: expect.objectContaining({
          sourceLanguage: "Spanish",
          targetLanguage: "English",
        }),
      }),
    );
  });

  it("[AC-016] shows a clear retryable message when the translation service is unavailable or errors, and nothing is saved", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "bad gateway" },
      response: { status: 502 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    await waitFor(() =>
      expect(
        screen.getByText(
          "The translation service did not answer. Nothing was saved to your history and your transcript text is still in the box. Try again.",
        ),
      ).toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.queryByText("Saved to your history on", { exact: false })).toBeNull();
  });

  it("[AC-016] retrying after a service error calls the service again and shows the translation on success", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce({
        data: undefined,
        error: { detail: "bad gateway" },
        response: { status: 502 },
      })
      .mockResolvedValueOnce({
        data: {
          id: "tr-901",
          sourceLanguage: "Spanish",
          targetLanguage: "English",
          sourceText: "Hola",
          translatedText: "Hello again, now translated.",
          createdAt: "2026-12-09T10:05:00Z",
        },
        error: undefined,
        response: { status: 200 },
      });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() =>
      expect(screen.getByText("Hello again, now translated.")).toBeInTheDocument(),
    );
    expect(api.POST).toHaveBeenCalledTimes(2);
  });

  it("[AC-017] fails safely with an operator-facing message and no partial result when no API key is configured", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: undefined,
      error: { detail: "Translation service is not configured. Please try again later." },
      response: { status: 503 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    await waitFor(() =>
      expect(screen.getByText("Translation is switched off")).toBeInTheDocument(),
    );
    expect(
      screen.getByText(
        "Test-demo-mobile has no working key for the translation service (OPENAI_API_KEY is missing or was rejected). Your transcript was not sent anywhere and no result was produced. The operator needs to set the key, then you can translate again.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Saved to your history/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Open this saved translation" })).toBeNull();
  });

  it("[AC-019] shows the translated text on screen in a readable, selectable form", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-902",
        sourceLanguage: "Spanish",
        targetLanguage: "English",
        sourceText: "Hola transcripcion",
        translatedText: "Hello, this is the translated transcript text.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));

    const result = await screen.findByLabelText("Translated transcript text");
    expect(result).toHaveTextContent("Hello, this is the translated transcript text.");
    expect(result.tabIndex).toBe(0);
  });

  it("[AC-020] copying the translation places the full text on the clipboard and confirms it", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-903",
        sourceLanguage: "Spanish",
        targetLanguage: "English",
        sourceText: "Hola transcripcion",
        translatedText: "Hello, this is the translated transcript text.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });
    const writeText = vi.fn();
    Object.assign(navigator, { clipboard: { writeText } });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    await screen.findByLabelText("Translated transcript text");

    fireEvent.click(screen.getByRole("button", { name: /Copy translation/ }));

    expect(writeText).toHaveBeenCalledWith("Hello, this is the translated transcript text.");
    await waitFor(() =>
      expect(screen.getByText("The full translation is on your clipboard.")).toBeInTheDocument(),
    );
  });

  it("[AC-024] a successful translation reflects that it has been saved to the account history", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-905",
        sourceLanguage: "Spanish",
        targetLanguage: "English",
        sourceText: "Hola transcripcion",
        translatedText: "Hello, this is the translated transcript text.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    await screen.findByLabelText("Translated transcript text");

    expect(screen.getByText("Saved to your history on 9 Dec 2026.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open this saved translation" })).toBeInTheDocument();
  });

  it("[AC-022] downloading the translation fetches the plain document and saves it to the device", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-906",
        sourceLanguage: "Spanish",
        targetLanguage: "English",
        sourceText: "Hola transcripcion",
        translatedText: "Hello, this is the translated transcript text.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });
    (api.GET as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: "Hello, this is the translated transcript text.\n\nMachine translation, not certified.",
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
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    await screen.findByLabelText("Translated transcript text");

    fireEvent.click(screen.getByRole("button", { name: /Download .txt/ }));

    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith(
        "/translations/{translation_id}/document",
        expect.objectContaining({ params: { path: { translation_id: "tr-906" } } }),
      ),
    );
    await waitFor(() => expect(clickSpy).toHaveBeenCalled());
    expect(createObjectURL).toHaveBeenCalled();
    await waitFor(() =>
      expect(
        screen.getByText(
          "Downloaded translation-tr-906.txt, plain text with no stamp or certification.",
        ),
      ).toBeInTheDocument(),
    );
  });

  it("[AC-021] makes clear the result is a machine translation, not a certified or notarised one", async () => {
    setSessionToken(crypto.randomUUID());
    (api.POST as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        id: "tr-904",
        sourceLanguage: "Spanish",
        targetLanguage: "English",
        sourceText: "Hola transcripcion",
        translatedText: "Hello, this is the translated transcript text.",
        createdAt: "2026-12-09T10:00:00Z",
      },
      error: undefined,
      response: { status: 200 },
    });

    renderScreen();
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    await screen.findByLabelText("Translated transcript text");

    expect(screen.getByText("Machine translation")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Wording only. Grades, GPA and scores are left exactly as written, and this is not a certified or notarised translation.",
      ),
    ).toBeInTheDocument();
  });
});
