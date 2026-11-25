
import { useEffect, useState } from 'react';
import { useAuth } from "@/features/auth/hooks/useAuth";

const TRUSTCIRCLE_API_BASE_URL =
  import.meta.env.VITE_TRUSTCIRCLE_API_URL ||
  `http://${window.location.hostname}:8080`;




export default function CircleRequests() {
  const { accessToken, user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  async function handleAccept(requestId, trustCircleId) {
    console.log('Accepting request with ID:', requestId);
    // Implement the logic to accept the request here
    try{
      const response = await fetch(
        `${TRUSTCIRCLE_API_BASE_URL}/trustcircle/${trustCircleId}/accept`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ requestId })
        }
      );
      const result = await response.json();
      console.log('Request accepted:', result);
    }
    catch(err){
      console.error('Error accepting request:', err);
      setError(err.message);
    }
  }
  async function handleReject(requestId, trustCircleId) {
    console.log('Rejecting request with ID:', requestId, 'for trust circle with ID:', trustCircleId);
    try {
      const response = await fetch(
        `${TRUSTCIRCLE_API_BASE_URL}/trustcircle/${trustCircleId}/reject`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ requestId })
        }
      );
      const result = await response.json();
      console.log('Request rejected:', result);
    }catch(err){
      console.error('Error rejecting request:', err);
      setError(err.message);
    }
    // Implement the logic to reject the request here
  }
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `${TRUSTCIRCLE_API_BASE_URL}/trustcircle/requests/${user.id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const body = await response.json();

        console.log('Requests fetched:', body);

        if (!response.ok) {
          throw new Error(body.message || 'Failed to fetch requests');
        }

        setRequests(body.data || []);

      } catch (err) {
        console.error('Error fetching requests:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (accessToken && user?.id) {
      fetchRequests();
    }
  }, [accessToken, user?.id]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Circle Requests</h2>

      {loading && <p>Loading requests...</p>}

      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <p className="text-gray-500">No pending requests.</p>
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="space-y-3">
          {requests.map((request) => (
            <div
              key={request.id}
              className="border rounded-lg p-4 flex justify-between items-center"
            >
              <div>
                <h3 className="font-semibold">
                  {request.circle.name}
                </h3>

                <p className="text-sm text-gray-500">
                  User ID: {request.userId}
                </p>

                <p className="text-sm text-gray-500">
                  Requested at: {new Date(request.requestedAt).toLocaleString()}
                </p>

                <p className="text-sm mt-1">
                  Status: {request.status}
                </p>
              </div>

              <span className="text-yellow-600 font-medium">
                {request.status}
              </span>
              <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                onClick={() => handleAccept(request.id, request.circleId)}
              >
                Accept
              </button>
              <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                onClick={() => handleReject(request.id, request.circleId)}
              >
                reject
              </button>
            </div>
            
          ))}
        </div>
      )}
    </div>
  );
}
