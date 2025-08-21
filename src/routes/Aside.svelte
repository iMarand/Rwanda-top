<script>
  import { CROSSDATA as shared } from "$lib/shared";
  
  let stages = $state([]);
  let selectedStageId = $state(null);
  let popularCountries = $state([
    { name: 'Germany', count: 220, flag: '🇩🇪' },
    { name: 'France', count: 190, flag: '🇫🇷' },
    { name: 'Spain', count: 310, flag: '🇪🇸' },
    { name: 'England', count: 215, flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    { name: 'Italy', count: 160, flag: '🇮🇹' }
  ]);

  // Extract stages from the shared data using $effect
//   $effect(() => {
    if ($shared.data && $shared.data.Stages) {
      stages = $shared.data.Stages.map(stage => ({
        id: stage.Sid,
        name: stage.Snm,
        competition: stage.CompN,
        country: stage.Cnm || stage.CompD,
        eventCount: stage.Events ? stage.Events.length : 0,
        badge: stage.badgeUrl,
        color: stage.firstColor,
        code: stage.Scd
      }));
    }
//   });

  function selectStage(stageId) {
    selectedStageId = selectedStageId === stageId ? null : stageId;
  }

  function getCompetitionIcon(compName) {
    const icons = {
      'Champions League': '🏆',
      'Europa League': '🥈',
      'Premier League': '⚽',
      'La Liga': '🇪🇸',
      'Serie A': '🇮🇹',
      'Bundesliga': '🇩🇪',
      'Ligue 1': '🇫🇷'
    };
    return icons[compName] || '⚽';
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
      'Japan': '🇯🇵'
    };
    return flags[countryName] || '🏴';
  }

  // Group stages by country
  let stagesByCountry = $derived(() => {
    const grouped = {};
    stages.forEach(stage => {
      const country = stage.country || 'Other';
      if (!grouped[country]) {
        grouped[country] = [];
      }
      grouped[country].push(stage);
    });
    return grouped;
  });

  // Get total event count
  let totalEvents = $derived(() => {
    return stages.reduce((total, stage) => total + stage.eventCount, 0);
  });
</script>

<aside class="w-72 bg-white border-r border-gray-200 p-4 h-full overflow-y-auto">
  <!-- Leagues Section -->
  <section class="mb-6">
    <header class="flex items-center justify-between mb-3">
      <h2 class="text-sm font-semibold text-gray-800">Leagues</h2>
      <span class="text-xs text-gray-500">{stages.length} leagues, {totalEvents()} matches</span>
    </header>
    
    <nav>
      <ul class="space-y-1">
        {#each stages as stage}
          <li>
            <button 
              class="w-full flex items-center justify-between p-2 text-xs rounded-md hover:bg-gray-50 transition-colors {selectedStageId === stage.id ? 'bg-blue-50 border-l-2 border-blue-500' : ''}"
              onclick={() => selectStage(stage.id)}
            >
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 flex items-center justify-center">
                  {#if stage.badge}
                    <img 
                      src="https://lsm-static-prod.livescore.com/medium/{stage.badge}" 
                      alt={stage.competition}
                      class="w-4 h-4 object-contain"
                      onerror={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'block';
                      }}
                    />
                    <span class="text-sm hidden">{getCompetitionIcon(stage.competition)}</span>
                  {:else}
                    <span class="text-sm">{getCompetitionIcon(stage.competition)}</span>
                  {/if}
                </div>
                <div class="text-left flex-1 min-w-0">
                  <div class="text-gray-700 font-medium truncate">{stage.competition}</div>
                  <div class="text-gray-500 text-xs flex items-center gap-1">
                    <span>{getCountryFlag(stage.country)}</span>
                    <span class="truncate">{stage.country}</span>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-1 flex-shrink-0">
                <span class="text-gray-500">{stage.eventCount}</span>
                <svg class="w-3 h-3 text-gray-400 transform transition-transform {selectedStageId === stage.id ? 'rotate-90' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </div>
            </button>

            <!-- Expanded Stage Details -->
            {#if selectedStageId === stage.id}
              <div class="mt-2 ml-4 p-3 bg-gray-50 rounded-md border-l-2 border-blue-200">
                <div class="space-y-2 text-xs">
                  <div class="flex justify-between">
                    <span class="text-gray-600">League Code:</span>
                    <span class="font-mono text-gray-800">{stage.code}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Stage ID:</span>
                    <span class="font-mono text-gray-800">{stage.id}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Country:</span>
                    <span class="text-gray-800">{stage.country}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Matches:</span>
                    <span class="font-semibold text-blue-600">{stage.eventCount} active</span>
                  </div>
                  {#if stage.color}
                    <div class="flex justify-between items-center">
                      <span class="text-gray-600">Theme:</span>
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full" style="background-color: #{stage.color}"></div>
                        <span class="font-mono text-xs text-gray-600">#{stage.color}</span>
                      </div>
                    </div>
                  {/if}
                </div>
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    </nav>
  </section>

  <!-- Countries Section -->
  <section>
    <header class="flex items-center justify-between mb-3">
      <h2 class="text-sm font-semibold text-gray-800">Countries</h2>
      <span class="text-xs text-gray-500">{Object.keys(stagesByCountry).length} countries</span>
    </header>
    
    <nav>
      <ul class="space-y-1">
        {#each Object.entries(stagesByCountry) as [country, countryStages]}
          <li>
            <button class="w-full flex items-center justify-between p-2 text-xs rounded-md hover:bg-gray-50 transition-colors">
              <div class="flex items-center gap-2">
                <span class="text-sm">{getCountryFlag(country)}</span>
                <div class="text-left">
                  <div class="text-gray-700 font-medium">{country}</div>
                  <div class="text-gray-500 text-xs">{countryStages.length} leagues</div>
                </div>
              </div>
              <div class="flex items-center gap-1">
                <span class="text-gray-500">{countryStages.reduce((sum, stage) => sum + stage.eventCount, 0)}</span>
                <svg class="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </div>
            </button>
          </li>
        {/each}
      </ul>
    </nav>
  </section>

  <!-- Quick Stats -->
  <section class="mt-6 pt-4 border-t border-gray-100">
    <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3">
      <h3 class="text-xs font-semibold text-gray-700 mb-2">Quick Stats</h3>
      <div class="space-y-1 text-xs">
        <div class="flex justify-between">
          <span class="text-gray-600">Total Leagues:</span>
          <span class="font-semibold text-gray-900">{stages.length}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-600">Total Matches:</span>
          <span class="font-semibold text-blue-600">{totalEvents()}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-600">Countries:</span>
          <span class="font-semibold text-gray-900">{Object.keys(stagesByCountry()).length}</span>
        </div>
      </div>
    </div>
  </section>
</aside>