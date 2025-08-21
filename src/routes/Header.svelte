<script>
	let balance = "1500.00 USD";
	let user = "George chichua";
	let notifications = 1;

	let sportsCategories = [
		{ name: "Football", active: true, icon: "⚽" },
		{ name: "Basketball", active: false, icon: "🏀" },
		{ name: "Tennis", active: false, icon: "🎾" },
		{ name: "Volleyball", active: false, icon: "🏐" },
	];
</script>

<header class="bg-white border-b border-gray-200 p-4">
	<main class="flex items-center justify-between">
		<div class="flex items-center gap-6">
			<div class="flex items-center gap-2">
				<div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
					<span class="text-white text-sm font-bold">BL</span>
				</div>
				<span class="text-lg font-semibold text-gray-900">Betlive</span>
			</div>

			<nav class="flex items-center gap-1">
				{#each sportsCategories as sport}
					<button
						class={`px-4 py-2 text-xs font-medium rounded-full transition-colors ${ sport.active ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
							<span class="mr-1">{sport.icon}</span>
						{sport.name}
					</button>
				{/each}
			</nav>
		</div>

		<div class="flex items-center gap-4">
			<div class="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-lg">
				<span class="text-xs text-gray-600">{balance}</span>
				<button class="text-gray-400 hover:text-gray-600">
					<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
					</svg>
				</button>
			</div>

			<button class="p-2 text-gray-600 hover:text-gray-800 relative">
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
				</svg>
			</button>

			<button class="p-2 text-gray-600 hover:text-gray-800 relative">
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5-5-5h5z"></path>
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7H4l5-5 5 5H9z"></path>
				</svg>
				{#if notifications > 0}
					<span class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
						{notifications}
					</span>
				{/if}
			</button>

			<div class="flex items-center gap-2">
				<span class="text-sm text-gray-700">{user}</span>
				<button class="text-gray-400 hover:text-gray-600">
					<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
					</svg>
				</button>
			</div>
		</div>
	</main>
</header>
