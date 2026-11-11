import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:3000`;

export function getPublicProfile(username) {
  return fetch(`${API_BASE_URL}/auth/users/${encodeURIComponent(username)}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    })
    .catch((error) => {
      console.error("Error fetching public profile:", error);
      throw error;
    });
}

export default function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getPublicProfile(username);
        setProfile(data);
      } catch (err) {
        setError(err.message || "Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  const fullName = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .join(" ");
  const initials = (fullName || profile.username || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-white/5 p-6 shadow-xl">
      <div className="flex items-center gap-4">
        <Avatar className="h-20 w-20">
          <AvatarImage
            src={profile.avatar || undefined}
            alt={`${profile.username}'s avatar`}
          />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-semibold">
            {fullName || profile.username}
          </h1>
          <p className="text-white/60">@{profile.username}</p>
        </div>
      </div>

      {profile.bio && <p className="mt-6 text-white/80">{profile.bio}</p>}

      <div className="mt-6 border-t border-white/10 pt-4">
        <p className="text-sm text-white/60">Email</p>
        <p>{profile.email || "Not provided"}</p>
      </div>
    </div>
  );
}