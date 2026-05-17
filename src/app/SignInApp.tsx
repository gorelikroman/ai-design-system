import React, { useState } from 'react';
import { MainButton, MainInput } from './components/design-kit';

const logoSrc = 'https://www.figma.com/api/mcp/asset/17f9e191-4afe-4767-93ff-1684cd1b1545';

const eyeIcon = `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.5 12C3.9 7.5 8.2 4.5 12 4.5C15.8 4.5 20.1 7.5 21.5 12C20.1 16.5 15.8 19.5 12 19.5C8.2 19.5 3.9 16.5 2.5 12Z" stroke="currentColor" stroke-width="1.75"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.75"/>
  </svg>
`)}`;

const screenStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: 'var(--mapped-surface-background)',
};

const shellStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '375px',
  minHeight: '100vh',
  margin: '0 auto',
  padding: 'var(--size-gap-48) var(--size-gap-24) var(--size-gap-24)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--size-gap-36)',
};

const heroStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--size-gap-24)',
};

const titleBlockStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--size-gap-8)',
  textAlign: 'center',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontFamily: 'var(--typo-header-h4-family)',
  fontSize: 'var(--typo-header-h4-size)',
  fontWeight: 'var(--typo-header-h4-weight)',
  lineHeight: 'var(--typo-header-h4-line)',
  letterSpacing: 'var(--typo-header-h4-track)',
  backgroundImage: 'linear-gradient(to right, var(--brand-green-dark-500), var(--brand-green-light-500))',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const subtitleStyle: React.CSSProperties = {
  margin: 0,
  color: 'var(--mapped-text-primary)',
  fontFamily: 'var(--typo-title-md-regular-family)',
  fontSize: 'var(--typo-title-md-regular-size)',
  fontWeight: 'var(--typo-title-md-regular-weight)',
  lineHeight: 'var(--typo-title-md-regular-line)',
  letterSpacing: 'var(--typo-title-md-regular-track)',
};

const socialButtonStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 'var(--size-gap-64)',
  padding: 'var(--size-gap-16) var(--size-gap-20)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--size-gap-12)',
  border: '1px solid var(--mapped-border-subtle)',
  borderRadius: 'var(--size-radius-l)',
  background: 'var(--mapped-surface-card)',
  boxShadow: '0 20px 48px var(--brand-neutral-o17-10), 0 -10px 18px var(--brand-neutral-o0-10)',
  color: 'var(--mapped-text-primary)',
  fontFamily: 'var(--font-family-primary)',
  fontSize: 'var(--typo-title-md-regular-size)',
  fontWeight: 'var(--typo-title-md-regular-weight)',
  lineHeight: 'var(--typo-title-md-regular-line)',
  letterSpacing: 'var(--typo-title-md-regular-track)',
  cursor: 'pointer',
};

const dividerStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--size-gap-6)',
  color: 'var(--mapped-text-tertiary)',
};

const dividerLineStyle: React.CSSProperties = {
  flex: 1,
  height: '1px',
  background: 'var(--mapped-border-subtle)',
};

const dividerTextStyle: React.CSSProperties = {
  margin: 0,
  fontFamily: 'var(--typo-auxiliary-sm-regular-family)',
  fontSize: 'var(--typo-auxiliary-sm-regular-size)',
  fontWeight: 'var(--typo-auxiliary-sm-regular-weight)',
  lineHeight: 'var(--typo-auxiliary-sm-regular-line)',
  letterSpacing: 'var(--typo-auxiliary-sm-regular-track)',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};

const fieldsStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--size-gap-16)',
};

const fieldWrapperStyle: React.CSSProperties = {
  width: '100%',
};

const forgotPasswordStyle: React.CSSProperties = {
  alignSelf: 'center',
  border: 'none',
  background: 'transparent',
  padding: 0,
  color: 'var(--mapped-text-tertiary)',
  fontFamily: 'var(--font-family-primary)',
  fontSize: 'var(--typo-auxiliary-sm-regular-size)',
  fontWeight: 'var(--typo-auxiliary-sm-regular-weight)',
  lineHeight: 'var(--typo-auxiliary-sm-regular-line)',
  letterSpacing: 'var(--typo-auxiliary-sm-regular-track)',
  textDecoration: 'underline',
  cursor: 'pointer',
};

const loginButtonWrapperStyle: React.CSSProperties = {
  width: '100%',
};

const accountTextStyle: React.CSSProperties = {
  margin: 0,
  width: '100%',
  textAlign: 'center',
  color: 'var(--brand-neutral-1700)',
  fontFamily: 'var(--font-family-primary)',
  fontSize: '14px',
  lineHeight: '1.3',
};

const accountLinkStyle: React.CSSProperties = {
  color: 'transparent',
  backgroundImage: 'linear-gradient(to right, var(--brand-green-dark-500), var(--brand-green-light-500))',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  textDecoration: 'underline',
  fontWeight: 600,
};

function SignInApp() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div data-name="LoginPage @fill:mapped-surface-background" style={screenStyle}>
      <main data-name="LoginShell" style={shellStyle}>
        <section data-name="LoginHero" style={heroStyle}>
          <img src={logoSrc} alt="DoktorABC" width="175" height="28" />

          <div data-name="LoginTitleBlock" style={titleBlockStyle}>
            <h1 data-name="WelcomeTitle Title @text:mapped-text-primary" style={titleStyle}>
              Welcome back!
            </h1>
            <p data-name="WelcomeSubtitle Body @text:mapped-text-primary" style={subtitleStyle}>
              Sign in to your DoktorABC account
            </p>
          </div>
        </section>

        <section data-name="LoginForm" style={fieldsStyle} aria-label="Sign in form">
          <button
            type="button"
            data-name="GoogleButton @fill:mapped-surface-card @stroke:mapped-border-subtle"
            style={socialButtonStyle}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21.5 12.2273C21.5 11.4545 21.4318 10.7114 21.3068 10H12V14.2727H17.3068C17.0795 15.5 16.3864 16.5455 15.3409 17.2273V19.6818H18.5227C20.3864 17.9727 21.5 15.4545 21.5 12.2273Z" fill="var(--brand-blue-500)" />
              <path d="M12 22C14.725 22 17.0114 21.1136 18.5227 19.6818L15.3409 17.2273C14.4545 17.8182 13.3182 18.1591 12 18.1591C9.36818 18.1591 7.13636 16.4409 6.34091 14.1364H3.06818V16.6591C4.57045 19.6591 7.68182 22 12 22Z" fill="var(--brand-green-light-500)" />
              <path d="M6.34091 14.1364C6.13636 13.5455 6.02273 12.9136 6.02273 12.25C6.02273 11.5864 6.13636 10.9545 6.34091 10.3636V7.84091H3.06818C2.40909 9.15909 2 10.6318 2 12.25C2 13.8682 2.40909 15.3409 3.06818 16.6591L6.34091 14.1364Z" fill="var(--brand-orange-500)" />
              <path d="M12 6.34091C13.4773 6.34091 14.7955 6.85001 15.8333 7.84091L18.5909 5.09091C17.0068 3.61364 14.7205 2.5 12 2.5C7.68182 2.5 4.57045 4.84091 3.06818 7.84091L6.34091 10.3636C7.13636 8.05909 9.36818 6.34091 12 6.34091Z" fill="var(--brand-red-500)" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div data-name="Divider" style={dividerStyle} aria-hidden="true">
            <span style={dividerLineStyle} />
            <p style={dividerTextStyle}>OR CONTINUE WITH EMAIL</p>
            <span style={dividerLineStyle} />
          </div>

          <div data-name="EmailFields" style={fieldsStyle}>
            <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary" style={fieldWrapperStyle}>
              <MainInput inputId="login-email" label="Label" placeholder="Email" type="email" containerClassName="w-full" />
            </div>

            <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary" style={fieldWrapperStyle}>
              <MainInput
                inputId="login-password"
                label="Label"
                placeholder="Password"
                type={showPassword ? 'text' : 'password'}
                rightIcon={eyeIcon}
                onRightIconClick={() => setShowPassword((current) => !current)}
                containerClassName="w-full"
              />
            </div>
          </div>

          <button type="button" data-name="ForgotPasswordLink" style={forgotPasswordStyle}>
            Forgot Password?
          </button>

          <div data-name="LoginButton @fill:mapped-surface-primary @text:mapped-text-on-primary" style={loginButtonWrapperStyle}>
            <MainButton text="Login" style="solid" color="primary" className="w-full" onClick={() => undefined} />
          </div>

          <p data-name="SignupText" style={accountTextStyle}>
            <span>New to DoktorABC? </span>
            <a href="#" style={accountLinkStyle}>
              Create an account
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}

export default SignInApp;
