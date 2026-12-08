import {
  Card,
  CardContent,
} from "@/components/ui/card";


import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import {
  Dialog,
  DialogContent,
  DialogHeader,
} from "@/components/ui/dialog";

import { useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { ProfileInformationForm } from "./ProfileHelper";

export default function Profile() {
  const { auth } = useAuth();
  const user = auth?.user;
  const [open, setOpen] = useState(false);
  const handleChangingInfo = () => {
    setOpen(true);
  };
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString()
    : "Not available";

  return (
    <>
      <div className="w-full shadow-none border-0">
        <div className="flex items-center justify-center rounded-lg p-6">   
        {/* Profile picture */}
          <div className="flex flex-col items-center justify-center gap-4">
            <Avatar className="h-40 w-40 items-center justify-center ">
            <AvatarImage
              src={user?.avatar_url || undefined}
              alt={`${user?.username || "User"}'s profile picture`}
            />
            <AvatarFallback className="text-4xl">
              {(user?.username || "U").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
              overlayClassName="bg-black/10 backdrop-blur-sm"
              className="w-[87vw] max-w-[87vw] sm:max-w-xl md:max-w-2xl lg:max-w-4xl xl:max-w-5xl max-h-[88vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex flex-col gap-4 bg-black p-4 sm:p-6"
            >
              <DialogHeader>

                <ProfileInformationForm setOpen={setOpen} />
              </DialogHeader>
            </DialogContent>
          </Dialog>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleChangingInfo}
                className="mt-auto self-center text-3xl font-medium text-white hover:text-foreground hover:text-blue-400 transition-colors duration-200"
              >
                {user?.username || "UsreName in valid"}
                <p className="text-lg text-muted-foreground">
                  {user?.email
                    ? `${user.email[0]}*******${user.email.substring(user.email.indexOf("@"))}`
                    : ""}
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
      <Card className="mx-auto mt-4 flex w-5/6 flex-col items-center justify-center">
        <CardContent className="grid w-full grid-cols-2 p-0 text-lg font-medium text-white lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center border-b border-r p-4 text-center">
            {memberSince}
            <p className="text-sm text-muted-foreground">Member since</p>
          </div>

          <div className="flex flex-col items-center justify-center border-b p-4 text-center lg:border-r">
            {user?.role || "Member"}
            <p className="text-sm text-muted-foreground">Account type</p>
          </div>

          <div className="flex flex-col items-center justify-center border-r p-4 text-center">
            {user?.email_verified ? "Verified" : "Not verified"}
            <p className="text-sm text-muted-foreground">Email</p>
          </div>

          <div className="flex flex-col items-center justify-center p-4 text-center">
            {user?.next_surf || "Not set"}
            <p className="text-sm text-muted-foreground">Next goal</p>
          </div>
        </CardContent>
      </Card>
      <Card className="mt-4 w-full p-12">
        <CardContent>
          <h3 className="text-lg font-medium">About you</h3>
          <p className="mt-3 whitespace-pre-wrap text-muted-foreground">
            {user?.bio || "Add a short bio to tell others about yourself."}
          </p>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Email address</dt>
              <dd className="break-all font-medium">{user?.email || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="font-medium">{user?.phone || "Not provided"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </>
  );
}