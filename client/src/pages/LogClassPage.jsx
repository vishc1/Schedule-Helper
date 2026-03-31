import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import api from '../api/client';
import ClassForm from '../components/ClassForm';

export default function LogClassPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(!!id);

  // Pre-fill date from query param (when opened from calendar "+")
  const preDate = searchParams.get('date');

  useEffect(() => {
    if (!id) {
      setInitial({ class_date: preDate || new Date().toISOString().split('T')[0] });
      return;
    }
    setFetchLoading(true);
    api.get(`/classes/${id}`)
      .then(setInitial)
      .catch((e) => { alert(e.message); navigate('/calendar'); })
      .finally(() => setFetchLoading(false));
  }, [id, preDate, navigate]);

  async function handleSubmit(data) {
    setLoading(true);
    try {
      if (id) {
        await api.put(`/classes/${id}`, data);
      } else {
        await api.post('/classes', data);
      }
      navigate('/calendar');
    } finally {
      setLoading(false);
    }
  }

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        Loading class data…
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="card p-6">
        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
          <BookOpen size={20} className="text-blue-600" />
          {id ? 'Edit Class' : 'Log a Class'}
        </h1>

        {initial && (
          <ClassForm
            initial={initial}
            onSubmit={handleSubmit}
            submitLabel={id ? 'Save Changes' : 'Log Class'}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
