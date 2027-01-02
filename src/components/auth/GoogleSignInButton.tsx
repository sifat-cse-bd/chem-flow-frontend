"use client";

import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";

type GoogleSignInButtonProps = {
  onToken: (idToken: string) => void;
  onError: (message: string) => void;
  mode?: "signin" | "signup";
};

export default function GoogleSignInButton({
  onToken,
  onError,
  mode = "signin",
}: GoogleSignInButtonProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

  if (!clientId) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          disabled
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-app-border bg-app-surface text-xs font-medium text-app-text-muted opacity-60"
        >
          <span aria-hidden="true" className="font-semibold text-blue-500">
            G
          </span>
          {mode === "signup" ? "Sign up with Google" : "Continue with Google"}
        </button>
        <p className="text-center text-[10px] text-amber-700 dark:text-amber-300">
          Google is not configured. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID and the
          matching backend GOOGLE_CLIENT_ID.
        </p>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleOAuthProvider clientId={clientId}>
        <GoogleLogin
          onSuccess={(response) => {
            if (!response.credential) {
              onError("Google did not return an ID token. Please try again.");
              return;
            }
            onToken(response.credential);
          }}
          onError={() => onError("Google sign-in was cancelled or failed.")}
          theme="outline"
          size="large"
          shape="rectangular"
          text={mode === "signup" ? "signup_with" : "signin_with"}
          width="280"
        />
      </GoogleOAuthProvider>
    </div>
  );
}
