import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { selectSessionVersion } from "../features/auth/authSelectors";
import { createQueryClient } from "./queryClient";

function SessionCache({ children }) {
  const [client] = useState(createQueryClient);
  useEffect(() => () => client.clear(), [client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export default function AppQueryProvider({ children }) {
  const version = useSelector(selectSessionVersion);
  return <SessionCache key={version}>{children}</SessionCache>;
}
