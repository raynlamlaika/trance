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

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { ProfileInformationForm } from "./ProfileHelper";

function hashmapHandeler(date) {
  console.log("Heatmap cell clicked:", date);
}


export function Heatmap({ interactive = true }) {
  const year = new Date().getFullYear();
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cells = Array.from({
    length: Math.round((endDate - startDate) / 86400000) + 1,
  });
  const LEVELS = [
    "bg-neutral-800", // 0 = empty
    "bg-blue-900",
    "bg-blue-700",
    "bg-blue-500",
    "bg-blue-400",
  ];
  function getLevel(value, max) {
    if (!value) return 0;
    return Math.min(4, Math.ceil((value / max) * 4));
  }
  const data = { 10: 5, 11: 20, 40: 80, 41: 150, 120: 300 };
  const max = Math.max(...Object.values(data));

  const getDateFromIndex = (index) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + index);
    return d.toISOString().slice(0, 10);
  };

  const isTodayOrFuture = (index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    return date >= today;
  };

  const [selectedDate, setSelectedDate] = useState(null);

  const handleCellClick = (index) => {
    const clickedDate = getDateFromIndex(index);
    hashmapHandeler(clickedDate);
    setSelectedDate(clickedDate);
  };

  return (
    <div className="w-full overflow-x-auto rounded-2xlbg-black p-4 ronded-lg">
      <div className="flex items-center justify-center ">
      </div>
      {/* pint the months jan  -> dec */}
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
        {cells.map((_, i) => {
          const cell = (
            <div
              className={`h-3 w-3 rounded-sm ${
                isTodayOrFuture(i)
                  ? "bg-muted-foreground/20"
                  : LEVELS[getLevel(data[i], max)]
              }`}
            />
          );

          return interactive ? (
            <button
              type="button"
              key={i}
              onClick={() => handleCellClick(i)}
              aria-label={`Activity on ${getDateFromIndex(i)}`}
              title={getDateFromIndex(i)}
              className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              {cell}
            </button>
          ) : (
            <div key={i} title={getDateFromIndex(i)}>
              {cell}
            </div>
          );
        })}
      </div>
      {interactive && selectedDate && (
        <Card className="mt-4 w-full max-w-sm">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Selected date</p>
            <p className="text-lg font-medium text-white">{selectedDate}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function DailyActivity() {
  return (
    <div className="flex flex-col gap-4 ">
      <div className="grid grid-cols-365 gap-48">
        <Heatmap />
      </div>
    </div>
  );
}
export default function Profile() {
  const { auth } = useAuth();
  const user = auth?.user;
  const [open, setOpen] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const handleChangingInfo = () => {
    setOpen(true);
  };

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
          {user?.role === "admin" && (
          <button
            type="button"
            onClick={() => setIsFrozen(!isFrozen)}
            className={`rounded-lg px-4 py-2 text-white transition-colors duration-200 ${
              isFrozen
                ? "bg-blue-500 hover:bg-blue-600"
                : "bg-red-500 hover:bg-red-600"
            }`}
          >
            {isFrozen ? "Unfreeze Profile" : "Freeze Profile"}
          </button>
        )}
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
        <CardContent className="grid w-full grid-cols-2 p-0 grid-cols-2 lg:grid-cols-4 text-lg font-medium text-white">
          <div className="flex  flex-col items-center justify-center border-b border-r p-4 text-center  sm:border-r">
            rayn lamlaika
            <p className="text-sm text-muted-foreground">
              here is small desciption at the bottom of the text
            </p>
          </div>

          <div className="flex  flex-col items-center justify-center border-b border-r p-4 text-center sm:border-r sm:border-b">
            qeve erv er
            <p className="text-sm text-muted-foreground">
              here is small desciption at the bottom of the text
            </p>
          </div>

          <div className="flex flex-col items-center justify-center border-b p-4 border-x text-center sm:border-r sm:border-b-0">
            make 10k/h
            <p className="text-sm text-muted-foreground">
              here is small desciption at the bottom of the text
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-4 text-center">
            next surf
            <p className="text-sm text-muted-foreground">
              here is small desciption at the bottom of the text
            </p>
          </div>
        </CardContent>
      </Card>
      <Card className="mt-4 w-full p-12">
        <CardContent>
          <h3 className="text-lg font-medium">Additional Information</h3>
          <p className="text-muted-foreground">
            This is where we have to add more details about the user.
          </p>
        </CardContent>
      </Card>

      <div className="w-full shadow-none border-0">
        <div className="flex items-center justify-center rounded-lg pt-6 py-3">  
          <div className="text-2xl font-bold pt-6 px-6 text-white">
            Daily Activity
          </div>
        </div>

        <div className="w-full shadow-none border-0">
          <div className="flex items-center justify-center rounded-lg ">
          <DailyActivity />
          </div>
        </div>
      </div>
    </>
  );
}