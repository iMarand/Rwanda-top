<script>
    import { CROSSDATA as shared } from "$lib/shared";

    let allEvents = $state([]);
    let selectedMatch = $state(null);
    let showModal = $state(false);
    let webName = $state("BetLive Pro");
    let featuredMatch = $state(null);

    // Extract all events from stages using $effect
    //   $effect(() => {
    if ($shared.data && $shared.data.Stages) {
        allEvents = [];
        $shared.data.Stages.forEach((stage) => {
            if (stage.Events) {
                stage.Events.forEach((event) => {
                    allEvents.push({
                        ...event,
                        stageName: stage.Snm,
                        competition: stage.CompN,
                        stageColor: stage.firstColor,
                    });
                });
            }
        });

        // Set featured match as the first event
        if (allEvents.length > 0) {
            featuredMatch = allEvents[0];
        }
    }
    //   });

    function formatDateTime(timestamp) {
        if (!timestamp) return "TBD";
        const date = new Date(
            timestamp
                .toString()
                .replace(
                    /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/,
                    "$1-$2-$3T$4:$5:$6",
                ),
        );
        return {
            date: date.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
            }),
            time: date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            }),
        };
    }

    function getMatchStatus(event) {
        if (!event || !event.Eps) return "upcoming";
        if (event.Eps === "NS") return "upcoming";
        if (event.Eps === "LIVE") return "live";
        if (event.Eps === "FT") return "finished";
        if (event.Eps === "HT") return "halftime";
        if (event.Eps === "PAUSE") return "paused";
        return "upcoming";
    }

    function getMatchScore(event) {
        if (!event) return null;
        if (event.Eps === "FT" || event.Eps === "LIVE" || event.Eps === "HT") {
            return {
                home: event.Tr1 || "0",
                away: event.Tr2 || "0",
            };
        }
        return null;
    }

    function getMatchTime(event) {
        if (!event) return null;
        // This would typically come from live data, but using a placeholder
        if (event.Eps === "LIVE") {
            return "45'"; // Placeholder - in real app this would come from live data
        }
        if (event.Eps === "HT") {
            return "HT";
        }
        return null;
    }

    function getStatusDisplay(event) {
        if (!event)
            return {
                type: "upcoming",
                text: "TBD",
                score: null,
                class: "bg-gray-100 text-gray-700",
            };

        const status = getMatchStatus(event);
        const score = getMatchScore(event);
        const time = getMatchTime(event);

        switch (status) {
            case "finished":
                return {
                    type: "finished",
                    text: "FT",
                    score: score,
                    class: "bg-gray-100 text-gray-700",
                };
            case "live":
                return {
                    type: "live",
                    text: time || "LIVE",
                    score: score,
                    class: "bg-red-100 text-red-700",
                };
            case "halftime":
                return {
                    type: "halftime",
                    text: "HT",
                    score: score,
                    class: "bg-orange-100 text-orange-700",
                };
            case "paused":
                return {
                    type: "paused",
                    text: "PAUSED",
                    score: score,
                    class: "bg-yellow-100 text-yellow-700",
                };
            default:
                return {
                    type: "upcoming",
                    text: formatDateTime(event.Esd).time,
                    score: null,
                    class: "bg-blue-100 text-blue-700",
                };
        }
    }

    function openMatchModal(event) {
        selectedMatch = event;
        showModal = true;
    }

    function closeModal() {
        showModal = false;
        selectedMatch = null;
    }

    function getTeamImage(imgPath) {
        return imgPath
            ? `https://lsm-static-prod.livescore.com/medium/${imgPath}`
            : "⚽";
    }
</script>

<main class="flex-1 p-6 bg-gray-50 relative">
    <!-- Featured Match Hero Section -->
    {#if featuredMatch}
        <section class="mb-8">
            <div
                class="relative bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 rounded-xl overflow-hidden shadow-lg"
            >
                <!-- Background Pattern -->
                <div class="absolute inset-0 opacity-10">
                    <svg
                        class="w-full h-full"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                    >
                        <defs>
                            <pattern
                                id="grid"
                                width="10"
                                height="10"
                                patternUnits="userSpaceOnUse"
                            >
                                <path
                                    d="M 10 0 L 0 0 0 10"
                                    fill="none"
                                    stroke="white"
                                    stroke-width="0.5"
                                />
                            </pattern>
                        </defs>
                        <rect width="100" height="100" fill="url(#grid)" />
                    </svg>
                </div>

                <!-- Content Overlay -->
                <div class="relative p-8 flex items-center justify-between">
                    <div class="flex-1">
                        <!-- Web Name and Branding -->
                        <header class="mb-4">
                            <h1 class="text-white text-2xl font-bold mb-1">
                                {webName}
                            </h1>
                            <p class="text-blue-100 text-sm">
                                Your Premier Sports Betting Platform
                            </p>
                        </header>

                        <!-- Match Information -->
                        <div class="mb-4">
                            <div class="flex items-center gap-2 mb-2">
                                <span
                                    class="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-medium"
                                >
                                    {featuredMatch.competition}
                                </span>
                                <span
                                    class="bg-white/10 backdrop-blur-sm px-2 py-1 rounded text-white text-xs"
                                >
                                    {featuredMatch.stageName}
                                </span>
                            </div>

                            <h2 class="text-white text-xl font-bold mb-2">
                                {featuredMatch.T1[0].Nm} vs {featuredMatch.T2[0]
                                    .Nm}
                            </h2>

                            <div class="flex items-center gap-4 mb-3">
                                <div
                                    class="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg"
                                >
                                    <svg
                                        class="w-4 h-4 text-white"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                        ></path>
                                    </svg>
                                    <span class="text-white text-sm font-medium"
                                        >{formatDateTime(featuredMatch.Esd)
                                            .time}</span
                                    >
                                </div>

                                <div
                                    class="flex items-center gap-1 text-blue-100 text-xs"
                                >
                                    <svg
                                        class="w-3 h-3"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                                        />
                                    </svg>
                                    <span>Live coverage available</span>
                                </div>
                            </div>

                            <p class="text-blue-100 text-sm mb-4 max-w-md">
                                {formatDateTime(featuredMatch.Esd).date} - Don't
                                miss this exciting {featuredMatch.competition} match!
                            </p>
                        </div>

                        <!-- Quick Bet Button -->
                        <button
                            class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors shadow-lg"
                            onclick={() => openMatchModal(featuredMatch)}
                        >
                            View Match Details
                        </button>
                    </div>

                    <!-- Team Logos -->
                    <div class="flex items-center gap-6 mr-8">
                        <div class="text-center">
                            <div
                                class="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl mb-2"
                            >
                                {#if featuredMatch.T1[0].Img}
                                    <img
                                        src={getTeamImage(
                                            featuredMatch.T1[0].Img,
                                        )}
                                        alt={featuredMatch.T1[0].Nm}
                                        class="w-12 h-12 rounded-full object-cover"
                                    />
                                {:else}
                                    ⚽
                                {/if}
                            </div>
                            <p class="text-white text-xs font-medium">
                                {featuredMatch.T1[0].Abr}
                            </p>
                        </div>

                        <div class="text-white text-xl font-bold">VS</div>

                        <div class="text-center">
                            <div
                                class="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl mb-2"
                            >
                                {#if featuredMatch.T2[0].Img}
                                    <img
                                        src={getTeamImage(
                                            featuredMatch.T2[0].Img,
                                        )}
                                        alt={featuredMatch.T2[0].Nm}
                                        class="w-12 h-12 rounded-full object-cover"
                                    />
                                {:else}
                                    ⚽
                                {/if}
                            </div>
                            <p class="text-white text-xs font-medium">
                                {featuredMatch.T2[0].Abr}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    {/if}

    <!-- All Matches Section -->
    <section>
        <header class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-900">All Matches</h2>
            <span class="text-xs text-gray-500">{allEvents.length} matches</span
            >
        </header>

        <div class="grid gap-4">
            {#each allEvents as event}
                <article
                    class="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onclick={() => openMatchModal(event)}
                >
                    <header class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2">
                            <span class="text-xs text-blue-600 font-medium"
                                >{event.competition}</span
                            >
                            <span class="text-xs text-gray-500"
                                >{event.stageName}</span
                            >
                        </div>

                        <div class="flex items-center gap-2">
                            {#if getMatchStatus(event) === "live"}
                                <span
                                    class="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full flex items-center gap-1"
                                >
                                    <span
                                        class="w-2 h-2 bg-red-500 rounded-full animate-pulse"
                                    ></span>
                                    {getStatusDisplay(event).text}
                                </span>
                            {:else}
                                {#each [getStatusDisplay(event)] as statusInfo}
                                    <span
                                        class="px-2 py-1 {statusInfo.class} text-xs font-medium rounded-full"
                                    >
                                        {statusInfo.text}
                                    </span>
                                {/each}
                            {/if}
                        </div>
                    </header>

                    <main class="flex items-center justify-between">
                        <div class="flex-1">
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-8 h-8 flex items-center justify-center"
                                    >
                                        {#if event.T1[0].Img}
                                            <img
                                                src={getTeamImage(
                                                    event.T1[0].Img,
                                                )}
                                                alt={event.T1[0].Nm}
                                                class="w-6 h-6 rounded object-cover"
                                            />
                                        {:else}
                                            <span class="text-lg">⚽</span>
                                        {/if}
                                    </div>
                                    <span
                                        class="text-sm font-medium text-gray-900"
                                        >{event.T1[0].Nm}</span
                                    >
                                    <span class="text-xs text-gray-500"
                                        >({event.T1[0].Abr})</span
                                    >
                                </div>
                            </div>

                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-8 h-8 flex items-center justify-center"
                                    >
                                        {#if event.T2[0].Img}
                                            <img
                                                src={getTeamImage(
                                                    event.T2[0].Img,
                                                )}
                                                alt={event.T2[0].Nm}
                                                class="w-6 h-6 rounded object-cover"
                                            />
                                        {:else}
                                            <span class="text-lg">⚽</span>
                                        {/if}
                                    </div>
                                    <span
                                        class="text-sm font-medium text-gray-900"
                                        >{event.T2[0].Nm}</span
                                    >
                                    <span class="text-xs text-gray-500"
                                        >({event.T2[0].Abr})</span
                                    >
                                </div>
                            </div>
                        </div>

                        <div class="ml-4 text-right">
                            <div class="text-xs text-gray-500 mb-1">
                                {formatDateTime(event.Esd).date}
                            </div>
                            {#each [getStatusDisplay(event)] as statusInfo}
                                {#if statusInfo.score}
                                    <div
                                        class="text-lg font-bold text-gray-900 mb-1"
                                    >
                                        {statusInfo.score.home} - {statusInfo
                                            .score.away}
                                    </div>
                                {/if}
                            {/each}
                            <button
                                class="text-blue-600 hover:text-blue-800 text-xs font-medium"
                            >
                                View Details →
                            </button>
                        </div>
                    </main>
                </article>
            {/each}
        </div>
    </section>

    <!-- Match Details Modal -->
    {#if showModal && selectedMatch}
        <div
            class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onclick={closeModal}
        >
            <div
                class="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
                onclick={(e) => e.stopPropagation()}
            >
                <header class="p-6 border-b border-gray-200">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="text-xl font-bold text-gray-900">
                                {selectedMatch.competition}
                            </h2>
                            <p class="text-sm text-gray-600">
                                {selectedMatch.stageName}
                            </p>
                        </div>
                        <button
                            class="text-gray-400 hover:text-gray-600 text-2xl"
                            onclick={closeModal}
                        >
                            ×
                        </button>
                    </div>
                </header>

                <main class="p-6">
                    <!-- Teams -->
                    <section class="mb-6">
                        <div
                            class="flex items-center justify-center gap-8 mb-4"
                        >
                            <div class="text-center">
                                <div
                                    class="w-20 h-20 mx-auto mb-3 flex items-center justify-center bg-gray-100 rounded-full"
                                >
                                    {#if selectedMatch.T1[0].Img}
                                        <img
                                            src={getTeamImage(
                                                selectedMatch.T1[0].Img,
                                            )}
                                            alt={selectedMatch.T1[0].Nm}
                                            class="w-16 h-16 rounded-full object-cover"
                                        />
                                    {:else}
                                        <span class="text-3xl">⚽</span>
                                    {/if}
                                </div>
                                <h3 class="font-bold text-lg text-gray-900">
                                    {selectedMatch.T1[0].Nm}
                                </h3>
                                <p class="text-sm text-gray-600">
                                    {selectedMatch.T1[0].Abr}
                                </p>
                            </div>

                            <div class="text-center">
                                <div
                                    class="text-3xl font-bold text-gray-400 mb-2"
                                >
                                    VS
                                </div>
                                <div class="text-sm text-gray-600">
                                    {#each [getStatusDisplay(selectedMatch)] as statusInfo}
                                        {#if statusInfo.type === "live"}
                                            <span
                                                class="px-3 py-1 bg-red-100 text-red-700 rounded-full font-medium flex items-center gap-1"
                                            >
                                                <span
                                                    class="w-2 h-2 bg-red-500 rounded-full animate-pulse"
                                                ></span>
                                                {statusInfo.text}
                                            </span>
                                        {:else if statusInfo.type === "finished"}
                                            <span
                                                class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full font-medium"
                                                >FULL TIME</span
                                            >
                                        {:else if statusInfo.type === "halftime"}
                                            <span
                                                class="px-3 py-1 bg-orange-100 text-orange-700 rounded-full font-medium"
                                                >HALF TIME</span
                                            >
                                        {:else}
                                            <span
                                                class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium"
                                                >UPCOMING</span
                                            >
                                        {/if}
                                        {#if statusInfo.score}
                                            <div
                                                class="text-2xl font-bold text-gray-900 mt-2"
                                            >
                                                {statusInfo.score.home} - {statusInfo
                                                    .score.away}
                                            </div>
                                        {/if}
                                    {/each}
                                </div>
                            </div>

                            <div class="text-center">
                                <div
                                    class="w-20 h-20 mx-auto mb-3 flex items-center justify-center bg-gray-100 rounded-full"
                                >
                                    {#if selectedMatch.T2[0].Img}
                                        <img
                                            src={getTeamImage(
                                                selectedMatch.T2[0].Img,
                                            )}
                                            alt={selectedMatch.T2[0].Nm}
                                            class="w-16 h-16 rounded-full object-cover"
                                        />
                                    {:else}
                                        <span class="text-3xl">⚽</span>
                                    {/if}
                                </div>
                                <h3 class="font-bold text-lg text-gray-900">
                                    {selectedMatch.T2[0].Nm}
                                </h3>
                                <p class="text-sm text-gray-600">
                                    {selectedMatch.T2[0].Abr}
                                </p>
                            </div>
                        </div>
                    </section>

                    <!-- Match Details -->
                    <section class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <h4 class="font-semibold text-gray-700 mb-2">
                                    Date & Time
                                </h4>
                                <p class="text-sm text-gray-600">
                                    {formatDateTime(selectedMatch.Esd).date}
                                </p>
                                <p class="text-lg font-bold text-gray-900">
                                    {formatDateTime(selectedMatch.Esd).time}
                                </p>
                            </div>

                            <div class="bg-gray-50 p-4 rounded-lg">
                                <h4 class="font-semibold text-gray-700 mb-2">
                                    Match Status
                                </h4>
                                {#each [getStatusDisplay(selectedMatch)] as statusInfo}
                                    <p class="text-sm text-gray-600">
                                        Current Status
                                    </p>
                                    <p
                                        class="text-lg font-bold text-gray-900 capitalize"
                                    >
                                        {statusInfo.type === "finished"
                                            ? "Full Time"
                                            : statusInfo.type === "live"
                                              ? "Live"
                                              : statusInfo.type === "halftime"
                                                ? "Half Time"
                                                : statusInfo.type === "paused"
                                                  ? "Paused"
                                                  : "Upcoming"}
                                    </p>
                                    {#if statusInfo.score}
                                        <div class="mt-2">
                                            <p class="text-sm text-gray-600">
                                                Score
                                            </p>
                                            <p
                                                class="text-xl font-bold text-gray-900"
                                            >
                                                {statusInfo.score.home} - {statusInfo
                                                    .score.away}
                                            </p>
                                        </div>
                                    {/if}
                                {/each}
                            </div>
                        </div>

                        {#if selectedMatch.Media}
                            <div class="bg-blue-50 p-4 rounded-lg">
                                <h4 class="font-semibold text-blue-700 mb-2">
                                    TV Coverage
                                </h4>
                                <div class="space-y-2">
                                    {#if selectedMatch.Media["112"]}
                                        {#each selectedMatch.Media["112"] as channel}
                                            <div
                                                class="flex items-center gap-2 text-sm"
                                            >
                                                <span
                                                    class="w-2 h-2 bg-blue-500 rounded-full"
                                                ></span>
                                                <span class="text-gray-700"
                                                    >{channel.eventId}</span
                                                >
                                                {#if channel.allowedCountries}
                                                    <span
                                                        class="text-xs text-gray-500"
                                                        >({channel.allowedCountries.join(
                                                            ", ",
                                                        )})</span
                                                    >
                                                {/if}
                                            </div>
                                        {/each}
                                    {/if}
                                </div>
                            </div>
                        {/if}

                        <div class="bg-gray-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-gray-700 mb-2">
                                Technical Details
                            </h4>
                            <div
                                class="grid grid-cols-2 gap-2 text-sm text-gray-600"
                            >
                                <div>Event ID: {selectedMatch.Eid}</div>
                                <div>Sport ID: {selectedMatch.Spid}</div>
                                <div>Event Type: {selectedMatch.Et}</div>
                                <div>Round: {selectedMatch.ErnInf}</div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer
                    class="p-6 border-t border-gray-200 flex justify-end gap-3"
                >
                    <button
                        class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                        onclick={closeModal}
                    >
                        Close
                    </button>
                    <button
                        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                        Follow Match
                    </button>
                </footer>
            </div>
        </div>
    {/if}
</main>
