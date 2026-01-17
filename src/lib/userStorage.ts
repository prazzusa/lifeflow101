export const getUserScopedKey = (key: string, userId?: string | null) => {
  if (!userId) return null;
  return `${key}:${userId}`;
};

export const getUserScopedItem = (key: string, userId?: string | null) => {
  if (!userId) return null;
  return localStorage.getItem(`${key}:${userId}`);
};

export const setUserScopedItem = (key: string, userId: string | null | undefined, value: string) => {
  if (!userId) return false;
  localStorage.setItem(`${key}:${userId}`, value);
  return true;
};

export const removeUserScopedItem = (key: string, userId?: string | null) => {
  if (!userId) return;
  localStorage.removeItem(`${key}:${userId}`);
};
