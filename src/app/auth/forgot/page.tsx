import ForgotForm from "./ForgotForm";

export const metadata = { title: "Reset password | Universe (prototype)" };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function ForgotPage({ searchParams }: Props) {
  const { error } = await searchParams;
  return <ForgotForm invalidLink={error === "invalid_link"} />;
}
