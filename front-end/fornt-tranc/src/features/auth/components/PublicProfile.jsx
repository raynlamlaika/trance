import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Heatmap } from "./Profile";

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

  const initials = (profile.username || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg p-6">
        <Avatar className="h-40 w-40 items-center justify-center">
          <AvatarImage
            src={profile.avatar || undefined}
            alt={`${profile.username}'s profile picture`}
          />
          <AvatarFallback className="text-4xl">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-3xl font-medium text-white">
            {profile.username}
          </h1>
          {profile.email && (
            <p className="text-lg text-muted-foreground">{profile.email}</p>
          )}
        </div>
      </div>

      <Card className="mx-auto mt-4 w-full">
        <CardContent className="grid w-full grid-cols-2 p-0 text-lg font-medium text-white lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center border-b border-r p-4 text-center">
            {profile.username}
            <p className="text-sm text-muted-foreground">Username</p>
          </div>
          <div className="flex flex-col items-center justify-center border-b p-4 text-center lg:border-r">
            {profile.email || "Not provided"}
            <p className="text-sm text-muted-foreground">Email</p>
          </div>
          <div className="flex flex-col items-center justify-center border-r p-4 text-center">
            {profile.bio || "No bio available"}
            <p className="text-sm text-muted-foreground">About</p>
          </div>
          <div className="flex flex-col items-center justify-center p-4 text-center">
            {profile.next_surf || "Not provided"}
            <p className="text-sm text-muted-foreground">Next surf</p>
          </div>
        </CardContent>
      </Card>

      <div className="w-full shadow-none border-0">
        <div className="flex items-center justify-center rounded-lg pt-6 py-3">
          <div className="text-2xl font-bold pt-6 px-6 text-white">
            Daily Activity
          </div>
        </div>
        <div className="w-full shadow-none border-0">
          <div className="flex items-center justify-center rounded-lg">
            <Heatmap interactive={false} />
          </div>
        </div>
      </div>
    </div>
  );
}