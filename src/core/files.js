// Files the player keeps: handing one to the browser to download, and asking for one to open.

const TOO_BIG = 20e6; // bytes; a save is far smaller

/** Puts a file among the player's downloads. */
export function downloadText(name, text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' })); // a kind no browser opens instead
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

/** Asks for a file and hands over its text, or null when it cannot be read. Nothing happens when none is chosen. */
export function pickText(onText) {
  const input = document.createElement('input');
  input.type = 'file';
  input.hidden = true;
  input.addEventListener('cancel', () => input.remove());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    input.remove();
    if (file) onText(file.size > TOO_BIG ? null : await file.text().catch(() => null));
  });
  document.body.append(input); // Safari forgets one that is not on the page
  input.click();
}
