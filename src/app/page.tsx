"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
	const router = useRouter();

	useEffect(() => {
		router.replace("/match");
	}, [router]);

	return (
		<div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
			<main className="flex flex-col gap-8 row-start-2 items-center">
				<div className="flex items-center gap-2 text-sm text-gray-500">
					<span className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 dark:border-white"></span>
					Redirecting to Match page...
				</div>
			</main>
		</div>
	);
}
