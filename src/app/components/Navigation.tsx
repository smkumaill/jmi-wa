"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navigation() {
	const pathname = usePathname();

	const navItems = [
		{ href: "/match", label: "Match" },
		{ href: "/create-candidate", label: "Create Candidate" },
		{ href: "/create-job", label: "Create Job" },
	];

	return (
		<nav className="w-full bg-white/90 dark:bg-black/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
			<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center h-16">
					<div className="flex items-center">
						<h1 className="text-xl font-bold text-gray-900 dark:text-white">
							JMI Recruitment
						</h1>
					</div>
					<div className="flex space-x-8">
						{navItems.map((item) => (
							<Link
								key={item.href}
								href={item.href}
								className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
									pathname === item.href || (pathname === "/" && item.href === "/match")
										? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
										: "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800"
								}`}
							>
								{item.label}
							</Link>
						))}
					</div>
				</div>
			</div>
		</nav>
	);
}
