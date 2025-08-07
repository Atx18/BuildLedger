'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { ApplicationPayload } from '@/types/ApplicationKit';
import { ApplicationFormComponent } from '../components/ApplicationFormComponent';

export default function ApplicationFormLoader() {
//   const router = useRouter();
  const { formId } = useParams();
  const [draftData, setDraftData] = useState<ApplicationPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch draft form data
  const fetchDraftData = useCallback(async () => {

    console.log(formId, 'formId from params');
    if (!formId) {
      setError('Missing formId in route');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/application-form?id=${formId}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch draft: ${res.statusText}`);
      }
      const data = await res.json();
      setDraftData(data?.data); // Make sure the API returns data in { data: ApplicationPayload }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [formId]);

  useEffect(() => {
    fetchDraftData();
  }, [fetchDraftData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Loading form...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600">
        Error: {error}
      </div>
    );
  }

  // Renders original form with draft data
  return <ApplicationFormComponent draftApplication={draftData} />;
}
