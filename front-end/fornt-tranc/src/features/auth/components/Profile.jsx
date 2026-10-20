import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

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

import { useRef, useState } from "react";

import { Input } from "@/components/ui/input";

export function PutInformation() {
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
    <Card className="w-full h-full border-none">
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
              <Avatar className="h-40 w-40 items-center justify-center m-1 p-3 ">
                <AvatarImage src="rrr" alt="Profile picture" />
                <AvatarFallback className="text-xl">RL</AvatarFallback>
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
                placeholder="ma*****i@gmail.com"
                className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="w-full space-y-2">
              <label htmlFor="phone" className="text-slate-300">Phone</label>
              <Input
                id="phone"
                name="phone"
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


function ConfirmInformation() {
  return (
    <Card className="w-full  border-none">
      <CardContent className="flex flex-col gap-4 p-6 bg-muted-foreground/5 rounded-lg">
        <div className="space-y-2">
          <label htmlFor="Bio" className="text-slate-300">Bio</label>
          <Input
            id="Bio"
            name="Bio"
            type="text"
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
            placeholder="Tell us about yourself..."
            className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <div>
          < Button 
            onClick={() => {
              console.log("Button clicked!");
            }} 
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Save Changes
          </Button>
        </div>  
      </CardContent>
    </Card>
  );
}

function hashmapHandeler(date) {
  console.log("Heatmap cell clicked:", date);
}


export function Heatmap() {
  const cells = Array.from({ length: 365 });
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

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - (cells.length - 1));

  const getDateFromIndex = (index) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + index);
    return d.toISOString().slice(0, 10);
  };

  const handleCellClick = (index) => {
    const clickedDate = getDateFromIndex(index);
    hashmapHandeler(clickedDate);
  };


  return (
    <div className="w-full overflow-x-auto rounded-2xlbg-black p-6 ronded-lg">
      <div className="flex items-center justify-center mb-4">
        <h2 className="text-2xl font-bold text-white">Daily Activity</h2>
      </div>
      {/* pint the months jan  -> dec */}
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
        {cells.map((_, i) => (
          <button
            type="button"
            key={i}
            onClick={() => handleCellClick(i)}
            aria-label={`Activity on ${getDateFromIndex(i)}`}
            title={getDateFromIndex(i)}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <div
              className={`w-3 h-3 rounded-sm ${LEVELS[getLevel(data[i], max)]}`}
            />
          </button>
        ))}
      </div>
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
  const fileInputRef = useRef(null);
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      console.log("Selected image:", file);
      // Update the profile image here.
    }
  };

  const [open, setOpen] = useState(false);
  const handleChangingInfo = () => {
    setOpen(true);
  };

  return (
    <>
      <Card className="w-full rounded-lg  shadow-none">
        <CardContent className="border-none flex items-center justify-center p-6 bg-muted-foreground/5 rounded-lg ">
          {/* Profile picture */}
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
            <Avatar className="h-32 w-32 items-center justify-center ">
              <AvatarImage src="rrr" alt="Profile picture" />
              <AvatarFallback className="text-xl">RL</AvatarFallback>
            </Avatar>
          </button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
              overlayClassName="bg-black/10 backdrop-blur-sm"
              className="w-[87vw] max-w-[87vw] sm:max-w-xl md:max-w-2xl lg:max-w-4xl xl:max-w-5xl max-h-[88vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex flex-col gap-4 bg-black p-4 sm:p-6"
            >
              <DialogHeader>
                <PutInformation />
                <ConfirmInformation />
              </DialogHeader>
            </DialogContent>
          </Dialog>

            <div className="flex m-4">
              <button
                type="button"
                onClick={handleChangingInfo}
                open={open}
                className="mt-auto self-center text-xl text-muted-foreground hover:text-foreground"
              >
                reftami makafild
                <p className="text-sm text-muted-foreground">
                  ma************i@gmail.com
                </p>
              </button>
            </div>
        </CardContent>
      </Card>
      <Card className="mt-4 w-full">
        <CardContent className="grid grid-cols-1 gap-0 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-b p-4 text-center sm:border-r lg:border-b-0">
            ranyn
          </div>

          <div className="border-b p-4 text-center lg:border-r lg:border-b-0">
            trovalidis
          </div>

          <div className="border-b p-4 text-center sm:border-r sm:border-b-0 lg:border-r">
            make 10k/h
          </div>

          <div className="p-4 text-center">
            next surf
          </div>
        </CardContent>
      </Card>
      <Card className="mt-4 w-full p-12">
        <CardContent>
          <h3 className="text-lg font-medium">Additional Information</h3>
          <p className="text-muted-foreground">
            This is where you can add more details about the user.
          </p>
        </CardContent>
      </Card>

      <Card className="mt-4 w-full  ">
        <CardContent>
          <DailyActivity />
        </CardContent>
      </Card>
    </>
  );
}