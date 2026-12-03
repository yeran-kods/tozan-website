// Client-side access gate. It only keeps casual visitors out; it is not real security.
if (localStorage.getItem('tozanAccessGranted') !== 'true') {
  location.replace('/login.html?redirect=' + encodeURIComponent(location.pathname + location.search + location.hash));
}
