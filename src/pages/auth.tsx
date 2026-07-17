// In-app Clerk sign-in/sign-out via clerk-js. The hosted Account Portal is
// unusable for dev instances on a real domain (its home URL is a fixed
// lcl.dev placeholder), so the session is established on our own origin.

function frontendApiFrom(publishableKey: string): string {
  try {
    return atob(publishableKey.split('_')[2] ?? '').replace(/\$$/, '');
  } catch {
    return '';
  }
}

function ClerkScript(props: { publishableKey: string; onReady: string }) {
  const fapi = frontendApiFrom(props.publishableKey);
  return (
    <>
      <script
        async
        crossorigin="anonymous"
        data-clerk-publishable-key={props.publishableKey}
        src={`https://${fapi}/npm/@clerk/clerk-js@5/dist/clerk.browser.js`}
      ></script>
      <script
        dangerouslySetInnerHTML={{
          __html: `window.addEventListener('load', async () => { await Clerk.load(); ${props.onReady} });`,
        }}
      ></script>
    </>
  );
}

export function SignInPage(props: { publishableKey: string }) {
  return (
    <section class="hero auth-hero">
      <div id="clerk-sign-in"></div>
      <ClerkScript
        publishableKey={props.publishableKey}
        onReady={`
          if (Clerk.user) { location.href = '/'; return; }
          Clerk.mountSignIn(document.getElementById('clerk-sign-in'), { forceRedirectUrl: '/', signUpForceRedirectUrl: '/' });
        `}
      />
    </section>
  );
}

export function SignOutPage(props: { publishableKey: string }) {
  return (
    <section class="hero">
      <p class="lede">Signing out…</p>
      <ClerkScript
        publishableKey={props.publishableKey}
        onReady={`await Clerk.signOut(); location.href = '/welcome';`}
      />
    </section>
  );
}
