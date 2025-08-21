<!-- MatchesDashboard.svelte -->
<script>
    import CardTeams from "./CardTeams.svelte";

    let matchesData = $state([]);
    let loading = $state(true);
    let error = $state(null);

    // Sample data transformation function based on your JSON structure
    function transformMatchData(apiData) {
        const matches = [];

        if (apiData.Stages) {
            apiData.Stages.forEach((stage) => {
                if (stage.Events) {
                    stage.Events.forEach((event) => {
                        const team1 = event.T1[0];
                        const team2 = event.T2[0];

                        // Determine score
                        const score =
                            event.Eps !== "NS" &&
                            typeof event.Tr1 !== "undefined"
                                ? `${event.Tr1} - ${event.Tr2}`
                                : "-";

                        matches.push({
                            id: event.Eid,
                            data: {
                                TEAM_A: {
                                    name: team1.Nm,
                                    icon: team1.Img
                                        ? `https://lsm-static-prod.livescore.com/medium/${team1.Img}`
                                        : null,
                                    goals: event.Tr1 ?? 0,
                                    where: "Home",
                                },
                                TEAM_B: {
                                    name: team2.Nm,
                                    icon: team2.Img
                                        ? `https://lsm-static-prod.livescore.com/medium/${team2.Img}`
                                        : null,
                                    goals: event.Tr2 ?? 0,
                                    where: "Away",
                                },
                                TIME: event.Etm || false,
                                DATE: event.Esd,
                                STATUS: event.Eps,
                                SCORE: score,
                                STARTS_AT: formatTime(event.Esd),
                                COMPETITION: `${stage.Cnm} - ${stage.Snm}`,
                            },
                            cardSettings: {
                                color: getRandomGradient(),
                                theme: "scroll",
                            },
                        });
                    });
                }
            });
        }

        return matches;
    }

    // Helper function from your original code
    function formatTime(esd) {
        if (!esd) return "";
        const s = String(esd);
        if (s.length >= 12) {
            const hour = s.substring(8, 10);
            const minute = s.substring(10, 12);
            return `${hour}:${minute}`;
        }
        return "";
    }

    // Get random gradient colors for variety
    function getRandomGradient() {
        const gradients = [
            "red orange",
            "blue purple",
            "green teal",
            "purple pink",
            "orange yellow",
            "indigo blue",
            "pink red",
            "teal green",
        ];
        return gradients[Math.floor(Math.random() * gradients.length)];
    }

    // Simulate fetching data (replace with your actual fetch)
    async function fetchMatches() {
        try {
            loading = true;
            // Replace this with your actual API call
            const response = await fetch("response.json");

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            matchesData = transformMatchData(data);
        } catch (err) {
            error = err.message;
            console.error("Error fetching matches:", err);
        } finally {
            loading = false;
        }
    }

    // Sample data for demonstration
    function loadSampleData() {
        matchesData = [
            {
                id: 1,
                data: {
                    TEAM_A: {
                        name: "Barcelona",
                        icon: "https://logos-world.net/wp-content/uploads/2020/06/Barcelona-Logo.png",
                        goals: 2,
                        where: "Home",
                    },
                    TEAM_B: {
                        name: "Real Madrid",
                        icon: "https://logoeps.com/wp-content/uploads/2014/03/real-madrid-vector-logo.png",
                        goals: 1,
                        where: "Away",
                    },
                    TIME: 67,
                    DATE: 20250819,
                    STATUS: "67",
                    SCORE: "2 - 1",
                    STARTS_AT: "15:00",
                    COMPETITION: "La Liga",
                },
                cardSettings: {
                    color: "red orange",
                    theme: "main",
                },
            },
            {
                id: 2,
                data: {
                    TEAM_A: {
                        name: "Manchester City",
                        icon: "https://logos-world.net/wp-content/uploads/2020/06/Manchester-City-Logo.png",
                        goals: 0,
                        where: "Home",
                    },
                    TEAM_B: {
                        name: "Liverpool",
                        icon: "https://logos-world.net/wp-content/uploads/2020/06/Liverpool-Logo.png",
                        goals: 0,
                        where: "Away",
                    },
                    TIME: false,
                    DATE: 20250820,
                    STATUS: "NS",
                    SCORE: "-",
                    STARTS_AT: "17:30",
                    COMPETITION: "Premier League",
                },
                cardSettings: {
                    color: "blue purple",
                    theme: "scroll",
                },
            },
            {
                id: 3,
                data: {
                    TEAM_A: {
                        name: "Bayern Munich",
                        icon: "https://logos-world.net/wp-content/uploads/2020/06/Bayern-Munich-Logo.png",
                        goals: 3,
                        where: "Home",
                    },
                    TEAM_B: {
                        name: "Borussia Dortmund",
                        icon: "https://logos-world.net/wp-content/uploads/2020/06/Borussia-Dortmund-Logo.png",
                        goals: 2,
                        where: "Away",
                    },
                    TIME: false,
                    DATE: 20250819,
                    STATUS: "FT",
                    SCORE: "3 - 2",
                    STARTS_AT: "18:30",
                    COMPETITION: "Bundesliga",
                },
                cardSettings: {
                    color: "green teal",
                    theme: "scroll",
                },
            },
        ];
        loading = false;
    }

    // Load sample data on mount
    import { onMount } from "svelte";
    onMount(() => {
        // Try to fetch real data, fallback to sample data
        fetchMatches().catch(() => {
            console.log("Using sample data...");
            loadSampleData();
        });
    });

    // Handle card click
    function handleCardClick(match) {
        console.log("Card clicked:", match);
        // You can implement navigation or modal logic here
    }
</script>

<div
    class="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6"
>
    <div class="max-w-7xl mx-auto">
        <!-- Header -->
        <div class="mb-8 text-center">
            <h1 class="text-4xl font-bold text-white mb-2">Live Matches</h1>
            <p class="text-gray-400">Real-time football match updates</p>
        </div>

        <!-- Loading State -->
        {#if loading}
            <div class="flex justify-center items-center py-20">
                <div
                    class="animate-spin rounded-full h-12 w-12 border-b-2 border-white"
                ></div>
                <span class="ml-4 text-white">Loading match data...</span>
            </div>
        {/if}

        <!-- Error State -->
        {#if error}
            <div
                class="bg-red-500/20 border border-red-500/50 rounded-lg p-6 text-center"
            >
                <h3 class="text-red-400 font-semibold mb-2">
                    Error Loading Matches
                </h3>
                <p class="text-red-300 text-sm">{error}</p>
                <button
                    onclick={fetchMatches}
                    class="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                >
                    Try Again
                </button>
            </div>
        {/if}

        <!-- Matches Grid -->
        {#if !loading && !error && matchesData.length > 0}
            <div
                class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
                {#each matchesData as match (match.id)}
                    <div
                        class="transform transition-all duration-200 hover:-translate-y-1"
                        onclick={() => handleCardClick(match)}
                        role="button"
                        tabindex="0"
                        onkeypress={(e) =>
                            e.key === "Enter" && handleCardClick(match)}
                    >
                        <CardTeams
                            data={match.data}
                            cardSettings={match.cardSettings}
                        />

                        <!-- Competition Label -->
                        <div class="mt-2 text-center">
                            <span
                                class="text-xs text-gray-400 bg-gray-800/50 px-2 py-1 rounded-full"
                            >
                                {match.data.COMPETITION}
                            </span>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}

        <!-- Empty State -->
        {#if !loading && !error && matchesData.length === 0}
            <div class="text-center py-20">
                <div class="text-gray-500 mb-4">
                    <svg
                        class="w-16 h-16 mx-auto"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path
                            fill-rule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clip-rule="evenodd"
                        ></path>
                    </svg>
                </div>
                <h3 class="text-gray-400 font-medium mb-2">No matches found</h3>
                <p class="text-gray-500 text-sm">
                    Check back later for live matches
                </p>
            </div>
        {/if}

        <!-- Controls -->
        <div class="fixed bottom-6 right-6 flex flex-col gap-3">
            <button
                onclick={fetchMatches}
                class="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-all hover:scale-105"
                title="Refresh matches"
            >
                <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    ></path>
                </svg>
            </button>

            <button
                onclick={loadSampleData}
                class="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow-lg transition-all hover:scale-105"
                title="Load sample data"
            >
                <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    ></path>
                </svg>
            </button>
        </div>
    </div>
</div>
