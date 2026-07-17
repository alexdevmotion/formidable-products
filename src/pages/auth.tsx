// In-app Clerk sign-in/sign-out. clerk-js itself is loaded by the Layout on
// every page (it keeps the short-lived session cookie refreshed); these pages
// only consume the `window.clerkReady` promise the Layout defines.

function OnClerkReady(props: { run: string }) {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: `window.clerkReady.then(async (Clerk) => { ${props.run} });` }}
    ></script>
  );
}

export function SignInPage() {
  return (
    <section class="hero auth-hero">
      <div id="clerk-sign-in"></div>
      <OnClerkReady
        run={`
          if (Clerk.user) { location.href = '/'; return; }
          Clerk.mountSignIn(document.getElementById('clerk-sign-in'), { forceRedirectUrl: '/', signUpForceRedirectUrl: '/' });
        `}
      />
    </section>
  );
}

export function SignOutPage() {
  return (
    <section class="hero">
      <p class="lede">Signing out…</p>
      <OnClerkReady run={`await Clerk.signOut(); location.href = '/welcome';`} />
    </section>
  );
}
