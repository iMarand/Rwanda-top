<script>
    let matches = [
        {
            id: 1,
            league: "Premier League",
            country: "England",
            homeTeam: "Liverpool FC",
            awayTeam: "Manchester United",
            homeScore: null,
            awayScore: null,
            time: "Today, 08:30 PM",
            status: "upcoming",
            odds: {
                home: 1.5,
                draw: 3.4,
                away: 2.2,
            },
            favorite: true,
        },
        {
            id: 2,
            league: "Serie A",
            country: "Italy",
            homeTeam: "Napoli",
            awayTeam: "Inter Milan",
            homeScore: 2,
            awayScore: 1,
            time: "75'",
            status: "live",
            odds: {
                home: 2.1,
                draw: 2.8,
                away: 1.7,
            },
            favorite: false,
        },
        {
            id: 3,
            league: "La Liga",
            country: "Spain",
            homeTeam: "Real Madrid",
            awayTeam: "Atletico Madrid",
            homeScore: null,
            awayScore: null,
            time: "25 avg wednesday 19:00 PM",
            status: "upcoming",
            odds: {
                home: 1.7,
                draw: 4.1,
                away: 2.05,
            },
            favorite: false,
        },
    ];

    function getTeamLogo(teamName) {
        const logos = {
            "Liverpool FC": "🔴",
            "Manchester United": "🔴",
            Napoli: "🔵",
            "Inter Milan": "⚫",
            "Real Madrid": "⚪",
            "Atletico Madrid": "🔴",
        };
        return logos[teamName] || "⚽";
    }
</script>

<section class="space-y-3">
    {#each matches as match}
        <article
            class="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
            <header class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                    <span class="text-xs text-blue-600 font-medium"
                        >{match.league}</span
                    >
                    <span class="text-xs text-gray-500">{match.country}</span>
                </div>

                <div class="flex items-center gap-2">
                    {#if match.favorite}
                        <button class="text-yellow-500 hover:text-yellow-600">
                            <svg
                                class="w-4 h-4 fill-current"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                                />
                            </svg>
                        </button>
                    {/if}

                    <time class="text-xs text-gray-500">{match.time}</time>

                    {#if match.status === "live"}
                        <span
                            class="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full"
                        >
                            Live
                        </span>
                    {/if}
                </div>
            </header>

            <main class="flex items-center justify-between">
                <div class="flex-1">
                    <div class="flex items-center justify-between mb-2">
                        <div class="flex items-center gap-2">
                            <span class="text-lg"
                                >{getTeamLogo(match.homeTeam)}</span
                            >
                            <span class="text-sm font-medium text-gray-900"
                                >{match.homeTeam}</span
                            >
                        </div>
                        <div class="flex items-center gap-2">
                            {#if match.status === "live"}
                                <span class="text-lg font-bold text-gray-900"
                                    >{match.homeScore}</span
                                >
                            {/if}
                        </div>
                    </div>

                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span class="text-lg"
                                >{getTeamLogo(match.awayTeam)}</span
                            >
                            <span class="text-sm font-medium text-gray-900"
                                >{match.awayTeam}</span
                            >
                        </div>
                        <div class="flex items-center gap-2">
                            {#if match.status === "live"}
                                <span class="text-lg font-bold text-gray-900"
                                    >{match.awayScore}</span
                                >
                            {/if}
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-2 ml-4">
                    <button
                        class="px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                    >
                        <div class="text-xs text-gray-500 mb-1">1</div>
                        <div class="text-sm font-semibold text-gray-900">
                            {match.odds.home}
                        </div>
                    </button>

                    <button
                        class="px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                    >
                        <div class="text-xs text-gray-500 mb-1">X</div>
                        <div class="text-sm font-semibold text-gray-900">
                            {match.odds.draw}
                        </div>
                    </button>

                    <button
                        class="px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                    >
                        <div class="text-xs text-gray-500 mb-1">2</div>
                        <div class="text-sm font-semibold text-gray-900">
                            {match.odds.away}
                        </div>
                    </button>

                    <button class="p-2 text-blue-600 hover:text-blue-800">
                        <span class="text-xs font-bold">+1277</span>
                    </button>
                </div>
            </main>
        </article>
    {/each}
</section>
