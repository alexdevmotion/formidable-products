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

// Clerk appearance mapped to the site's palette (styles.css :root values).
const APPEARANCE = `
  var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var appearance = {
    variables: dark ? {
      colorBackground: '#161d27',
      colorText: '#f2f0ea',
      colorTextSecondary: '#9aa5b1',
      colorInputBackground: '#0f151d',
      colorInputText: '#f2f0ea',
      colorNeutral: '#f2f0ea',
      colorPrimary: '#e8a13f',
      colorTextOnPrimaryBackground: '#241503',
      colorShimmer: 'rgba(255,255,255,0.08)',
      borderRadius: '14px'
    } : {
      colorBackground: '#ffffff',
      colorText: '#141b22',
      colorTextSecondary: '#5b6773',
      colorPrimary: '#b06f10',
      colorTextOnPrimaryBackground: '#ffffff',
      borderRadius: '14px'
    }
  };
`;

export function SignInPage() {
  return (
    <section class="auth-hero">
      <div id="clerk-sign-in"></div>
      <OnClerkReady
        run={`
          if (Clerk.user) { location.href = '/board'; return; }
          ${APPEARANCE}
          Clerk.mountSignIn(document.getElementById('clerk-sign-in'), {
            appearance: appearance,
            forceRedirectUrl: '/board',
            signUpForceRedirectUrl: '/board',
          });
        `}
      />
    </section>
  );
}

export function SignOutPage() {
  return (
    <section class="hero">
      <p class="lede">Signing out…</p>
      <OnClerkReady run={`await Clerk.signOut(); location.href = '/';`} />
    </section>
  );
}
