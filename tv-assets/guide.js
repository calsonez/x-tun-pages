function showTransfer() {
  if (location.hash === '#transfer') document.getElementById('transfer').open = true;
}
window.addEventListener('hashchange', showTransfer);
showTransfer();
