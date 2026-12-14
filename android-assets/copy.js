const copy = document.getElementById('copy');
const digest = document.getElementById('digest');
const label = copy.textContent;
let reset;
copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(digest.textContent);
    copy.textContent = copy.dataset.done;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(digest);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = copy.dataset.manual;
  }
  clearTimeout(reset);
  reset = setTimeout(() => { copy.textContent = label; }, 3500);
});
