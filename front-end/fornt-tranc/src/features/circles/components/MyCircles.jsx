



import React, { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TRUSTCIRCLE_API_BASE_URL =
  import.meta.env.VITE_TRUSTCIRCLE_API_URL ||
  `http://${window.location.hostname}:8080`;





function MyCircle({ circle, accessToken }) {
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [membersError, setMembersError] = useState(null);
  const [showMembers, setShowMembers] = useState(false);

  async function handleViewMembers() {
    // If already displayed, just hide the list
    if (showMembers) {
      setShowMembers(false);
      return;
    }

    try {
      setLoadingMembers(true);
      setMembersError(null);

      const response = await fetch(
        `${TRUSTCIRCLE_API_BASE_URL}/trustcircle/${circle.id}/members`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch members");
      }

      console.log(`Members of circle ${circle.id}:`, result.data);

      setMembers(result.data || []);
      setShowMembers(true);

    } catch (err) {
      console.error("Error fetching members:", err);
      setMembersError(err.message);
    } finally {
      setLoadingMembers(false);
    }
  }
  async function handleStartCycle(circleId, membersOrderd, members) {
    try {
      console.log("Starting cycle for circle:", circleId, membersOrderd, members);
      const response = await fetch(
        `${TRUSTCIRCLE_API_BASE_URL}/trustcircle/${circleId}/start`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            membersOrderd,   // e.g. [12, 7, 9] -> member ids in turn order
            members,         // e.g. [{ id: 12, userId: 3 }, ...]
            // cycle_time: cycleTime,
          }),
        }
      );

    // ...rest stays the same

      const responseText = await response.text();

      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("Server returned non-JSON response:", responseText);
        throw new Error(`Server error: HTTP ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to start cycle");
      }

      console.log("Cycle started successfully:", data);

    } catch (error) {
      console.error("Error starting cycle:", error.message);
    }
  }

  const membersOrderd = members.map(member => member.id); // Example order, you might want to customize this
  //  handleStartCycle(circleId, membersOrderd, members, cycleTime)
  // membersOrderd = members.map(member => member.id); // Example order, you might want to customize this


  return (
    <div className="flex flex-col items-center justify-center">
      <Card className="w-96 p-4 m-4">
        <CardHeader>
          <CardTitle>{circle.name}</CardTitle>

          <CardDescription>
            {circle.description || "No description available"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">

            <p className="text-sm text-gray-500">
              Circle ID: {circle.id}
            </p>

            <p className="text-sm text-gray-500">
              Members: {members.length}
            </p>

            <button
              onClick={handleViewMembers}
              disabled={loadingMembers}
              className="w-full bg-gray-700 hover:bg-gray-900 disabled:opacity-50 text-white font-bold py-2 px-4 rounded"
            >
              {loadingMembers
                ? "Loading members..."
                : showMembers
                  ? "Hide Members"
                  : "View Members"}
            </button>

            {membersError && (
              <p className="text-sm text-red-500">
                {membersError}
              </p>
            )}

            {showMembers && (
              <div className="border rounded-lg p-3 space-y-3">
                <h3 className="font-semibold">
                  Circle Members
                </h3>

                {members.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No members found.
                  </p>
                ) : (
                  members.map((member) => (
                    <div
                      key={member.id}
                      className="flex justify-between items-center border-b pb-2 last:border-0"
                    >
                      <div>
                        <p className="font-medium">
                          {member.user?.username || `User ${member.userId}`}
                        </p>

                        <p className="text-xs text-gray-500">
                          ID: {member.userId}
                        </p>
                      </div>

                      <span className="text-xs text-green-600 font-semibold">
                        {member.status || "ACTIVE"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <button
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                Go to Circle
              </button>

              <button
                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                //  handleStartCycle(circleId, membersOrderd, members, cycleTime
                onClick= {() => handleStartCycle(circle.id, membersOrderd, members)}
              >
                start Circle
              </button>
              <button
                className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                onClick= {() => handleStartCycle(circle.id)}
              >
                start cycle
              </button>
            </div>

          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function MyCircles() {
  const { accessToken } = useAuth();

  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMyCircles() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `${TRUSTCIRCLE_API_BASE_URL}/trustcircle/circles`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch circles");
        }

        console.log("My circles:", result);

        setCircles(result.data || []);

      } catch (err) {
        console.error("Error fetching circles:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (accessToken) {
      fetchMyCircles();
    }
  }, [accessToken]);

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-6">
        My Circles
      </h2>

      {loading && <p>Loading circles...</p>}

      {error && (
        <p className="text-red-500">{error}</p>
      )}

      {!loading && !error && circles.length === 0 && (
        <p className="text-gray-500">
          You haven't joined any circles yet.
        </p>
      )}

      {!loading && !error && circles.length > 0 && (
        <div className="flex flex-wrap">
          {circles.map((circle) => (
            <MyCircle
              key={circle.id}
              circle={circle}
              accessToken={accessToken}
            />
          ))}
        </div>
      )}
    </div>
  );
}
