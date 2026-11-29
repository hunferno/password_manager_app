import * as Clipboard from "expo-clipboard";

import {
  CLIPBOARD_CLEAR_DELAY_MS,
  cancelClipboardClear,
  copyWithAutoClear,
} from "../../lib/clipboard";

jest.mock("expo-clipboard", () => {
  let content = "";
  return {
    setStringAsync: jest.fn(async (value: string) => {
      content = value;
      return true;
    }),
    getStringAsync: jest.fn(async () => content),
  };
});

const setStringAsync = jest.mocked(Clipboard.setStringAsync);
const getStringAsync = jest.mocked(Clipboard.getStringAsync);

describe("copyWithAutoClear", () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    cancelClipboardClear();
    await Clipboard.setStringAsync("");
    jest.clearAllMocks();
  });

  afterEach(() => {
    cancelClipboardClear();
    jest.useRealTimers();
  });

  it("efface la valeur après 30 s par défaut", async () => {
    expect(CLIPBOARD_CLEAR_DELAY_MS).toBe(30_000);
    await copyWithAutoClear("secret");
    expect(setStringAsync).toHaveBeenLastCalledWith("secret");

    await jest.advanceTimersByTimeAsync(29_999);
    expect(setStringAsync).toHaveBeenCalledTimes(1);

    await jest.advanceTimersByTimeAsync(1);
    expect(getStringAsync).toHaveBeenCalledTimes(1);
    expect(setStringAsync).toHaveBeenLastCalledWith("");
    expect(await Clipboard.getStringAsync()).toBe("");
  });

  it("respecte un délai personnalisé", async () => {
    await copyWithAutoClear("secret", 5_000);
    await jest.advanceTimersByTimeAsync(5_000);
    expect(setStringAsync).toHaveBeenLastCalledWith("");
  });

  it("n'efface pas si le presse-papiers a changé entre-temps", async () => {
    await copyWithAutoClear("secret", 1_000);
    await Clipboard.setStringAsync("autre chose");
    await jest.advanceTimersByTimeAsync(1_000);
    expect(getStringAsync).toHaveBeenCalledTimes(1);
    expect(await Clipboard.getStringAsync()).toBe("autre chose");
  });

  it("une nouvelle copie annule le timer précédent", async () => {
    await copyWithAutoClear("premier", 1_000);
    await jest.advanceTimersByTimeAsync(500);
    await copyWithAutoClear("second", 1_000);

    await jest.advanceTimersByTimeAsync(500);
    expect(getStringAsync).not.toHaveBeenCalled();
    expect(await Clipboard.getStringAsync()).toBe("second");

    await jest.advanceTimersByTimeAsync(500);
    expect(await Clipboard.getStringAsync()).toBe("");
  });

  it("cancelClipboardClear annule l'effacement programmé", async () => {
    await copyWithAutoClear("secret", 1_000);
    cancelClipboardClear();
    await jest.advanceTimersByTimeAsync(5_000);
    expect(getStringAsync).not.toHaveBeenCalled();
    expect(await Clipboard.getStringAsync()).toBe("secret");
  });

  it("n'efface jamais avec un délai <= 0", async () => {
    await copyWithAutoClear("secret", 0);
    await jest.advanceTimersByTimeAsync(60_000);
    expect(getStringAsync).not.toHaveBeenCalled();
  });

  it("ignore une erreur de lecture du presse-papiers", async () => {
    getStringAsync.mockRejectedValueOnce(new Error("indisponible"));
    await copyWithAutoClear("secret", 1_000);
    await jest.advanceTimersByTimeAsync(1_000);
    expect(setStringAsync).toHaveBeenCalledTimes(1);
  });
});
