const NODE_INSPECT = Symbol.for("nodejs.util.inspect.custom");

/**
 * Hides `secrets` when Node or Bun prints `target`. The properties and
 * the JSON form keep their values.
 */
export function hideWhenPrinted<T extends object>(target: T, ...secrets: (keyof T)[]): T {
  return Object.defineProperty(target, NODE_INSPECT, {
    enumerable: false,
    value: () => {
      const hidden = secrets.filter((name) => target[name]).map((name) => [name, "<redacted>"]);
      return { ...target, ...(Object.fromEntries(hidden) as object) };
    },
  });
}
