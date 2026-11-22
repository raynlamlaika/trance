import { useEffect, useState } from 'react';
// import { useAuth } from '../../context/AuthContext';
import { useAuth } from "@/features/auth/hooks/useAuth";
const TRUSTCIRCLE_API_BASE_URL =
  import.meta.env.VITE_TRUSTCIRCLE_API_URL ||
  `http://${window.location.hostname}:8080`;

export default function CircleRequests() {
  const { accessToken, user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${TRUSTCIRCLE_API_BASE_URL}/trustcircle/requests/${user.id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        const body = await response.text();

        console.log('HTTP STATUS:', response.status);
        console.log('RESPONSE BODY:', body);
        if (!response.ok) {
          throw new Error('Failed to fetch requests');
        }

        const data = await response.json();

        console.log('Requests fetched:', data);
        setRequests(data);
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
    <div>
      <h2>Circle Requests</h2>

      {loading && <p>Loading requests...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <pre>{JSON.stringify(requests, null, 2)}</pre>
      )}
    </div>
  );
}