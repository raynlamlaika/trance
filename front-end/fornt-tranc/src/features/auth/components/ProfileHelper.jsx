import { Button } from "@/components/ui/button";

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

import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/hooks/useAuth";
const API_BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`;
// import { z } from "zod";
// const infoChanges = z.object({
//   username: z.string().min(1, "Username is required"),
//   email: z.string().email("Invalid email"),
//   phone: z.string().optional().regex(/^\+?[1-9]\d{0,14}$/, "Invalid phone number"),
//   Bio: z.string().optional(),
//   nextSurf: z.string().optional(),
// });

async function putInformation({ info, accessToken, setAccessToken }) {
    console.log("Information updated successfully!");
    console.log("this is the info colected from the user: ", info.username, info.email, info.phone, info.Bio, info.nextSurf);
    // if (!infoChanges.safeParse(info).success) {
    //     console.error("Invalid information:", infoChanges.safeParse(info).error);
    //     return;
    // }
    try {
      const updateProfile = (token) => fetch(`${API_BASE_URL}/auth/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(info),
      });

      let token = accessToken;
      let response = token ? await updateProfile(token) : null;

      if (!response || response.status === 401) {
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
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
        console.log("Information updated successfully!");
    }
    catch (error) {
        console.error("Error updating information:", error);
    }
}

export function ProfileInformationForm() {
  const { auth, setAccessToken } = useAuth();
  const [info, setInfo] = useState({
    username: "",
    email: "",
    phone: "",
    Bio: "",
    nextSurf: "",
  });

  return (
    <>
      <PutInformation info={info} setInfo={setInfo} />
      <ConfirmInformation
        info={info}
        setInfo={setInfo}
        accessToken={auth.accessToken}
        setAccessToken={setAccessToken}
      />
    </>
  );
}

export function PutInformation({ info, setInfo }) {
    
    const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      console.log("Selected image:", file);
      // Update the profile image here.
    }
  };
  const fileInputRef = useRef(null);
  const handleClick = () => {
    fileInputRef.current?.click();
  };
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
            />
            <button
              type="button"
              onClick={handleClick}
              className="rounded-full cursor-pointer"
              aria-label="Change profile picture"
            >
              <Avatar className="m-1 h-20 w-20 p-0 sm:h-24 sm:w-24 lg:h-40 lg:w-40">
                <AvatarImage src="rrr" alt="Profile picture" />
                <AvatarFallback className="text-3xl">RL</AvatarFallback>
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
      </CardContent>
    </Card>

  );
}


export function ConfirmInformation({ info, setInfo, accessToken, setAccessToken }) {
  return (
    <Card className="w-full  border-none text-lg">
      <CardContent className="flex flex-col gap-4 p-6 bg-muted-foreground/5 rounded-lg">
        <div className="space-y-2">
          <label htmlFor="Bio" className="text-slate-300">Bio</label>
          <Input
            id="Bio"
            name="Bio"
            type="text"
            value={info.Bio}
            onChange={(e) => setInfo({ ...info, Bio: e.target.value })}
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
            value={info.nextSurf}
            onChange={(e) => setInfo({ ...info, nextSurf: e.target.value })}
            placeholder="Tell us about yourself..."
            className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <div>
          <Button
            onClick={() => putInformation({ info, accessToken, setAccessToken })}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Save Changes
          </Button>
        </div>  
      </CardContent>
    </Card>
  );
}
