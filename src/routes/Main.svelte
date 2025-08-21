<script>
    import { CROSSDATA as shared } from "$lib/shared";
    import { page } from '$app/stores';
    import { browser } from '$app/environment';

    let allEvents = $state([]);
    let filteredEvents = $state([]);
    let selectedMatch = $state(null);
    let showModal = $state(false);
    let webName = $state("BetLive Pro");
    let featuredMatch = $state(null);
    let currentFilter = $state(null);

    let currentMatch = $derived(() => {
        if (browser && $page.url.searchParams.has('match')) {
            return $page.url.searchParams.get('match');
        }
        return null;
    });

    let filterInfo = $derived(() => {
        const matchParam = currentMatch();
        if (matchParam && matchParam.startsWith('football-')) {
            const parts = matchParam.split('-');
            if (parts.length >= 3) {
                return {
                    sport: parts[0],
                    country: parts[1],
                    leagueCode: parts[2]
                };
            }
        }
        return null;
    });

    if ($shared.data && $shared.data.Stages) {
        processEventsData();
        applyFilters();
    }

    if (filterInfo()) {
        applyFilters();
    } else {
        filteredEvents = [...allEvents];
        if (filteredEvents.length > 0) {
            featuredMatch = filteredEvents[0];
        }
    }

    function processEventsData() {
        allEvents = [];
        $shared.data.Stages.forEach((stage) => {
            if (stage.Events) {
                stage.Events.forEach((event) => {
                    allEvents.push({
                        ...event,
                        stageName: stage.Snm,
                        competition: stage.CompN,
                        stageColor: stage.firstColor,
                        stageId: stage.Sid,
                        stageCode: stage.Scd,
                        countryName: stage.CompD || stage.Cnm || 'International'
                    });
                });
            }
        });

        if (!filterInfo() && allEvents.length > 0) {
            featuredMatch = allEvents[0];
            filteredEvents = [...allEvents];
        }
    }

    function applyFilters() {
        const filter = filterInfo();
        if (!filter) {
            filteredEvents = [...allEvents];
            if (filteredEvents.length > 0) {
                featuredMatch = filteredEvents[0];
            }
            currentFilter = null;
            return;
        }

        filteredEvents = allEvents.filter(event => {
            if (event.stageCode === filter.leagueCode) {
                return true;
            }
            const eventCountry = (event.countryName || '').toLowerCase();
            const filterCountry = filter.country.toLowerCase();
            return eventCountry === filterCountry ||
                eventCountry.includes(filterCountry) ||
                filterCountry.includes(eventCountry);
        });

        if (filteredEvents.length > 0) {
            featuredMatch = filteredEvents[0];
        } else {
            featuredMatch = null;
        }

        currentFilter = {
            country: filter.country,
            leagueCode: filter.leagueCode,
            displayName: filteredEvents.length > 0 ? filteredEvents[0].competition : 'Unknown League'
        };
    }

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
        const eps = event.Eps;
        if (eps === "NS") return "upcoming";
        if (eps === "FT") return "finished";
        if (eps === "HT") return "halftime";
        if (eps === "PAUSE") return "paused";
        if (eps.includes("'") || eps === "LIVE") {
            return "live";
        }
        return "upcoming";
    }

    function getMatchScore(event) {
        if (!event) return null;
        const eps = event.Eps;
        if (eps === "FT" || eps === "HT" || eps === "PAUSE" || eps.includes("'") || eps === "LIVE") {
            return {
                home: event.Tr1 || "0",
                away: event.Tr2 || "0",
            };
        }
        return null;
    }

    function getMatchTime(event) {
        if (!event || !event.Eps) return null;
        if (event.Eps === "NS") return null;
        if (event.Eps === "FT") return null;
        if (event.Eps === "HT") return "HT";
        if (event.Eps === "PAUSE") return "PAUSED";
        if (event.Eps.includes("'") || event.Eps === "LIVE") {
            return event.Eps;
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
        return imgPath ?
            `https://lsm-static-prod.livescore.com/medium/${imgPath}` :
            "⚽";
    }

    function clearFilter() {
        const url = new URL(window.location);
        url.searchParams.delete('match');
        window.history.replaceState({}, '', url.toString());
    }
</script>

<main class="flex-1 p-6 bg-gray-50 relative">
    {#if currentFilter}
        <section class="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="flex items-center gap-2">
                        <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z"></path>
                        </svg>
                        <span class="text-sm font-medium text-blue-800">Filtered by:</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                            {currentFilter.displayName}
                        </span>
                        <span class="text-blue-600 text-sm">
                            ({currentFilter.country.charAt(0).toUpperCase() + currentFilter.country.slice(1)})
                        </span>
                    </div>
                </div>
                <button class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1" onclick={clearFilter}>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                    Clear Filter
                </button>
            </div>
        </section>
    {/if}

    {#if featuredMatch}
        <section class="mb-8">
            <article class="relative bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 rounded-xl overflow-hidden shadow-lg">
                <div class="absolute inset-0 opacity-10">
                    <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" stroke-width="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100" height="100" fill="url(#grid)" />
                    </svg>
                </div>

                <div class="relative p-8 flex items-center justify-between">
                    <div class="flex-1">
                        <header class="mb-4">
                            <h1 class="text-white text-2xl font-bold mb-1">
                                {webName}
                            </h1>
                            <p class="text-blue-100 text-sm">
                                Your Premier Sports Betting Platform
                            </p>
                        </header>

                        <section class="mb-4">
                            <div class="flex items-center gap-2 mb-2">
                                <span class="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-medium">
                                    {featuredMatch.competition}
                                </span>
                                <span class="bg-white/10 backdrop-blur-sm px-2 py-1 rounded text-white text-xs">
                                    {featuredMatch.stageName}
                                </span>
                                {#if currentFilter}
                                    <span class="bg-yellow-400/20 backdrop-blur-sm px-2 py-1 rounded text-yellow-100 text-xs font-medium">
                                        🔍 Filtered
                                    </span>
                                {/if}
                            </div>

                            <h2 class="text-white text-xl font-bold mb-2">
                                {featuredMatch.T1[0].Nm} vs {featuredMatch.T2[0].Nm}
                            </h2>

                            <div class="flex items-center gap-4 mb-3">
                                <div class="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg">
                                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                    <span class="text-white text-sm font-medium">{formatDateTime(featuredMatch.Esd).time}</span>
                                </div>

                                <div class="flex items-center gap-1 text-blue-100 text-xs">
                                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                    </svg>
                                    <span>Live coverage available</span>
                                </div>
                            </div>

                            <p class="text-blue-100 text-sm mb-4 max-w-md">
                                {formatDateTime(featuredMatch.Esd).date} - Don't miss this exciting {featuredMatch.competition} match!
                            </p>
                        </section>

                        <button class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors shadow-lg" onclick={() => openMatchModal(featuredMatch)}>
                            View Match Details
                        </button>
                    </div>

                    <div class="flex items-center gap-6 mr-8">
                        <figure class="text-center">
                            <div class="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl mb-2">
                                {#if featuredMatch.T1[0].Img}
                                    <img src={getTeamImage(featuredMatch.T1[0].Img)} alt={featuredMatch.T1[0].Nm} class="w-12 h-12 rounded-full object-cover" />
                                {:else}
                                    ⚽
                                {/if}
                            </div>
                            <figcaption class="text-white text-xs font-medium">
                                {featuredMatch.T1[0].Abr}
                            </figcaption>
                        </figure>

                        <strong class="text-white text-xl font-bold">VS</strong>

                        <figure class="text-center">
                            <div class="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl mb-2">
                                {#if featuredMatch.T2[0].Img}
                                    <img src={getTeamImage(featuredMatch.T2[0].Img)} alt={featuredMatch.T2[0].Nm} class="w-12 h-12 rounded-full object-cover" />
                                {:else}
                                    ⚽
                                {/if}
                            </div>
                            <figcaption class="text-white text-xs font-medium">
                                {featuredMatch.T2[0].Abr}
                            </figcaption>
                        </figure>
                    </div>
                </div>
            </article>
        </section>
    {/if}

    <section>
        <header class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-900">
                {currentFilter ? `${currentFilter.displayName} Matches` : 'All Matches'}
            </h2>
            <div class="flex items-center gap-3">
                {#if currentFilter}
                    <span class="text-xs text-blue-600 font-medium">
                        Filtered: {filteredEvents.length} matches
                    </span>
                {/if}
                <span class="text-xs text-gray-500">
                    {filteredEvents.length} {filteredEvents.length === 1 ? 'match' : 'matches'}
                </span>
            </div>
        </header>

        {#if filteredEvents.length === 0}
            <section class="text-center py-12 bg-white rounded-lg border border-gray-200">
                <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No matches found</h3>
                <p class="text-gray-600 text-sm mb-4">
                    {#if currentFilter}
                        There are no matches available for the selected league at this time.
                    {:else}
                        No matches are currently available.
                    {/if}
                </p>
                {#if currentFilter}
                    <button class="text-blue-600 hover:text-blue-800 text-sm font-medium" onclick={clearFilter}>
                        View all matches →
                    </button>
                {/if}
            </section>
        {:else}
            <div class="grid gap-4">
                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
                {#each filteredEvents as event}
                    <article class="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer" onclick={() => openMatchModal(event)}>
                        <header class="flex items-center justify-between mb-3">
                            <div class="flex items-center gap-2">
                                <span class="text-xs text-blue-600 font-medium">{event.competition}</span>
                                <span class="text-xs text-gray-500">{event.stageName}</span>
                                {#if currentFilter}
                                    <span class="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">
                                        🔍 Filtered
                                    </span>
                                {/if}
                            </div>

                            <div class="flex items-center gap-2">
                                {#if getMatchStatus(event) === "live"}
                                    <span class="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full flex items-center gap-1">
                                        <span class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                        {getStatusDisplay(event).text}
                                    </span>
                                {:else}
                                    {#each [getStatusDisplay(event)] as statusInfo}
                                        <span class="px-2 py-1 {statusInfo.class} text-xs font-medium rounded-full">
                                            {statusInfo.text}
                                        </span>
                                    {/each}
                                {/if}
                            </div>
                        </header>

                        <div class="flex items-center justify-between">
                            <section class="flex-1">
                                <div class="flex items-center justify-between mb-2">
                                    <div class="flex items-center gap-3">
                                        <figure class="w-8 h-8 flex items-center justify-center">
                                            {#if event.T1[0].Img}
                                                <img src={getTeamImage(event.T1[0].Img)} alt={event.T1[0].Nm} class="w-6 h-6 rounded object-cover" />
                                            {:else}
                                                <span class="text-lg">⚽</span>
                                            {/if}
                                        </figure>
                                        <strong class="text-sm font-medium text-gray-900">{event.T1[0].Nm}</strong>
                                        <small class="text-xs text-gray-500">({event.T1[0].Abr})</small>
                                    </div>
                                </div>

                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-3">
                                        <figure class="w-8 h-8 flex items-center justify-center">
                                            {#if event.T2[0].Img}
                                                <img src={getTeamImage(event.T2[0].Img)} alt={event.T2[0].Nm} class="w-6 h-6 rounded object-cover" />
                                            {:else}
                                                <span class="text-lg">⚽</span>
                                            {/if}
                                        </figure>
                                        <strong class="text-sm font-medium text-gray-900">{event.T2[0].Nm}</strong>
                                        <small class="text-xs text-gray-500">({event.T2[0].Abr})</small>
                                    </div>
                                </div>
                            </section>

                            <aside class="ml-4 text-right">
                                <p class="text-xs text-gray-500 mb-1">
                                    {formatDateTime(event.Esd).date}
                                </p>
                                {#each [getStatusDisplay(event)] as statusInfo}
                                    {#if statusInfo.score}
                                        <p class="text-lg font-bold text-gray-900 mb-1">
                                            {statusInfo.score.home} - {statusInfo.score.away}
                                        </p>
                                    {/if}
                                {/each}
                                <button class="text-blue-600 hover:text-blue-800 text-xs font-medium">
                                    View Details →
                                </button>
                            </aside>
                        </div>
                    </article>
                {/each}
            </div>
        {/if}
    </section>

    {#if showModal && selectedMatch}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick={closeModal}>
            <article class="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onclick={(e) => e.stopPropagation()}>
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
                        <button class="text-gray-400 hover:text-gray-600 text-2xl" onclick={closeModal}>
                            ×
                        </button>
                    </div>
                </header>

                <main class="p-6">
                    <section class="mb-6">
                        <div class="flex items-center justify-center gap-8 mb-4">
                            <figure class="text-center">
                                <div class="w-20 h-20 mx-auto mb-3 flex items-center justify-center bg-gray-100 rounded-full">
                                    {#if selectedMatch.T1[0].Img}
                                        <img src={getTeamImage(selectedMatch.T1[0].Img)} alt={selectedMatch.T1[0].Nm} class="w-16 h-16 rounded-full object-cover" />
                                    {:else}
                                        <span class="text-3xl">⚽</span>
                                    {/if}
                                </div>
                                <figcaption>
                                    <h3 class="font-bold text-lg text-gray-900">
                                        {selectedMatch.T1[0].Nm}
                                    </h3>
                                    <p class="text-sm text-gray-600">
                                        {selectedMatch.T1[0].Abr}
                                    </p>
                                </figcaption>
                            </figure>

                            <div class="text-center">
                                <strong class="text-3xl font-bold text-gray-400 mb-2">
                                    VS
                                </strong>
                                <div class="text-sm text-gray-600">
                                    {#each [getStatusDisplay(selectedMatch)] as statusInfo}
                                        {#if statusInfo.type === "live"}
                                            <span class="px-3 py-1 bg-red-100 text-red-700 rounded-full font-medium flex items-center gap-1">
                                                <span class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                                {statusInfo.text}
                                            </span>
                                        {:else if statusInfo.type === "finished"}
                                            <span class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full font-medium">FULL TIME</span>
                                        {:else if statusInfo.type === "halftime"}
                                            <span class="px-3 py-1 bg-orange-100 text-orange-700 rounded-full font-medium">HALF TIME</span>
                                        {:else}
                                            <span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">UPCOMING</span>
                                        {/if}
                                        {#if statusInfo.score}
                                            <p class="text-2xl font-bold text-gray-900 mt-2">
                                                {statusInfo.score.home} - {statusInfo.score.away}
                                            </p>
                                        {/if}
                                    {/each}
                                </div>
                            </div>

                            <figure class="text-center">
                                <div class="w-20 h-20 mx-auto mb-3 flex items-center justify-center bg-gray-100 rounded-full">
                                    {#if selectedMatch.T2[0].Img}
                                        <img src={getTeamImage(selectedMatch.T2[0].Img)} alt={selectedMatch.T2[0].Nm} class="w-16 h-16 rounded-full object-cover" />
                                    {:else}
                                        <span class="text-3xl">⚽</span>
                                    {/if}
                                </div>
                                <figcaption>
                                    <h3 class="font-bold text-lg text-gray-900">
                                        {selectedMatch.T2[0].Nm}
                                    </h3>
                                    <p class="text-sm text-gray-600">
                                        {selectedMatch.T2[0].Abr}
                                    </p>
                                </figcaption>
                            </figure>
                        </div>
                    </section>

                    <section class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <section class="bg-gray-50 p-4 rounded-lg">
                                <h4 class="font-semibold text-gray-700 mb-2">
                                    Date & Time
                                </h4>
                                <p class="text-sm text-gray-600">
                                    {formatDateTime(selectedMatch.Esd).date}
                                </p>
                                <p class="text-lg font-bold text-gray-900">
                                    {formatDateTime(selectedMatch.Esd).time}
                                </p>
                            </section>

                            <section class="bg-gray-50 p-4 rounded-lg">
                                <h4 class="font-semibold text-gray-700 mb-2">
                                    Match Status
                                </h4>
                                {#each [getStatusDisplay(selectedMatch)] as statusInfo}
                                    <p class="text-sm text-gray-600">
                                        Current Status
                                    </p>
                                    <p class="text-lg font-bold text-gray-900 capitalize">
                                        {statusInfo.type === "finished" ? "Full Time" : statusInfo.type === "live" ? "Live" : statusInfo.type === "halftime" ? "Half Time" : statusInfo.type === "paused" ? "Paused" : "Upcoming"}
                                    </p>
                                    {#if statusInfo.score}
                                        <div class="mt-2">
                                            <p class="text-sm text-gray-600">
                                                Score
                                            </p>
                                            <p class="text-xl font-bold text-gray-900">
                                                {statusInfo.score.home} - {statusInfo.score.away}
                                            </p>
                                        </div>
                                    {/if}
                                {/each}
                            </section>
                        </div>

                        {#if selectedMatch.Media}
                            <section class="bg-blue-50 p-4 rounded-lg">
                                <h4 class="font-semibold text-blue-700 mb-2">
                                    TV Coverage
                                </h4>
                                <div class="space-y-2">
                                    {#if selectedMatch.Media["112"]}
                                        {#each selectedMatch.Media["112"] as channel}
                                            <div class="flex items-center gap-2 text-sm">
                                                <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                                                <span class="text-gray-700">{channel.eventId}</span>
                                                {#if channel.allowedCountries}
                                                    <span class="text-xs text-gray-500">({channel.allowedCountries.join( ", ", )})</span>
                                                {/if}
                                            </div>
                                        {/each}
                                    {/if}
                                </div>
                            </section>
                        {/if}

                        <section class="bg-gray-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-gray-700 mb-2">
                                Technical Details
                            </h4>
                            <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                <p>Event ID: {selectedMatch.Eid}</p>
                                <p>Sport ID: {selectedMatch.Spid}</p>
                                <p>Event Type: {selectedMatch.Et}</p>
                                <p>Round: {selectedMatch.ErnInf}</p>
                            </div>
                        </section>
                    </section>
                </main>

                <footer class="p-6 border-t border-gray-200 flex justify-end gap-3">
                    <button class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors" onclick={closeModal}>
                        Close
                    </button>
                    <button class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                        Follow Match
                    </button>
                </footer>
            </article>
        </div>
    {/if}
</main>