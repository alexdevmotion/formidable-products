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
  var dark = document.documentElement.dataset.theme !== 'light';
  var appearance = {
    variables: dark ? {
      colorBackground: '#0f0f1f',
      colorText: '#f0f0f5',
      colorTextSecondary: '#9090a0',
      colorInputBackground: '#0a0a1a',
      colorInputText: '#f0f0f5',
      colorNeutral: '#f0f0f5',
      colorPrimary: '#ffd900',
      colorTextOnPrimaryBackground: '#050510',
      colorShimmer: 'rgba(255,255,255,0.08)',
      borderRadius: '2px'
    } : {
      colorBackground: '#ffffff',
      colorText: '#0a0a0f',
      colorTextSecondary: '#3a3a45',
      colorPrimary: '#003399',
      colorTextOnPrimaryBackground: '#ffffff',
      borderRadius: '2px'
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
