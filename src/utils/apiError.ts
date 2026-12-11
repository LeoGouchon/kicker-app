import axios from 'axios';

// Before the backend ships a route, it answers 401 to an anonymous user and 404 to a logged-in one;
// 404 also covers an unknown resource
export const isMissingResourceError = (error: unknown): boolean =>
    axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 404);
