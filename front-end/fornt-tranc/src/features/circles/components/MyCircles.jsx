import React from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { LetterText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";




function MyCircle({ name, description, id }) {
  return (
    <>
      <div className="flex flex-col items-center justify-center space-y-4">
        <Card className="w-96 p-4 m-8">
          <CardHeader>
            <CardTitle>{name}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 flex-col space-2 p-4 m-4">
              <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Go to Circle
              </button>
              <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                DELETE Circle
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default function MyCircles() {
  
  // const { user } = useAuth();
  // console.log(`user name is ${user.username} and email is ${user.email}`);
  // const MapOfTables = fetch(`http://localhost:3000/api/circles/user/${user.username}`)
  //   .then((response) => response.json())
  //   .then((data) => {
  //     console.log("Fetched data:", data);
  //     return data;
  //   })
  //   .catch((error) => {
  //     console.error("Error fetching data:", error);
  //     return [];
  //   });
  // take user and fetch from backend for there active circles and display them in a list with a link to the circle page
  
  return (
    <>
      <MyCircle
            name="hello first circle"
            description="This is the first circle"
            id={1}
          />
    </>
  );
}