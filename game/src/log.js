// Starlight Salvage — the discovery log.
// One clear job: remember what the expedition found, and show it.

export function makeLog(listElement, emptyElement) {
  const entries = [];
  return {
    entries,
    add(text, timeLeft) {
      const minutes = Math.floor(timeLeft / 60);
      const seconds = Math.floor(timeLeft % 60).toString().padStart(2, "0");
      const stamp = `${minutes}:${seconds}`;
      entries.unshift({ text, stamp });
      if (entries.length > 6) entries.pop();
      listElement.innerHTML = entries
        .map(
          (entry) =>
            `<li><span class="t">${entry.stamp} left</span><br>${entry.text}</li>`,
        )
        .join("");
      emptyElement.style.display = "none";
    },
    reset() {
      entries.length = 0;
      listElement.innerHTML = "";
      emptyElement.style.display = "";
    },
  };
}
