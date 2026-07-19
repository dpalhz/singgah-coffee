"use client";

import { createContext, useContext, useMemo } from "react";

const AdminPermissionContext = createContext<string[]>([]);

export function AdminAccessProvider({
  children,
  permissionKeys,
}: {
  children: React.ReactNode;
  permissionKeys: string[];
}) {
  const value = useMemo(() => permissionKeys, [permissionKeys]);

  return (
    <AdminPermissionContext.Provider value={value}>{children}</AdminPermissionContext.Provider>
  );
}

export function useAdminPermissionKeys() {
  return useContext(AdminPermissionContext);
}
