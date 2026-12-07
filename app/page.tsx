import { Suspense } from "react";
import HomeClient from "./home-client";
import AuthButton, { AuthButtonFallback } from "./_components/auth-button";

export default function Page() {
  return (
    <HomeClient
      authSlot={
        <Suspense fallback={<AuthButtonFallback />}>
          <AuthButton />
        </Suspense>
      }
    />
  );
}