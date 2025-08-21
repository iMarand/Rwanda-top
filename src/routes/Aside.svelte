<script>
    import { CROSSDATA as shared } from "$lib/shared";
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { browser } from '$app/environment';

    let countries = $state([]);
    let expandedCountries = $state(new Set());
    let selectedLeague = $state(null);

    let currentMatch = $derived(() => {
        if (browser && $page.url.searchParams.has('match')) {
            return $page.url.searchParams.get('match');
        }
        return null;
    });

    if ($shared.data && $shared.data.Stages) {
        processStagesData();
        
        if (currentMatch()) {
            const parts = currentMatch().split('-');
            if (parts.length >= 2) {
                const countryName = parts[1];
                expandedCountries.add(countryName.toLowerCase());
            }
        }
    }

    function processStagesData() {
        const countryMap = new Map();
        
        $shared.data.Stages.forEach(stage => {
            const countryName = stage.CompD || stage.Cnm || 'International';
            const countryKey = countryName.toLowerCase();
            
            if (!countryMap.has(countryKey)) {
                countryMap.set(countryKey, {
                    name: countryName,
                    key: countryKey,
                    flag: getCountryFlag(countryName),
                    divisions: [],
                    totalMatches: 0
                });
            }
            
            const country = countryMap.get(countryKey);
            
            const isQualification = stage.Snm.toLowerCase().includes('qualification') || 
                                  stage.Snm.toLowerCase().includes('playoff') ||
                                  stage.Snm.toLowerCase().includes('qualifying');
            
            const division = {
                id: stage.Sid,
                name: stage.Snm,
                competition: stage.CompN,
                code: stage.Scd,
                badge: stage.badgeUrl,
                color: stage.firstColor,
                eventCount: stage.Events ? stage.Events.length : 0,
                isQualification: isQualification,
                type: isQualification ? 'qualification' : 'division'
            };
            
            country.divisions.push(division);
            country.totalMatches += division.eventCount;
        });
        
        countries = Array.from(countryMap.values()).sort((a, b) => {
            if (b.totalMatches !== a.totalMatches) {
                return b.totalMatches - a.totalMatches;
            }
            return a.name.localeCompare(b.name);
        });
        
        countries.forEach(country => {
            country.divisions.sort((a, b) => {
                if (a.isQualification !== b.isQualification) {
                    return a.isQualification ? 1 : -1;
                }
                return b.eventCount - a.eventCount;
            });
        });
    }

    function toggleCountry(countryKey) {
        if (expandedCountries.has(countryKey)) {
            expandedCountries.delete(countryKey);
        } else {
            expandedCountries.add(countryKey);
        }
        expandedCountries = new Set(expandedCountries);
    }

    function selectLeague(country, division) {
        selectedLeague = {
            country: country.key,
            division: division.id,
            name: division.name
        };
        
        const matchParam = `football-${country.key}-${division.code}`;
        const url = new URL(window.location);
        url.searchParams.set('match', matchParam);
        goto(url.toString(), { replaceState: true });
    }

    function getCountryFlag(countryName) {
        const flags = {
            'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
            'Germany': '🇩🇪',
            'France': '🇫🇷',
            'Spain': '🇪🇸',
            'Italy': '🇮🇹',
            'Portugal': '🇵🇹',
            'Netherlands': '🇳🇱',
            'Belgium': '🇧🇪',
            'Turkey': '🇹🇷',
            'Brazil': '🇧🇷',
            'Argentina': '🇦🇷',
            'Mexico': '🇲🇽',
            'USA': '🇺🇸',
            'Japan': '🇯🇵',
            'Scotland': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
            'Wales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
            'Poland': '🇵🇱',
            'Croatia': '🇭🇷',
            'Greece': '🇬🇷',
            'Switzerland': '🇨🇭',
            'Austria': '🇦🇹',
            'Czech Republic': '🇨🇿',
            'Slovakia': '🇸🇰',
            'Romania': '🇷🇴',
            'Bulgaria': '🇧🇬',
            'Serbia': '🇷🇸',
            'Bosnia and Herzegovina': '🇧🇦',
            'North Macedonia': '🇲🇰',
            'Slovenia': '🇸🇮',
            'Norway': '🇳🇴',
            'Sweden': '🇸🇪',
            'Denmark': '🇩🇰',
            'Finland': '🇫🇮',
            'Iceland': '🇮🇸',
            'Ukraine': '🇺🇦',
            'Russia': '🇷🇺',
            'Israel': '🇮🇱',
            'Cyprus': '🇨🇾',
            'Malta': '🇲🇹',
            'Gibraltar': '🇬🇮',
            'UEFA': '🏆',
            'International': '🌍'
        };
        return flags[countryName] || '🏴';
    }

    function getCompetitionIcon(compName, isQualification = false) {
        if (isQualification) return '📋';
        
        const icons = {
            'Champions League': '🏆',
            'Europa League': '🥈',
            'Europa Conference League': '🥉',
            'Premier League': '👑',
            'Championship': '⭐',
            'La Liga': '🇪🇸',
            'Serie A': '🇮🇹',
            'Bundesliga': '🇩🇪',
            'Ligue 1': '🇫🇷',
            'Primeira Liga': '🇵🇹',
            'Eredivisie': '🇳🇱'
        };
        return icons[compName] || '⚽';
    }

    let totalLeagues = $derived(() => countries.reduce((sum, country) => sum + country.divisions.length, 0));
    let totalMatches = $derived(() => countries.reduce((sum, country) => sum + country.totalMatches, 0));
    let liveMatches = $derived(() => {
        let count = 0;
        countries.forEach(country => {
            country.divisions.forEach(division => {
                if ($shared.data && $shared.data.Stages) {
                    const stage = $shared.data.Stages.find(s => s.Sid === division.id);
                    if (stage && stage.Events) {
                        count += stage.Events.filter(event => 
                            event.Eps && event.Eps.includes("'") || event.Eps === "LIVE"
                        ).length;
                    }
                }
            });
        });
        return count;
    });
</script>

<aside class="w-80 bg-white border-r border-gray-200 h-full overflow-hidden flex flex-col">
    <header class="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <section class="flex items-center justify-between mb-3">
            <h1 class="text-lg font-bold text-gray-900">Live Scores</h1>
            {#if liveMatches > 0}
                <span class="bg-red-100 text-red-700 text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
                    <span class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    {liveMatches} LIVE
                </span>
            {/if}
        </section>
        
        <section class="grid grid-cols-3 gap-2 text-center text-xs">
            <figure class="bg-white rounded p-2 border">
                <strong class="font-semibold text-gray-900">{countries.length}</strong>
                <figcaption class="text-gray-600">Countries</figcaption>
            </figure>
            <figure class="bg-white rounded p-2 border">
                <strong class="font-semibold text-blue-600">{totalLeagues()}</strong>
                <figcaption class="text-gray-600">Leagues</figcaption>
            </figure>
            <figure class="bg-white rounded p-2 border">
                <strong class="font-semibold text-green-600">{totalMatches()}</strong>
                <figcaption class="text-gray-600">Matches</figcaption>
            </figure>
        </section>
    </header>

    <main class="flex-1 overflow-y-auto p-2">
        <nav>
            <ul class="space-y-1">
                {#each countries as country}
                    <li>
                        <button class="w-full flex items-center justify-between p-3 text-sm rounded-lg hover:bg-gray-50 transition-colors border-b border-gray-50" onclick={() => toggleCountry(country.key)}>
                            <div class="flex items-center gap-3">
                                <span class="text-lg">{country.flag}</span>
                                <div class="text-left">
                                    <p class="font-semibold text-gray-900">{country.name}</p>
                                    <small class="text-xs text-gray-500">
                                        {country.divisions.length} leagues • {country.totalMatches} matches
                                    </small>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                {#if country.totalMatches > 0}
                                    <span class="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full">
                                        {country.totalMatches}
                                    </span>
                                {/if}
                                <svg class="w-4 h-4 text-gray-400 transform transition-transform {expandedCountries.has(country.key) ? 'rotate-90' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                                </svg>
                            </div>
                        </button>

                        {#if expandedCountries.has(country.key)}
                            <section class="ml-4 mt-1 space-y-1">
                                {#each country.divisions.filter(d => !d.isQualification) as division}
                                    <button class="w-full flex items-center justify-between p-2 text-xs rounded-md hover:bg-blue-50 transition-colors group {currentMatch() === `football-${country.key}-${division.code}` ? 'bg-blue-100 border-l-3 border-blue-500' : ''}" onclick={() => selectLeague(country, division)}>
                                        <div class="flex items-center gap-2 flex-1 min-w-0">
                                            <figure class="w-6 h-6 flex items-center justify-center flex-shrink-0">
                                                {#if division.badge}
                                                    <img src="https://lsm-static-prod.livescore.com/medium/{division.badge}" alt={division.competition} class="w-4 h-4 object-contain" onerror={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'block'; }} />
                                                    <span class="text-sm hidden">{getCompetitionIcon(division.competition, division.isQualification)}</span>
                                                {:else}
                                                    <span class="text-sm">{getCompetitionIcon(division.competition, division.isQualification)}</span>
                                                {/if}
                                            </figure>
                                            <div class="text-left flex-1 min-w-0">
                                                <p class="font-medium text-gray-800 truncate">{division.competition}</p>
                                                {#if division.name !== division.competition}
                                                    <small class="text-gray-500 text-xs truncate">{division.name}</small>
                                                {/if}
                                            </div>
                                        </div>
                                        <div class="flex items-center gap-1 flex-shrink-0">
                                            {#if division.eventCount > 0}
                                                <span class="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                                                    {division.eventCount}
                                                </span>
                                            {/if}
                                            <svg class="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                                            </svg>
                                        </div>
                                    </button>
                                {/each}

                                {#if country.divisions.some(d => d.isQualification)}
                                    <article class="pt-2 border-t border-gray-100 mt-2">
                                        <h3 class="text-xs text-gray-500 font-medium mb-1 px-2">Qualifications</h3>
                                        {#each country.divisions.filter(d => d.isQualification) as division}
                                            <button class="w-full flex items-center justify-between p-2 text-xs rounded-md hover:bg-orange-50 transition-colors group {currentMatch() === `football-${country.key}-${division.code}` ? 'bg-orange-100 border-l-3 border-orange-500' : ''}" onclick={() => selectLeague(country, division)}>
                                                <div class="flex items-center gap-2 flex-1 min-w-0">
                                                    <span class="w-6 h-6 flex items-center justify-center flex-shrink-0 text-sm">📋</span>
                                                    <div class="text-left flex-1 min-w-0">
                                                        <p class="font-medium text-gray-800 truncate">{division.competition}</p>
                                                        <small class="text-gray-500 text-xs truncate">{division.name}</small>
                                                    </div>
                                                </div>
                                                <div class="flex items-center gap-1 flex-shrink-0">
                                                    {#if division.eventCount > 0}
                                                        <span class="bg-orange-100 text-orange-700 text-xs font-medium px-2 py-1 rounded-full">
                                                            {division.eventCount}
                                                        </span>
                                                    {/if}
                                                    <svg class="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                                                    </svg>
                                                </div>
                                            </button>
                                        {/each}
                                    </article>
                                {/if}
                            </section>
                        {/if}
                    </li>
                {/each}
            </ul>
        </nav>
    </main>

    <footer class="p-3 border-t border-gray-100 bg-gray-50">
        <section class="text-xs text-gray-600 text-center">
            {#if currentMatch()}
                <p class="font-medium text-blue-600 mb-1">
                    Viewing: {currentMatch().replace(/-/g, ' ').toUpperCase()}
                </p>
            {/if}
            <p>
                Live football scores and fixtures
            </p>
        </section>
    </footer>
</aside>