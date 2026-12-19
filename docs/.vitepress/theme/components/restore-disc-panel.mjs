// The preceding street panels can have different heights after a reload. Let the
// browser restore its saved scroll position before aligning the selected panel.
export function restoreDiscPanel(panel) {
  if (!panel) return
  const view = panel.ownerDocument.defaultView
  const hash = view.location.hash
  const reveal = () => view.requestAnimationFrame(() => {
    if (panel.isConnected && view.location.hash === hash) panel.scrollIntoView({ block: 'start' })
  })
  if (panel.ownerDocument.readyState !== 'complete' &&
      view.performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    view.addEventListener('pageshow', reveal, { once: true })
  } else reveal()
}
