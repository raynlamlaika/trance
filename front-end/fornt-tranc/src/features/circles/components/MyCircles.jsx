import React from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { LetterText } from "lucide-react";


export default function MyCircles() {
  
  const { user } = useAuth();
  console.log(`user name is ${user.username} and email is ${user.email}`);
  const MapOfTables = fetch(`http://localhost:3000/api/circles/user/${user.username}`)
    .then((response) => response.json())
    .then((data) => {
      console.log("Fetched data:", data);
      return data;
    })
    .catch((error) => {
      console.error("Error fetching data:", error);
      return [];
    });
  // take user and fetch from backend for there active circles and display them in a list with a link to the circle page
  
  return (
    <>
      <div className="p-8 text-white">
        <h1 className="text-2xl font-bold mb-4">My Circles</h1>
        {/* here is loop out all of the circles that user created or joind to */}
        <div>

        </div>
      </div>
    </>
  );
}