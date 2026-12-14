import { safeNextPath } from "@/lib/url";
import SignInForm from "./SignInForm";

export const metadata = { title: "Sign in | Universe (prototype)" };

type Props = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function SignInPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  return (
    <SignInForm
      nextPath={safeNextPath(next, "/profile")}
      invalidLink={error === "invalid_link"}
    />
  );
}
