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
		<nav className="w-full bg-[#1a1a1a]/95 backdrop-blur-sm border-b border-[#333]">
			<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center h-16">
					<div className="flex items-center">
						<h1 className="text-xl font-bold text-white">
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
										? "bg-[#ABD405] text-[#121212]"
										: "text-gray-300 hover:text-white hover:bg-[#333]"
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
