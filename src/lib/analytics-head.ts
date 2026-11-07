// Keep these tags in parser order. React can hoist an async JSX script ahead of inline siblings.
export const advertiserSignInHandoff = `<script>
if (location.pathname.replace(/\\/$/, '') === '/advertise/dashboard' && location.hash) {
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (fragment.has('access_token')) {
    history.replaceState(history.state, '', location.pathname);
    window.sauceAdvertiserVerification = fetch('/api/advertisers/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_token: fragment.get('access_token'),
        refresh_token: fragment.get('refresh_token')
      })
    }).then(response => response.ok, () => false);
  }
}
</script>`;
