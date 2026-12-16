import { reactive, effect } from "./reactive";
import { text, attr, classList, className, style } from "./dom";

describe("effect isolation", () => {
  it("does not leave a throwing effect active for later reads", () => {
    const state = reactive({ a: 1, b: 1 });
    expect(() =>
      effect(() => {
        void state.a;
        throw new Error("boom");
      })
    ).toThrow("boom");

    // A read outside any effect must not subscribe the failed effect.
    void state.b;
    expect(() => {
      state.b = 2;
    }).not.toThrow();
  });

  it("re-runs an effect once per change, however it re-subscribes itself", () => {
    const state = reactive({ x: 0 });
    let runs = 0;
    effect(() => {
      void state.x;
      runs++;
    });
    state.x = 1;
    expect(runs).toBe(2);
  });
});

describe("bindings with a missing target", () => {
  const missing = "#does-not-exist";
  const cases: [string, () => () => void][] = [
    ["text", () => text(missing, () => "x")],
    ["attr", () => attr(missing, "title", () => "x")],
    ["classList", () => classList(missing, () => ({ a: true }))],
    ["className", () => className(missing, () => "x")],
    ["style", () => style(missing, () => ({ color: "red" }))],
  ];

  it.each(cases)("%s returns a callable cleanup instead of throwing", (_name, bind) => {
    let stop: () => void = () => {};
    expect(() => {
      stop = bind();
    }).not.toThrow();
    expect(typeof stop).toBe("function");
    expect(() => stop()).not.toThrow();
  });
});
