'use client';

import { environmentManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";

let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
    if (environmentManager.isServer()) { //서버 프로세스의 모듈 인스턴스 단위
        return new QueryClient()
    }
    if (!browserQueryClient) browserQueryClient = new QueryClient()
    return browserQueryClient
}

export default function Providers({ children }: { children: ReactNode }) {
    const queryClient = getQueryClient()
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
