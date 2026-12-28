/**
 * Pages change without a full load, so a page's script has to run again each time its page appears.
 * Runs `start` now and after every such change. What it returns is called when the reader leaves.
 */
export function onPage(start: () => (() => void) | void) {
  let page: HTMLElement | null = null;
  let leave: (() => void) | void;
  const run = () => {
    const main = document.getElementById('main');
    if (main === page) return;
    page = main;
    leave = start();
  };
  run();
  document.addEventListener('astro:page-load', run);
  document.addEventListener('astro:before-swap', () => { leave?.(); leave = undefined; });
}
