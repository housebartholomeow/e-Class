// src/api.ts
const API_URL = 'http://localhost:3000/api';

export const registerUser = async (data: any) => {
    const response = await fetch(`${API_URL}/createUser`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to register');
    return result;
};

export const loginUser = async (data: any) => {
    const response = await fetch(`${API_URL}/loginUser`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to login');
    return result;
};