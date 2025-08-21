<script>
	import CardTeams from "$lib/CardTeams.svelte";
	import Card from "./Card.svelte";
	import Main from "./Main.svelte";
</script>

<svelte:head>
	<title>Home</title>
	<meta name="description" content="Svelte demo app" />
</svelte:head>

<section>
	<!-- <CardTeams
		data={{
			TEAM_A: { name: "Barcelona", icon: "...", goals: 2, where: "Home" },
			TEAM_B: { name: "Madrid", icon: "...", goals: 1, where: "Away" },
			STATUS: "67", // Minutes or "NS", "FT", etc.
			SCORE: "2 - 1",
			DATE: 20250819123000, // Your timestamp format
			COMPETITION: "La Liga",
		}}
		cardSettings={{
			color: "red orange",
			theme: "main", // or "scroll"
		}}
	/> -->

	<Main />
	<!-- <Card /> -->
	<!-- <Card /> -->
	<!-- <Card /> -->
	<!-- <Card /> -->


</section>
