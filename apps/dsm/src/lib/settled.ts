/** Resolve after the element's running CSS transitions finish, so reads reflect the final applied style. */
export async function settled(el: Element): Promise<void> {
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => undefined)));
}
