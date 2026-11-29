import { act, renderHook } from "@testing-library/react-native";
import { useDebouncedCallback } from "../../hooks/useDebouncedCallback";

describe("useDebouncedCallback", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("n'appelle le callback qu'une fois, avec les derniers arguments", async () => {
    const callback = jest.fn();
    const { result } = await renderHook(() => useDebouncedCallback(callback, 500));

    await act(() => {
      result.current("a");
      result.current("ab");
      result.current("abc");
    });
    expect(callback).not.toHaveBeenCalled();

    await act(() => jest.advanceTimersByTime(500));
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("abc");
  });

  it("utilise la version la plus récente du callback", async () => {
    const first = jest.fn();
    const second = jest.fn();
    const { result, rerender } = await renderHook(
      ({ cb }: { cb: () => void }) => useDebouncedCallback(cb, 300),
      { initialProps: { cb: first as () => void } }
    );

    await act(() => result.current());
    await rerender({ cb: second });
    await act(() => jest.advanceTimersByTime(300));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("annule l'appel en attente au démontage", async () => {
    const callback = jest.fn();
    const { result, unmount } = await renderHook(() =>
      useDebouncedCallback(callback, 500)
    );

    await act(() => result.current());
    await unmount();
    await act(() => jest.advanceTimersByTime(1000));

    expect(callback).not.toHaveBeenCalled();
  });
});
