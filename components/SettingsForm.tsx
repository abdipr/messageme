
import React, { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { updateSettings } from '../services/api';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import Spinner from './ui/Spinner';

interface SettingsFormProps {
  onSettingsSaved: () => void;
}

const SettingsForm: React.FC<SettingsFormProps> = ({ onSettingsSaved }) => {
  const { settings, refetchSettings } = useSettings();
  const [formData, setFormData] = useState(settings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await updateSettings(formData);
      setSuccess('Settings saved successfully!');
      refetchSettings(); // Refetch settings globally
      onSettingsSaved(); // Callback to parent
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };
  
  const formFields = [
    { name: 'profile_name', label: 'Profile Name', type: 'text' },
    { name: 'profile_bio', label: 'Profile Bio', type: 'textarea' },
    { name: 'profile_picture', label: 'Profile Picture URL', type: 'text' },
    { name: 'password', label: 'Admin Password', type: 'password' },
    { name: 'color_primary', label: 'Primary Color', type: 'color' },
    { name: 'color_secondary', label: 'Secondary Color', type: 'color' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formFields.map(field => (
        <div key={field.name} className="space-y-2">
          <label htmlFor={field.name} className="font-semibold text-zinc-700 text-sm">{field.label}</label>
          {field.type === 'textarea' ? (
             <Textarea
              id={field.name}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={handleChange}
              rows={3}
            />
          ) : (
             <Input
              id={field.name}
              name={field.name}
              type={field.type}
              value={formData[field.name] || ''}
              onChange={handleChange}
              className={field.type === 'color' ? 'p-1 h-12 w-full cursor-pointer' : ''}
            />
          )}
        </div>
      ))}
      {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
      {success && <p className="text-green-500 text-sm font-medium">{success}</p>}
      <Button type="submit" disabled={loading} className="w-full !py-2.5 !font-bold">
        {loading ? <Spinner size="sm" color="border-white" /> : 'Save Settings'}
      </Button>
    </form>
  );
};

export default SettingsForm;