
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card';
import Spinner from '../components/ui/Spinner';

const AdminLogin: React.FC = () => {
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(password);
  };

  return (
    <Card className="w-full max-w-md rounded-3xl shadow-2xl">
      <CardHeader>
        <CardTitle className="text-3xl font-bold tracking-tight">Admin Login</CardTitle>
        <CardDescription className="text-base">Enter the password to access the dashboard.</CardDescription>
      </CardHeader>
      <form onSubmit={handleLogin}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="password" className="font-semibold text-zinc-700">Password</label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-sm font-medium text-red-500">{error}</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full !py-3 !text-lg !font-bold" disabled={loading}>
            {loading ? <Spinner size="sm" color="border-white" /> : 'Login'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default AdminLogin;