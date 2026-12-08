import { Button } from "@/components/ui/button";
// import { Switch } from "@/components/ui/switch"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { useRef, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_API_BASE_URL } from "@/lib/api";


const profileInfoSchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters long"),
  email: z.union([
    z.string().trim().email("Invalid email address"),
    z.literal(""),
  ]).optional().default(""),
  phone: z.union([
    z.string().trim().max(15, "Phone number must be at most 15 digits long").regex(/^\+?[1-9]\d{0,14}$/, "Invalid phone number"),
    z.literal(""),
  ]).optional().default(""),
  bio: z.string().trim().max(200, "Bio must be at most 200 characters long").optional().default(""),
  next_surf: z.string().trim().max(200, "Next Surf must be at most 200 characters long").optional().default(""),
});


async function putInformation({ info, accessToken, setAccessToken, setAuth, setOpen })
{
  const result = profileInfoSchema.safeParse(info);
  if (!result.success) {
    toast.error(result.error.issues[0]?.message || "Please check your form");
    return;
  }

  const payload = {
    username: result.data.username,
    ...(result.data.email && { email: result.data.email }),
    phone: result.data.phone ?? "",
    bio: result.data.bio ?? "",
    next_surf: result.data.next_surf ?? "",
  };

  try {
    const updateProfile = (token) => fetch(`${AUTH_API_BASE_URL}/auth/users/me`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    let token = accessToken;
    let response = token ? await updateProfile(token) : null;

    if (!response || response.status === 401) {
      const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!refreshResponse.ok) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const refreshData = await refreshResponse.json();
      token = refreshData.accessToken;
      setAccessToken(token);
      response = await updateProfile(token);
    }

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(errorBody?.message || "Failed to update information");
    }

    const updatedUser = await response.json();
    setAuth((prev) => ({
      ...prev,
      user: {
        ...(prev?.user ?? {}),
        ...updatedUser,
      },
    }));
    toast.success("Information updated successfully!");
    setOpen?.(false);
  } catch (error) {
    console.error("Error updating information:", error);
    toast.error(error.message || "Failed to update information. Please try again.");
  }
}

export function ProfileInformationForm({ setOpen }) {
  const { auth, setAccessToken, setAuth } = useAuth();
  const [info, setInfo] = useState({
    username: auth?.user?.username ?? "",
    email: auth?.user?.email ?? "",
    phone: auth?.user?.phone ?? "",
    bio: auth?.user?.bio ?? "",
    next_surf: auth?.user?.next_surf ?? "",
  });

  return (
    <>
      <PutInformation info={info} setInfo={setInfo} />
      <ConfirmInformation
        info={info}
        setInfo={setInfo}
        accessToken={auth?.accessToken}
        setAccessToken={setAccessToken}
        setAuth={setAuth}
        setOpen={setOpen}
      />
    </>
  );
}

export function PutInformation({ info, setInfo }) {
  const { auth, setAuth, setAccessToken } = useAuth();
  const fileInputRef = useRef(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Avatar images must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);
    setIsUploadingAvatar(true);

    try {
      const upload = (token) => fetch(`${AUTH_API_BASE_URL}/auth/users/me/avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
        body: formData,
      });

      let token = auth?.accessToken;
      let response = token ? await upload(token) : null;

      if (!response || response.status === 401) {
        const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (!refreshResponse.ok) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const refreshData = await refreshResponse.json();
        token = refreshData.accessToken;
        setAccessToken(token);
        response = await upload(token);
      }

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.message || "Failed to upload profile picture.");
      }

      const updatedUser = await response.json();
      setAuth((previous) => ({
        ...previous,
        user: { ...(previous?.user ?? {}), ...updatedUser },
      }));
      toast.success("Profile picture updated.");
    } catch (error) {
      toast.error(error.message || "Failed to upload profile picture.");
    } finally {
      setIsUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };
  const initials = (info.username || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className="w-full h-full border-none text-lg">
      <CardContent className="flex flex-col gap-4 p-6 bg-muted-foreground/5 rounded-lg">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
        
          <div className="flex flex-col items-center justify-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
              disabled={isUploadingAvatar}
            />
            <button
              type="button"
              onClick={handleClick}
              className="rounded-full cursor-pointer"
              aria-label="Change profile picture"
            >
              <Avatar className="m-1 h-20 w-20 p-0 sm:h-24 sm:w-24 lg:h-40 lg:w-40">
                <AvatarImage
                  src={auth?.user?.avatar_url || undefined}
                  alt={`${info.username || "User"}'s profile picture`}
                />
                <AvatarFallback className="text-3xl">{initials}</AvatarFallback>
              </Avatar>
            </button>
          </div>
          <div className="flex flex-col gap-3 items-start justify-start w-full sm:w-2/3">
            <div className="w-full space-y-2">
              <label htmlFor="username" className="text-slate-300">Username</label>
              <Input
                id="username"
                name="username"
                type="text"
                value={info.username}
                onChange={(e) => setInfo({ ...info, username: e.target.value })}
                placeholder="alexxx123"
                className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="w-full space-y-2">
              <label htmlFor="email" className="text-slate-300">Email</label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={info.email}
                onChange={(e) => setInfo({ ...info, email: e.target.value })}
                placeholder="ma*****i@gmail.com"
                className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="w-full space-y-2">
              <label htmlFor="phone" className="text-slate-300">Phone</label>
              <Input
                id="phone"
                name="phone"
                value={info.phone}
                onChange={(e) => setInfo({ ...info, phone: e.target.value })}
                type="tel"
                placeholder="+1 (555) 123-4567"
                className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
              />
          </div>
        </div>
      </div>
      <div>
        activate the tow factor authentication
          {/* <Switch /> */}
      </div>
      </CardContent>
    </Card>

  );
}


export function ConfirmInformation({ info, setInfo, accessToken, setAccessToken, setAuth, setOpen }) {
  return (
    <Card className="w-full  border-none text-lg">
      <CardContent className="flex flex-col gap-4 p-6 bg-muted-foreground/5 rounded-lg">
        <div className="space-y-2">
          <label htmlFor="Bio" className="text-slate-300">Bio</label>
          <Input
            id="Bio"
            name="Bio"
            type="text"
            value={info.bio}
            onChange={(e) => setInfo({ ...info, bio: e.target.value })}
            placeholder="Tell us about yourself..."
            className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="next thing" className="text-slate-300">next thing</label>
          <Input
            id="next thing"
            name="next thing"
            type="text"
            value={info.next_surf}
            onChange={(e) => setInfo({ ...info, next_surf: e.target.value })}
            placeholder="Tell us about yourself..."
            className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <div>
          <Button
            onClick={() => putInformation({ info, accessToken, setAccessToken, setAuth, setOpen })}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Save Changes
          </Button>
          <Button
            onClick={() => putInformation({ info, accessToken, setAccessToken, setAuth, setOpen })}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 m-4 rounded-lg"
          >
            delete account
          </Button>
        </div>  
      </CardContent>
    </Card>
  );
}
