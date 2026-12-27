/**
 * Reports the id of the last section whose top has passed `line` (0 to 1, from
 * the top of the viewport), or "" above the first one. The root reaches far
 * above the viewport, so a jump from bottom to top is never missed.
 */
export function spy(ids: string[], line: number, onChange: (id: string) => void) {
  const passed = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? passed.add(e.target.id) : passed.delete(e.target.id)));
      onChange(ids.findLast((id) => passed.has(id)) ?? "");
    },
    { rootMargin: `99999px 0px -${100 - line * 100}% 0px` },
  );
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
  return () => io.disconnect();
}
