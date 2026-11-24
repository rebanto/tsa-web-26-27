import { useAccount } from "./use-account";
import { Avatar } from "./Avatar";

export function ProfileLink() {
  const { user, profile } = useAccount();
  return <a className="learner-profile-link" href="/profile/" aria-label={user ? `${profile.displayName}, your profile` : "Your profile and account"} title="Your profile">
    <Avatar variant={profile.avatar} small />
    <span className="learner-profile-link__label">{user ? profile.displayName : "Profile"}</span>
  </a>;
}
