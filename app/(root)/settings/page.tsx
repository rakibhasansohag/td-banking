import { redirect } from "next/navigation";
import HeaderBox from "@/components/HeaderBox";
import ProfileForm from "@/components/ProfileForm";
import ThemePicker from "@/components/ThemePicker";
import { getLoggedInUser } from "@/lib/actions/auth.actions";

export default async function Settings() {
  const user = await getLoggedInUser();
  if (!user) redirect("/sign-in");
  return (
    <section className="transactions">
      <HeaderBox title="Settings" subtext="Manage your profile and appearance." />
      <ProfileForm name={user.name} email={user.email} preview={user.preview} />
      <ThemePicker />
    </section>
  );
}
